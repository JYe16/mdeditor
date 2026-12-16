# Changelog

## Unreleased

- Spell checking (macOS and Windows): two fixes found in review. A fenced code block that opens a list item
  (`- ```sh`, `1. ```sh`) is now recognised as code; before, its words were checked as prose and its closing fence was
  taken for a new opening one, which switched checking off for the rest of the document. And a lone `$$` inside a code
  block (`echo $$`) no longer pairs up with the `$$` of a formula further down and hides the prose in between.

## 1.4.1

- Windows: **English spell checking, now as complete as on the Mac**, and on by default. Misspelled words get a red wavy
  underline as you type, and the right-click menu offers suggestions, Ignore Spelling and Learn Spelling (Learn adds the
  word to your Windows dictionary). Code blocks, inline code, front matter, URLs, HTML tags, link addresses and math are
  never checked, and neither are file names, versions, identifiers and acronyms. Chinese text is never flagged. The word
  you are typing is judged once you leave it. Edit ▸ Check Spelling While Typing turns it off. This replaces the 1.4.0
  switch, which turned on the editor control's own checker (it underlined code and had no suggestions).
  It uses the system's English spell checking; on a Windows without it the switch does nothing.

## 1.4.0

- macOS: **English spell checking**. Misspelled English words get the usual red underline as you type, with the standard
  right-click menu (suggestions, Ignore Spelling, Learn Spelling). It knows Markdown: code blocks, inline code, front
  matter, HTML tags, URLs, link addresses and math are never checked, and neither are file names, versions or
  addresses that the system checker would report as one odd "word". Chinese text is never flagged, and the checker
  stays on English even in a paragraph that mixes both. Edit ▸ Check Spelling While Typing turns it off; the choice is
  remembered. Nothing is ever auto-corrected.
- Windows: Edit ▸ Check Spelling While Typing turns on the system spell checker of the editor control. It is **off by
  default**: it checks every word, code included, and the editor's context menu has no suggestions yet.
- Cheat sheet: a tip about spell checking.

## 1.3.0

- macOS and Windows: the **Markdown cheat sheet** grew from about 75 to about 200 entries.
  - **HTML tricks**: coloured and highlighted text (red text included), font size and family, underline and wavy
    underline, centred and right-aligned text and images, figures with captions, `&nbsp;` and `&emsp;` indents,
    entities, sub- and superscripts, `<kbd>`, `<abbr>`, ruby annotations, definition lists, ordered-list types,
    progress bars, callout boxes and inline SVG.
  - **Math**: a TeX reference with fractions, scripts, roots, big operators, functions, Greek letters, operators,
    relations, sets and logic, arrows, accents, fonts, brackets, matrices, cases, alignment, arrays, colour, boxes,
    sizes, classic and machine-learning formulas, `\newcommand` macros, and what KaTeX cannot do (`\ce`, `\label`).
  - **Templates** you can copy, in English and Chinese: README, centred README header, changelog, meeting notes, daily
    report, bug report, pull request, ADR, API doc, comparison table, blog post with front matter, FAQ.
  - **Common pitfalls**: Chinese punctuation next to `**`, a list straight after a paragraph, nested-list indentation,
    `<angle brackets>`, Markdown inside HTML, `~` as strikethrough, `#` without a space, spaces inside `**`, an
    unclosed code fence.
  - More of the basics: nested emphasis, escape characters, quotes and lists with code inside, list numbering, task
    lists, link forms, reference links, `mailto:` and `tel:` links, data-URI images, badges, tilde fences, a table of
    language names, and more table layouts. The shortcut list now includes File and Edit commands.
  - Syntax that is not rendered now includes chemistry (`\ce`), `\label`, `\(…\)` and ```` ```math ````, abbreviations,
    custom heading ids, and the HTML that the preview removes (`<script>`, `<iframe>`, `onclick`, `javascript:`).
- Cheat sheet: the section buttons wrap onto more lines instead of scrolling sideways, and an entry in the section
  you search for ranks just above an equally good entry elsewhere.
- Cheat sheet: examples are rendered block by block exactly as the preview does it, and the `<details>` entry no
  longer claims that Markdown inside it renders. In the preview an HTML element that spans several blocks (blank lines
  inside `<details>` or `<div>`) falls apart; the sheet now says so.

## 1.2.0

- macOS and Windows: **Markdown cheat sheet**. Help ▸ Markdown Cheat Sheet (`⌘/` on macOS, `F1` on Windows) opens a
  searchable reference in its own window. Every syntax the preview renders is there with its source (with a Copy
  button) and the rendered result beside it, plus MDEditor's keyboard shortcuts for your platform, the languages that get
  code highlighting, and the syntax that is not rendered yet. Search works in English and Chinese and also matches the
  syntax itself (`| --- |`, `` ``` ``, `- [ ]`, `$$`). It is one web page shared by both apps, so it is the same on both
  and needs no network.
- macOS: fixed the app quitting when you click **New Document** in the Open panel that appears at launch, instead of
  showing a blank document. The panel counted as the last closed window. Only closing a document window ends the app now.

## 1.1.2

- Windows: the installer now recommends an all-users install, which is what makes MDEditor show up under Default apps.
- macOS: when another program changes the open file (an editor, a sync client, a script, an AI agent), MDEditor reloads
  it within about a second and keeps the scroll position. Atomic saves (write a temp file, then rename) and
  delete-and-recreate writes are handled too. If the document has unsaved edits, a sheet asks whether to keep them or
  load the version on disk.

## 1.1.1

- macOS: closing the last window (red button or ⌘W) now quits the app instead of leaving it in the Dock. Unsaved
  changes are still offered for saving first.

## 1.1.0

macOS. The Windows app gets the same changes next (see `windows/HANDOFF-v1.1.md`).

- Double-click a word in the preview to jump to its source in the editor. The matching text is selected and brought on
  screen; the preview does not move. In preview-only view, double-click still just selects the word.
- New app icon: the app's own split layout in one shape, source on the left and rendered result on the right, with one
  "M" across the seam.
- Double-clicking a link in the preview no longer opens it twice.

## 1.0.1

- New app icon, in the same visual style as SysMonitor.

## 1.0.0

- Initial release: split editor / live preview, scroll sync by source line, GitHub-flavored Markdown, code highlighting,
  KaTeX math, list continuation, formatting shortcuts, find & replace, print / PDF export, English + Simplified Chinese UI.
