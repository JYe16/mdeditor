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
load(preview + "/cheatsheet-data.js")
load(preview + "/cheatsheet-search.js")

// Render the way the page does, apart from the DOM-only steps (sanitizing, KaTeX, alerts).
context.evaluateScript("""
var __parser = new marked.Marked();
__parser.use({ gfm: true, breaks: false, renderer: { code({ text, lang }) {
  const l = ((lang || '').match(/^\\S*/) || [''])[0].toLowerCase();
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let body = esc(text);
  if (l && hljs.getLanguage(l)) body = hljs.highlight(text, { language: l, ignoreIllegals: true }).value;
  return '<pre><code class="hljs' + (l ? ' language-' + l : '') + '">' + body + '</code></pre>\\n';
} } });
function render(md) { return __parser.parse(md.replace(/^---\\n[\\s\\S]*?\\n---\\n/, '')); }
""")

print("Cheat sheet")
load(root + "/Tests/CheatSheet/check.js")

print("\n\(passed) passed, \(failures) failed")
exit(failures == 0 ? 0 : 1)
