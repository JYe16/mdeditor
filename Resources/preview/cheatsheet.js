'use strict';

/*
 * Markdown cheat sheet page. Shown in its own window by both apps (macOS: WKWebView, Windows: WebView2).
 *
 * The host may set, before this script runs (a user script on macOS, AddScriptToExecuteOnDocumentCreated on Windows):
 *   window.MDE_LANG      'en' | 'zh'     (default: the browser language)
 *   window.MDE_PLATFORM  'mac' | 'win'   (default: guessed; decides which shortcuts are shown)
 * and can call
 *   cheatSheetFocus(select)   put the cursor in the search box
 *   cheatSheetReset()         clear the search, show everything, scroll to the top, focus the search box
 *
 * It posts to the host (window.webkit.messageHandlers.<name> or window.chrome.webview):
 *   link  "https://…"   an external link was clicked: open it in the default browser
 *   close               Escape was pressed in an empty search box
 *
 * Content is in cheatsheet-data.js, search in cheatsheet-search.js. Examples are rendered with the same libraries
 * and settings as the preview (app.js), so "Result" looks like it does in a document.
 */
(function () {
  const DATA = window.CHEATSHEET_DATA;
  const Search = window.CheatSheetSearch;

  // ---------------------------------------------------------------- environment

  const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''));
  let lang = /^zh/i.test(window.MDE_LANG || hashParams.get('lang') || navigator.language || '') ? 'zh' : 'en';
  const platform = (() => {
    const given = window.MDE_PLATFORM || hashParams.get('platform');
    if (given === 'mac' || given === 'win') return given;
    return /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '') ? 'mac' : 'win';
  })();

  const post = (name, payload) => {
    try {
      const handlers = window.webkit && window.webkit.messageHandlers;
      if (handlers && handlers[name]) { handlers[name].postMessage(payload === undefined ? true : payload); return true; }
    } catch (_) { /* not WebKit */ }
    try {
      if (window.chrome && window.chrome.webview) { window.chrome.webview.postMessage({ name, body: payload }); return true; }
    } catch (_) { /* not WebView2 */ }
    return false;
  };

  const UI = {
    en: {
      title: 'Markdown Cheat Sheet',
      placeholder: 'Search syntax, for example table, bold, task list, ``` or |',
      all: 'All',
      markdown: 'Markdown',
      result: 'Result',
      copy: 'Copy',
      copied: 'Copied',
      nothing: '(nothing is shown)',
      results: (n) => (n === 1 ? '1 result' : `${n} results`),
      noneTitle: 'No matches',
      noneHint: 'Try another word, or part of the syntax such as ** or | --- |. English and Chinese both work.',
      badge: { gfm: 'GFM', ext: 'Extension', html: 'HTML', none: 'Not rendered' },
      badgeTip: {
        gfm: 'GitHub-flavoured Markdown, not in the original Markdown',
        ext: 'Extra syntax that MDEditor renders',
        html: 'Raw HTML that the preview lets through',
        none: 'MDEditor does not render this yet',
      },
      specs: 'Reference',
    },
    zh: {
      title: 'Markdown 速查表',
      placeholder: '搜索语法，例如 表格、粗体、任务列表、``` 或 |',
      all: '全部',
      markdown: 'Markdown',
      result: '渲染结果',
      copy: '复制',
      copied: '已复制',
      nothing: '（不显示任何内容）',
      results: (n) => `${n} 条结果`,
      noneTitle: '没有找到',
      noneHint: '换个词试试，或者输入语法本身，例如 ** 或 | --- |。中英文都可以搜。',
      badge: { gfm: 'GFM', ext: '扩展', html: 'HTML', none: '暂不渲染' },
      badgeTip: {
        gfm: 'GitHub 风格的 Markdown，不属于原始 Markdown',
        ext: 'MDEditor 额外支持的语法',
        html: '预览允许通过的原生 HTML',
        none: 'MDEditor 暂不渲染这种语法',
      },
      specs: '参考',
    },
  };
  const T = () => UI[lang];
  const tr = (pair) => (pair && (pair[lang] || pair.en)) || '';
  /** An entry's Markdown: one string, or {en, zh} when the example itself is written in a language. */
  const mdOf = (item) => (item.md && typeof item.md === 'object' ? (item.md[lang] || item.md.en) : item.md);

  // ---------------------------------------------------------------- small helpers

  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === false || v == null) continue;
      if (k === 'class') el.className = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children) if (c != null) el.append(c);
    return el;
  }

  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /** Puts `text` into `node`, wrapping every range that matches a search token in <mark>. */
  function setHighlighted(node, text, tokens) {
    const parts = [];
    let pos = 0;
    for (const [s, e] of tokens.length ? Search.ranges(text, tokens) : []) {
      if (s > pos) parts.push(text.slice(pos, s));
      const m = document.createElement('mark');
      m.textContent = text.slice(s, e);
      parts.push(m);
      pos = e;
    }
    if (pos < text.length) parts.push(text.slice(pos));
    node.replaceChildren(...parts);
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (_) { /* fall back below */ }
    const box = h('textarea', { style: 'position:fixed;opacity:0;pointer-events:none', 'aria-hidden': 'true' });
    box.value = text;
    document.body.append(box);
    box.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    box.remove();
    return ok;
  }

  // ---------------------------------------------------------------- rendering (mirrors app.js)

  // Examples never load anything from the network: every image becomes this placeholder.
  const PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64" viewBox="0 0 96 64">' +
    '<rect width="96" height="64" rx="6" fill="#8b949e" fill-opacity=".25"/>' +
    '<path d="M10 52l20-22 14 14 10-10 32 18z" fill="#8b949e" fill-opacity=".55"/>' +
    '<circle cx="68" cy="20" r="7" fill="#8b949e" fill-opacity=".55"/></svg>');

  const mathBlock = {
    name: 'mathBlock',
    level: 'block',
    start(src) {
      const m = /(?:^|\n) {0,3}\$\$/.exec(src);
      return m ? m.index + (m[0].startsWith('\n') ? 1 : 0) : undefined;
    },
    tokenizer(src) {
      const m = /^ {0,3}\$\$[ \t]*\n?([\s\S]+?)\n?[ \t]*\$\$[ \t]*(?:\n|$)/.exec(src);
      if (m && m[1].trim()) return { type: 'mathBlock', raw: m[0], text: m[1].trim() };
      return undefined;
    },
    renderer(t) {
      return `<div class="math-display" data-tex="${escapeHtml(t.text)}">${escapeHtml(t.text)}</div>\n`;
    },
  };

  const mathInline = {
    name: 'mathInline',
    level: 'inline',
    start(src) {
      const i = src.indexOf('$');
      return i < 0 ? undefined : i;
    },
    tokenizer(src) {
      let m = /^\$\$([^\n]+?)\$\$/.exec(src);
      if (m) return { type: 'mathInline', raw: m[0], text: m[1].trim(), display: true };
      m = /^\$(?!\s)((?:\\.|[^\\$\n])+?)(?<!\s)\$(?!\d)/.exec(src);
      if (m) return { type: 'mathInline', raw: m[0], text: m[1], display: false };
      return undefined;
    },
    renderer(t) {
      const cls = t.display ? 'math-display' : 'math-inline';
      const tag = t.display ? 'div' : 'span';
      return `<${tag} class="${cls}" data-tex="${escapeHtml(t.text)}">${escapeHtml(t.text)}</${tag}>`;
    },
  };

  const parser = new marked.Marked();
  parser.use({
    gfm: true,
    breaks: false,
    extensions: [mathBlock, mathInline],
    renderer: {
      code({ text, lang: fence }) {
        const l = ((fence || '').match(/^\S*/) || [''])[0].toLowerCase();
        let body;
        if (l && hljs.getLanguage(l)) {
          try { body = hljs.highlight(text, { language: l, ignoreIllegals: true }).value; }
          catch (_) { body = escapeHtml(text); }
        } else {
          body = escapeHtml(text);
        }
        const cls = l ? ` language-${escapeHtml(l)}` : '';
        return `<pre><code class="hljs${cls}">${body}</code></pre>\n`;
      },
    },
  });

  const ALERTS = { NOTE: 'Note', TIP: 'Tip', IMPORTANT: 'Important', WARNING: 'Warning', CAUTION: 'Caution' };

  function enhanceAlert(bq) {
    const p = bq.firstElementChild;
    if (!p || p.tagName !== 'P') return;
    const first = p.firstChild;
    if (!first || first.nodeType !== 3) return;
    const m = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*\n?/i.exec(first.nodeValue);
    if (!m) return;
    const kind = m[1].toUpperCase();
    first.nodeValue = first.nodeValue.slice(m[0].length);
    bq.classList.add('alert', 'alert-' + kind.toLowerCase());
    const title = document.createElement('p');
    title.className = 'alert-title';
    title.textContent = ALERTS[kind];
    bq.insertBefore(title, bq.firstChild);
    if (!p.textContent.trim() && !p.children.length) p.remove();
  }

  function splitFrontMatter(md) {
    const m = /^---[ \t]*\r?\n([\s\S]*?)\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/.exec(md);
    return m ? { fm: m[1], body: md.slice(m[0].length) } : { fm: null, body: md };
  }

  /**
   * The preview renders and sanitizes the document one block at a time (app.js renderBlock), so an HTML element
   * that spans several blocks, such as a <details> with blank lines inside, falls apart there. Do the same here so
   * an example never shows something the real preview would not.
   */
  function renderBlocks(body) {
    const out = document.createDocumentFragment();
    for (const tok of parser.lexer(body)) {
      if (tok.type === 'space') continue;
      let html;
      try { html = parser.parser([tok]); }
      catch (e) { html = `<pre class="render-error">${escapeHtml((e && e.message) || e)}</pre>`; }
      for (const n of Array.from(DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true }).childNodes)) {
        if (n.nodeType === 1) out.append(n);
        else if (n.nodeType === 3 && n.nodeValue.trim()) out.append(h('p', {}, n.nodeValue));
      }
    }
    return out;
  }

  function renderInto(el, source) {
    const { fm, body } = splitFrontMatter(source);
    const parts = [];
    if (fm !== null) {
      parts.push(DOMPurify.sanitize(`<pre class="frontmatter"><code>${escapeHtml(fm)}</code></pre>`, { RETURN_DOM_FRAGMENT: true }));
    }
    parts.push(renderBlocks(body));
    el.replaceChildren(...parts);

    for (const bq of el.querySelectorAll(':scope > blockquote')) enhanceAlert(bq);
    for (const li of el.querySelectorAll('li')) {
      const box = li.firstElementChild && li.firstElementChild.matches('input[type="checkbox"]')
        ? li.firstElementChild
        : li.querySelector(':scope > p:first-child > input[type="checkbox"]');
      if (box) {
        li.classList.add('task-list-item');
        if (li.parentElement) li.parentElement.classList.add('contains-task-list');
      }
    }
    for (const el2 of el.querySelectorAll('[data-tex]')) {
      try {
        katex.render(el2.getAttribute('data-tex'), el2, {
          displayMode: el2.classList.contains('math-display'), throwOnError: false, strict: 'ignore', output: 'html',
        });
      } catch (_) { /* leave the raw TeX visible */ }
    }
    for (const img of el.querySelectorAll('img')) { img.removeAttribute('srcset'); img.setAttribute('src', PLACEHOLDER); }
    if (!el.textContent.trim() && !el.querySelector('img, hr, input')) {
      el.replaceChildren(h('span', { class: 'nothing' }, T().nothing));
    }
  }

  // ---------------------------------------------------------------- the page

  const $ = (id) => document.getElementById(id);
  const input = $('q');
  const list = $('list');

  let index = [];
  let entries = new Map();   // item id -> { item, section, el, title, note, source, tokensShown }
  let query = '';
  let scope = 'all';

  /** Language names for the "Highlighted languages" entry, straight from the bundled highlight.js. */
  function languageNames() {
    return hljs.listLanguages().sort().map((name) => {
      const def = hljs.getLanguage(name) || {};
      return { name, aliases: def.aliases || [] };
    });
  }

  function keyChords(item) {
    const keys = item.keys && item.keys[platform];
    if (!keys) return null;
    const box = h('span', { class: 'keys' });
    for (const chord of keys.split(' / ')) {
      const group = h('span', { class: 'chord' });
      // Windows chords are "Ctrl+Shift+X": one key cap per key. Mac chords are a run of symbols: one cap.
      const caps = platform === 'win' ? chord.split('+') : [chord];
      caps.forEach((cap, i) => {
        if (i > 0) group.append(h('span', {}, '+'));
        group.append(h('kbd', {}, cap === '' ? '+' : cap));
      });
      box.append(group);
    }
    return box;
  }

  function buildCard(section, item) {
    const kind = item.type || 'syntax';
    const entry = { item, section };
    const support = item.support || 'core';

    const title = h('span');
    const where = h('span', { class: 'where' }, tr(section.short || section.title));
    const head = h('header', { class: 'card-head' }, h('h3', { class: 'title' }, title));
    if (kind === 'syntax' && support !== 'core') {
      head.append(h('span', { class: 'badge badge-' + support, title: T().badgeTip[support] }, T().badge[support]));
    }
    head.append(where);
    const card = h('article', { class: 'card card-' + kind, id: 'item-' + item.id });
    entry.el = card;
    entry.title = title;
    entry.rawTitle = tr(item.title);

    if (kind === 'shortcut') {
      card.append(head);
      if (item.md) {
        const ins = h('span', { class: 'ins' });
        entry.source = ins;
        entry.rawSource = mdOf(item);
        card.append(ins);
      }
      const chords = keyChords(item);
      if (chords) card.append(chords);
      return entry;
    }

    card.append(head);
    if (item.note) {
      entry.note = h('p', { class: 'note' });
      entry.rawNote = tr(item.note);
      card.append(entry.note);
    }
    if (kind === 'tip') {
      const chords = keyChords(item);
      if (chords) card.append(chords);
      return entry;
    }
    if (kind === 'languages') {
      card.append(h('ul', { class: 'langs' }, ...languageNames().map(({ name, aliases }) =>
        h('li', {}, name, aliases.length ? h('small', {}, aliases.join(' ')) : null))));
      return entry;
    }

    const source = h('pre', {}, h('code'));
    entry.source = source.firstChild;
    const md = mdOf(item);
    entry.rawSource = md;
    const copy = h('button', { class: 'copy', type: 'button' }, T().copy);
    copy.addEventListener('click', async () => {
      if (await copyText(md)) {
        copy.textContent = T().copied;
        copy.classList.add('done');
        setTimeout(() => { copy.textContent = T().copy; copy.classList.remove('done'); }, 1200);
      }
    });
    const panes = h('div', { class: 'panes' + (support === 'none' ? ' single' : '') },
      h('section', { class: 'pane source' },
        h('div', { class: 'pane-head' }, h('span', {}, T().markdown), copy), source));
    if (support !== 'none') {
      const rendered = h('div', { class: 'rendered markdown-body' });
      renderInto(rendered, md);
      panes.append(h('section', { class: 'pane result' }, h('div', { class: 'pane-head' }, h('span', {}, T().result)), rendered));
    }
    card.append(panes);
    return entry;
  }

  function build() {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en';
    document.title = T().title;
    input.placeholder = T().placeholder;
    input.setAttribute('aria-label', T().title);

    entries = new Map();
    for (const section of DATA.sections) for (const item of section.items) entries.set(item.id, buildCard(section, item));

    const extra = {};
    const languages = entries.get('code-languages');
    if (languages) extra['code-languages'] = languageNames().map((l) => `${l.name} ${l.aliases.join(' ')}`).join(' ');
    index = Search.buildIndex(DATA.sections, extra);

    const chips = $('chips');
    chips.replaceChildren();
    const chip = (id, label) => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(scope === id) }, label);
      b.addEventListener('click', () => { scope = id; syncChips(); apply(); window.scrollTo(0, 0); });
      b.dataset.scope = id;
      chips.append(b);
    };
    chip('all', T().all);
    for (const s of DATA.sections) chip(s.id, tr(s.short || s.title));

    const picker = $('lang');
    picker.replaceChildren();
    for (const [code, label] of [['en', 'EN'], ['zh', '中文']]) {
      const b = h('button', { type: 'button', 'aria-pressed': String(lang === code) }, label);
      b.addEventListener('click', () => { if (lang !== code) { lang = code; build(); apply(); } });
      picker.append(b);
    }

    const foot = $('foot');
    foot.replaceChildren(
      document.createTextNode(T().specs + ': '),
      externalLink('CommonMark', 'https://spec.commonmark.org/'),
      externalLink('GitHub Flavored Markdown', 'https://github.github.com/gfm/'),
      externalLink('KaTeX', 'https://katex.org/docs/supported.html'));
  }

  function externalLink(label, href) {
    return h('a', { href, 'data-external': href }, label);
  }

  function syncChips() {
    for (const b of $('chips').children) b.setAttribute('aria-pressed', String(b.dataset.scope === scope));
  }

  /** Shows the entries that match the search box (or, with an empty box, every entry grouped by section). */
  function apply() {
    const result = Search.search(index, query, { section: scope });
    const tokens = result ? result.tokens : [];
    const shown = [];
    const nodes = [];

    if (!result) {
      for (const section of DATA.sections) {
        if (scope !== 'all' && section.id !== scope) continue;
        nodes.push(h('h2', { class: 'sect-head' }, tr(section.title)));
        for (const item of section.items) { const e = entries.get(item.id); shown.push(e); nodes.push(e.el); }
      }
    } else {
      for (const { doc } of result.hits) { const e = entries.get(doc.item.id); shown.push(e); nodes.push(e.el); }
    }

    for (const e of shown) {
      setHighlighted(e.title, e.rawTitle, tokens);
      if (e.note) setHighlighted(e.note, e.rawNote, tokens);
      if (e.source) setHighlighted(e.source, e.rawSource, tokens);
    }
    list.replaceChildren(...nodes);
    document.body.classList.toggle('searching', !!result);

    const empty = $('empty');
    empty.hidden = !(result && !shown.length);
    empty.replaceChildren(h('strong', {}, T().noneTitle), T().noneHint);
    $('count').textContent = result && shown.length ? T().results(shown.length) : '';
  }

  // ---------------------------------------------------------------- input

  input.addEventListener('input', (e) => {
    if (e.isComposing) return;   // wait for the input method to finish ("biaoge" must not search while typing 表格)
    query = input.value;
    apply();
  });
  input.addEventListener('compositionend', () => { query = input.value; apply(); });

  window.cheatSheetFocus = (select) => { input.focus(); if (select) input.select(); };
  window.cheatSheetReset = () => {
    input.value = '';
    query = '';
    scope = 'all';
    syncChips();
    apply();
    window.scrollTo(0, 0);
    input.focus();
  };

  document.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    const mod = e.metaKey || e.ctrlKey;
    if (mod && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      window.cheatSheetFocus(true);
    } else if (e.key === '/' && !mod && !e.altKey && e.target !== input) {
      e.preventDefault();
      window.cheatSheetFocus(true);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (input.value) { input.value = ''; query = ''; apply(); input.focus(); }
      else post('close');
    }
  });

  // Examples are demonstrations. Only the reference links in the footer go anywhere, and the host opens them.
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    const href = a.getAttribute('data-external');
    if (href && !post('link', href)) window.open(href, '_blank');
  });
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', (e) => e.preventDefault());

  build();
  apply();
  input.focus();
})();
