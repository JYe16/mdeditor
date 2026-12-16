import AppKit

/// What the spell checker should leave alone in a Markdown document.
///
/// The system checker works on plain text, so left to itself it underlines `kbd` in `<kbd>`, the `frac` of `\frac`,
/// every word of a code block and the middle of a URL. This finds those parts (code, front matter, HTML tags, link
/// destinations, URLs, math) so the editor can drop the underline there, and says which of the words that remain are
/// not English words at all (file names, versions, identifiers).
struct SpellScope {

    /// Sorted, non-overlapping ranges that are not prose.
    private(set) var skipped: [NSRange] = []

    init(text: String) {
        let ns = text as NSString
        let full = NSRange(location: 0, length: ns.length)
        guard full.length > 0 else { return }

        let blocks = Self.blockRanges(in: ns, full: full)
        var found = blocks
        // Inline syntax is matched one stretch of prose at a time, never across a block: `$$` is the only pattern that
        // runs over several lines, and a lone `$$` in a code block (`echo $$`) must not pair up with the `$$` of a
        // formula further down and take the prose in between with it.
        for prose in Self.gaps(between: blocks, in: full) {
            for regex in Self.inlinePatterns {
                regex.enumerateMatches(in: text, options: [], range: prose) { match, _, _ in
                    guard let match else { return }
                    // A link keeps its text (prose) and loses its destination: that is capture group 1.
                    let range = regex === Self.linkDestination ? match.range(at: 1) : match.range
                    if range.location != NSNotFound, range.length > 0 { found.append(range) }
                }
            }
        }
        skipped = Self.merged(found)
    }

    /// True if `range` touches anything that is not prose.
    func skips(_ range: NSRange) -> Bool {
        // First skipped range that ends after the start of `range`.
        var lo = 0, hi = skipped.count
        while lo < hi {
            let mid = (lo + hi) / 2
            if NSMaxRange(skipped[mid]) <= range.location { lo = mid + 1 } else { hi = mid }
        }
        guard lo < skipped.count else { return false }
        return skipped[lo].location < NSMaxRange(range)
    }

    /// Whether a word the checker flagged is worth showing. The system checker reports `readme.md`, `v1.3.0` or
    /// `user@example.com` as single "words"; none of them is a spelling mistake.
    /// Only letters, apostrophes and hyphens are left, and at least one of the letters must be Latin.
    static func isEnglishLooking(_ word: String) -> Bool {
        var hasLatin = false
        for scalar in word.unicodeScalars {
            if scalar.properties.isAlphabetic {
                let v = scalar.value
                if v < 0x250 || (0x1E00...0x1EFF).contains(v) { hasLatin = true }
            } else if scalar == "'" || scalar == "\u{2019}" || scalar == "-" || scalar == "\u{2010}" {
                continue
            } else {
                return false
            }
        }
        return hasLatin
    }

    // MARK: - Blocks: front matter and fenced code

    /// The stretches of `full` that lie between the (sorted, non-overlapping) blocks.
    private static func gaps(between blocks: [NSRange], in full: NSRange) -> [NSRange] {
        var out: [NSRange] = []
        var at = 0
        for block in blocks {
            if block.location > at { out.append(NSRange(location: at, length: block.location - at)) }
            at = NSMaxRange(block)
        }
        if at < full.length { out.append(NSRange(location: at, length: full.length - at)) }
        return out
    }

    /// Skips what may stand in front of a fence on its line: indentation, quote markers (`>`) and list markers
    /// (`- `, `* `, `+ `, `1. `, `1) `), in any mix. A fence can open a list item: `- ```sh`.
    private static func fencePrefixEnd(_ ns: NSString, from start: Int, to end: Int) -> Int {
        func isBlank(_ c: unichar) -> Bool { c == 0x20 || c == 0x09 }
        func isDigit(_ c: unichar) -> Bool { c >= 0x30 && c <= 0x39 }
        var i = start
        while i < end {
            let c = ns.character(at: i)
            if isBlank(c) || c == 0x3E { i += 1; continue }
            if c == 0x2D || c == 0x2A || c == 0x2B, i + 1 < end, isBlank(ns.character(at: i + 1)) { i += 2; continue }
            if isDigit(c) {
                var j = i
                while j < end, isDigit(ns.character(at: j)) { j += 1 }
                if j - i <= 9, j + 1 < end, ns.character(at: j) == 0x2E || ns.character(at: j) == 0x29, isBlank(ns.character(at: j + 1)) {
                    i = j + 2
                    continue
                }
            }
            break
        }
        return i
    }

    private static func blockRanges(in ns: NSString, full: NSRange) -> [NSRange] {
        var ranges: [NSRange] = []
        var bodyStart = 0

        // YAML front matter at the very top, only if it is closed (the way the preview reads it).
        let firstLine = ns.lineRange(for: NSRange(location: 0, length: 0))
        if ns.substring(with: firstLine).trimmingCharacters(in: .whitespacesAndNewlines) == "---" {
            var location = NSMaxRange(firstLine)
            while location < full.length {
                let line = ns.lineRange(for: NSRange(location: location, length: 0))
                let text = ns.substring(with: line).trimmingCharacters(in: .whitespacesAndNewlines)
                location = NSMaxRange(line)
                if text == "---" || text == "..." {
                    ranges.append(NSRange(location: 0, length: location))
                    bodyStart = location
                    break
                }
            }
        }

        // Fenced code. A fence may sit inside a list item or a quote, or open a list item, so any indent, quote and
        // list markers are allowed before it.
        var fence: (char: unichar, length: Int, start: Int)?
        let body = NSRange(location: bodyStart, length: full.length - bodyStart)
        ns.enumerateSubstrings(in: body, options: [.byLines, .substringNotRequired]) { _, line, enclosing, _ in
            let end = NSMaxRange(line)
            var i = fencePrefixEnd(ns, from: line.location, to: end)
            let c: unichar = i < end ? ns.character(at: i) : 0
            var run = 0
            var j = i
            if c == 0x60 || c == 0x7E { while j < end, ns.character(at: j) == c { run += 1; j += 1 } }
            let rest = run > 0 ? ns.substring(with: NSRange(location: j, length: end - j)) : ""

            if let open = fence {
                if run >= open.length, c == open.char, rest.trimmingCharacters(in: .whitespaces).isEmpty {
                    ranges.append(NSRange(location: open.start, length: NSMaxRange(enclosing) - open.start))
                    fence = nil
                }
            } else if run >= 3, !(c == 0x60 && rest.contains("`")) {   // ```code``` on one line is inline code
                fence = (c, run, line.location)
            }
        }
        if let open = fence { ranges.append(NSRange(location: open.start, length: full.length - open.start)) }   // unclosed: to the end
        return ranges
    }

    // MARK: - Inline syntax

    private static func re(_ pattern: String, _ options: NSRegularExpression.Options = []) -> NSRegularExpression {
        // The patterns are literals in this file: a failure is a programming error.
        // swiftlint:disable:next force_try
        try! NSRegularExpression(pattern: pattern, options: options)
    }

    private static let linkDestination = re("\\]\\(([^)\\n]*)\\)")

    private static let inlinePatterns: [NSRegularExpression] = [
        re("(`+)(?!`)[^\\n]*?[^`\\n](\\1)(?!`)|`[^`\\n]`"),                      // `code`
        re("\\$\\$[\\s\\S]+?\\$\\$"),                                              // $$ display math $$ (several lines allowed)
        re("(?<![\\\\$])\\$(?![\\s$])[^$\\n]*?(?<![\\s\\\\])\\$(?!\\d)"),         // $inline math$, but not "$5 and $10"
        re("</?[A-Za-z][^>\\n]*>"),                                                // <kbd>, <a href="…">, <https://…>, <me@x.org>
        re("&(?:#[0-9]+|#[xX][0-9A-Fa-f]+|[A-Za-z][A-Za-z0-9]*);"),                // &nbsp; &#9731;
        linkDestination,                                                           // [text](destination "title")
        re("^[ \\t]{0,3}\\[[^\\]\\n]+\\]:[ \\t]*\\S+", .anchorsMatchLines),        // [label]: destination
        re("(?:https?|ftp)://[^\\s<>\\]\"]+|\\bwww\\.[^\\s<>\\]\"]+"),             // bare URLs
        re("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}"),                     // bare e-mail addresses
        re("\\{[#.][^}\\n]*\\}"),                                                  // {#custom-id} {.class}
    ]

    private static func merged(_ ranges: [NSRange]) -> [NSRange] {
        var out: [NSRange] = []
        for r in ranges.sorted(by: { $0.location < $1.location }) {
            if let last = out.last, r.location <= NSMaxRange(last) {
                out[out.count - 1] = NSRange(location: last.location, length: max(NSMaxRange(last), NSMaxRange(r)) - last.location)
            } else {
                out.append(r)
            }
        }
        return out
    }
}

/// The spell-checking switch and the language it uses.
enum SpellSettings {
    /// The UserDefaults key, shared with the menu item and the document views (`@AppStorage`).
    static let key = "spellCheck"

    /// On unless the user turned it off.
    static var enabled: Bool {
        get { UserDefaults.standard.object(forKey: key) as? Bool ?? true }
        set { UserDefaults.standard.set(newValue, forKey: key) }
    }

    /// Spell-check in English, whatever the system's "automatic by language" detection would pick for a paragraph that
    /// mixes Chinese and English. If the system's own language is already an English one (say British English, chosen
    /// in the Spelling panel) that choice is kept.
    static func useEnglish(_ checker: NSSpellChecker = .shared) {
        checker.automaticallyIdentifiesLanguages = false
        guard !checker.language().hasPrefix("en") else { return }
        let preferred = checker.userPreferredLanguages.first { $0.hasPrefix("en") } ?? "en"
        if !checker.setLanguage(preferred) { _ = checker.setLanguage("en") }
    }
}
