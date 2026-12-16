// Checks for the cheat sheet content and search (Resources/preview/cheatsheet-*.js).
// Run with ./scripts/test.sh; main.swift loads the page's scripts into JavaScriptCore and then this file.
// `test(name, fn)` is provided by the runner; throw (or call fail) to fail a check.

const fail = (msg) => { throw new Error(msg); };
const eq = (got, want, what) => {
  const a = JSON.stringify(got), b = JSON.stringify(want);
  if (a !== b) fail(`${what || 'value'}: got ${a}, want ${b}`);
};

const LANGS = ['en', 'zh'];
const sections = CHEATSHEET_DATA.sections;
const items = sections.flatMap((s) => s.items.map((item) => ({ section: s, item })));
const byId = Object.fromEntries(items.map(({ item }) => [item.id, item]));

// An entry's Markdown in one language (the templates are written in each language, everything else is shared).
const mdOf = (item, lang) => (item.md && typeof item.md === 'object' ? item.md[lang] : item.md);
const sourcesOf = (item) => (item.md ? LANGS.map((l) => mdOf(item, l)) : []);
const textOf = (html) => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const count = (html, re) => (html.match(re) || []).length;

// ---------------------------------------------------------------------------- content

test('content: sections have ids and both titles', () => {
  const ids = new Set();
  for (const s of sections) {
    if (!s.id || ids.has(s.id)) fail(`bad or duplicate section id ${s.id}`);
    ids.add(s.id);
    if (!s.title.en || !s.title.zh) fail(`section ${s.id} needs en and zh titles`);
    if (s.short && (!s.short.en || !s.short.zh)) fail(`section ${s.id} short needs en and zh`);
    if (!s.items.length) fail(`section ${s.id} is empty`);
  }
});

test('content: entry ids are unique', () => {
  const seen = new Set();
  for (const { item } of items) {
    if (!item.id || seen.has(item.id)) fail(`bad or duplicate id ${item.id}`);
    seen.add(item.id);
  }
});

test('content: every entry is bilingual', () => {
  for (const { item } of items) {
    if (!item.title || !item.title.en || !item.title.zh) fail(`${item.id}: title needs en and zh`);
    if (item.note && (!item.note.en || !item.note.zh)) fail(`${item.id}: note needs en and zh`);
  }
});

test('content: types and support levels are known, and each type has what it needs', () => {
  const types = ['syntax', 'shortcut', 'tip', 'languages'];
  const supports = ['core', 'gfm', 'ext', 'html', 'none'];
  for (const { item } of items) {
    const type = item.type || 'syntax';
    if (!types.includes(type)) fail(`${item.id}: unknown type ${type}`);
    if (item.support && !supports.includes(item.support)) fail(`${item.id}: unknown support ${item.support}`);
    if (type === 'syntax') {
      for (const lang of LANGS) {
        const md = mdOf(item, lang);
        if (typeof md !== 'string' || !md.trim()) fail(`${item.id}: syntax entries need md (${lang})`);
      }
    }
    if (type === 'shortcut' && !(item.keys && item.keys.mac && item.keys.win)) fail(`${item.id}: shortcuts need mac and win keys`);
    if (type !== 'syntax' && item.support) fail(`${item.id}: only syntax entries have a support level`);
    if (type !== 'syntax' && item.md && typeof item.md !== 'string') fail(`${item.id}: only syntax entries have two-language md`);
  }
});

test('content: examples written in two languages really differ, and each has its own language in it', () => {
  const two = items.filter(({ item }) => item.md && typeof item.md === 'object');
  if (two.length < 10) fail(`expected the templates to be bilingual, found ${two.length}`);
  for (const { item } of two) {
    if (item.md.en === item.md.zh) fail(`${item.id}: en and zh md are identical`);
    if (!/[一-鿿]/.test(item.md.zh)) fail(`${item.id}: the zh example has no Chinese in it`);
  }
});

test('content: everything searchable carries keywords (shortcuts are found by their keys)', () => {
  for (const { item } of items) {
    if (item.type === 'shortcut') continue;
    if (!item.kw || item.kw.trim().split(/\s+/).length < 3) fail(`${item.id}: needs at least three keywords`);
  }
});

test('content: Windows shortcuts use + and never the Mac symbols; Mac shortcuts never spell out Ctrl', () => {
  for (const { item } of items.filter((x) => x.item.keys)) {
    if (/[⌘⌥⇧⌃]/.test(item.keys.win)) fail(`${item.id}: Mac symbol in Windows keys`);
    if (/ctrl|alt\+/i.test(item.keys.mac)) fail(`${item.id}: Windows spelling in Mac keys`);
  }
});

test('content: the shortcut list matches the real menus', () => {
  // Source of truth: Sources/MDEditor/MDEditorApp.swift (macOS) and windows/src/MDEditor.App/Commands.cs. The standard
  // File and Edit items come from the system on macOS and from the key table in Commands.cs on Windows.
  const want = {
    'key-bold': ['⌘B', 'Ctrl+B'], 'key-italic': ['⌘I', 'Ctrl+I'], 'key-strike': ['⇧⌘X', 'Ctrl+Shift+X'],
    'key-code': ['⌥⌘C', 'Ctrl+E'], 'key-link': ['⌘K', 'Ctrl+K'],
    'key-h1': ['⌥⌘1', 'Ctrl+1'], 'key-h2': ['⌥⌘2', 'Ctrl+2'], 'key-h3': ['⌥⌘3', 'Ctrl+3'],
    'key-quote': ["⌘'", 'Ctrl+Shift+Q'], 'key-bullet': ['⇧⌘8', 'Ctrl+Shift+L'],
    'key-task': ['⌥⌘T', 'Ctrl+Shift+T'], 'key-codeblock': ['⌥⌘K', 'Ctrl+Shift+K'],
    'key-view-editor': ['⌘1', 'Ctrl+Shift+1'], 'key-view-split': ['⌘2', 'Ctrl+Shift+2'], 'key-view-preview': ['⌘3', 'Ctrl+Shift+3'],
    'key-find': ['⌘F', 'Ctrl+F'], 'key-replace': ['⌥⌘F', 'Ctrl+H'], 'key-find-next': ['⌘G', 'F3'], 'key-find-prev': ['⇧⌘G', 'Shift+F3'],
    'key-zoom-in': ['⌘+', 'Ctrl+='], 'key-zoom-out': ['⌘-', 'Ctrl+-'], 'key-zoom-reset': ['⌘0', 'Ctrl+0'],
    'key-print': ['⌘P', 'Ctrl+P'], 'key-cheatsheet': ['⌘/', 'F1'],
    'key-new': ['⌘N', 'Ctrl+N'], 'key-open': ['⌘O', 'Ctrl+O'], 'key-save': ['⌘S', 'Ctrl+S'], 'key-close': ['⌘W', 'Ctrl+W'],
    'key-undo': ['⌘Z', 'Ctrl+Z'], 'key-redo': ['⇧⌘Z', 'Ctrl+Y / Ctrl+Shift+Z'],
    'key-cut': ['⌘X', 'Ctrl+X'], 'key-copy': ['⌘C', 'Ctrl+C'], 'key-paste': ['⌘V', 'Ctrl+V'], 'key-select-all': ['⌘A', 'Ctrl+A'],
  };
  for (const [id, [mac, win]] of Object.entries(want)) {
    if (!byId[id]) fail(`missing ${id}`);
    eq([byId[id].keys.mac, byId[id].keys.win], [mac, win], id);
  }
  const listed = items.filter(({ item }) => item.type === 'shortcut').map(({ item }) => item.id).sort();
  eq(listed, Object.keys(want).sort(), 'every shortcut on the sheet is checked above');
});

// ---------------------------------------------------------------------------- examples really render the way the sheet claims

test('render: every renderable example parses, in both languages, without a render error', () => {
  for (const { item } of items) {
    if (item.support === 'none') continue;
    for (const md of sourcesOf(item)) {
      const html = render(md);
      if (typeof html !== 'string') fail(`${item.id}: parse did not return a string`);
      if (/render-error/.test(html)) fail(`${item.id}: render error\n${html}`);
    }
  }
});

test('render: examples produce the elements they promise', () => {
  const expect = {
    // text
    'heading': /<h1[^>]*>Heading 1<\/h1>[\s\S]*<h6/, 'heading-setext': /<h1[\s\S]*<h2/,
    'italic': /<em>italic<\/em>/, 'bold': /<strong>bold<\/strong>/, 'bold-italic': /<strong><em>bold italic<\/em><\/strong>/,
    'emphasis-nested': /<em>italic with <strong>bold<\/strong> inside<\/em>[\s\S]*<strong>bold with <em>italic<\/em> inside<\/strong>[\s\S]*<del><strong>bold and struck out<\/strong><\/del>[\s\S]*<a href="https:\/\/example.com"><strong>bold link<\/strong><\/a>[\s\S]*<a href="https:\/\/example.com"><code>code link<\/code><\/a>/,
    'emphasis-words': /^(?![\s\S]*<em>)[\s\S]*snake_case_name stays[\s\S]*un<strong>believ<\/strong>able[\s\S]*2\*3\*4/,
    'strike': /<del>strikethrough<\/del>[\s\S]*<del>strikethrough<\/del>/, 'inline-code': /<code>git status<\/code>/,
    'escape': /^(?![\s\S]*<(em|h1|ol)>)[\s\S]*\*not italic\*/,
    'escape-chars': /^(?![\s\S]*<(em|h1|ol|ul|blockquote|a)\b)[\s\S]*\\ ` \* _ \{ \} \[ \] \( \) &lt; &gt; # \+ - \. ! \| ~ \$[\s\S]*C:\\temp\\notes/,
    'symbols': /✅ Done[\s\S]*→ ← ↑ ↓[\s\S]*🚀 🐛 🎉 👍/,
    'hr': /<hr>/, 'line-break': /<br>/, 'paragraph': /<p>This is a paragraph\.<\/p>\s*<p>/,
    'comment': /^<!-- This comment is not shown -->\s*$/,
    'front-matter': /Content starts here/,
    'html-inline': /<kbd>Ctrl<\/kbd>[\s\S]*<sub>2<\/sub>[\s\S]*<sup>2<\/sup>[\s\S]*<mark>highlighted<\/mark>/,
    // blocks
    'blockquote': /<blockquote>[\s\S]*<blockquote>/,
    'blockquote-rich': /<blockquote>[\s\S]*<h2[^>]*>A heading inside a quote<\/h2>[\s\S]*<ul>[\s\S]*<code class="hljs language-js">[\s\S]*<em>Author<\/em>[\s\S]*<\/blockquote>/,
    'alerts-rich': /<blockquote>\s*<p>\[!WARNING\][\s\S]*<ul>[\s\S]*<code class="hljs language-bash">/,
    'alerts': (html) => ['note', 'tip', 'important', 'warning', 'caution'].every((k) => new RegExp(`<blockquote>\\s*<p>\\[!${k.toUpperCase()}\\]`).test(html)),
    'details': /^<details>\s*<summary>Click to expand<\/summary>[\s\S]*<b>HTML<\/b>[\s\S]*<\/details>\s*$/,
    'details-open': /<details open>[\s\S]*<li>Item one<\/li>[\s\S]*<\/details>/,
    // lists
    'ul': /<ul>[\s\S]*<ul>/, 'ol': /<ol>/, 'nested-list': /<ol>[\s\S]*<ul>[\s\S]*<ol>/,
    'ol-start': /<ol start="5">[\s\S]*<p>A paragraph in between\.<\/p>[\s\S]*<ol>[\s\S]*A parenthesis works/,
    'list-paragraphs': /<li><p>First item, first paragraph\.<\/p>\s*<p>Second paragraph of the same item/,
    'list-blocks': /<ol>[\s\S]*<code class="hljs language-bash">[\s\S]*<blockquote>[\s\S]*<\/ol>/,
    'list-loose': /<li><p>A blank line between items<\/p>/,
    'list-break': /<\/ul>\s*<!-- -->\s*<ul>/,
    'task-list': /<input[^>]*type="checkbox"[^>]*>/,
    'task-nested': /<ul>[\s\S]*<ul>[\s\S]*Plan 1\.3/,
    // links and images
    'link': /<a href="https:\/\/github.com\/JYe16\/mdeditor">MDEditor<\/a>/,
    'relative-link': /<a href="\.\/notes\/meeting\.md">Meeting notes<\/a>[\s\S]*<a href="docs\/spec\.pdf">Spec<\/a>/,
    'link-title': /title="Shown on hover"/,
    'link-forms': /title="Shown on hover"[\s\S]*title="Shown on hover"[\s\S]*href="https:\/\/example.com\/my%20file.pdf"[\s\S]*href="https:\/\/en.wikipedia.org\/wiki\/Foo_\(bar\)"/,
    'link-formatted': /<a href="https:\/\/example.com"><strong>bold link<\/strong><\/a>[\s\S]*<a href="https:\/\/example.com"><code>code link<\/code><\/a>[\s\S]*<em>italic<\/em>/,
    'link-ref': /href="https:\/\/spec.commonmark.org\/"[\s\S]*href="https:\/\/github.github.com\/gfm\/"/,
    'link-ref-short': /<a href="https:\/\/github.com\/JYe16\/mdeditor">MDEditor<\/a>[\s\S]*<a href="https:\/\/github.com" title="The home page">github<\/a>/,
    'autolink': /href="https:\/\/example.com"[\s\S]*href="https:\/\/example.com"[\s\S]*href="http:\/\/www.example.com"[\s\S]*mailto:name@example.com/,
    'link-mail': /href="mailto:name@example.com"[\s\S]*href="mailto:name@example.com\?subject=Hello%20there"[\s\S]*href="tel:\+15551234567"/,
    'anchor': /href="#install"[\s\S]*href="#%E5%AE%89%E8%A3%85"[\s\S]*<h2[^>]*>Install<\/h2>[\s\S]*<h2[^>]*>安装<\/h2>/,
    'link-custom-anchor': /<a id="my-spot"><\/a>[\s\S]*href="#my-spot"/,
    'link-spaces': (html) => count(html, /href="\.\/my%20notes\/meeting%201\.md"/g) === 2,
    'image': /<img[^>]*alt="Alt text"/, 'image-link': /<a href="https:\/\/example.com"><img/,
    'image-ref': /<img src="\.\/images\/logo\.png" alt="Logo" title="Optional title">/,
    'image-data': /<img src="data:image\/png;base64,[A-Za-z0-9+\/=]+" alt="Red dot">/,
    'image-badges': /<a href="https:\/\/example.com"><img src="https:\/\/img.shields.io\/badge\/build-passing-brightgreen"[\s\S]*license-MIT-blue/,
    'image-size': /<img src="\.\/images\/logo\.png" width="120"/,
    // code
    'code-block': /<code class="hljs language-js">/, 'code-block-nested': /language-md/,
    'code-tilde': /<code class="hljs language-python">/,
    'code-info': (html) => /<code class="hljs language-js">/.test(html) && !/\{1,3\}|title=/.test(html),
    'code-plain': /<code class="hljs language-text">Plain text, shown as it is\.<\/code>[\s\S]*<code class="hljs">No language: also plain\.<\/code>/,
    'code-indented': /<pre><code class="hljs">four spaces make\na code block/, 'code-diff': /language-diff/,
    'code-names': (html) => count(html, /<tr>/g) === 28,
    'code-sample-web': (html) => ['html', 'css', 'ts', 'json'].every((l) => html.includes(`language-${l}">`)),
    'code-sample-script': (html) => ['bash', 'python', 'sql', 'yaml'].every((l) => html.includes(`language-${l}">`)),
    'code-sample-app': (html) => ['swift', 'csharp', 'go', 'rust'].every((l) => html.includes(`language-${l}">`)),
    // tables
    'table': /<table>[\s\S]*<th>Name<\/th>/, 'table-align': /text-align:\s*center|align="center"/,
    'table-minimal': /<th>Name<\/th>\s*<th>Role<\/th>[\s\S]*<td>Ada<\/td>/,
    'table-inline': /<code>a \| b<\/code>[\s\S]*<strong>bold<\/strong>/,
    'table-content': /<a href="https:\/\/example.com">MDEditor<\/a>[\s\S]*<code>x = 1<\/code>[\s\S]*<img[\s\S]*data-tex="x\^2"/,
    'table-multiline': /First line<br>second line[\s\S]*• one<br>• two/,
    'table-matrix': /align="center">Free[\s\S]*✅[\s\S]*❌/,
    'table-html': /^<table>\s*<tr><th colspan="2">Merged header<\/th><\/tr>[\s\S]*<td rowspan="2">Tall cell<\/td>[\s\S]*<\/table>\s*$/,
    // HTML tricks
    'html-color': /<span style="color:red">Red text<\/span>[\s\S]*<span style="color:red"><strong>Bold and red<\/strong><\/span>[\s\S]*<font color="red">red, with a font tag<\/font>/,
    'html-background': /background-color:yellow[\s\S]*background:#ffe08a[\s\S]*<mark>The mark tag<\/mark>/,
    'html-font': /font-size:24px[\s\S]*font-size:0\.8em[\s\S]*font-family:Georgia,serif[\s\S]*font-family:monospace[\s\S]*opacity:\.5/,
    'html-underline': /<u>Underlined<\/u>[\s\S]*<ins>Inserted<\/ins>[\s\S]*<del>deleted<\/del>[\s\S]*<s>struck out<\/s>[\s\S]*underline wavy red[\s\S]*overline/,
    'html-align': /<p align="center">Centered<\/p>[\s\S]*<p align="right">Right aligned<\/p>[\s\S]*<div style="text-align:center">[\s\S]*<center>/,
    'html-align-image': /<p align="center"><img src="\.\/images\/logo\.png" width="96" alt="Logo"><\/p>[\s\S]*align="right" alt="Logo">Text flows/,
    'html-figure': /^<figure>[\s\S]*<img [^>]*>\s*<figcaption>Figure 1\. The architecture<\/figcaption>\s*<\/figure>\s*$/,
    'html-spaces': /Non&nbsp;breaking&nbsp;words[\s\S]*a&nbsp;&nbsp;&nbsp;&nbsp;b[\s\S]*&emsp;&emsp;Two em spaces[\s\S]*<p>&nbsp;<\/p>/,
    'html-entities': /&copy; &reg; &trade; &hellip; &mdash; &ndash; &rarr; &larr; &hearts; &times; &deg; &frac12;[\s\S]*☃ ✓ &lt;tag&gt; &amp;/,
    'html-sub-sup': /H<sub>2<\/sub>O and CO<sub>2<\/sub>[\s\S]*mc<sup>2<\/sup>, 1<sup>st<\/sup>, 2<sup>nd<\/sup>[\s\S]*x<sub>i<\/sub><sup>2<\/sup>/,
    'html-kbd': (html) => count(html, /<kbd>/g) === 5,
    'html-abbr': /<abbr title="HyperText Markup Language">HTML<\/abbr>[\s\S]*<span title="Shown on hover">/,
    'html-ruby': /<ruby>汉<rp>\(<\/rp><rt>hàn<\/rt><rp>\)<\/rp><\/ruby>[\s\S]*<ruby>漢字<rt>かんじ<\/rt><\/ruby>/,
    'html-inline-tags': /<q>a short quote<\/q>[\s\S]*<cite>A Book Title<\/cite>[\s\S]*<dfn>a defined term<\/dfn>[\s\S]*<samp>program output<\/samp>[\s\S]*<var>x<\/var>[\s\S]*<small>fine print<\/small>[\s\S]*<bdo dir="rtl">abc<\/bdo>/,
    'html-dl': /^<dl>\s*<dt>Term<\/dt>\s*<dd>Its definition<\/dd>[\s\S]*<\/dl>\s*$/,
    'html-ol-types': /<ol type="a" start="3">[\s\S]*<ol type="I">[\s\S]*<ol reversed>/,
    'html-progress': /<progress value="70" max="100">70%<\/progress>[\s\S]*<meter value="0.6">60%<\/meter>/,
    'html-box': /border-left:4px solid #d29922[\s\S]*border:1px solid #0969da/,
    'html-svg': /<svg [^>]*>[\s\S]*<rect [^>]*\/>[\s\S]*<text [^>]*>SVG<\/text><\/svg>/,
    // templates, in both languages
    'tpl-readme': /<h1[^>]*>[\s\S]*<ul>[\s\S]*language-bash[\s\S]*<a href="LICENSE">MIT<\/a>/,
    'tpl-readme-header': /<h1 align="center">[\s\S]*<p align="center">[\s\S]*<br>[\s\S]*<p align="center"><a href=/,
    'tpl-changelog': /<h1[^>]*>[\s\S]*<h2[^>]*>\[1\.2\.0\] - 2026-12-15<\/h2>[\s\S]*<h3[^>]*>[\s\S]*<ul>/,
    'tpl-meeting': /<ol>[\s\S]*<ul>[\s\S]*<input[^>]*type="checkbox"[\s\S]*<blockquote>/,
    'tpl-daily': /<ul>[\s\S]*type="checkbox"[\s\S]*<blockquote>/,
    'tpl-bug': /<ol>[\s\S]*<table>[\s\S]*<ul>[\s\S]*language-text/,
    'tpl-pr': /<ul>[\s\S]*type="checkbox"[\s\S]*Closes #123/,
    'tpl-adr': /<h1[^>]*>[\s\S]*<ul>[\s\S]*<strong>[\s\S]*<h2/,
    'tpl-api': /<table>[\s\S]*<code>id<\/code>[\s\S]*language-bash[\s\S]*language-json[\s\S]*<table>/,
    'tpl-compare': /<table>[\s\S]*<strong>[\s\S]*<\/strong>/,
    'tpl-blog': /<h1[^>]*>[\s\S]*<h2/,
    'tpl-faq': (html) => count(html, /<details>/g) === 2 && count(html, /<summary>/g) === 2 && count(html, /<\/details>/g) === 2,
    // pitfalls
    'pit-cjk-emphasis': /\*\*“粗体”\*\*文本[\s\S]*<strong>“粗体”<\/strong>[\s\S]*<b>“粗体”<\/b>文本[\s\S]*<em>斜体<\/em>文字[\s\S]*_斜体_文字不行/,
    'pit-list-after-text': /<p>Intro text\s*3\. Not a list[\s\S]*<ol start="3">/,
    'pit-nested-indent': /<\/ol>\s*<ul>[\s\S]*two spaces[\s\S]*<li>Parent<ul>/,
    'pit-angle-brackets': /<code>&lt;your-name&gt;<\/code>[\s\S]*&lt;your-name&gt;\./,
    'pit-html-markdown': /<div>\s*\*\*Not bold[\s\S]*<p><strong>Bold, but outside the div[\s\S]*<div><b>Bold<\/b> inside/,
    'pit-tilde-sub': /H<del>2<\/del>O strikes[\s\S]*H<sub>2<\/sub>O is[\s\S]*x\^2\^ stays/,
    'pit-heading-space': /<p>#NoSpace stays plain text\.<\/p>[\s\S]*<h1[^>]*>With a space/,
    'pit-emphasis-spaces': /\*\* not bold \*\* and \* not italic \*[\s\S]*<strong>bold<\/strong> and <em>italic<\/em>/,
    'pit-unclosed-fence': (html) => count(html, /<pre>/g) === 1 && !/<p>/.test(html) && /Everything/.test(html),
    // math: how many formulas each renders (the formulas themselves are compiled in the next test)
    'math-inline': (html) => count(html, /class="math-inline"/g) === 1,
    'math-block': (html) => count(html, /class="math-display"/g) === 1,
    'math-fractions': (html) => count(html, /class="math-inline"/g) === 6,
    'math-greek': (html) => count(html, /class="math-inline"/g) === 29,
    'math-greek-upper': (html) => count(html, /class="math-inline"/g) === 11,
    'math-matrices': (html) => count(html, /class="math-display"/g) === 2,
    'math-cases': (html) => count(html, /class="math-display"/g) === 2,
    'math-formulas-classic': (html) => count(html, /class="math-display"/g) === 8,
    'math-formulas-ml': (html) => count(html, /class="math-display"/g) === 6,
    'math-macros': (html) => count(html, /class="math-display"/g) === 1 && /\\newcommand/.test(html),
  };
  for (const [id, re] of Object.entries(expect)) {
    if (!byId[id]) fail(`no entry ${id}`);
    for (const md of sourcesOf(byId[id])) {
      const html = render(md);
      const ok = typeof re === 'function' ? re(html) : re.test(html);
      if (!ok) fail(`${id}: ${re} does not match\n${html}`);
    }
  }
  // Every renderable entry that is not in the table above would go unchecked: make that a decision, not an accident.
  // The Math section is covered formula by formula in the next test.
  const unchecked = items.filter(({ section, item }) => item.type !== 'shortcut' && item.type !== 'tip' && item.type !== 'languages'
    && item.support !== 'none' && section.id !== 'math' && !(item.id in expect)).map(({ item }) => item.id);
  eq(unchecked, [], 'entries with no check of what they render (add one to the table above)');
});

test('render: syntax marked "not rendered" really is not rendered', () => {
  const none = items.filter(({ item }) => item.support === 'none').map(({ item }) => item.id);
  eq(none.sort(), [
    'abbr-md', 'definition-list', 'emoji', 'footnote', 'heading-custom-id', 'highlight-mark', 'html-blocked', 'math-chem',
    'math-fence', 'math-label', 'math-latex-delims', 'mermaid', 'toc',
  ], 'unsupported entries');
  for (const id of none) {
    const html = render(byId[id].md);
    if (/<dl|<dd|<mark|<sup|<abbr|class="footnote|<img|<table|<svg/.test(html)) fail(`${id} renders into something: ${html}`);
  }
  if (!/\[\^1\]/.test(render(byId.footnote.md))) fail('footnote marker should stay as text');
  if (!/:smile:/.test(render(byId.emoji.md))) fail('emoji shortcode should stay as text');
  const mermaid = render(byId.mermaid.md);
  if (!/language-mermaid/.test(mermaid) || /<svg/.test(mermaid)) fail('mermaid should be a plain code block');
  if (!/\*\[HTML\]: Hyper Text Markup Language/.test(render(byId['abbr-md'].md))) fail('the abbreviation line should stay as text');
  if (!/<h2[^>]*>Install \{#setup\}<\/h2>/.test(render(byId['heading-custom-id'].md))) fail('{#setup} should stay in the heading');
  const fence = render(byId['math-fence'].md);
  if (!/language-math/.test(fence) || /data-tex/.test(fence)) fail('a math fence should be a plain code block');
  const delims = render(byId['math-latex-delims'].md);
  if (/data-tex/.test(delims) || !/\(x\^2\)/.test(delims)) fail('\\( \\) should not become a formula');
  // The footnote entry warns that a one-word definition becomes a link: make sure that is still true.
  const oneWord = render('x[^1]\n\n[^1]: https://example.com');
  if (!/<a href="https:\/\/example.com">\^1<\/a>/.test(oneWord)) fail('a URL footnote definition should read as a link reference');
  // Things the sanitizer removes cannot be seen here (it needs a DOM): the example just has to name each of them.
  const blocked = byId['html-blocked'].md;
  for (const needle of ['<script', '<iframe', 'onclick', 'javascript:', 'file:']) if (!blocked.includes(needle)) fail(`html-blocked should show ${needle}`);
});

// ---------------------------------------------------------------------------- math

const texOf = (html) => {
  const found = [];
  const re = /<(div|span) class="math-(display|inline)" data-tex="([^"]*)"/g;
  for (let m; (m = re.exec(html));) {
    found.push({ display: m[2] === 'display', tex: m[3].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&') });
  }
  return found;
};
const compiles = ({ tex, display }) => {
  try { katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: 'ignore' }); return true; }
  catch (_) { return false; }
};

test('math: every formula on the sheet compiles in KaTeX, except the ones shown as mistakes', () => {
  let total = 0;
  const broken = { 'math-errors': 2, 'math-chem': 2, 'math-label': 1 };   // deliberate: the entry shows what goes wrong
  for (const { item } of items) {
    if (!item.md) continue;
    for (const md of sourcesOf(item)) {
      const formulas = texOf(render(md));
      total += formulas.length;
      const bad = formulas.filter((f) => !compiles(f));
      const want = broken[item.id] || 0;
      if (bad.length !== want) fail(`${item.id}: ${bad.length} formulas fail to compile, expected ${want}: ${bad.map((f) => f.tex).join(' | ')}`);
    }
  }
  if (total < 400) fail(`expected a lot of formulas, found only ${total}`);
});

test('math: KaTeX really lacks what the "not rendered" math entries say it lacks', () => {
  for (const tex of ['\\ce{H2O}', '\\label{a}', '\\eqref{a}']) if (compiles({ tex, display: true })) fail(`${tex} compiles now: update the sheet`);
  // ... and has what the entries use.
  for (const tex of ['\\newcommand{\\norm}[1]{\\left\\lVert #1 \\right\\rVert} \\norm{x}', '\\operatorname{argmax}_x f(x)', '\\xrightarrow{text}', '\\mathscr{F}']) {
    if (!compiles({ tex, display: true })) fail(`${tex} should compile`);
  }
});

// ---------------------------------------------------------------------------- code

test('code: every language fence on the sheet names a language highlight.js knows (or is plain on purpose)', () => {
  const plain = new Set(['mermaid', 'math']);   // shown as plain code blocks, as their entries say
  for (const { item } of items) {
    for (const md of sourcesOf(item)) {
      for (const m of md.matchAll(/^ {0,3}(?:`{3,}|~{3,})[ \t]*([^\s`~]+)/gm)) {
        const lang = m[1].toLowerCase();
        if (plain.has(lang)) continue;
        if (!hljs.getLanguage(lang)) fail(`${item.id}: highlight.js does not know "${lang}"`);
      }
    }
  }
});

test('code: every name in the language table works, and the table skips nothing it should list', () => {
  const md = byId['code-names'].md;
  const names = [...md.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  if (names.length < 50) fail(`expected many names, found ${names.length}`);
  for (const n of names) if (!hljs.getLanguage(n)) fail(`"${n}" is in the table but highlight.js does not know it`);
  for (const n of ['powershell', 'dart', 'elixir']) if (hljs.getLanguage(n)) fail(`${n} is bundled now: update the note on the table`);
});

// ---------------------------------------------------------------------------- search

const extra = { 'code-languages': hljs.listLanguages().map((n) => `${n} ${((hljs.getLanguage(n) || {}).aliases || []).join(' ')}`).join(' ') };
const docs = CheatSheetSearch.buildIndex(sections, extra);
const ids = (q, opts) => { const r = CheatSheetSearch.search(docs, q, opts); return r ? r.hits.map((h) => h.doc.item.id) : null; };
const inSection = (id) => sections.find((s) => s.id === id).items.map((i) => i.id);

test('search: empty query means "show everything"', () => {
  eq(ids(''), null, 'empty'); eq(ids('   '), null, 'blank');
});

test('search: English and Chinese titles', () => {
  eq(ids('bold')[0], 'bold', 'bold');
  eq(ids('粗体')[0], 'bold', '粗体');
  if (!ids('粗体').includes('key-bold')) fail('粗体 should still find the shortcut');
  eq(ids('表格')[0], 'table', '表格');
  eq(ids('table')[0], 'table', 'table');
  eq(ids('Task List')[0], 'task-list', 'Task List');
  eq(ids('任务列表')[0], 'task-list', '任务列表');
  eq(ids('readme')[0], 'tpl-readme', 'readme');
});

test('search: syntax ranks above shortcuts for a plain word, but keys still find shortcuts', () => {
  eq(ids('quote')[0], 'blockquote', 'quote');
  if (ids('quote').indexOf('key-quote') < ids('quote').indexOf('blockquote-rich')) fail('the Quote shortcut should rank below the quote syntax');
  // The Windows smoke test (SmokeTest.cs) expects a search for the key to list the shortcut and nothing else: no entry's
  // text may mention it.
  eq(ids('ctrl+b'), ['key-bold'], 'ctrl+b');
  eq(ids('cmd+b'), ['key-bold'], 'cmd+b');
  eq(ids('⌘b')[0], 'key-bold', '⌘b');
  eq(ids('f3')[0], 'key-find-next', 'f3');
  eq(ids('ctrl+n')[0], 'key-new', 'ctrl+n');
});

test('search: a section name lists the whole section, before things that merely mention it', () => {
  const tables = inSection('tables');
  const t = ids('table');
  eq(t[0], 'table', 'table first');
  const toc = t.indexOf('toc');
  if (toc < 0) fail('"table" should still list the table of contents entry');
  for (const id of tables) if (t.indexOf(id) < 0 || t.indexOf(id) > toc) fail(`${id} should be listed before the table of contents (not rendered)`);
  const zh = ids('表格');
  for (const id of tables) if (!zh.includes(id)) fail(`表格 should find ${id}`);
  eq(ids('code').slice(0, 3).every((id) => inSection('code').includes(id)), true, 'code starts with the Code section');
  eq(ids('math')[0].startsWith('math-'), true, 'math starts with the Math section');
  const html = ids('html');
  for (const id of inSection('html')) if (!html.includes(id)) fail(`html should list ${id}`);
  eq(ids('footnote')[0], 'footnote', 'footnote still found first when asked for by name');
});

test('search: the new topics are found by what people would type, in either language', () => {
  const first = {
    '红字': 'html-color', 'red text': 'html-color', '颜色': 'html-color', 'color': 'html-color',
    'matrix': 'math-matrices', '矩阵': 'math-matrices', 'greek': 'math-greek', '希腊字母': 'math-greek',
    '首行缩进': 'html-spaces', 'nbsp': 'html-spaces', 'dl': 'html-dl', 'subscript': 'html-sub-sup',
    'badge': 'image-badges', '徽章': 'image-badges', 'changelog': 'tpl-changelog', '会议': 'tpl-meeting',
    'api': 'tpl-api', 'faq': 'tpl-faq', 'integral': 'math-big-ops', '箭头': 'math-arrows', 'fraction': 'math-fractions',
    'swift': 'code-sample-app', 'email': 'link-mail', 'figcaption': 'html-figure', 'ruby': 'html-ruby',
  };
  for (const [q, id] of Object.entries(first)) {
    const hits = ids(q);
    if (!hits.length || (hits[0] !== id && !(q === 'swift' && ['code-sample-app', 'code-languages'].includes(hits[0])))) fail(`${q}: got ${JSON.stringify(hits.slice(0, 4))}, want ${id} first`);
  }
  for (const id of ['link-mail', 'autolink']) if (!ids('mailto').includes(id)) fail(`mailto should find ${id}`);
  eq(ids('spell')[0], 'tip-spelling', 'spell');
  eq(ids('拼写')[0], 'tip-spelling', '拼写');
  for (const q of ['\\frac', '\\alpha', '\\begin{pmatrix}']) if (!ids(q).length) fail(`${q}: TeX commands should be searchable`);
  if (!ids('\\alpha').includes('math-greek')) fail('\\alpha should find the Greek letters');
  for (const id of ['details', 'details-open', 'tpl-faq', 'pit-html-markdown']) if (!ids('details').includes(id)) fail(`details should find ${id}`);
  if (!ids('中文 粗体').includes('pit-cjk-emphasis')) fail('the Chinese-punctuation pitfall should be found by 中文 粗体');
});

test('search: Markdown symbols find the syntax', () => {
  if (!ids('**').includes('bold')) fail('** should find bold');
  if (!ids('```').includes('code-block')) fail('``` should find fenced code');
  for (const id of ['code-block', 'code-block-nested', 'code-diff', 'mermaid']) if (!ids('```').includes(id)) fail(`\`\`\` should find ${id}`);
  eq(ids('- [ ]')[0], 'task-list', '- [ ]');
  if (!ids('| ---').includes('table')) fail('| --- should find the table');
  if (!ids('[^1]').includes('footnote')) fail('[^1] should find footnotes');
  if (!ids('$$').includes('math-block')) fail('$$ should find display math');
  if (!ids('&nbsp;').includes('html-spaces')) fail('&nbsp; should find the spaces entry');
  if (!ids('<span style').includes('html-color')) fail('<span style should find the color entry');
});

test('search: templates are searched in both languages whichever one is showing', () => {
  if (!ids('会议纪要').includes('tpl-meeting')) fail('Chinese title');
  if (!ids('attendees').includes('tpl-meeting')) fail('English words that only occur in the English example');
  if (!ids('参会人').includes('tpl-meeting')) fail('Chinese words that only occur in the Chinese example');
});

test('search: full-width characters from a Chinese input method are folded', () => {
  eq(ids('ＢＯＬＤ')[0], 'bold', 'full-width BOLD');
  if (!ids('＃').includes('heading')) fail('full-width # should find headings');
});

test('search: every word must match; nonsense finds nothing', () => {
  eq(ids('bold xyzzy'), [], 'bold xyzzy');
  eq(ids('xyzzy'), [], 'xyzzy');
  if (!ids('bold table').includes('table-inline')) fail('bold table should find the table that formats cells');
});

test('search: scoped to one section', () => {
  const hits = ids('bold', { section: 'mdeditor' });
  if (!hits.length) fail('expected the Bold shortcut');
  for (const id of hits) if (!id.startsWith('key-') && !id.startsWith('tip-')) fail(`${id} is not in the mdeditor section`);
  for (const id of ids('color', { section: 'math' })) if (!inSection('math').includes(id)) fail(`${id} is not in the math section`);
});

test('search: highlighted languages are searchable, from highlight.js itself', () => {
  if (!ids('swift').includes('code-languages')) fail('swift should find the languages entry');
  if (!ids('js').includes('code-languages')) fail('the js alias should find the languages entry');
  if (ids('powershell').includes('code-languages')) fail('powershell is not highlighted');
});

test('search: highlight ranges', () => {
  eq(CheatSheetSearch.ranges('Hello hello', ['hello']), [[0, 5], [6, 11]], 'two hits');
  eq(CheatSheetSearch.ranges('abcabc', ['abc', 'bca']), [[0, 6]], 'merged');
  eq(CheatSheetSearch.ranges('abc', []), [], 'no tokens');
});

test('search: a phrase is tried first, then the separate words', () => {
  const r = CheatSheetSearch.search(docs, '- [ ]', {});
  eq(r.tokens, ['- [ ]'], 'phrase kept whole');
  const r2 = CheatSheetSearch.search(docs, 'italic bold', {});
  eq(r2.tokens, ['italic', 'bold'], 'falls back to words');
});
