using System.Collections.Concurrent;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.ComTypes;
using MDEditor.Core;

namespace MDEditor;

// The Windows spell checking API (spellcheck.h, Windows 8 and later). Only the members this app calls are declared,
// but every interface lists its methods in vtable order up to the last one used.

[ComImport, Guid("7AB36653-1796-484B-BDFA-E74F1DB7C1DC")]
internal class SpellCheckerFactoryClass;

[ComImport, Guid("8E018A9D-2415-4677-BF08-794EA61F94BB"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
internal interface ISpellCheckerFactory
{
    [PreserveSig] int GetSupportedLanguages(out IEnumString languages);
    [PreserveSig] int IsSupported([MarshalAs(UnmanagedType.LPWStr)] string languageTag, [MarshalAs(UnmanagedType.Bool)] out bool supported);
    [PreserveSig] int CreateSpellChecker([MarshalAs(UnmanagedType.LPWStr)] string languageTag, out ISpellChecker checker);
}

[ComImport, Guid("B6FD0B71-E2BC-4653-8D05-F197E412770B"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
internal interface ISpellChecker
{
    [PreserveSig] int GetLanguageTag([MarshalAs(UnmanagedType.LPWStr)] out string languageTag);
    [PreserveSig] int Check([MarshalAs(UnmanagedType.LPWStr)] string text, out IEnumSpellingError errors);
    [PreserveSig] int Suggest([MarshalAs(UnmanagedType.LPWStr)] string word, out IEnumString suggestions);
    [PreserveSig] int Add([MarshalAs(UnmanagedType.LPWStr)] string word);
    [PreserveSig] int Ignore([MarshalAs(UnmanagedType.LPWStr)] string word);
}

[ComImport, Guid("803E3BD4-2828-4410-8290-418D1D73C762"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
internal interface IEnumSpellingError
{
    /// <summary>S_OK (0) with an error, S_FALSE (1) once the list is exhausted. The error itself is not needed.</summary>
    [PreserveSig] int Next([MarshalAs(UnmanagedType.IUnknown)] out object error);
}

/// <summary>
/// The system's English spell checker, kept on one thread of its own: COM objects stay in the apartment that made them,
/// and a check of a long document must not hold up typing. Answers come back as tasks, which continue on the caller's
/// (UI) thread when awaited there.
/// </summary>
internal sealed class SpellService
{
    public static SpellService Shared { get; } = new();

    private readonly BlockingCollection<Action> _jobs = new();
    private readonly TaskCompletionSource<bool> _ready = new(TaskCreationOptions.RunContinuationsAsynchronously);
    private readonly Dictionary<string, bool> _verdicts = new(StringComparer.Ordinal);   // only touched on the service thread
    private ISpellChecker? _checker;

    /// <summary>Completes with true once a checker exists, false if this machine has no English spell checking.</summary>
    public Task<bool> Ready => _ready.Task;
    public string LanguageTag { get; private set; } = "";
    public string Problem { get; private set; } = "";

    private SpellService()
    {
        var thread = new Thread(Run) { IsBackground = true, Name = "MDEditor spell checker" };
        thread.SetApartmentState(ApartmentState.STA);
        thread.Start();
    }

    private void Run()
    {
        try
        {
            Initialize();
        }
        catch (Exception e)   // the edge of a thread of our own: whatever goes wrong here must not take the app down
        {
            Problem = e.GetType().Name + ": " + e.Message;
            _checker = null;
        }
        _ready.TrySetResult(_checker is not null);

        foreach (var job in _jobs.GetConsumingEnumerable()) job();
    }

    private void Initialize()
    {
        var factory = (ISpellCheckerFactory)new SpellCheckerFactoryClass();
        var wanted = new List<string>();
        try
        {
            // The user's own English first (en-GB stays en-GB), then plain American English.
            wanted.AddRange(Windows.System.UserProfile.GlobalizationPreferences.Languages.Where(l => l.StartsWith("en", StringComparison.OrdinalIgnoreCase)));
        }
        catch (Exception e) when (e is COMException or InvalidOperationException or UnauthorizedAccessException)
        {
            // No language list: fall through to en-US.
        }
        wanted.Add("en-US");

        string? tag = wanted.FirstOrDefault(t => factory.IsSupported(t, out bool ok) == 0 && ok);
        if (tag is null && factory.GetSupportedLanguages(out var all) == 0)
            tag = Drain(all).FirstOrDefault(t => t.StartsWith("en", StringComparison.OrdinalIgnoreCase));
        if (tag is null)
        {
            Problem = "no English spell checking language is installed";
            return;
        }
        int hr = factory.CreateSpellChecker(tag, out var checker);
        if (hr != 0) { Problem = $"CreateSpellChecker failed: 0x{hr:X8}"; return; }
        _checker = checker;
        LanguageTag = tag;
    }

    private static List<string> Drain(IEnumString? source)
    {
        var all = new List<string>();
        if (source is null) return all;
        var one = new string[1];
        while (source.Next(1, one, IntPtr.Zero) == 0) all.Add(one[0]);
        return all;
    }

    private Task<T> Post<T>(Func<T> job)
    {
        var done = new TaskCompletionSource<T>(TaskCreationOptions.RunContinuationsAsynchronously);
        _jobs.Add(() =>
        {
            try { done.SetResult(job()); }
            catch (Exception e) { done.SetException(e); }
        });
        return done.Task;
    }

    /// <summary>One word's verdict. Runs on the service thread only.</summary>
    private bool IsMisspelled(string word)
    {
        if (_verdicts.TryGetValue(word, out bool known)) return known;
        bool wrong = false;
        if (_checker is { } checker && checker.Check(word, out var errors) == 0)
            wrong = errors.Next(out _) == 0;
        _verdicts[word] = wrong;
        return wrong;
    }

    /// <summary>The misspelled words of a Markdown document (see <see cref="SpellEngine"/>): empty if there is no checker.</summary>
    public Task<List<TextSpan>> FindAsync(string text, CancellationToken cancel) =>
        Post(() => _checker is null ? new List<TextSpan>() : SpellEngine.Find(text, IsMisspelled, cancel));

    public Task<string[]> SuggestAsync(string word) =>
        Post(() =>
        {
            if (_checker is not { } checker || checker.Suggest(word, out var suggestions) != 0) return Array.Empty<string>();
            return Drain(suggestions).ToArray();
        });

    /// <summary>Leave this word alone for the rest of this run of the app.</summary>
    public Task IgnoreAsync(string word) => Post(() =>
    {
        _checker?.Ignore(word);
        _verdicts.Clear();
        return true;
    });

    /// <summary>Add the word to the user's dictionary, for every app that uses the system spell checker.</summary>
    public Task LearnAsync(string word) => Post(() =>
    {
        _checker?.Add(word);
        _verdicts.Clear();
        return true;
    });
}
