namespace MDEditor.Core;

/// <summary>
/// Which words of a document are worth asking the spell checker about. The checker only ever sees plain English
/// words: nothing inside <see cref="SpellScope"/>, and none of the things that look like words but are not (file
/// names, versions, identifiers, acronyms, escapes, text in other scripts or accented spellings).
/// </summary>
public static class SpellWords
{
    /// <summary>Longest document that is checked at all; beyond this the editor stays quiet instead of stalling.</summary>
    public const int MaxLength = 1_000_000;

    /// <summary>Candidate words in document order: runs of ASCII letters, with apostrophes inside.</summary>
    public static List<TextSpan> Find(string text, SpellScope scope)
    {
        var words = new List<TextSpan>();
        int n = text.Length, i = 0;
        while (i < n)
        {
            if (!IsLetter(text[i])) { i++; continue; }
            int j = i + 1;
            while (j < n && (IsLetter(text[j]) || (IsApostrophe(text[j]) && j + 1 < n && IsLetter(text[j + 1])))) j++;
            if (Accept(text, i, j) && !scope.Skips(i, j - i)) words.Add(new TextSpan(i, j - i));
            i = j;
        }
        return words;
    }

    /// <summary>The word as the checker should see it: a curly apostrophe is a plain one.</summary>
    public static string Normalize(string word) => word.Replace('\u2019', '\'');

    private static bool IsLetter(char c) => c is >= 'a' and <= 'z' or >= 'A' and <= 'Z';

    private static bool IsApostrophe(char c) => c is '\'' or '\u2019';

    /// <summary>Latin letters with marks (é, ü, ß…): a word next to one is a foreign or accented word, not an English one.</summary>
    private static bool IsAccented(char c) => c is >= '\u00C0' and <= '\u024F' and not '\u00D7' and not '\u00F7' or >= '\u1E00' and <= '\u1EFF';

    /// <summary>Characters that glue letters into one token: <c>snake_case</c>, <c>readme.md</c>, <c>a/b</c>, <c>me@x</c>.</summary>
    private static bool IsGlue(char c) => c is '.' or '_' or '/' or '@' or '#' or '%' or '&' or '=' or '+' or '~' or '^' or '|';

    private static bool Accept(string text, int start, int end)
    {
        if (end - start < 2) return false;
        // A capital after the first letter: acronyms (HTML), camelCase (viewDidLoad), MDEditor, iPhone.
        for (int k = start + 1; k < end; k++)
            if (text[k] is >= 'A' and <= 'Z') return false;

        char before = start > 0 ? text[start - 1] : ' ';
        char after = end < text.Length ? text[end] : ' ';
        if (char.IsDigit(before) || char.IsDigit(after)) return false;      // 3rd, x86, h2o, note1
        if (IsAccented(before) || IsAccented(after)) return false;
        if (before == '\\') return false;                                   // \frac, \n, C:\Users
        if (IsGlue(before) && start >= 2 && char.IsLetterOrDigit(text[start - 2])) return false;
        if (IsGlue(after) && end + 1 < text.Length && char.IsLetterOrDigit(text[end + 1])) return false;
        return true;
    }
}
