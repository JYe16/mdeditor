using System.Text.RegularExpressions;

namespace MDEditor.Core;

/// <summary>A run of UTF-16 code units in a document.</summary>
public readonly record struct TextSpan(int Start, int Length)
{
    public int End => Start + Length;
}

/// <summary>
/// What the spell checker should leave alone in a Markdown document: code (fenced and inline), closed front matter,
/// math, HTML tags and entities, link destinations, URLs, e-mail addresses and <c>{#id}</c> attributes. Port of
/// SpellScope.swift; the text uses '\n' line endings, like everything the editor hands to this layer.
/// </summary>
public sealed partial class SpellScope
{
    private readonly TextSpan[] _skipped;

    /// <summary>Sorted, non-overlapping ranges that are not prose.</summary>
    public IReadOnlyList<TextSpan> Skipped => _skipped;

    [GeneratedRegex(@"(`+)(?!`)[^\n]*?[^`\n](\1)(?!`)|`[^`\n]`", RegexOptions.CultureInvariant)]
    private static partial Regex InlineCode();                       // `code`
    [GeneratedRegex(@"\$\$[\s\S]+?\$\$", RegexOptions.CultureInvariant)]
    private static partial Regex DisplayMath();                      // $$ display math $$ (several lines allowed)
    [GeneratedRegex(@"(?<![\\$])\$(?![\s$])[^$\n]*?(?<![\s\\])\$(?!\d)", RegexOptions.CultureInvariant)]
    private static partial Regex InlineMath();                       // $inline math$, but not "$5 and $10"
    [GeneratedRegex(@"</?[A-Za-z][^>\n]*>", RegexOptions.CultureInvariant)]
    private static partial Regex HtmlTag();                          // <kbd>, <a href="…">, <https://…>, <me@x.org>
    [GeneratedRegex(@"&(?:#[0-9]+|#[xX][0-9A-Fa-f]+|[A-Za-z][A-Za-z0-9]*);", RegexOptions.CultureInvariant)]
    private static partial Regex HtmlEntity();                       // &nbsp; &#9731;
    [GeneratedRegex(@"\]\(([^)\n]*)\)", RegexOptions.CultureInvariant)]
    private static partial Regex LinkDestination();                  // [text](destination "title"): group 1
    [GeneratedRegex(@"^[ \t]{0,3}\[[^\]\n]+\]:[ \t]*\S+", RegexOptions.Multiline | RegexOptions.CultureInvariant)]
    private static partial Regex ReferenceDefinition();              // [label]: destination
    [GeneratedRegex(@"(?:https?|ftp)://[^\s<>\]""]+|\bwww\.[^\s<>\]""]+", RegexOptions.CultureInvariant)]
    private static partial Regex BareUrl();
    [GeneratedRegex(@"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", RegexOptions.CultureInvariant)]
    private static partial Regex EmailAddress();
    [GeneratedRegex(@"\{[#.][^}\n]*\}", RegexOptions.CultureInvariant)]
    private static partial Regex Attributes();                       // {#custom-id} {.class}

    public SpellScope(string text)
    {
        if (text.Length == 0)
        {
            _skipped = [];
            return;
        }

        var found = BlockRanges(text);
        // Inline syntax is matched on the whole text, so a pattern could start inside a code block: those matches are
        // harmless, because the block is skipped anyway.
        foreach (var regex in new[]
        {
            InlineCode(), DisplayMath(), InlineMath(), HtmlTag(), HtmlEntity(), ReferenceDefinition(), BareUrl(), EmailAddress(), Attributes(),
        })
        {
            for (Match m = regex.Match(text); m.Success; m = m.NextMatch())
                if (m.Length > 0) found.Add(new TextSpan(m.Index, m.Length));
        }
        // A link keeps its text (prose) and loses its destination: that is capture group 1.
        for (Match m = LinkDestination().Match(text); m.Success; m = m.NextMatch())
            if (m.Groups[1].Length > 0) found.Add(new TextSpan(m.Groups[1].Index, m.Groups[1].Length));

        _skipped = Merge(found);
    }

    /// <summary>True if the range touches anything that is not prose.</summary>
    public bool Skips(int start, int length)
    {
        // First skipped range that ends after the start of the query.
        int lo = 0, hi = _skipped.Length;
        while (lo < hi)
        {
            int mid = (lo + hi) / 2;
            if (_skipped[mid].End <= start) lo = mid + 1; else hi = mid;
        }
        return lo < _skipped.Length && _skipped[lo].Start < start + length;
    }

    private static int LineEnd(string text, int from)
    {
        int newline = text.IndexOf('\n', from);
        return newline < 0 ? text.Length : newline;
    }

    /// <summary>Front matter and fenced code.</summary>
    private static List<TextSpan> BlockRanges(string text)
    {
        var ranges = new List<TextSpan>();
        int n = text.Length;
        int bodyStart = 0;

        // YAML front matter at the very top, only if it is closed (the way the preview reads it).
        int firstEnd = LineEnd(text, 0);
        if (text.AsSpan(0, firstEnd).Trim().SequenceEqual("---"))
        {
            int location = Math.Min(firstEnd + 1, n);
            while (location < n)
            {
                int end = LineEnd(text, location);
                var line = text.AsSpan(location, end - location).Trim();
                location = Math.Min(end + 1, n);
                if (line.SequenceEqual("---") || line.SequenceEqual("..."))
                {
                    ranges.Add(new TextSpan(0, location));
                    bodyStart = location;
                    break;
                }
            }
        }

        // Fenced code. A fence may sit inside a list item or a quote, so any indent and quote markers are allowed
        // before it.
        (char Char, int Length, int Start)? fence = null;
        int pos = bodyStart;
        while (pos < n)
        {
            int lineStart = pos;
            int lineEnd = LineEnd(text, pos);
            int enclosingEnd = Math.Min(lineEnd + 1, n);
            pos = enclosingEnd;

            int i = lineStart;
            while (i < lineEnd && text[i] is ' ' or '\t' or '>') i++;
            char c = i < lineEnd ? text[i] : '\0';
            int run = 0, j = i;
            if (c is '`' or '~')
            {
                while (j < lineEnd && text[j] == c) { run++; j++; }
            }
            bool restBlank = text.AsSpan(j, lineEnd - j).Trim().IsEmpty;
            bool restHasBacktick = text.AsSpan(j, lineEnd - j).Contains('`');

            if (fence is { } open)
            {
                if (run >= open.Length && c == open.Char && restBlank)
                {
                    ranges.Add(new TextSpan(open.Start, enclosingEnd - open.Start));
                    fence = null;
                }
            }
            else if (run >= 3 && !(c == '`' && restHasBacktick))   // ```code``` on one line is inline code
            {
                fence = (c, run, lineStart);
            }
        }
        if (fence is { } unclosed) ranges.Add(new TextSpan(unclosed.Start, n - unclosed.Start));   // unclosed: to the end
        return ranges;
    }

    private static TextSpan[] Merge(List<TextSpan> ranges)
    {
        ranges.Sort(static (a, b) => a.Start != b.Start ? a.Start.CompareTo(b.Start) : a.End.CompareTo(b.End));
        var merged = new List<TextSpan>(ranges.Count);
        foreach (var r in ranges)
        {
            if (merged.Count > 0 && r.Start <= merged[^1].End)
            {
                var last = merged[^1];
                merged[^1] = new TextSpan(last.Start, Math.Max(last.End, r.End) - last.Start);
            }
            else
            {
                merged.Add(r);
            }
        }
        return [.. merged];
    }
}
