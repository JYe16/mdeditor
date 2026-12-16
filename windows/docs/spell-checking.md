# Spell checking on Windows

English spell checking, equivalent to the Mac side (`Sources/MDEditor/SpellScope.swift`, `SplitEditorView.swift`).
Edit ▸ Check Spelling While Typing switches it; the choice is `AppSettings.SpellCheck` (on by default) and applies to
every window.

## Why not `RichEditBox.IsSpellCheckEnabled`

The control's checker underlines everything it can read: every word of a code block, the middle of a URL, `kbd` in
`<kbd>`. There is no API to leave a range alone, and its context menu cannot be extended (the app replaces it).
So the control's checker stays **off** and the app does the three parts itself:

| Part | Where | What |
| --- | --- | --- |
| What is prose | `MDEditor.Core/SpellScope.cs` | Port of `SpellScope.swift`: ranges that are not prose (closed front matter, fenced and inline code, math, HTML tags and entities, link destinations, URLs, e-mail addresses, `{#id}`). |
| Which words to ask about | `MDEditor.Core/SpellWords.cs`, `SpellEngine.cs` | ASCII words only, minus things that look like words but are not: `snake_case`, `readme.md`, `v1.3.0`, `3rd`, `viewDidLoad`, `HTML`, `\frac`, anything next to an accented letter. A word is never asked about unless it is prose. Chinese text is not a candidate at all. |
| Is it a word | `MDEditor.App/SpellService.cs` | The Windows spell checking API (`ISpellChecker`, spellcheck.h) through classic COM interop, on one STA thread of its own (a long document must not hold up typing). Verdicts are cached per word; Ignore / Learn clear the cache. The language is the user's first English one (en-GB stays en-GB), else en-US. |
| Drawing | `MDEditor.App/MarkdownEditor.Spelling.cs` | Red wavy `Polyline`s on a `Canvas` laid over the editor (`SpellLayer`, `IsHitTestVisible=false`). Positions come from `ITextRange.GetRect`; the rectangles start at the text, inside the control's padding, and scroll offsets are subtracted. |

The Core parts have no UI and run in `dotnet test` (`SpellTests.cs`, with a fake checker); the Mac and Windows scope rules
are the same list, and the test cases are the same ones (`Tests/SpellTests/main.swift`).

## Behaviour worth knowing

* A check runs 350 ms after the last edit and never on the UI thread. Until the answer arrives the existing underlines
  are moved with the edit (`SpellEngine.Adjust`); an underline the edit touched is dropped.
* The word the caret is in is not underlined while the editor has focus and nothing is selected (a word is judged when
  you leave it, as in a word processor).
* While an IME composition is active nothing is checked.
* The right-click menu gets, at the top: up to five suggestions (bold), Ignore Spelling, Learn Spelling. Suggestions are
  asked for when the menu opens, with a 500 ms limit. The word is found from the pointer, or the caret for the menu key.
* **Learn Spelling adds the word to the user's dictionary for every app** (`ISpellChecker.Add`). Never call it from a test.
* If the machine has no English spell checking (`SpellService.Ready` completes with false) the switch has no effect.
* Documents over 1,000,000 characters are not checked.

## Verifying it

The smoke test (`SmokeTest.SpellChecking`) runs the real system checker: which words are and are not underlined,
suggestions, Ignore, typing, the drawn underlines, the context-menu items and switching off. It also writes
`smoke.txt.spell.png` (the CI job uploads it as the `windows-smoke-shots` artifact): look at it when you change the
drawing, nothing else can say whether a wave sits under the right letters.
