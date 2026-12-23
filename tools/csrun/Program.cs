using System.Reflection;
using System.Text;
using System.Text.Json;
using System.Runtime.InteropServices.JavaScript;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;

/* 브라우저 안에서 C# 소스를 컴파일하고 Main을 실행합니다. cs-worker.js가 Runner.Run을 부릅니다. */
public class Program { public static void Main() { } }

public static partial class Runner
{
    static List<MetadataReference> refs;
    static SyntaxTree shim;

    /* 브라우저(WebAssembly)에는 스레드가 없습니다. 많은 테스트가 "학습자 코드를 다른 스레드에서 돌리고 제한 시간을 기다리는" 모양이라,
       Start()가 그 자리에서 바로 일을 끝내는 대체 Thread를 같이 컴파일합니다. 소스에 정의한 형식이 참조 어셈블리의 것보다 우선합니다.
       끝나지 않는 코드는 페이지 쪽 제한 시간(js/runner.js)이 끊습니다. 진짜 동시 실행이 필요한 문제는 이 실행기로 채점하지 않습니다(data/norun.json). */
    const string Shim = @"
namespace System.Threading
{
    public sealed class Thread
    {
        readonly ThreadStart a; readonly ParameterizedThreadStart b; bool done;
        static readonly Thread main = new Thread(() => { });
        public Thread(ThreadStart start) { a = start; }
        public Thread(ThreadStart start, int maxStackSize) { a = start; }
        public Thread(ParameterizedThreadStart start) { b = start; }
        public Thread(ParameterizedThreadStart start, int maxStackSize) { b = start; }
        public bool IsBackground { get; set; }
        public string Name { get; set; }
        public ThreadPriority Priority { get; set; }
        public bool IsAlive => false;
        public int ManagedThreadId => 1;
        public ThreadState ThreadState => done ? ThreadState.Stopped : ThreadState.Unstarted;
        public static Thread CurrentThread => main;
        public void Start() { try { if (a != null) a(); else b(null); } finally { done = true; } }
        public void Start(object arg) { try { if (b != null) b(arg); else a(); } finally { done = true; } }
        public void Join() { }
        public bool Join(int ms) => true;
        public bool Join(TimeSpan t) => true;
        public void Interrupt() { }
        public static void Sleep(int ms) { var end = DateTime.UtcNow.AddMilliseconds(ms); while (DateTime.UtcNow < end) { } }
        public static void Sleep(TimeSpan t) => Sleep((int)t.TotalMilliseconds);
        public static bool Yield() => false;
        public static void SpinWait(int n) { }
        public static void MemoryBarrier() { }
    }
}";

    [JSExport]
    public static string Run(string source)
    {
        var sw = System.Diagnostics.Stopwatch.StartNew();
        refs ??= typeof(Runner).Assembly.GetManifestResourceNames().Where(n => n.StartsWith("ref."))
            .Select(n => (MetadataReference)MetadataReference.CreateFromStream(typeof(Runner).Assembly.GetManifestResourceStream(n))).ToList();
        var tree = CSharpSyntaxTree.ParseText(source, new CSharpParseOptions(LanguageVersion.CSharp12));
        var comp = CSharpCompilation.Create("U" + Guid.NewGuid().ToString("N"), new[] { tree, shim ??= CSharpSyntaxTree.ParseText(Shim, new CSharpParseOptions(LanguageVersion.CSharp12), "shim.cs") }, refs,
            new CSharpCompilationOptions(OutputKind.ConsoleApplication, optimizationLevel: OptimizationLevel.Release, concurrentBuild: false));
        using var ms = new MemoryStream();
        var res = comp.Emit(ms);
        var errors = res.Diagnostics.Where(d => d.Severity == DiagnosticSeverity.Error && d.Location.SourceTree != shim).Select(d =>
        {
            var p = d.Location.GetLineSpan().StartLinePosition;
            return new { line = p.Line + 1, col = p.Character + 1, id = d.Id, text = d.GetMessage() };
        }).ToArray();
        long compileMs = sw.ElapsedMilliseconds;
        if (!res.Success) return JsonSerializer.Serialize(new { built = false, errors, output = "", compileMs, runMs = 0L });
        var oldOut = Console.Out; var w = new StringWriter(); string crash = null;
        try
        {
            Console.SetOut(w);
            var entry = Assembly.Load(ms.ToArray()).EntryPoint;
            entry.Invoke(null, entry.GetParameters().Length == 0 ? null : new object[] { Array.Empty<string>() });
        }
        catch (Exception e) { crash = (e is TargetInvocationException && e.InnerException != null ? e.InnerException : e).ToString(); }
        finally { Console.SetOut(oldOut); }
        return JsonSerializer.Serialize(new { built = true, errors, output = w.ToString(), crash, compileMs, runMs = sw.ElapsedMilliseconds - compileMs });
    }
}
