# Changelog

## Unreleased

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
