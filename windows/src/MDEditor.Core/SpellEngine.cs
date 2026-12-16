namespace MDEditor.Core;

/// <summary>Finds the misspelled words of a document, given something that can judge one word.</summary>
public static class SpellEngine
{
    /// <summary>Every misspelled word, in document order. <paramref name="isMisspelled"/> sees plain words only.</summary>
    public static List<TextSpan> Find(string text, Func<string, bool> isMisspelled, CancellationToken cancel = default)
    {
        var found = new List<TextSpan>();
        if (text.Length == 0 || text.Length > SpellWords.MaxLength) return found;

        int examined = 0;
        foreach (var span in SpellWords.Find(text, new SpellScope(text)))
        {
            if ((++examined & 0xFF) == 0) cancel.ThrowIfCancellationRequested();
            if (isMisspelled(SpellWords.Normalize(text.Substring(span.Start, span.Length)))) found.Add(span);
        }
        return found;
    }

    /// <summary>
    /// Keeps the marks in step with an edit until the next check arrives: marks after the edit move, marks before it
    /// stay, and a mark the edit touched is dropped (the word is checked again anyway).
    /// </summary>
    public static List<TextSpan> Adjust(IReadOnlyList<TextSpan> marks, int offset, int removed, int inserted)
    {
        var result = new List<TextSpan>(marks.Count);
        int delta = inserted - removed;
        foreach (var mark in marks)
        {
            if (mark.End <= offset) result.Add(mark);
            else if (mark.Start >= offset + removed) result.Add(new TextSpan(mark.Start + delta, mark.Length));
        }
        return result;
    }
}
