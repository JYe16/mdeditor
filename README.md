<div align="center">

<img src="Resources/AppIcon.png" width="112" alt="MDEditor icon">

# MDEditor

**Write Markdown on the left. See it rendered on the right.**

A small, offline Markdown editor that is native on both macOS and Windows.

[![Latest release](https://img.shields.io/github/v/release/JYe16/mdeditor?label=release&color=2f6feb)](../../releases/latest)
![Platforms](https://img.shields.io/badge/platform-macOS%2013%2B%20%7C%20Windows%2010%2F11-555)
[![License: MIT](https://img.shields.io/badge/license-MIT-3fb950)](LICENSE)

English · [简体中文](README.zh-CN.md)

[Install](#install) · [Features](#features) · [Shortcuts](#shortcuts) · [Build](#build-from-source) · [How it works](#how-it-works)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/windows-dark.png">
  <img src="docs/images/windows-light.png" alt="MDEditor showing Markdown source next to the rendered preview" width="900">
</picture>

<sub>Windows 11. The macOS app has the same layout and shares the same preview.</sub>

</div>

## Why MDEditor

- **Native on each platform.** SwiftUI and AppKit on macOS, WinUI 3 on Windows. Menus, dialogs, shortcuts and input methods behave the way the system expects.
- **Works offline.** Every rendering library ships inside the app. There are no accounts, no telemetry and no network calls of its own.
- **Stays aligned.** Scroll sync follows source lines rather than percentages, so long documents with images and tables stay in step.
- **Built with CJK in mind.** Nothing is re-coloured or re-rendered while an input method is composing, and word counts treat each CJK character as a word.

## Install

| | macOS 13 or later | Windows 10 (2004) or later |
| --- | --- | --- |
| **Architectures** | Universal (Apple silicon and Intel) | x64 and ARM64 |
| **Get it** | Homebrew or DMG | Installer or zip from [Releases](../../releases), or build from source |

### macOS

```bash
brew tap JYe16/tap
brew trust --tap JYe16/tap
brew install --cask mdeditor
```

Or download `MDEditor-<version>.dmg` from [Releases](../../releases) and drag the app into Applications.

<details>
<summary>If macOS refuses to open the app</summary>

MDEditor is ad-hoc signed but not notarized. The Homebrew cask clears the quarantine flag for you. After a DMG install, either go to **System Settings → Privacy & Security** and click **Open Anyway**, or run:

```bash
xattr -dr com.apple.quarantine /Applications/MDEditor.app
```

</details>

### Windows

Download `MDEditor-<version>-win-x64-setup.exe` (or `win-arm64`) from [Releases](../../releases), or the matching `.zip` for a portable copy; you can also [build the installer from source](#windows-1). Run the installer. It asks whether to install for all users (recommended, needs administrator rights) or for you only, and lets you pick any folder. .NET and the Windows App SDK are bundled. The preview needs the WebView2 Runtime, which Windows 11 already has; on other systems the installer offers to download it. ARM64 packages are built but have not yet been tested on real hardware.

<details>
<summary>SmartScreen, default apps and security software</summary>

- The installer is not code-signed. If SmartScreen appears, choose **More info → Run anyway**.
- Setup adds MDEditor to "Open with". With an **all-users** install it also appears in **Settings → Apps → Default apps**, where you can make it the default for Markdown files; Windows reserves that choice for the user. A **just me** install is not listed on that page: use right-click → **Open with** → MDEditor instead, or run setup again and choose all users.
- Some security software blocks "Open with" registration. MDEditor still installs and works; to open a file with it, use **Open with → Choose another app** and browse to `MDEditor.exe`.

</details>

## Features

**Writing**
- Editor syntax colouring that follows light and dark mode
- Return continues lists, task lists and quotes; Return on an empty item ends them
- Tab and Shift+Tab indent lists and selected lines
- Find and replace, zoom, word count and reading time
- English spell checking: misspelled words get a red underline as you type, with the usual right-click suggestions. Code, front matter, URLs, HTML tags, link addresses and math are skipped, and Chinese text is never flagged. Edit ▸ Check Spelling While Typing turns it off. On Windows it is off by default (see the changelog)

**Preview**
- GitHub-flavoured Markdown: tables, task lists, strikethrough, autolinks and `> [!NOTE]` alerts
- YAML front matter
- Code highlighting in 43 languages, including Swift, Python, LaTeX, MATLAB and Julia
- KaTeX math, inline `$E=mc^2$` and display `$$ … $$`; prices such as `$5 and $10` stay plain text
- Incremental rendering: only the changed blocks rebuild, so there is no flicker and images don't reload
- Double-click a word in the preview to jump to its source: the editor selects that exact text and scrolls only if it has to, and the preview stays where it is

**Markdown cheat sheet**
- Help ▸ Markdown Cheat Sheet (`⌘/` on macOS, `F1` on Windows) opens a searchable reference in its own window: every syntax the preview renders, each with the source to copy and the rendered result next to it
- Search matches names in English and Chinese, and the syntax itself: type `| --- |`, `` ``` ``, `- [ ]` or `$$` to find tables, code blocks, task lists and math
- About 200 entries in twelve sections: text, blocks, lists, links and images, code, tables, **HTML tricks** (coloured text, centred images, collapsible sections, `&nbsp;` indents, `<kbd>`, ruby), **math** (a TeX symbol and layout reference with matrices, cases, alignment, colour and classic formulas), copy-ready **templates** (README, changelog, meeting notes, bug report, PR, ADR, API doc), **common pitfalls** (why `**“粗体”**文本` is not bold, why a list needs a blank line, why `<details>` with Markdown inside falls apart), what is not rendered yet, and MDEditor's own shortcuts for the platform you are on
- The test suite renders every example and checks the elements it promises, compiles every formula, and checks that every highlighted language exists
- The reference works offline and is the same page on both platforms

**Files and safety**
- Editor only, split and preview only views
- Print and PDF export
- Relative images resolve against the document's folder, and relative `.md` links open in MDEditor
- Changes that another program makes to the open file (an editor, a sync client, a script, an AI agent) show up within about a second. If you have unsaved edits of your own, MDEditor asks which version to keep
- The preview is sanitized with DOMPurify, so a `<script>` in a document never runs
- Links to executables are never launched: MDEditor only shows them in Finder or Explorer
- English and Simplified Chinese interface, following the system language

<p align="center">
  <img src="docs/images/macos-jump.png" alt="macOS window: the word fib is selected in the editor after being double-clicked in the preview" width="760">
</p>

<sub>macOS. Double-clicking `fib` in the code block on the right selected it in the editor on the left, which scrolled to centre that line. The preview did not move.</sub>

Not supported yet: Mermaid diagrams, footnotes and emoji shortcodes.

## Shortcuts

| Action | macOS | Windows |
| --- | --- | --- |
| Editor / Split / Preview | `⌘1` `⌘2` `⌘3` | `Ctrl+Shift+1` `2` `3` |
| Bold / Italic | `⌘B` `⌘I` | `Ctrl+B` `Ctrl+I` |
| Strikethrough | `⇧⌘X` | `Ctrl+Shift+X` |
| Inline code | `⌥⌘C` | `Ctrl+E` |
| Link | `⌘K` | `Ctrl+K` |
| Heading 1 / 2 / 3 | `⌥⌘1` `2` `3` | `Ctrl+1` `2` `3` |
| Quote | `⌘'` | `Ctrl+Shift+Q` |
| Bulleted list | `⇧⌘8` | `Ctrl+Shift+L` |
| Task list | `⌥⌘T` | `Ctrl+Shift+T` |
| Code block | `⌥⌘K` | `Ctrl+Shift+K` |
| Markdown cheat sheet | `⌘/` | `F1` |
| Find | `⌘F` | `Ctrl+F` |
| Replace | `⌥⌘F` | `Ctrl+H` |
| Print | `⌘P` | `Ctrl+P` |
| Zoom in / out / reset | `⌘+` `⌘-` `⌘0` | `Ctrl+=` `Ctrl+-` `Ctrl+0` |

## Build from source

The rendering libraries are checked in under `Resources/preview/vendor/`, so neither platform needs Node.

### macOS

Requires Xcode or the Command Line Tools.

```bash
./scripts/build.sh      # build/MDEditor.app
./scripts/make-dmg.sh   # build/MDEditor-<version>.dmg
./scripts/test.sh       # editing-command regression tests
```

### Windows

Requires the .NET 10 SDK and, for the installer, [Inno Setup 6](https://jrsoftware.org/isinfo.php). Run these from `windows/`:

```bash
./scripts/build.ps1
```

```bash
./scripts/publish.ps1
```

```bash
./scripts/make-installer.ps1
```

The installer is written to `windows/artifacts/`. More detail is in [`windows/README.md`](windows/README.md).

## How it works

```mermaid
flowchart LR
    M["macOS editor<br>Swift · NSTextView"] -->|Markdown + source line| P
    W["Windows editor<br>C# · RichEditBox"] -->|Markdown + source line| P
    P["Shared preview<br>Resources/preview<br>marked · DOMPurify · highlight.js · KaTeX"]
    P -->|scrolled to source line| M
    P -->|scrolled to source line| W
    P -.->|double-click: line and column| M
```

The two editors are separate native programs. The preview is one HTML page, hosted in WKWebView on macOS and WebView2 on Windows, so rendering is identical on both.

| Path | Contents |
| --- | --- |
| `Sources/MDEditor/` | macOS app |
| `windows/src/MDEditor.App/` | Windows app |
| `windows/src/MDEditor.Core/` | Windows editing logic, free of UI code and testable on any OS |
| `Resources/preview/` | Shared preview page and bundled libraries |
| `examples/sample.md` | A document that exercises every feature |

## Contributing

Issues and pull requests are welcome. Before sending a change to editing behaviour, please run the tests for the platform you touched: `./scripts/test.sh` on macOS, `dotnet test windows/tests/MDEditor.Core.Tests` for the Windows logic. The release process is in [docs/RELEASING.md](docs/RELEASING.md).

## License

[MIT](LICENSE) © 2026 JYe16. Bundled libraries keep their own licenses: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [the Windows notices](windows/THIRD_PARTY_NOTICES.md).
