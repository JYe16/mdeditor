'use strict';

/*
 * Search for the cheat sheet. Pure logic, no DOM, so Tests/CheatSheet can run it under JavaScriptCore.
 *
 *   const docs = CheatSheetSearch.buildIndex(sections, extraKeywordsById);
 *   const result = CheatSheetSearch.search(docs, 'task list', { section: 'all' });   // null for an empty query
 *   result.hits    [{ doc, score }] best first
 *   result.tokens  the normalised strings that matched, for highlighting
 *   CheatSheetSearch.ranges(text, result.tokens)   // [[start, end], …] to wrap in <mark>
 *
 * What it does:
 * - Both languages are always indexed, so a Chinese interface can search "bold" and an English one "粗体".
 * - Case, full-width letters and symbols are folded (NFKC): "＃" from a Chinese input method finds "#".
 * - Symbols are searchable. "| --- |", "- [ ]", "**" and "```" match the Markdown source of an entry.
 * - Every word of the query must match somewhere (AND). A query with spaces is first tried as one phrase,
 *   so "- [ ]" is not split into three unrelated symbols.
 * - Ranking: title beats keywords beats source beats note. A section name counts too, so "table" lists everything in
 *   Tables, and an entry in the section the query names edges ahead of an equally good entry elsewhere ("code" lists
 *   the Code section before lists and quotes that merely mention code). Shortcuts, tips and syntax MDEditor does not
 *   render rank below real syntax entries: a plain word like "quote" lists the syntax first, while a key such as
 *   "ctrl+b" only matches shortcuts anyway.
 */
(function (root) {
  const SECTION_SCORE = 55;
  const SECTION_BONUS = 4;
  const SHORTCUT_PENALTY = 55;
  const NOT_RENDERED_PENALTY = 60;
  const norm = (s) => String(s == null ? '' : s).normalize('NFKC').toLowerCase();
  const words = (s) => s.split(/\s+/).filter(Boolean);

  // ⌘⇧B is written "cmd+shift+b" by people typing a query, so index that spelling too.
  const MAC_KEYS = [['⌘', 'cmd+'], ['⌥', 'option+'], ['⇧', 'shift+'], ['⌃', 'ctrl+']];
  function macSpelled(keys) {
    let out = String(keys);
    for (const [symbol, word] of MAC_KEYS) out = out.split(symbol).join(word);
    return out;
  }

  /** True when `needle` occurs in `hay` at the start of a word (a letter or digit does not come before it). */
  function atWordStart(hay, needle) {
    for (let at = hay.indexOf(needle); at >= 0; at = hay.indexOf(needle, at + 1)) {
      if (at === 0 || !/[\p{L}\p{N}]/u.test(hay[at - 1])) return true;
    }
    return false;
  }

  function buildIndex(sections, extra) {
    const more = extra || {};
    const docs = [];
    for (const section of sections) {
      for (const item of section.items) {
        const keys = item.keys ? `${item.keys.mac} ${item.keys.win} ${macSpelled(item.keys.mac)}` : '';
        const kw = norm(`${item.kw || ''} ${keys} ${more[item.id] || ''}`);
        docs.push({
          item,
          section,
          order: docs.length,
          penalty: item.type === 'shortcut' || item.type === 'tip' ? SHORTCUT_PENALTY
            : item.support === 'none' ? NOT_RENDERED_PENALTY : 0,
          titles: [norm(item.title.en), norm(item.title.zh)],
          kw,
          kwWords: words(kw),
          source: norm(item.md && typeof item.md === 'object' ? `${item.md.en || ''}\n${item.md.zh || ''}` : item.md || ''),
          note: item.note ? norm(`${item.note.en} ${item.note.zh}`) : '',
          where: norm(`${section.title.en} ${section.title.zh}`),
        });
      }
    }
    return docs;
  }

  /** How well one search string matches one entry; 0 means "not at all". */
  function scoreToken(doc, t) {
    let best = 0;
    for (const title of doc.titles) {
      if (!title) continue;
      if (title === t) best = Math.max(best, 120);
      else if (title.startsWith(t)) best = Math.max(best, 100);
      else if (atWordStart(title, t)) best = Math.max(best, 80);
      else if (title.includes(t)) best = Math.max(best, 60);
    }
    if (doc.kwWords.includes(t)) best = Math.max(best, 70);
    else if (doc.kwWords.some((w) => w.startsWith(t))) best = Math.max(best, 45);
    else if (doc.kw.includes(t)) best = Math.max(best, 30);
    if (doc.source.includes(t)) best = Math.max(best, 25);
    if (doc.note.includes(t)) best = Math.max(best, 10);
    const inSection = atWordStart(doc.where, t);
    if (inSection) {
      // An entry in the section the query names edges ahead of an equally good one elsewhere: "code" lists the Code
      // section before the lists and quotes that merely mention code.
      best = best > SECTION_SCORE ? best + SECTION_BONUS : SECTION_SCORE;
    } else if (doc.where.includes(t)) {
      best = Math.max(best, 8);
    }
    return best;
  }

  function run(pool, tokens) {
    const hits = [];
    for (const doc of pool) {
      let total = 0;
      for (const t of tokens) {
        const s = scoreToken(doc, t);
        if (!s) { total = 0; break; }
        total += s;
      }
      if (total > 0) hits.push({ doc, score: Math.max(total - doc.penalty, 1) });
    }
    hits.sort((a, b) => b.score - a.score || a.doc.order - b.doc.order);
    return hits;
  }

  function search(docs, query, options) {
    const q = norm(query).trim();
    if (!q) return null;
    const section = options && options.section;
    const pool = section && section !== 'all' ? docs.filter((d) => d.section.id === section) : docs;
    const tokens = words(q);
    if (tokens.length > 1) {
      const phrase = run(pool, [q]);
      if (phrase.length) return { hits: phrase, tokens: [q] };
    }
    return { hits: run(pool, tokens), tokens };
  }

  /** Merged [start, end) ranges of `text` that contain any of the tokens (case-insensitive). */
  function ranges(text, tokens) {
    const hay = String(text).toLowerCase();
    const found = [];
    for (const t of tokens) {
      if (!t) continue;
      for (let at = hay.indexOf(t); at >= 0; at = hay.indexOf(t, at + t.length)) found.push([at, at + t.length]);
    }
    found.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    const merged = [];
    for (const r of found) {
      const last = merged[merged.length - 1];
      if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
      else merged.push([r[0], r[1]]);
    }
    return merged;
  }

  const api = { norm, buildIndex, search, ranges };
  root.CheatSheetSearch = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
