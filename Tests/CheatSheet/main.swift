// Headless tests for the Markdown cheat sheet (Resources/preview/cheatsheet-*.js).
// Run with: ./scripts/test.sh
//
// The cheat sheet is a web page shared by the macOS and Windows apps, so its content and search are plain
// JavaScript. This runs that JavaScript under JavaScriptCore (no browser needed) together with the bundled
// marked and highlight.js, then Tests/CheatSheet/check.js, which holds the actual checks.
import Foundation
import JavaScriptCore

guard CommandLine.arguments.count > 1 else {
    print("usage: cheatsheet-tests <repository root>")
    exit(2)
}
let root = CommandLine.arguments[1]
let preview = root + "/Resources/preview"

var passed = 0
var failures = 0

let context = JSContext()!
context.exceptionHandler = { _, exception in
    print("  JS error: \(exception?.toString() ?? "?")")
    failures += 1
}
context.evaluateScript("var window = this, self = this;")

let report: @convention(block) (String, Bool, String) -> Void = { name, ok, detail in
    if ok {
        passed += 1
        print("  ok    \(name)")
    } else {
        failures += 1
        print("  FAIL  \(name)\n        \(detail.replacingOccurrences(of: "\n", with: "\n        "))")
    }
}
context.setObject(report, forKeyedSubscript: "__report" as NSString)
context.evaluateScript("""
function test(name, fn) {
  try { fn(); __report(name, true, ''); }
  catch (e) { __report(name, false, String(e && e.message || e)); }
}
""")

func load(_ path: String) {
    guard let source = try? String(contentsOfFile: path, encoding: .utf8) else {
        print("  FAIL  cannot read \(path)")
        failures += 1
        return
    }
    context.evaluateScript(source, withSourceURL: URL(fileURLWithPath: path))
}

for file in ["marked.umd.js", "highlight.min.js", "hljs-latex.min.js", "hljs-matlab.min.js", "hljs-julia.min.js",
             "hljs-dockerfile.min.js", "hljs-lua.min.js", "hljs-haskell.min.js", "hljs-scala.min.js", "hljs-nginx.min.js"] {
    load(preview + "/vendor/" + file)
}
load(preview + "/vendor/katex/katex.min.js")
load(preview + "/cheatsheet-data.js")
load(preview + "/cheatsheet-search.js")

// Render the way the page does, apart from the DOM-only steps (sanitizing, KaTeX, alerts). The page, like the preview,
// renders one block at a time (cheatsheet.js renderBlocks); the math extensions below mirror cheatsheet.js and app.js.
context.evaluateScript("""
var __esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
var __mathBlock = {
  name: 'mathBlock', level: 'block',
  start(src) { const m = /(?:^|\\n) {0,3}\\$\\$/.exec(src); return m ? m.index + (m[0].startsWith('\\n') ? 1 : 0) : undefined; },
  tokenizer(src) {
    const m = /^ {0,3}\\$\\$[ \\t]*\\n?([\\s\\S]+?)\\n?[ \\t]*\\$\\$[ \\t]*(?:\\n|$)/.exec(src);
    if (m && m[1].trim()) return { type: 'mathBlock', raw: m[0], text: m[1].trim() };
    return undefined;
  },
  renderer(t) { return '<div class="math-display" data-tex="' + __esc(t.text) + '">' + __esc(t.text) + '</div>\\n'; },
};
var __mathInline = {
  name: 'mathInline', level: 'inline',
  start(src) { const i = src.indexOf('$'); return i < 0 ? undefined : i; },
  tokenizer(src) {
    let m = /^\\$\\$([^\\n]+?)\\$\\$/.exec(src);
    if (m) return { type: 'mathInline', raw: m[0], text: m[1].trim(), display: true };
    m = /^\\$(?!\\s)((?:\\\\.|[^\\\\$\\n])+?)(?<!\\s)\\$(?!\\d)/.exec(src);
    if (m) return { type: 'mathInline', raw: m[0], text: m[1], display: false };
    return undefined;
  },
  renderer(t) {
    const tag = t.display ? 'div' : 'span';
    return '<' + tag + ' class="' + (t.display ? 'math-display' : 'math-inline') + '" data-tex="' + __esc(t.text) + '">' + __esc(t.text) + '</' + tag + '>';
  },
};
var __parser = new marked.Marked();
__parser.use({ gfm: true, breaks: false, extensions: [__mathBlock, __mathInline], renderer: { code({ text, lang }) {
  const l = ((lang || '').match(/^\\S*/) || [''])[0].toLowerCase();
  let body = __esc(text).replace(/&quot;/g, '"');
  if (l && hljs.getLanguage(l)) body = hljs.highlight(text, { language: l, ignoreIllegals: true }).value;
  return '<pre><code class="hljs' + (l ? ' language-' + l : '') + '">' + body + '</code></pre>\\n';
} } });
function render(md) {
  const body = md.replace(/^---\\n[\\s\\S]*?\\n---\\n/, '');
  return __parser.lexer(body).filter((t) => t.type !== 'space').map((t) => __parser.parser([t])).join('');
}
""")

print("Cheat sheet")
load(root + "/Tests/CheatSheet/check.js")

print("\n\(passed) passed, \(failures) failed")
exit(failures == 0 ? 0 : 1)
