using System.Text;
using Xunit;

namespace MDEditor.Core.Tests;

/// <summary>
/// What the spell checker leaves alone. The scope cases are a port of Tests/SpellTests/main.swift. Notation in the
/// strings: «…» marks text that must NOT be checked (code, URLs, tags, math, front matter); everything outside the
/// marks is prose.
/// </summary>
public class SpellScopeTests
{
    private static (string Text, List<TextSpan> Skipped) Parse(string marked)
    {
        var text = new StringBuilder();
        var ranges = new List<TextSpan>();
        int open = -1;
        foreach (char c in marked)
        {
            if (c == '«') open = text.Length;
            else if (c == '»' && open >= 0) { ranges.Add(new TextSpan(open, text.Length - open)); open = -1; }
            else text.Append(c);
        }
        return (text.ToString(), ranges);
    }

    private static string Render(string text, IReadOnlyList<TextSpan> skipped)
    {
        var sb = new StringBuilder();
        int at = 0;
        foreach (var r in skipped)
        {
            sb.Append(text, at, r.Start - at).Append('«').Append(text, r.Start, r.Length).Append('»');
            at = r.End;
        }
        return sb.Append(text, at, text.Length - at).ToString();
    }

    [Theory]
    [InlineData("Just a sentence, with a **bold** word and _emphasis_.")]
    [InlineData("Run «`git status`» now.")]
    [InlineData("Use «``a ` b``» here.")]
    [InlineData("Before\n\n«```swift\nlet x = 1\n```\n»\nAfter")]
    [InlineData("Before\n«~~~\ncode\n~~~\n»After")]
    [InlineData("«````\ncode\n`````\n»prose")]
    [InlineData("«````\n```\nstill code\n````\n»prose")]
    [InlineData("«```\n~~~\nstill code\n```\n»prose")]
    [InlineData("Intro\n«```\ncode to the end»")]
    [InlineData("- item\n\n«  ```sh\n  ls\n  ```\n»- next")]
    [InlineData("«> ```\n> code\n> ```\n»after")]
    [InlineData("A «```code```» here\n\nstill prose")]
    [InlineData("«- ```text\n  notaword\n  ```\n»\nThis sentense is prose.")]
    [InlineData("«1. ```swift\n   code\n   ```\n»after")]
    [InlineData("«> - ```\n>   code\n>   ```\n»after")]
    [InlineData("- - -\n\nprose")]
    [InlineData("«```sh\necho $$\n```\n»\nProse sentense.\n\n«$$x$$»")]
    [InlineData("A $$ b\n\n«```\n$$\n```\n»\nafter")]
    [InlineData("«---\ntitle: A note\ntags: [a, b]\n---\n»\n# Heading")]
    [InlineData("---\nnot front matter\n\nmore text")]
    [InlineData("Text\n\n---\n\nMore text")]
    [InlineData("Press «<kbd>»Enter«</kbd>» now.")]
    [InlineData("A «<a href=\"https://example.com\" title=\"x\">»link«</a>».")]
    [InlineData("See «<https://example.com>» or «<me@example.org>».")]
    [InlineData("A«&nbsp;»B and C«&#9731;»D")]
    [InlineData("A [link text](«https://example.com/a \"A title\"») here")]
    [InlineData("![alt text](«./img/a.png») done")]
    [InlineData("«[label]: https://example.com» \"Title\"\n\nProse")]
    [InlineData("Go to «https://example.com/path?q=1» or «www.example.com/x» please")]
    [InlineData("Mail «name.surname+tag@example.co.uk» today")]
    [InlineData("Euler: «$e^{i\\pi}+1=0$» holds")]
    [InlineData("«$$\\sum_i x_i$$»")]
    [InlineData("Before\n\n«$$\n\\frac{a}{b}\n$$»\n\nAfter")]
    [InlineData("It costs $5 and $10 in total.")]
    [InlineData("## Install «{#install}»")]
    [InlineData("«---\na: b\n---\n»Text\n\n«```\ncode\n```\n»")]
    public void SkipsExactlyTheMarkedText(string marked)
    {
        var (text, _) = Parse(marked);
        Assert.Equal(marked, Render(text, new SpellScope(text).Skipped));
    }

    [Fact]
    public void AnEmptyTextHasNothingToSkip()
    {
        var scope = new SpellScope("");
        Assert.Empty(scope.Skipped);
        Assert.False(scope.Skips(0, 1));
    }

    [Fact]
    public void SkipsAnswersForEachWord()
    {
        const string text = "Say `code` and read https://example.com now";
        var scope = new SpellScope(text);
        bool Skips(string word) => scope.Skips(text.IndexOf(word, StringComparison.Ordinal), word.Length);
        Assert.False(Skips("read"));        // prose
        Assert.True(Skips("code"));         // in code
        Assert.True(Skips("example"));      // in a URL
        Assert.False(Skips("and"));         // next to code
        Assert.False(Skips("now"));         // after the last skipped range
    }
}

public class SpellWordsTests
{
    private static List<string> Flagged(string text, Func<string, bool> misspelled) =>
        [.. SpellEngine.Find(text, misspelled).Select(s => text.Substring(s.Start, s.Length))];

    private static readonly Func<string, bool> Everything = _ => true;

    // Explicit parameter types: a collection expression has no type of its own, so Assert.Equal's overloads could clash.
    private static void Same(IEnumerable<string> expected, IEnumerable<string> actual) => Assert.Equal(expected, actual);
    private static void Same(IEnumerable<TextSpan> expected, IEnumerable<TextSpan> actual) => Assert.Equal(expected, actual);

    [Fact]
    public void FlagsWhatTheCheckerFlags()
    {
        string[] bad = ["tpyo", "teh"];
        Same(["tpyo", "teh"], Flagged("I made a tpyo and teh cat.", w => bad.Contains(w)));
    }

    [Fact]
    public void ProseWordsAreAllPassedOn()
    {
        Same(["Plain", "words", "stay", "even", "with", "don't", "and", "well", "known"],
            Flagged("Plain words stay, even with don't and well-known.", Everything));
    }

    [Theory]
    [InlineData("snake_case_name")]
    [InlineData("readme.md, node.js")]
    [InlineData("v1.3.0, 3rd, x86, h2o, note1")]
    [InlineData("viewDidLoad iPhone MDEditor HTML README")]
    [InlineData("naïve café Müller Straße")]
    [InlineData("foo/bar, baz@qux, abc#def, key=value")]
    [InlineData("C:\\Users\\bob, \\frac, \\alpha")]
    [InlineData("a I x")]
    [InlineData("user@example.com")]
    public void NotWordsAreNeverAsked(string text) => Assert.Empty(Flagged(text, Everything));

    [Fact]
    public void ACurlyApostropheIsAPlainOne()
    {
        const string text = "It doesn\u2019t matter";
        Same(["doesn't"], SpellEngine.Find(text, w => w == "doesn't").Select(s => SpellWords.Normalize(text.Substring(s.Start, s.Length))));
    }

    [Fact]
    public void ChineseNeighboursDoNotHideEnglishWords()
    {
        string[] bad = ["teh", "tpyo"];
        Same(["teh", "tpyo"], Flagged("这是 teh 中文tpyo。", w => bad.Contains(w)));
    }

    [Fact]
    public void CodeAndUrlsAreNotAsked()
    {
        const string text = "Say `teh` and see https://example.com/teh then teh.";
        var found = SpellEngine.Find(text, w => w == "teh");
        Same([new TextSpan(text.LastIndexOf("teh", StringComparison.Ordinal), 3)], found);
    }

    [Fact]
    public void EmphasisMarkersAreNotGlue()
    {
        string[] bad = ["teh", "tpyo"];
        Same(["teh", "tpyo"], Flagged("a _teh_ b and **tpyo** c", w => bad.Contains(w)));
    }

    [Fact]
    public void ALongDocumentIsLeftAlone()
    {
        Assert.Empty(SpellEngine.Find(new string('a', SpellWords.MaxLength + 1), Everything));
    }

    [Fact]
    public void ACancelledRunStops()
    {
        string text = string.Join(' ', Enumerable.Repeat("word", 600));
        using var cancelled = new CancellationTokenSource();
        cancelled.Cancel();
        Assert.Throws<OperationCanceledException>(() => SpellEngine.Find(text, Everything, cancelled.Token));
    }

    [Fact]
    public void MarksFollowAnEdit()
    {
        TextSpan[] marks = [new(0, 3), new(10, 4), new(20, 2)];

        // Typing inside a marked word drops that mark; marks after the edit move.
        Same([new TextSpan(0, 3), new TextSpan(25, 2)], SpellEngine.Adjust(marks, 12, 0, 5));
        // Typing before a mark moves it; typing right at the end of the first mark leaves it.
        Same([new TextSpan(0, 3), new TextSpan(11, 4), new TextSpan(21, 2)], SpellEngine.Adjust(marks, 3, 0, 1));
        // Deleting a marked word removes its mark and closes the gap.
        Same([new TextSpan(0, 3), new TextSpan(16, 2)], SpellEngine.Adjust(marks, 10, 4, 0));
    }
}
