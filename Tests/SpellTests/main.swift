// Headless tests for the spell checker's idea of what is prose in a Markdown document.
// Run with: ./scripts/test.sh
//
// Notation in the test strings:  «…»  marks text that must NOT be spell-checked (code, URLs, tags, math, front matter).
// Everything outside the marks is prose and must be checked.
import AppKit

var failures = 0
var passed = 0

/// Splits a marked-up string into the plain text and the ranges that were marked.
func parse(_ marked: String) -> (text: String, skipped: [NSRange]) {
    var text = ""
    var open: Int?
    var ranges: [NSRange] = []
    for ch in marked {
        if ch == "«" { open = (text as NSString).length }
        else if ch == "»", let start = open { ranges.append(NSRange(location: start, length: (text as NSString).length - start)); open = nil }
        else { text.append(ch) }
    }
    return (text, ranges)
}

/// A string showing what the scope skips, in the same notation.
func render(_ text: String, _ skipped: [NSRange]) -> String {
    let ns = text as NSString
    var out = ""
    var at = 0
    for r in skipped {
        out += ns.substring(with: NSRange(location: at, length: r.location - at)) + "«" + ns.substring(with: r) + "»"
        at = NSMaxRange(r)
    }
    return out + ns.substring(from: at)
}

func scope(_ name: String, _ marked: String) {
    let (text, want) = parse(marked)
    let got = SpellScope(text: text).skipped
    let ok = got == want
    if ok { passed += 1; print("  ok    \(name)") }
    else {
        failures += 1
        print("  FAIL  \(name)\n        got:  \(render(text, got).debugDescription)\n        want: \(marked.debugDescription)")
    }
}

func expect(_ name: String, _ got: Bool, _ want: Bool) {
    if got == want { passed += 1; print("  ok    \(name)") }
    else { failures += 1; print("  FAIL  \(name)\n        got \(got), want \(want)") }
}

print("What is skipped")
scope("plain prose is all checked", "Just a sentence, with a **bold** word and _emphasis_.")
scope("inline code", "Run «`git status`» now.")
scope("inline code with double backticks", "Use «``a ` b``» here.")
scope("fenced code, with its info string and fences", "Before\n\n«```swift\nlet x = 1\n```\n»\nAfter")
scope("tilde fence", "Before\n«~~~\ncode\n~~~\n»After")
scope("a longer closing fence closes", "«````\ncode\n`````\n»prose")
scope("a shorter fence inside does not close", "«````\n```\nstill code\n````\n»prose")
scope("a different fence character does not close", "«```\n~~~\nstill code\n```\n»prose")
scope("an unclosed fence runs to the end", "Intro\n«```\ncode to the end»")
scope("a fence inside a list item", "- item\n\n«  ```sh\n  ls\n  ```\n»- next")
scope("a fence inside a quote", "«> ```\n> code\n> ```\n»after")
scope("three backticks on one line are inline code, not a fence", "A «```code```» here\n\nstill prose")
scope("a fence that opens a list item", "«- ```text\n  notaword\n  ```\n»\nThis sentense is prose.")
scope("a fence after an ordered-list marker", "«1. ```swift\n   code\n   ```\n»after")
scope("a fence after quote and list markers", "«> - ```\n>   code\n>   ```\n»after")
scope("a row of dashes with spaces is not a fence", "- - -\n\nprose")
scope("a lone $$ in code does not reach the formula after it", "«```sh\necho $$\n```\n»\nProse sentense.\n\n«$$x$$»")
scope("a lone $$ in prose does not reach into code", "A $$ b\n\n«```\n$$\n```\n»\nafter")
scope("closed front matter", "«---\ntitle: A note\ntags: [a, b]\n---\n»\n# Heading")
scope("front matter that never closes is prose", "---\nnot front matter\n\nmore text")
scope("a horizontal rule later is not front matter", "Text\n\n---\n\nMore text")
scope("HTML tags, not what is between them", "Press «<kbd>»Ctrl«</kbd>» now.")
scope("tag attributes", "A «<a href=\"https://example.com\" title=\"x\">»link«</a>».")
scope("an angle-bracket URL and e-mail", "See «<https://example.com>» or «<me@example.org>».")
scope("HTML entities", "A«&nbsp;»B and C«&#9731;»D")
scope("link destination, not link text", "A [link text](«https://example.com/a \"A title\"») here")
scope("image destination, not alt text", "![alt text](«./img/a.png») done")
scope("reference definition: the label and address, not the title", "«[label]: https://example.com» \"Title\"\n\nProse")
scope("bare URLs", "Go to «https://example.com/path?q=1» or «www.example.com/x» please")
scope("bare e-mail address", "Mail «name.surname+tag@example.co.uk» today")
scope("inline math", "Euler: «$e^{i\\pi}+1=0$» holds")
scope("display math on one line", "«$$\\sum_i x_i$$»")
scope("display math over several lines", "Before\n\n«$$\n\\frac{a}{b}\n$$»\n\nAfter")
scope("prices are not math", "It costs $5 and $10 in total.")
scope("custom heading id", "## Install «{#install}»")
scope("front matter and a fence together", "«---\na: b\n---\n»Text\n\n«```\ncode\n```\n»")

print("Which flagged words are shown")
for (word, want) in [
    ("misspeled", true), ("don't", true), ("don\u{2019}t", true), ("well-known", true), ("naïve", true), ("Straße", true),
    ("readme.md", false), ("v1.3.0", false), ("user@example.com", false), ("snake_case", false), ("a/b", false), ("H2O", false),
    ("你好", false), ("日本語", false), ("", false),
] {
    expect("\"\(word)\" is \(want ? "" : "not ")an English-looking word", SpellScope.isEnglishLooking(word), want)
}

print("Asking whether a word is skipped")
do {
    let text = "Say `code` and read https://example.com now"
    let s = SpellScope(text: text)
    let ns = text as NSString
    expect("a word in prose is not skipped", s.skips(ns.range(of: "read")), false)
    expect("a word in code is skipped", s.skips(ns.range(of: "code")), true)
    expect("a word in a URL is skipped", s.skips(ns.range(of: "example")), true)
    expect("a word next to code is not skipped", s.skips(ns.range(of: "and")), false)
    expect("a word after the last skipped range is not skipped", s.skips(ns.range(of: "now")), false)
    expect("an empty text has nothing to skip", SpellScope(text: "").skips(NSRange(location: 0, length: 1)), false)
}

print("\n\(passed) passed, \(failures) failed")
exit(failures == 0 ? 0 : 1)
