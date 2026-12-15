// Checks for the cheat sheet content and search (Resources/preview/cheatsheet-*.js).
// Run with ./scripts/test.sh; main.swift loads the page's scripts into JavaScriptCore and then this file.
// `test(name, fn)` is provided by the runner; throw (or call fail) to fail a check.

const fail = (msg) => { throw new Error(msg); };
const eq = (got, want, what) => {
  const a = JSON.stringify(got), b = JSON.stringify(want);
  if (a !== b) fail(`${what || 'value'}: got ${a}, want ${b}`);
};

const sections = CHEATSHEET_DATA.sections;
const items = sections.flatMap((s) => s.items.map((item) => ({ section: s, item })));
const byId = Object.fromEntries(items.map(({ item }) => [item.id, item]));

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
    if (type === 'syntax' && !(item.md && item.md.trim())) fail(`${item.id}: syntax entries need md`);
    if (type === 'shortcut' && !(item.keys && item.keys.mac && item.keys.win)) fail(`${item.id}: shortcuts need mac and win keys`);
    if (type !== 'syntax' && item.support) fail(`${item.id}: only syntax entries have a support level`);
  }
});

test('content: Windows shortcuts use + and never the Mac symbols; Mac shortcuts never spell out Ctrl', () => {
  for (const { item } of items.filter((x) => x.item.keys)) {
    if (/[⌘⌥⇧⌃]/.test(item.keys.win)) fail(`${item.id}: Mac symbol in Windows keys`);
    if (/ctrl|alt\+/i.test(item.keys.mac)) fail(`${item.id}: Windows spelling in Mac keys`);
  }
});

test('content: the shortcut list matches the real menus', () => {
  // Source of truth: Sources/MDEditor/MDEditorApp.swift (macOS) and windows/src/MDEditor.App/Commands.cs.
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
  };
  for (const [id, [mac, win]] of Object.entries(want)) {
    if (!byId[id]) fail(`missing ${id}`);
    eq([byId[id].keys.mac, byId[id].keys.win], [mac, win], id);
  }
});

// ---------------------------------------------------------------------------- examples really render the way the sheet claims

test('render: every renderable example parses', () => {
  for (const { item } of items) {
    if (!item.md || item.support === 'none') continue;
    const html = marked.parse(item.md.replace(/^---\n[\s\S]*?\n---\n/, ''));   // front matter is split off by the page
    if (typeof html !== 'string') fail(`${item.id}: parse did not return a string`);
  }
});

test('render: examples produce the elements they promise', () => {
  const expect = {
    'heading': /<h1[^>]*>Heading 1<\/h1>[\s\S]*<h6/, 'heading-setext': /<h1[\s\S]*<h2/,
    'italic': /<em>italic<\/em>/, 'bold': /<strong>bold<\/strong>/, 'bold-italic': /<strong><em>bold italic<\/em><\/strong>/,
    'strike': /<del>strikethrough<\/del>/, 'inline-code': /<code>git status<\/code>/,
    'escape': /^(?![\s\S]*<(em|h1|ol)>)[\s\S]*\*not italic\*/,
    'hr': /<hr>/, 'line-break': /<br>/, 'paragraph': /<p>This is a paragraph\.<\/p>\s*<p>/,
    'html-inline': /<kbd>Ctrl<\/kbd>[\s\S]*<sub>2<\/sub>[\s\S]*<sup>2<\/sup>[\s\S]*<mark>highlighted<\/mark>/,
    'blockquote': /<blockquote>[\s\S]*<blockquote>/, 'details': /<details>[\s\S]*<summary>[\s\S]*<strong>Markdown<\/strong>/,
    'ul': /<ul>[\s\S]*<ul>/, 'ol': /<ol>/, 'nested-list': /<ol>[\s\S]*<ul>[\s\S]*<ol>/,
    'task-list': /<input[^>]*type="checkbox"[^>]*>/,
    'link': /<a href="https:\/\/github.com\/JYe16\/mdeditor">MDEditor<\/a>/,
    'link-title': /title="Shown on hover"/, 'link-ref': /href="https:\/\/spec.commonmark.org\/"[\s\S]*href="https:\/\/github.github.com\/gfm\/"/,
    'autolink': /href="https:\/\/example.com"[\s\S]*href="https:\/\/example.com"[\s\S]*href="http:\/\/www.example.com"[\s\S]*mailto:name@example.com/,
    'image': /<img[^>]*alt="Alt text"/, 'image-link': /<a href="https:\/\/example.com"><img/,
    'code-block': /<code class="hljs language-js">/, 'code-block-nested': /language-md/,
    'code-indented': /<pre><code class="hljs">four spaces make\na code block/, 'code-diff': /language-diff/,
    'table': /<table>[\s\S]*<th>Name<\/th>/, 'table-align': /text-align:\s*center|align="center"/,
    'table-inline': /<code>a \| b<\/code>[\s\S]*<strong>bold<\/strong>/,
  };
  for (const [id, re] of Object.entries(expect)) {
    if (!byId[id]) fail(`no entry ${id}`);
    const html = render(byId[id].md);
    if (!re.test(html)) fail(`${id}: ${re} does not match\n${html}`);
  }
});

test('render: syntax marked "not rendered" really is not rendered', () => {
  const none = items.filter(({ item }) => item.support === 'none').map(({ item }) => item.id);
  eq(none.sort(), ['definition-list', 'emoji', 'footnote', 'highlight-mark', 'mermaid', 'toc'], 'unsupported entries');
  for (const id of none) {
    const html = render(byId[id].md);
    if (/<dl|<dd|<mark|<sup|class="footnote|<img|<table|<svg/.test(html)) fail(`${id} renders into something: ${html}`);
  }
  if (!/\[\^1\]/.test(render(byId.footnote.md))) fail('footnote marker should stay as text');
  if (!/:smile:/.test(render(byId.emoji.md))) fail('emoji shortcode should stay as text');
  if (!/language-mermaid/.test(render(byId.mermaid.md)) || /<svg/.test(render(byId.mermaid.md))) fail('mermaid should be a plain code block');
});

test('render: the highlighter knows the languages the sheet shows, and does not know PowerShell', () => {
  for (const l of ['js', 'python', 'swift', 'latex', 'diff', 'md', 'sql', 'bash']) if (!hljs.getLanguage(l)) fail(`no highlighter for ${l}`);
  if (hljs.getLanguage('powershell')) fail('powershell is not bundled; update the sheet if that changed');
});

// ---------------------------------------------------------------------------- search

const extra = { 'code-languages': hljs.listLanguages().map((n) => `${n} ${((hljs.getLanguage(n) || {}).aliases || []).join(' ')}`).join(' ') };
const docs = CheatSheetSearch.buildIndex(sections, extra);
const ids = (q, opts) => { const r = CheatSheetSearch.search(docs, q, opts); return r ? r.hits.map((h) => h.doc.item.id) : null; };

test('search: empty query means "show everything"', () => {
  eq(ids(''), null, 'empty'); eq(ids('   '), null, 'blank');
});

test('search: English and Chinese titles', () => {
  eq(ids('bold')[0], 'bold', 'bold');
  eq(ids('粗体').slice(0, 2), ['bold', 'key-bold'], '粗体');
  eq(ids('表格')[0], 'table', '表格');
  eq(ids('table')[0], 'table', 'table');
  eq(ids('Task List')[0], 'task-list', 'Task List');
  eq(ids('任务列表')[0], 'task-list', '任务列表');
});

test('search: syntax ranks above shortcuts for a plain word, but keys still find shortcuts', () => {
  eq(ids('quote')[0], 'blockquote', 'quote');
  eq(ids('ctrl+b')[0], 'key-bold', 'ctrl+b');
  eq(ids('cmd+b')[0], 'key-bold', 'cmd+b');
  eq(ids('⌘b')[0], 'key-bold', '⌘b');
  eq(ids('f3')[0], 'key-find-next', 'f3');
});

test('search: a section name lists the whole section; unsupported syntax comes last', () => {
  eq(ids('table'), ['table', 'table-align', 'table-inline', 'toc'], 'table');
  eq(ids('footnote')[0], 'footnote', 'footnote still found first when asked for by name');
  eq(ids('表格').slice(0, 3), ['table', 'table-align', 'table-inline'], '表格');
});

test('search: Markdown symbols find the syntax', () => {
  if (!ids('**').includes('bold')) fail('** should find bold');
  if (!ids('```').includes('code-block')) fail('``` should find fenced code');
  for (const id of ['code-block', 'code-block-nested', 'code-diff', 'mermaid']) if (!ids('```').includes(id)) fail(`\`\`\` should find ${id}`);
  eq(ids('- [ ]')[0], 'task-list', '- [ ]');
  if (!ids('| ---').includes('table')) fail('| --- should find the table');
  if (!ids('[^1]').includes('footnote')) fail('[^1] should find footnotes');
  if (!ids('$$').includes('math-block')) fail('$$ should find display math');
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
