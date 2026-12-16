'use strict';

/*
 * Markdown cheat sheet content, shared by the macOS and Windows apps (rendered by cheatsheet.js).
 *
 * Every entry is bilingual (en / zh); the page always searches both languages, whichever one it shows.
 *
 *   id        unique, used for anchors and tests
 *   title     {en, zh}
 *   md        the Markdown source: shown, copyable, and rendered as the "Result". A string, or {en, zh} when the
 *             example text itself is written in a language (the templates)
 *   note      {en, zh} optional one-liner
 *   kw        extra search words, both languages, space separated (synonyms, symbols, HTML tag names…)
 *   support   how MDEditor's preview treats the syntax:
 *               core (default)  CommonMark, no badge
 *               gfm             GitHub-flavoured Markdown
 *               ext             MDEditor extension (alerts, math, front matter)
 *               html            raw HTML that the sanitizer lets through
 *               none            not rendered: only the source is shown
 *   type      'syntax' (default) | 'shortcut' | 'tip' | 'languages' (the list is built from highlight.js at run time)
 *   keys      shortcut only: {mac, win}; several chords are separated by " / "
 *
 * Keep it truthful: an entry marked core/gfm/ext/html must really render in the preview (Resources/preview/app.js),
 * and an entry marked none must not. The preview renders and sanitizes one block at a time, so an HTML element that
 * spans several blocks (blank lines inside it) falls apart: write such examples as one block.
 * Tests/CheatSheet checks that every renderable example parses and promises what it shows, that every TeX formula
 * compiles, and that every code language named here is one highlight.js knows.
 */
(function (root) {
  const sc = (id, en, zh, mac, win, md, kw) => ({
    id: 'key-' + id, type: 'shortcut', title: { en, zh }, keys: { mac, win }, md, kw: kw || '',
  });

  // Helpers for writing entries. raw`…` keeps backslashes as typed (TeX); lines(…) joins its arguments with newlines.
  const raw = String.raw;
  const lines = (...parts) => parts.join('\n');

  // A table of TeX symbols, each next to the command that writes it, two pairs to a row. Takes a space-separated list.
  const symbols = (commands) => {
    const list = commands.split(/\s+/).filter(Boolean);
    const pair = (c) => (c ? `| $${c}$ | \`${c}\` ` : '|  |  ');
    const head = (a, b) => `| ${a} | ${b} | ${a} | ${b} |\n| :---: | --- | :---: | --- |`;
    const rows = [];
    for (let i = 0; i < list.length; i += 2) rows.push(`${pair(list[i])}${pair(list[i + 1])}|`);
    const body = rows.join('\n');
    return { en: `${head('Symbol', 'TeX')}\n${body}`, zh: `${head('符号', '写法')}\n${body}` };
  };

  root.CHEATSHEET_DATA = {
    version: 1,
    sections: [
      // ------------------------------------------------------------------------------------------ text
      {
        id: 'text',
        title: { en: 'Text', zh: '文本' },
        items: [
          {
            id: 'paragraph',
            title: { en: 'Paragraphs', zh: '段落' },
            md: 'This is a paragraph.\n\nThis is the next one, after a blank line.',
            note: {
              en: 'Separate paragraphs with a blank line. A single newline stays inside the same paragraph.',
              zh: '用空行分隔段落；单个换行仍属于同一个段落。',
            },
            kw: 'text p newline blank 文本 空行',
          },
          {
            id: 'line-break',
            title: { en: 'Line breaks', zh: '换行' },
            md: 'End a line with two spaces  \nto break it here.\n\nA backslash works too\\\nlike this.\n\nOr use a tag<br>like this.',
            note: {
              en: 'Two trailing spaces, a backslash or <br> force a line break. A plain newline does not. Many editors strip trailing spaces, so the backslash is the safest.',
              zh: '行尾留两个空格、加反斜杠或使用 <br> 可强制换行；普通换行不会换行。许多编辑器会去掉行尾空格，所以反斜杠最可靠。',
            },
            kw: 'br linebreak newline hard break 硬换行 两个空格 反斜杠 <br>',
          },
          {
            id: 'heading',
            title: { en: 'Headings', zh: '标题' },
            md: '# Heading 1\n## Heading 2\n### Heading 3\n#### Heading 4\n##### Heading 5\n###### Heading 6',
            note: { en: 'One to six # characters, then a space.', zh: '一到六个 #，后面加一个空格。' },
            kw: 'h1 h2 h3 h4 h5 h6 title # atx 一级 二级 三级 标题',
          },
          {
            id: 'heading-setext',
            title: { en: 'Underlined headings', zh: '下划线式标题' },
            md: 'Heading 1\n=========\n\nHeading 2\n---------',
            note: {
              en: 'A line of = or - under the text makes a level 1 or level 2 heading.',
              zh: '文字下方用一行 = 或 - 表示一级或二级标题。',
            },
            kw: 'setext underline h1 h2 = - 下划线',
          },
          {
            id: 'italic',
            title: { en: 'Italic', zh: '斜体' },
            md: '*italic* or _italic_',
            kw: 'em emphasis * _ 倾斜 强调',
          },
          {
            id: 'bold',
            title: { en: 'Bold', zh: '粗体' },
            md: '**bold** or __bold__',
            kw: 'strong emphasis ** __ 加粗 粗 强调',
          },
          {
            id: 'bold-italic',
            title: { en: 'Bold and italic', zh: '粗斜体' },
            md: '***bold italic*** or **_bold italic_**',
            kw: 'strong em *** 加粗 斜体 粗斜体',
          },
          {
            id: 'emphasis-nested',
            title: { en: 'Nested formatting', zh: '嵌套格式' },
            md: '*italic with **bold** inside*\n\n**bold with *italic* inside**\n\n~~**bold and struck out**~~\n\n[**bold link**](https://example.com) and [`code link`](https://example.com)',
            note: {
              en: 'Formats can wrap each other. Close them in the reverse order you opened them.',
              zh: '格式可以互相嵌套，按与打开相反的顺序闭合。',
            },
            kw: 'combine mix nested bold italic strike link code 组合 混合 嵌套 叠加',
          },
          {
            id: 'emphasis-words',
            title: { en: 'Emphasis inside words', zh: '单词中间的强调' },
            md: 'snake_case_name stays as it is\n\nun**believ**able: stars work inside a word\n\nEscape stars that must stay: 2\\*3\\*4',
            note: {
              en: 'An underscore inside a word never means emphasis, a star does. That is why file_names and a_b_c are safe.',
              zh: '单词内部的下划线不会触发强调，星号会。所以 file_names、a_b_c 这类写法是安全的。',
            },
            kw: 'underscore star intraword snake case variable name 下划线 星号 变量名 单词内',
          },
          {
            id: 'strike',
            title: { en: 'Strikethrough', zh: '删除线' },
            support: 'gfm',
            md: '~~strikethrough~~ or ~strikethrough~',
            note: {
              en: 'One or two tildes both work. A single tilde is not a subscript: H~2~O strikes out the 2.',
              zh: '一个或两个波浪线都可以。单个波浪线不是下标：H~2~O 会把 2 划掉。',
            },
            kw: 'del strike cross out ~~ ~ 划线 删除',
          },
          {
            id: 'inline-code',
            title: { en: 'Inline code', zh: '行内代码' },
            md: 'Use `git status` here.\n\nTo show backticks, wrap them in double backticks: `` `tick` ``',
            kw: 'code backtick ` monospace tt 反引号 代码 等宽',
          },
          {
            id: 'escape',
            title: { en: 'Escaping', zh: '转义' },
            md: '\\*not italic\\*\n\n\\# not a heading\n\n1\\. not a list',
            note: {
              en: 'A backslash makes the next special character appear literally.',
              zh: '反斜杠让后面的特殊字符按字面显示。',
            },
            kw: 'backslash literal \\ 反斜杠 字面 转义',
          },
          {
            id: 'escape-chars',
            title: { en: 'Characters you can escape', zh: '可转义的字符' },
            md: '\\\\ \\` \\* \\_ \\{ \\} \\[ \\] \\( \\) \\< \\> \\# \\+ \\- \\. \\! \\| \\~ \\$\n\nA backslash before a letter is kept: C:\\temp\\notes',
            note: {
              en: 'Any punctuation character can be escaped. A backslash before a letter or digit is just a backslash.',
              zh: '任何标点符号都可以转义；反斜杠后面是字母或数字时，就只是一个普通的反斜杠。',
            },
            kw: 'backslash punctuation literal list all 反斜杠 标点 字面 全部',
          },
          {
            id: 'symbols',
            title: { en: 'Symbols and emoji', zh: '符号与表情' },
            md: '✅ Done  ❌ Failed  ⚠️ Warning  ℹ️ Info\n\n→ ← ↑ ↓ ⇒ ✓ ✗ ★ ☆ © ® ™ ° ± × ÷ ≤ ≥ ≠\n\n🚀 🐛 🎉 👍',
            note: {
              en: 'Type or paste the characters themselves; :shortcodes: are not converted. macOS: Control+Command+Space opens the emoji picker. Windows: Win+. does.',
              zh: '直接输入或粘贴字符本身；:短代码: 不会被转换。macOS：Control+Command+空格 打开表情面板；Windows：Win+. 打开。',
            },
            kw: 'unicode emoji check mark arrow cross star copyright 勾 叉 箭头 星 版权 表情 符号 特殊字符',
          },
          {
            id: 'hr',
            title: { en: 'Horizontal rule', zh: '分隔线' },
            md: 'Above\n\n---\n\nBelow',
            note: {
              en: 'Three or more -, * or _ on a line of their own. Keep a blank line above, or --- turns the line above into a heading.',
              zh: '单独一行写三个或更多的 -、* 或 _。上面要留空行，否则 --- 会把上一行变成标题。',
            },
            kw: 'divider separator line --- *** ___ hr 水平线 分割线 分隔',
          },
          {
            id: 'html-inline',
            title: { en: 'Inline HTML', zh: '行内 HTML' },
            support: 'html',
            md: 'Press <kbd>Ctrl</kbd> + <kbd>C</kbd>\n\nH<sub>2</sub>O and x<sup>2</sup>\n\n<mark>highlighted</mark>',
            note: {
              en: 'Safe tags work; scripts are stripped by the sanitizer.',
              zh: '常用的安全标签可用；脚本会被清理器移除。',
            },
            kw: 'html kbd sub sup mark tag 键盘 上标 下标 高亮 标签',
          },
          {
            id: 'comment',
            title: { en: 'Comments', zh: '注释' },
            support: 'html',
            md: '<!-- This comment is not shown -->',
            note: { en: 'HTML comments are hidden in the preview.', zh: 'HTML 注释不会显示在预览中。' },
            kw: 'comment hidden <!-- --> 注释 隐藏',
          },
        ],
      },

      // ---------------------------------------------------------------------------------------- blocks
      {
        id: 'blocks',
        title: { en: 'Blocks', zh: '块元素' },
        items: [
          {
            id: 'blockquote',
            title: { en: 'Blockquote', zh: '引用' },
            md: '> A quote\n>\n> Second paragraph\n>\n> > A nested quote',
            kw: 'quote > cite 引用块 嵌套',
          },
          {
            id: 'blockquote-rich',
            title: { en: 'Blockquote with lists and code', zh: '带列表和代码的引用' },
            md: '> ## A heading inside a quote\n>\n> - first point\n> - second point\n>\n> ```js\n> run();\n> ```\n>\n> — *Author*',
            note: {
              en: 'Everything inside a quote needs the > at the start of its line, including the blank lines.',
              zh: '引用里的每一行都要以 > 开头，包括空行。',
            },
            kw: 'quote > list code heading cite attribution 引用 列表 代码 嵌套 出处',
          },
          {
            id: 'alerts',
            title: { en: 'Alerts', zh: '提示块' },
            support: 'ext',
            md: '> [!NOTE]\n> Useful information.\n\n> [!TIP]\n> Helpful advice.\n\n> [!IMPORTANT]\n> Key information.\n\n> [!WARNING]\n> Needs attention.\n\n> [!CAUTION]\n> Risk of harm.',
            note: {
              en: 'GitHub-style callouts: NOTE, TIP, IMPORTANT, WARNING, CAUTION.',
              zh: 'GitHub 风格的提示块：NOTE、TIP、IMPORTANT、WARNING、CAUTION。',
            },
            kw: 'callout admonition note tip important warning caution [!note] 警告 注意 提醒 提示',
          },
          {
            id: 'alerts-rich',
            title: { en: 'Alerts with lists and code', zh: '提示块里放列表和代码' },
            support: 'ext',
            md: '> [!WARNING]\n> Check these before you deploy:\n>\n> - tests pass\n> - version bumped\n>\n> ```bash\n> make release\n> ```',
            note: {
              en: 'The type is not case-sensitive. Any other type, such as [!INFO], stays an ordinary quote.',
              zh: '类型不区分大小写。其他类型（例如 [!INFO]）只会显示成普通引用。',
            },
            kw: 'callout admonition list code nested warning 提示块 警告 嵌套 列表 代码',
          },
          {
            id: 'details',
            title: { en: 'Collapsible section', zh: '折叠内容' },
            support: 'html',
            md: '<details>\n<summary>Click to expand</summary>\nHidden text, written with <b>HTML</b> tags.\n</details>',
            note: {
              en: 'Keep the whole block free of blank lines and write the contents in HTML. MDEditor renders each block on its own, so Markdown or blank lines inside <details> make it fall apart. GitHub accepts a blank line and Markdown there; MDEditor does not.',
              zh: '整块内部不要出现空行，内容也要用 HTML 写。MDEditor 逐块渲染，<details> 里出现 Markdown 或空行会让它散架。GitHub 允许在里面空行并写 Markdown，MDEditor 不行。',
            },
            kw: 'details summary collapse accordion fold spoiler 折叠 展开 收起',
          },
          {
            id: 'details-open',
            title: { en: 'Expanded by default', zh: '默认展开的折叠块' },
            support: 'html',
            md: '<details open>\n<summary>Open from the start</summary>\n<ul><li>Item one</li><li>Item two</li></ul>\n</details>',
            note: {
              en: 'Add the open attribute. As in the entry above, keep the whole block free of blank lines.',
              zh: '加上 open 属性即可。与上一条相同，整块内部不要出现空行。',
            },
            kw: 'details open summary expanded 展开 默认 折叠',
          },
          {
            id: 'front-matter',
            title: { en: 'YAML front matter', zh: 'YAML 头信息' },
            support: 'ext',
            md: '---\ntitle: My note\ntags: [markdown, notes]\n---\n\n# Content starts here',
            note: {
              en: 'Must be at the very top of the file. The preview shows it dimmed and does not interpret it.',
              zh: '必须位于文件最开头。预览以淡色显示，不做解析。',
            },
            kw: 'yaml frontmatter metadata header --- 元数据 头部',
          },
        ],
      },

      // ---------------------------------------------------------------------------------------- lists
      {
        id: 'lists',
        title: { en: 'Lists', zh: '列表' },
        items: [
          {
            id: 'ul',
            title: { en: 'Bulleted list', zh: '无序列表' },
            md: '- Item one\n- Item two\n  - Nested item\n- Item three',
            note: { en: 'Use -, * or + as the marker.', zh: '标记符可以用 -、* 或 +。' },
            kw: 'ul bullet unordered list - * + 项目符号 无序',
          },
          {
            id: 'ol',
            title: { en: 'Numbered list', zh: '有序列表' },
            md: '1. First\n2. Second\n3. Third',
            note: {
              en: 'Only the first number matters; the rest count up by themselves.',
              zh: '只有第一个数字起作用，之后会自动递增。',
            },
            kw: 'ol ordered numbered list 1. 编号 有序 数字',
          },
          {
            id: 'ol-start',
            title: { en: 'Start at another number', zh: '从指定数字开始编号' },
            md: '5. Starts at five\n6. Then six\n\nA paragraph in between.\n\n1) A parenthesis works as a marker too\n2) Same result',
            note: {
              en: 'The first number decides where counting starts. A list that does not start at 1 must follow a blank line.',
              zh: '第一个数字决定起始编号。不是从 1 开始的列表，前面必须留一个空行。',
            },
            kw: 'start number ol 1) parenthesis 起始 编号 括号',
          },
          {
            id: 'nested-list',
            title: { en: 'Nested lists', zh: '嵌套列表' },
            md: '1. Step one\n   - detail A\n   - detail B\n2. Step two\n   1. sub-step\n   2. sub-step',
            note: {
              en: 'Indent the child so it lines up under the parent’s text (3 spaces after "1. ").',
              zh: '子项缩进到与父项文字对齐（“1. ”之后 3 个空格）。',
            },
            kw: 'indent sublist child tab 缩进 子列表 嵌套',
          },
          {
            id: 'list-paragraphs',
            title: { en: 'Several paragraphs in one item', zh: '一个列表项里写多段' },
            md: '1. First item, first paragraph.\n\n   Second paragraph of the same item, indented 3 spaces.\n\n2. Second item.',
            note: {
              en: 'Indent the continuation so it lines up with the text after the marker.',
              zh: '让后续段落与标记后面的文字对齐。',
            },
            kw: 'paragraph continuation item indent loose 多段 续行 缩进',
          },
          {
            id: 'list-blocks',
            title: { en: 'Blocks inside a list item', zh: '列表项里的代码和引用' },
            md: '1. Install the tools:\n\n   ```bash\n   make setup\n   ```\n\n2. Run the build\n\n   > Keep the terminal open.',
            note: {
              en: 'Indent the code fence or quote as far as the item text.',
              zh: '代码围栏或引用的缩进要和列表项文字一致。',
            },
            kw: 'code block quote inside item indent 列表 代码块 引用 缩进',
          },
          {
            id: 'list-loose',
            title: { en: 'Loose lists', zh: '宽松列表' },
            md: '- A blank line between items\n\n- puts a paragraph\n\n- around each one',
            note: {
              en: 'If any two items are separated by a blank line, the whole list becomes loose and every item gets paragraph spacing.',
              zh: '只要有任意两项之间隔着空行，整个列表就会变成宽松列表，每一项都带段落间距。',
            },
            kw: 'loose tight spacing 宽松 紧凑 间距',
          },
          {
            id: 'list-break',
            title: { en: 'Two separate lists', zh: '把列表拆成两个' },
            md: '- First list\n- First list\n\n<!-- -->\n\n- Second list\n- Second list',
            note: {
              en: 'Lists separated only by a blank line are one list. An HTML comment between them ends the first. Changing the marker (- to *) also starts a new list.',
              zh: '只隔一个空行的两个列表仍是同一个列表。中间放一个 HTML 注释就能断开；换用另一种标记（- 换成 *）也会另起一个列表。',
            },
            kw: 'split separate restart comment 拆分 断开 重新开始',
          },
          {
            id: 'task-list',
            title: { en: 'Task list', zh: '任务列表' },
            support: 'gfm',
            md: '- [x] Done\n- [ ] To do\n- [ ] Also to do',
            kw: 'checkbox todo checklist - [ ] - [x] 待办 复选框 清单',
          },
          {
            id: 'task-nested',
            title: { en: 'Nested tasks', zh: '嵌套任务' },
            support: 'gfm',
            md: '- [x] Ship 1.2\n  - [x] Write the changelog\n  - [ ] Tag the release\n- [ ] Plan 1.3',
            note: {
              en: 'Checkboxes in the preview are display only: change them by editing the [ ] or [x] in the source.',
              zh: '预览中的复选框只用于显示：要修改请直接编辑源码里的 [ ] 或 [x]。',
            },
            kw: 'checkbox nested subtask todo 子任务 嵌套 复选框 待办',
          },
        ],
      },

      // ---------------------------------------------------------------------------------- links, images
      {
        id: 'links',
        title: { en: 'Links & images', zh: '链接与图片' },
        short: { en: 'Links', zh: '链接图片' },
        items: [
          {
            id: 'link',
            title: { en: 'Link', zh: '链接' },
            md: '[MDEditor](https://github.com/JYe16/mdeditor)',
            kw: 'url href a hyperlink [ ]( ) 超链接 网址',
          },
          {
            id: 'link-title',
            title: { en: 'Link with a title', zh: '带标题的链接' },
            md: '[MDEditor](https://github.com/JYe16/mdeditor "Shown on hover")',
            kw: 'tooltip hover title 悬停 提示',
          },
          {
            id: 'link-forms',
            title: { en: 'Title and address variants', zh: '标题与网址的其他写法' },
            md: "[Single quotes](https://example.com 'Shown on hover')\n\n[Parentheses](https://example.com (Shown on hover))\n\n[Spaces in the address](<https://example.com/my file.pdf>)\n\n[Parentheses in the address](https://en.wikipedia.org/wiki/Foo_(bar))",
            note: {
              en: 'The title can sit in double quotes, single quotes or parentheses. An address with spaces goes inside < >. Balanced parentheses in an address are fine.',
              zh: '标题可以放在双引号、单引号或括号里。含空格的地址要用 < > 包起来；地址里成对的括号没有问题。',
            },
            kw: 'title quotes spaces parentheses angle brackets url 标题 引号 空格 括号 尖括号',
          },
          {
            id: 'link-formatted',
            title: { en: 'Formatted link text', zh: '带格式的链接文字' },
            md: '[**bold link**](https://example.com)\n\n[`code link`](https://example.com)\n\n[Link text with *italic* inside](https://example.com)',
            note: { en: 'Link text can carry any inline formatting.', zh: '链接文字里可以使用任何行内格式。' },
            kw: 'bold code italic link text style 粗体 代码 斜体 链接文字',
          },
          {
            id: 'link-ref',
            title: { en: 'Reference-style link', zh: '引用式链接' },
            md: 'Read the [spec][cm] or the [GFM spec][gfm].\n\n[cm]: https://spec.commonmark.org/\n[gfm]: https://github.github.com/gfm/',
            note: {
              en: 'Define the URL once, anywhere in the document, and reuse the label.',
              zh: '在文档任意位置定义一次网址，再用标签重复引用。',
            },
            kw: 'reference definition label [ ][ ] 引用式 定义',
          },
          {
            id: 'link-ref-short',
            title: { en: 'Reference links, short forms', zh: '引用式链接的简写' },
            md: 'Visit [MDEditor][] or just [github].\n\n[MDEditor]: https://github.com/JYe16/mdeditor\n[GitHub]: https://github.com "The home page"',
            note: {
              en: 'Empty second brackets, or none, reuse the link text as the label. Labels are not case-sensitive.',
              zh: '第二对方括号留空或省略时，用链接文字本身作标签。标签不区分大小写。',
            },
            kw: 'reference label collapsed shortcut definition 引用式 标签 简写 定义',
          },
          {
            id: 'autolink',
            title: { en: 'Automatic links', zh: '自动链接' },
            support: 'gfm',
            md: '<https://example.com>\n\nhttps://example.com\n\nwww.example.com\n\n<name@example.com>',
            note: {
              en: 'Angle brackets always work. Bare web addresses are linked too (GitHub-flavoured Markdown).',
              zh: '尖括号写法始终有效；裸网址也会自动变成链接（GFM）。',
            },
            kw: 'url email mailto bare auto < > 网址 邮箱 自动',
          },
          {
            id: 'link-mail',
            title: { en: 'Email and phone links', zh: '邮件与电话链接' },
            md: '[Write to us](mailto:name@example.com)\n\n[With a subject](mailto:name@example.com?subject=Hello%20there)\n\n[Call us](tel:+15551234567)',
            note: {
              en: 'Clicking one opens your mail or phone app. MDEditor opens http, https, mailto and tel links.',
              zh: '点击后会打开系统的邮件或电话应用。MDEditor 会打开 http、https、mailto 和 tel 链接。',
            },
            kw: 'mailto tel email phone call subject 邮件 邮箱 电话 主题',
          },
          {
            id: 'anchor',
            title: { en: 'Link to a heading', zh: '链接到标题' },
            md: '[Jump to Install](#install)\n\n[跳到安装](#安装)\n\n## Install\n\n## 安装',
            note: {
              en: 'The anchor is the heading text in lowercase, spaces turned into -, punctuation removed; Chinese characters stay. A repeated heading gets -1, -2 … added.',
              zh: '锚点是小写的标题文字：空格换成 -，去掉标点，汉字保留。重复的标题会依次加上 -1、-2 ……',
            },
            kw: 'anchor id fragment toc jump # 锚点 跳转 目录',
          },
          {
            id: 'link-custom-anchor',
            title: { en: 'Your own anchor', zh: '自定义锚点' },
            support: 'html',
            md: '<a id="my-spot"></a>\n\nSome text the link below jumps back to.\n\n[Back to that spot](#my-spot)',
            note: {
              en: 'Headings get their ids automatically. For any other place, add an empty <a id="…"></a>. A custom id on a heading, or {#id} after it, is replaced by the automatic one.',
              zh: '标题的 id 是自动生成的；其他位置请放一个空的 <a id="…"></a>。给标题写自定义 id，或在标题后写 {#id}，都会被自动生成的 id 替换。',
            },
            kw: 'anchor id name jump back to top custom 锚点 返回顶部 自定义 跳转',
          },
          {
            id: 'relative-link',
            title: { en: 'Link to another file', zh: '链接到其他文件' },
            md: '[Meeting notes](./notes/meeting.md)\n\n[Spec](docs/spec.pdf)',
            note: {
              en: 'Paths are relative to this document. A Markdown file opens in MDEditor; images, PDFs and text open in their default app; anything else is only revealed in Finder or Explorer.',
              zh: '路径相对于当前文档。Markdown 文件会在 MDEditor 中打开；图片、PDF 和文本用默认应用打开；其他文件只会在访达或资源管理器中定位，不会被运行。',
            },
            kw: 'relative path file md open 相对路径 文件 打开',
          },
          {
            id: 'link-spaces',
            title: { en: 'Paths with spaces', zh: '带空格的路径' },
            md: '[Meeting notes](<./my notes/meeting 1.md>)\n\n[The same, written with %20](./my%20notes/meeting%201.md)',
            note: {
              en: 'Use / as the separator on every system. Wrap a path that has spaces in < >, or write %20. A drive path such as C:\\docs\\a.md does not become a link: use a path relative to this document.',
              zh: '所有系统都用 / 作分隔符。含空格的路径用 < > 包起来，或写成 %20。形如 C:\\docs\\a.md 的盘符路径不会变成链接，请改用相对于当前文档的路径。',
            },
            kw: 'space path windows backslash drive relative %20 空格 路径 盘符 反斜杠',
          },
          {
            id: 'image',
            title: { en: 'Image', zh: '图片' },
            md: '![Alt text](https://example.com/photo.png "Optional title")\n\n![Diagram](./images/diagram.png)',
            note: {
              en: 'Relative paths resolve against the document’s folder. This sheet shows a placeholder instead of loading images.',
              zh: '相对路径以文档所在文件夹为基准。速查表里用占位图代替真实图片。',
            },
            kw: 'img picture photo png jpg svg ![ ] 图片 图像 插图',
          },
          {
            id: 'image-ref',
            title: { en: 'Reference-style image', zh: '引用式图片' },
            md: '![Logo][logo]\n\n[logo]: ./images/logo.png "Optional title"',
            note: { en: 'Define the path once and reuse the label.', zh: '路径只定义一次，之后重复使用标签。' },
            kw: 'reference label image definition 引用式 图片 标签',
          },
          {
            id: 'image-data',
            title: { en: 'Image stored in the file', zh: '内嵌在文件里的图片' },
            md: '![Red dot](data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAAHElEQVQI12P4//8/w38GIAXDIBKE0DHxgljNBAAO9TXL0Y4OHwAAAABJRU5ErkJggg==)',
            note: {
              en: 'A data: address carries the picture inside the document, so there is no separate file. It makes the source long.',
              zh: 'data: 地址把图片直接放进文档，不需要单独的文件，但会让源码变得很长。',
            },
            kw: 'base64 data uri embed inline 内嵌 数据 地址 单文件',
          },
          {
            id: 'image-link',
            title: { en: 'Image as a link', zh: '图片链接' },
            md: '[![Alt text](./images/logo.png)](https://example.com)',
            kw: 'badge button linked image 徽章 点击图片',
          },
          {
            id: 'image-badges',
            title: { en: 'Badges', zh: '徽章' },
            md: '[![Build](https://img.shields.io/badge/build-passing-brightgreen)](https://example.com)\n[![License](https://img.shields.io/badge/license-MIT-blue)](https://example.com)',
            note: {
              en: 'Badges are small images served by a web service, so they need an internet connection.',
              zh: '徽章是网络服务提供的小图片，需要联网才能显示。',
            },
            kw: 'badge shield shields.io status build license readme 徽章 状态 构建 许可证',
          },
          {
            id: 'image-size',
            title: { en: 'Image size', zh: '调整图片大小' },
            support: 'html',
            md: '<img src="./images/logo.png" width="120" alt="Logo">',
            note: {
              en: 'Markdown has no size syntax; use an HTML <img> tag.',
              zh: 'Markdown 没有设置尺寸的语法，需要使用 HTML <img> 标签。',
            },
            kw: 'width height resize scale img 尺寸 宽度 高度 缩放',
          },
        ],
      },

      // ----------------------------------------------------------------------------------------- code
      {
        id: 'code',
        title: { en: 'Code', zh: '代码' },
        items: [
          {
            id: 'code-block',
            title: { en: 'Fenced code block', zh: '围栏代码块' },
            md: '```js\nconst answer = 42;\nconsole.log(answer);\n```',
            note: {
              en: 'Put the language right after the opening fence to get syntax highlighting.',
              zh: '在起始围栏后写上语言名，即可语法高亮。',
            },
            kw: 'fence ``` language highlight pre 代码块 高亮 围栏 语言',
          },
          {
            id: 'code-tilde',
            title: { en: 'Tilde fences', zh: '波浪线围栏' },
            md: '~~~python\nprint("hello")\n~~~',
            note: {
              en: 'A fence can be ~~~ instead of ```. The closing fence must use the same character and be at least as long.',
              zh: '围栏可以用 ~~~ 代替 ```。结束围栏必须是同一种字符，且不能比开头的短。',
            },
            kw: 'tilde fence ~~~ 波浪线 围栏',
          },
          {
            id: 'code-info',
            title: { en: 'Extra words after the language', zh: '语言名后面的附加信息' },
            md: '```js {1,3} title="app.js"\nconst a = 1;\nconst b = 2;\nconst c = 3;\n```',
            note: {
              en: 'Only the first word names the language. Extras such as {1,3} (line highlights) or title="…" are ignored: there are no line numbers and no highlighted lines.',
              zh: '只有第一个词被当作语言名。{1,3}（高亮行）、title="…" 这类附加信息会被忽略：没有行号，也没有高亮行。',
            },
            kw: 'info string title line numbers highlight lines meta 行号 高亮行 标题 附加',
          },
          {
            id: 'code-plain',
            title: { en: 'Plain code without colours', zh: '不着色的代码' },
            md: '```text\nPlain text, shown as it is.\n```\n\n```\nNo language: also plain.\n```',
            note: {
              en: 'text, or no language at all, skips highlighting. So does a name that highlight.js does not know.',
              zh: '写 text 或不写语言名都不会着色，不认识的语言名也一样。',
            },
            kw: 'plain text no highlight txt unknown 纯文本 无高亮 不着色',
          },
          {
            id: 'code-block-nested',
            title: { en: 'Show backticks inside code', zh: '代码块里显示反引号' },
            md: '````md\n```js\nconsole.log(1);\n```\n````',
            note: {
              en: 'Wrap code that contains ``` in a longer fence (4 backticks, or ~~~).',
              zh: '外层用更长的围栏（4 个反引号或 ~~~），就能包住含 ``` 的内容。',
            },
            kw: 'nested fence tilde ~~~ ```` 嵌套 波浪线 反引号',
          },
          {
            id: 'code-indented',
            title: { en: 'Indented code', zh: '缩进代码块' },
            md: '    four spaces make\n    a code block',
            note: {
              en: 'Indent every line by 4 spaces (or one tab). Fenced blocks are easier to read.',
              zh: '每行缩进 4 个空格（或一个 Tab）。围栏代码块更易读。',
            },
            kw: 'indent tab spaces 缩进 空格',
          },
          {
            id: 'code-diff',
            title: { en: 'Diff', zh: '差异对比' },
            md: '```diff\n- removed line\n+ added line\n  unchanged line\n```',
            kw: 'diff patch git changes 差异 补丁 增删 对比',
          },
          {
            id: 'code-names',
            title: { en: 'Language names to write', zh: '围栏里要写的语言名' },
            md: '| Language | Write | Also works |\n| --- | --- | --- |\n| JavaScript | `js` | `javascript` `jsx` |\n| TypeScript | `ts` | `typescript` `tsx` |\n| Python | `python` | `py` |\n| Shell script | `bash` | `sh` `zsh` |\n| Terminal session | `console` | `shell` `shellsession` |\n| HTML / XML | `html` | `xml` `svg` |\n| CSS | `css` | `scss` `less` |\n| JSON | `json` | `jsonc` |\n| YAML | `yaml` | `yml` |\n| TOML / INI | `toml` | `ini` |\n| Markdown | `md` | `markdown` |\n| SQL | `sql` | |\n| C | `c` | `h` |\n| C++ | `cpp` | `c++` `cc` `hpp` |\n| C# | `csharp` | `cs` `c#` |\n| Java | `java` | |\n| Kotlin | `kotlin` | `kt` |\n| Swift | `swift` | |\n| Objective-C | `objc` | `objectivec` |\n| Go | `go` | `golang` |\n| Rust | `rust` | `rs` |\n| Ruby | `ruby` | `rb` |\n| PHP | `php` | |\n| Dockerfile | `dockerfile` | `docker` |\n| Makefile | `makefile` | `make` `mk` |\n| LaTeX | `latex` | `tex` |\n| Diff | `diff` | `patch` |',
            note: {
              en: 'Names are not case-sensitive. PowerShell, Dart, Elixir and other languages that are not bundled are shown as plain text.',
              zh: '语言名不区分大小写。PowerShell、Dart、Elixir 等没有内置的语言会按纯文本显示。',
            },
            kw: 'language name alias fence highlight js ts py sh yml 语言名 别名 围栏 高亮 对照',
          },
          {
            id: 'code-sample-web',
            title: { en: 'Examples: web', zh: '示例：网页' },
            md: '```html\n<button class="primary" disabled>Save</button>\n```\n\n```css\n.primary { color: #fff; background: #0969da; }\n```\n\n```ts\nconst total = items.reduce((sum, i) => sum + i.price, 0);\n```\n\n```json\n{ "name": "mdeditor", "version": "1.2.0" }\n```',
            kw: 'html css typescript json example sample web frontend 示例 网页 前端',
          },
          {
            id: 'code-sample-script',
            title: { en: 'Examples: scripts and data', zh: '示例：脚本与数据' },
            md: '```bash\ngit checkout -b feature/cheat-sheet\nnpm install && npm test\n```\n\n```python\ndef greet(name: str) -> str:\n    return f"Hello, {name}!"\n```\n\n```sql\nSELECT name, COUNT(*) AS posts\nFROM users JOIN posts USING (id)\nGROUP BY name;\n```\n\n```yaml\nservices:\n  web:\n    image: nginx:latest\n    ports: ["8080:80"]\n```',
            kw: 'bash shell python sql yaml example sample script 示例 脚本 数据 配置',
          },
          {
            id: 'code-sample-app',
            title: { en: 'Examples: apps and systems', zh: '示例：应用与系统语言' },
            md: '```swift\nstruct Note { var title: String; var tags: [String] = [] }\n```\n\n```csharp\npublic record Note(string Title, string[] Tags);\n```\n\n```go\nfunc Add(a, b int) int { return a + b }\n```\n\n```rust\nfn main() { println!("Hello"); }\n```',
            kw: 'swift csharp c# go rust java kotlin example sample 示例 应用 系统',
          },
          {
            id: 'code-languages',
            type: 'languages',
            title: { en: 'Highlighted languages', zh: '支持高亮的语言' },
            note: {
              en: 'Write one of these names (or an alias) after the opening fence. Anything else is shown as plain text.',
              zh: '在起始围栏后写这些名称（或别名）之一。其他语言会按纯文本显示。',
            },
            kw: 'languages syntax highlight lang js ts py sh 语言 高亮 语法',
          },
        ],
      },

      // --------------------------------------------------------------------------------------- tables
      {
        id: 'tables',
        title: { en: 'Tables', zh: '表格' },
        items: [
          {
            id: 'table',
            title: { en: 'Table', zh: '表格' },
            support: 'gfm',
            md: '| Name | Role |\n| ---- | ---- |\n| Ada  | Dev  |\n| Bo   | QA   |',
            note: {
              en: 'The row of dashes under the header is required. Columns do not need to line up.',
              zh: '表头下面那行横线必不可少；各列不需要对齐。',
            },
            kw: 'grid | th td header row column 表头 行 列 竖线',
          },
          {
            id: 'table-align',
            title: { en: 'Column alignment', zh: '列对齐' },
            support: 'gfm',
            md: '| Left | Center | Right |\n| :--- | :----: | ----: |\n| a    | b      | c     |',
            note: {
              en: 'Colons in the divider row set the alignment: left, both sides for center, right.',
              zh: '分隔行里的冒号决定对齐：冒号在左为左对齐，两侧都有为居中，在右为右对齐。',
            },
            kw: 'align left right center :--- :---: ---: 对齐 居中 靠左 靠右',
          },
          {
            id: 'table-minimal',
            title: { en: 'Table without outer pipes', zh: '省略两端竖线的表格' },
            support: 'gfm',
            md: 'Name | Role\n--- | ---\nAda | Dev\nBo | QA',
            note: {
              en: 'The pipes at the start and end of a row are optional. Header and divider row need the same number of columns.',
              zh: '每行开头和结尾的竖线可以省略。表头和分隔行的列数必须一致。',
            },
            kw: 'compact short simple pipes optional 简写 省略 竖线',
          },
          {
            id: 'table-inline',
            title: { en: 'Formatting and pipes in cells', zh: '单元格里的格式与竖线' },
            support: 'gfm',
            md: '| Syntax | Result |\n| --- | --- |\n| `a \\| b` | a pipe inside code |\n| **bold**, *italic* | formatting works |',
            note: {
              en: 'Escape a literal | with a backslash. A cell holds one line; use <br> to break it.',
              zh: '字面的竖线用反斜杠转义。单元格只能写一行，需要换行请用 <br>。',
            },
            kw: 'pipe escape cell br \\| 竖线 转义 单元格',
          },
          {
            id: 'table-content',
            title: { en: 'Links, code, images and math in cells', zh: '单元格里放链接、代码、图片和公式' },
            support: 'gfm',
            md: '| Item | Example |\n| --- | --- |\n| Link | [MDEditor](https://example.com) |\n| Code | `x = 1` |\n| Image | ![Logo](./images/logo.png) |\n| Math | $x^2$ |\n| Emoji | ✅ |',
            kw: 'cell link code image math emoji content 单元格 链接 代码 图片 公式',
          },
          {
            id: 'table-multiline',
            title: { en: 'Several lines in a cell', zh: '单元格里写多行' },
            support: 'gfm',
            md: '| Step | Detail |\n| --- | --- |\n| 1 | First line<br>second line |\n| 2 | • one<br>• two |',
            note: {
              en: 'A cell holds one line of source. Use <br> for line breaks; a list has to be typed out with bullet characters.',
              zh: '单元格在源码里只能占一行。换行用 <br>；列表只能用项目符号字符手写。',
            },
            kw: 'br multiline break newline list cell 多行 换行 单元格 列表',
          },
          {
            id: 'table-matrix',
            title: { en: 'Feature matrix', zh: '功能对照表' },
            support: 'gfm',
            md: '| Feature | Free | Pro |\n| --- | :---: | :---: |\n| Preview | ✅ | ✅ |\n| Export | ❌ | ✅ |\n| Sync | | ✅ |',
            note: {
              en: 'Centered columns with check marks make a quick comparison. An empty cell is fine.',
              zh: '居中的列加上对勾和叉号，适合快速对比。空单元格也没问题。',
            },
            kw: 'comparison matrix check cross yes no pricing compare 对比 对照 矩阵 对勾 叉',
          },
          {
            id: 'table-html',
            title: { en: 'Merged cells (HTML table)', zh: '合并单元格（HTML 表格）' },
            support: 'html',
            md: '<table>\n<tr><th colspan="2">Merged header</th></tr>\n<tr><td rowspan="2">Tall cell</td><td>B1</td></tr>\n<tr><td>B2</td></tr>\n</table>',
            note: {
              en: 'Markdown tables cannot merge cells; an HTML table can. Keep it free of blank lines, and write the contents in HTML.',
              zh: 'Markdown 表格不能合并单元格，HTML 表格可以。整个表格不要出现空行，里面的内容也要用 HTML 写。',
            },
            kw: 'merge colspan rowspan span html table 合并 跨列 跨行 单元格',
          },
        ],
      },

      // ------------------------------------------------------------------------------------------ html
      {
        id: 'html',
        title: { en: 'HTML tricks', zh: 'HTML 技巧' },
        short: { en: 'HTML', zh: 'HTML' },
        items: [
          {
            id: 'html-color',
            title: { en: 'Text color (red text)', zh: '文字颜色（红字）' },
            support: 'html',
            md: '<span style="color:red">Red text</span>, <span style="color:#d00">dark red (hex)</span>, <span style="color:rgb(0,120,215)">blue (rgb)</span>\n\n<span style="color:green; font-weight:bold">Green and bold</span>\n\n<span style="color:red">**Bold and red**</span>\n\nOld style: <font color="red">red, with a font tag</font>',
            note: {
              en: 'Markdown has no color syntax, but inline HTML works. Any CSS color is fine, and Markdown on the same line inside the span still works. Pick colors that read well on both light and dark backgrounds. GitHub removes style attributes, so the color only shows in apps like MDEditor.',
              zh: 'Markdown 本身没有颜色语法，但可以用行内 HTML。任何 CSS 颜色都可以，span 里同一行的 Markdown 仍然有效。请选在浅色和深色背景上都清晰的颜色。GitHub 会移除 style 属性，所以颜色只在 MDEditor 这类应用里可见。',
            },
            kw: 'color colour red green blue font span style text hex rgb 颜色 红色 红字 字体颜色 蓝色 绿色 文字',
          },
          {
            id: 'html-background',
            title: { en: 'Highlight and background color', zh: '高亮与背景色' },
            support: 'html',
            md: '<span style="background-color:yellow; color:#000">Yellow highlight</span>\n\n<span style="background:#ffe08a; color:#000; padding:2px 6px; border-radius:4px">A padded marker</span>\n\n<mark>The mark tag</mark>',
            note: {
              en: 'Set the text color together with the background, so the text stays readable in dark mode.',
              zh: '背景色请和文字颜色一起设置，这样在深色模式下文字也清晰。',
            },
            kw: 'background highlight marker yellow mark bg 背景 高亮 荧光笔 标记',
          },
          {
            id: 'html-font',
            title: { en: 'Font size, family and style', zh: '字号、字体与样式' },
            support: 'html',
            md: '<span style="font-size:24px">Large</span> and <span style="font-size:0.8em">small</span>\n\n<span style="font-family:Georgia,serif">Serif</span> and <span style="font-family:monospace">monospace</span>\n\n<span style="font-style:italic; font-weight:600; letter-spacing:2px">Italic, semi-bold, spaced</span>\n\n<span style="opacity:.5">Faded</span>',
            note: {
              en: 'The style attribute accepts ordinary CSS.',
              zh: 'style 属性可以写普通的 CSS。',
            },
            kw: 'font size family style weight letter spacing opacity css big small 字号 字体 大小 粗细 间距 透明度',
          },
          {
            id: 'html-underline',
            title: { en: 'Underline and other decorations', zh: '下划线与文字装饰' },
            support: 'html',
            md: '<u>Underlined</u>\n\n<ins>Inserted</ins>, <del>deleted</del> and <s>struck out</s>\n\n<span style="text-decoration:underline wavy red">Wavy red underline</span>\n\n<span style="text-decoration:overline">Overline</span>',
            note: {
              en: 'Markdown has no underline syntax: use <u>.',
              zh: 'Markdown 没有下划线语法，请使用 <u>。',
            },
            kw: 'underline u ins del strike decoration wavy overline 下划线 波浪线 上划线 装饰',
          },
          {
            id: 'html-align',
            title: { en: 'Align text', zh: '文字对齐' },
            support: 'html',
            md: '<p align="center">Centered</p>\n\n<p align="right">Right aligned</p>\n\n<div style="text-align:center">Also centered, with CSS</div>\n\n<center>The old center tag</center>',
            note: {
              en: 'Write the contents in HTML: Markdown inside these elements is not converted.',
              zh: '里面的内容请用 HTML 写：这些元素内部的 Markdown 不会被转换。',
            },
            kw: 'align center right left justify middle text-align 居中 靠右 靠左 对齐 两端对齐',
          },
          {
            id: 'html-align-image',
            title: { en: 'Center or float an image', zh: '图片居中或环绕' },
            support: 'html',
            md: '<p align="center"><img src="./images/logo.png" width="96" alt="Logo"></p>\n\n<img src="./images/logo.png" width="64" align="right" alt="Logo">Text flows around an image that floats to the right.',
            kw: 'image center float right left wrap logo 图片 居中 环绕 靠右 浮动',
          },
          {
            id: 'html-figure',
            title: { en: 'Image with a caption', zh: '带图注的图片' },
            support: 'html',
            md: '<figure>\n<img src="./images/diagram.png" width="240" alt="Diagram">\n<figcaption>Figure 1. The architecture</figcaption>\n</figure>',
            note: {
              en: 'Keep the figure free of blank lines.',
              zh: 'figure 里面不要出现空行。',
            },
            kw: 'figure figcaption caption image 图注 说明 题注 图片',
          },
          {
            id: 'html-spaces',
            title: { en: 'Extra spaces and blank lines', zh: '多余空格与空行' },
            support: 'html',
            md: 'Non&nbsp;breaking&nbsp;words stay together.\n\na&nbsp;&nbsp;&nbsp;&nbsp;b has four spaces between.\n\n&emsp;&emsp;Two em spaces indent this first line (中文首行缩进两格).\n\nAbove\n\n&nbsp;\n\nBelow, after a blank gap',
            note: {
              en: 'Markdown collapses extra spaces. &nbsp; is a normal-width space, &ensp; half an em, &emsp; a full em, &thinsp; a thin one. A paragraph that holds only &nbsp; leaves a blank gap; a <br> on its own line does too.',
              zh: 'Markdown 会合并多余的空格。&nbsp; 是普通宽度的空格，&ensp; 是半个字宽，&emsp; 是一个字宽，&thinsp; 是窄空格。只含 &nbsp; 的段落能留出空行，单独一行的 <br> 也可以。中文首行缩进两格写 &emsp;&emsp;。',
            },
            kw: 'nbsp emsp ensp thinsp space indent blank line gap br 空格 缩进 首行缩进 空行 不间断 全角',
          },
          {
            id: 'html-entities',
            title: { en: 'Special characters (entities)', zh: '特殊字符（实体）' },
            support: 'html',
            md: '&copy; &reg; &trade; &hellip; &mdash; &ndash; &rarr; &larr; &hearts; &times; &deg; &frac12;\n\n&#9731; &#x2713; &lt;tag&gt; &amp;',
            note: {
              en: 'Written by name (&copy;) or number (&#9731;, &#x2713;). The ones you need most: &lt; &gt; &amp; to show < > & as text.',
              zh: '可以按名称（&copy;）或编号（&#9731;、&#x2713;）书写。最常用的是 &lt; &gt; &amp;，用来把 < > & 当文字显示。',
            },
            kw: 'entity entities html character copyright arrow amp lt gt symbol 实体 特殊字符 版权 箭头 符号',
          },
          {
            id: 'html-sub-sup',
            title: { en: 'Subscript and superscript', zh: '上标与下标' },
            support: 'html',
            md: 'H<sub>2</sub>O and CO<sub>2</sub>\n\nE = mc<sup>2</sup>, 1<sup>st</sup>, 2<sup>nd</sup>\n\nx<sub>i</sub><sup>2</sup>',
            note: {
              en: 'Markdown has no syntax for these. For formulas, $x_i^2$ looks better.',
              zh: 'Markdown 没有对应的语法。写公式时，用 $x_i^2$ 效果更好。',
            },
            kw: 'sub sup subscript superscript chemical ordinal 上标 下标 化学式 次方 序数',
          },
          {
            id: 'html-kbd',
            title: { en: 'Keyboard keys', zh: '键盘按键' },
            support: 'html',
            md: 'Press <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>\n\nSave: <kbd>⌘</kbd> <kbd>S</kbd>',
            note: { en: 'Drawn like keycaps.', zh: '显示成键帽的样子。' },
            kw: 'kbd key keyboard shortcut keycap 按键 键盘 快捷键 键帽',
          },
          {
            id: 'html-abbr',
            title: { en: 'Tooltips and abbreviations', zh: '悬停提示与缩写' },
            support: 'html',
            md: '<abbr title="HyperText Markup Language">HTML</abbr>\n\n<span title="Shown on hover">Hover over me</span>',
            note: {
              en: 'The title attribute becomes the tooltip the system shows on hover.',
              zh: 'title 属性的内容会在鼠标悬停时显示为系统提示。',
            },
            kw: 'abbr abbreviation title tooltip hover acronym 缩写 提示 悬停 气泡',
          },
          {
            id: 'html-ruby',
            title: { en: 'Pinyin and furigana (ruby)', zh: '拼音与注音（ruby）' },
            support: 'html',
            md: '<ruby>汉<rp>(</rp><rt>hàn</rt><rp>)</rp></ruby><ruby>字<rp>(</rp><rt>zì</rt><rp>)</rp></ruby>\n\n<ruby>漢字<rt>かんじ</rt></ruby>',
            note: {
              en: 'The reading is drawn above the characters.',
              zh: '注音显示在文字上方。',
            },
            kw: 'ruby rt rp pinyin furigana reading annotation 拼音 注音 振假名 读音 汉字',
          },
          {
            id: 'html-inline-tags',
            title: { en: 'Other inline tags', zh: '其他行内标签' },
            support: 'html',
            md: '| Tag | Result |\n| --- | --- |\n| `<q>` | <q>a short quote</q> |\n| `<cite>` | <cite>A Book Title</cite> |\n| `<dfn>` | <dfn>a defined term</dfn> |\n| `<samp>` | <samp>program output</samp> |\n| `<var>` | <var>x</var> |\n| `<small>` | <small>fine print</small> |\n| `<b>` and `<i>` | <b>bold</b> and <i>italic</i> |\n| `<bdo dir="rtl">` | <bdo dir="rtl">abc</bdo> |',
            kw: 'q cite dfn samp var small b i bdo quote citation tags inline 引用 引文 术语 输出 变量 小字',
          },
          {
            id: 'html-dl',
            title: { en: 'Definition list', zh: '定义列表' },
            support: 'html',
            md: '<dl>\n<dt>Term</dt>\n<dd>Its definition</dd>\n<dt>Another term</dt>\n<dd>Another definition</dd>\n</dl>',
            note: {
              en: 'Markdown has no definition lists. An HTML <dl> works; keep it free of blank lines.',
              zh: 'Markdown 没有定义列表语法，HTML 的 <dl> 可以；里面不要出现空行。',
            },
            kw: 'dl dt dd definition list term glossary 定义列表 术语 词汇表',
          },
          {
            id: 'html-ol-types',
            title: { en: 'Letters, roman numerals, counting down', zh: '字母、罗马数字与倒序编号' },
            support: 'html',
            md: '<ol type="a" start="3">\n<li>Letters, starting at c</li>\n<li>Next</li>\n</ol>\n\n<ol type="I">\n<li>Roman numerals</li>\n<li>Next</li>\n</ol>\n\n<ol reversed>\n<li>Counts down</li>\n<li>Next</li>\n</ol>',
            note: {
              en: 'Markdown numbered lists always use digits. An HTML <ol> can use type="a", "A", "i" or "I", start, and reversed.',
              zh: 'Markdown 的有序列表只能用阿拉伯数字。HTML 的 <ol> 可以用 type="a"、"A"、"i"、"I"，还有 start 和 reversed。',
            },
            kw: 'ol type letters roman numerals reversed start alphabet 字母 罗马数字 倒序 编号 列表',
          },
          {
            id: 'html-progress',
            title: { en: 'Progress and meter bars', zh: '进度条与计量条' },
            support: 'html',
            md: '<progress value="70" max="100">70%</progress>\n\n<meter value="0.6">60%</meter>',
            kw: 'progress meter bar percent status 进度条 进度 百分比 计量',
          },
          {
            id: 'html-box',
            title: { en: 'Callout box', zh: '彩色提示框' },
            support: 'html',
            md: '<div style="border-left:4px solid #d29922; background:rgba(210,153,34,.12); padding:8px 12px; border-radius:4px">⚠️ <b>Heads up</b>: write the contents in HTML.</div>\n\n<div style="border:1px solid #0969da; padding:8px 12px; border-radius:6px">A plain outlined box.</div>',
            note: {
              en: 'For the standard NOTE, TIP and WARNING boxes use Alerts instead. This is for custom ones; keep the contents in HTML.',
              zh: '常规的 NOTE、TIP、WARNING 提示框请用“提示块”。这里是自定义样式的框，里面的内容请用 HTML。',
            },
            kw: 'box callout border background panel card banner 框 提示框 边框 背景 横幅 卡片',
          },
          {
            id: 'html-svg',
            title: { en: 'Inline SVG graphics', zh: '内嵌 SVG 图形' },
            support: 'html',
            md: '<svg width="120" height="40" viewBox="0 0 120 40"><rect width="120" height="40" rx="8" fill="#0969da"/><text x="60" y="26" fill="#fff" font-size="16" text-anchor="middle">SVG</text></svg>',
            note: {
              en: 'SVG markup stays; scripts and event handlers inside it are removed.',
              zh: 'SVG 标记会保留；其中的脚本和事件属性会被移除。',
            },
            kw: 'svg vector graphic drawing shape inline 矢量 图形 绘图 内嵌',
          },
        ],
      },

      // ------------------------------------------------------------------------------------------ math
      {
        id: 'math',
        title: { en: 'Math', zh: '数学公式' },
        short: { en: 'Math', zh: '公式' },
        items: [
          {
            id: 'math-inline',
            title: { en: 'Inline math', zh: '行内公式' },
            support: 'ext',
            md: 'Euler: $e^{i\\pi} + 1 = 0$',
            note: {
              en: 'KaTeX renders the TeX between single dollar signs.',
              zh: 'KaTeX 会渲染单个美元符号之间的 TeX。',
            },
            kw: 'latex tex katex formula equation $ 公式 数学 行内',
          },
          {
            id: 'math-block',
            title: { en: 'Display math', zh: '独立公式块' },
            support: 'ext',
            md: '$$\n\\int_{0}^{1} x^{2}\\,dx = \\frac{1}{3}\n$$',
            note: {
              en: 'Put $$ on lines of their own, or write $$ … $$ inside a line to center the formula.',
              zh: '$$ 单独成行；也可以在行内写 $$ … $$，让公式居中显示。',
            },
            kw: 'latex tex katex formula equation display block $$ 公式 数学 块 居中',
          },
          {
            id: 'math-common',
            title: { en: 'Common TeX', zh: '常用 TeX 写法' },
            support: 'ext',
            md: '- Fraction: $\\frac{a}{b}$\n- Root: $\\sqrt{x}$ and $\\sqrt[3]{x}$\n- Sum: $\\sum_{i=1}^{n} i$\n- Greek: $\\alpha, \\beta, \\gamma$\n- Sub and superscript: $x_i^2$\n- Matrix: $\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$',
            kw: 'fraction frac sqrt root sum integral greek matrix subscript superscript 分数 根号 求和 积分 希腊 矩阵 上标 下标',
          },
          {
            id: 'math-fractions',
            title: { en: 'Fractions', zh: '分数' },
            support: 'ext',
            md: raw`- Fraction: $\frac{a}{b}$
- Always large: $\dfrac{a}{b}$
- Always small: $\tfrac{a}{b}$
- Continued fraction: $\cfrac{1}{1+\cfrac{1}{x}}$
- Binomial coefficient: $\binom{n}{k}$
- Plain slash: $a/b$`,
            kw: 'fraction frac dfrac tfrac cfrac binom binomial divide 分数 分式 二项式 除',
          },
          {
            id: 'math-scripts',
            title: { en: 'Superscripts and subscripts', zh: '上标与下标' },
            support: 'ext',
            md: raw`- Superscript: $x^2$, $x^{10}$
- Subscript: $x_i$, $x_{ij}$
- Both: $x_i^2$
- Stacked: $x^{y^z}$
- Before the letter: $^{14}_{6}\mathrm{C}$`,
            note: {
              en: 'Use braces when the script is more than one character: x^{10}, not x^10.',
              zh: '上下标超过一个字符时要加花括号：x^{10}，而不是 x^10。',
            },
            kw: 'superscript subscript power index exponent sup sub 上标 下标 幂 指数 次方',
          },
          {
            id: 'math-roots',
            title: { en: 'Roots', zh: '根号' },
            support: 'ext',
            md: raw`- Square root: $\sqrt{x}$
- n-th root: $\sqrt[n]{x}$
- Nested: $\sqrt{1+\sqrt{x}}$
- Over a fraction: $\sqrt{\frac{a+b}{c}}$`,
            kw: 'root sqrt square cube radical 根号 平方根 立方根 开方',
          },
          {
            id: 'math-big-ops',
            title: { en: 'Sums, products, integrals and limits', zh: '求和、连乘、积分与极限' },
            support: 'ext',
            md: raw`- Sum: $\sum_{i=1}^{n} i = \frac{n(n+1)}{2}$
- Product: $\prod_{i=1}^{n} i = n!$
- Integral: $\int_{0}^{1} x^2\,dx$
- Double and contour: $\iint_D f\,dA$, $\oint_C F\cdot dr$
- Limit: $\lim_{x \to 0} \frac{\sin x}{x} = 1$
- Union and intersection: $\bigcup_{i} A_i$, $\bigcap_{i} A_i$`,
            note: {
              en: 'In a line of text the limits sit beside the symbol; in $$ … $$ they sit above and below. Write \\displaystyle first to force the large form.',
              zh: '在行内公式里，上下限放在符号旁边；在 $$ … $$ 里则放在符号上下。需要大号形式时，在前面写 \\displaystyle。',
            },
            kw: 'sum sigma product pi integral limit lim bigcup bigcap displaystyle 求和 连乘 积分 极限 并集 交集',
          },
          {
            id: 'math-functions',
            title: { en: 'Functions and operators', zh: '函数与运算符' },
            support: 'ext',
            md: raw`- Trigonometry: $\sin\theta$, $\cos\theta$, $\tan\theta$
- Logarithms: $\log_2 n$, $\ln x$, $\exp(x)$
- Others: $\max$, $\min$, $\det A$, $\gcd(a,b)$
- Modulo: $a \bmod b$, $a \equiv b \pmod n$
- Your own name: $\operatorname{argmax}_{x} f(x)$`,
            note: {
              en: 'A backslash before the name sets it upright. Without it the letters are italic variables: sin is s·i·n.',
              zh: '名字前加反斜杠，字母会以正体显示；不加的话是斜体变量：sin 会被当成 s·i·n。',
            },
            kw: 'sin cos tan log ln exp max min det gcd mod operatorname argmax trig function 三角 对数 函数 取模',
          },
          {
            id: 'math-greek',
            title: { en: 'Greek letters', zh: '希腊字母（小写）' },
            support: 'ext',
            md: symbols(raw`\alpha \beta \gamma \delta \epsilon \varepsilon \zeta \eta \theta \vartheta \iota \kappa \lambda \mu \nu \xi \pi \varpi \rho \varrho \sigma \varsigma \tau \upsilon \phi \varphi \chi \psi \omega`),
            note: {
              en: 'Letters that look like Latin ones (omicron) just use the Latin letter. The var… forms are the alternative shapes.',
              zh: '长得和拉丁字母一样的（如 omicron）直接用拉丁字母；var… 开头的是另一种字形。',
            },
            kw: 'greek alpha beta gamma delta epsilon theta lambda mu pi sigma phi omega letters 希腊 字母 小写',
          },
          {
            id: 'math-greek-upper',
            title: { en: 'Capital Greek letters', zh: '希腊字母（大写）' },
            support: 'ext',
            md: symbols(raw`\Gamma \Delta \Theta \Lambda \Xi \Pi \Sigma \Upsilon \Phi \Psi \Omega`),
            kw: 'greek capital uppercase gamma delta theta lambda xi pi sigma phi psi omega 希腊 字母 大写',
          },
          {
            id: 'math-operators',
            title: { en: 'Operators', zh: '运算符号' },
            support: 'ext',
            md: symbols(raw`\pm \mp \times \div \cdot \ast \star \circ \bullet \oplus \otimes \ominus \odot`),
            kw: 'plus minus times divide dot multiply circle operator 加减 乘 除 点乘 叉乘 运算',
          },
          {
            id: 'math-relations',
            title: { en: 'Comparison and relations', zh: '比较与关系' },
            support: 'ext',
            md: symbols(raw`\leq \geq \neq \approx \equiv \sim \simeq \cong \propto \ll \gg \prec \succ \perp \parallel \mid`),
            kw: 'less greater equal not equal approx congruent proportional parallel perpendicular relation 小于 大于 不等 约等 恒等 正比 平行 垂直 关系',
          },
          {
            id: 'math-sets-logic',
            title: { en: 'Sets and logic', zh: '集合与逻辑' },
            support: 'ext',
            md: symbols(raw`\in \notin \ni \subset \supset \subseteq \supseteq \cup \cap \setminus \emptyset \varnothing \forall \exists \nexists \neg \land \lor \implies \iff \therefore \because \top \bot \vdash \models`),
            kw: 'set element subset union intersection empty forall exists not and or implies iff therefore 集合 属于 子集 并 交 空集 任意 存在 非 与 或 推出 等价 所以 因为 逻辑',
          },
          {
            id: 'math-arrows',
            title: { en: 'Arrows', zh: '箭头' },
            support: 'ext',
            md: symbols(raw`\to \leftarrow \leftrightarrow \Rightarrow \Leftarrow \Leftrightarrow \mapsto \uparrow \downarrow \nearrow \searrow \longrightarrow \hookrightarrow \rightleftharpoons \xrightarrow{text} \xleftarrow{text}`),
            note: {
              en: '\\xrightarrow{text} stretches over the text you put in the braces.',
              zh: '\\xrightarrow{text} 会随花括号里的文字拉长。',
            },
            kw: 'arrow right left maps to implies xrightarrow 箭头 映射 推出 反应',
          },
          {
            id: 'math-misc-symbols',
            title: { en: 'Other symbols and dots', zh: '其他符号与省略号' },
            support: 'ext',
            md: symbols(raw`\infty \partial \nabla \hbar \ell \Re \Im \aleph \prime \angle \triangle \square \diamond \checkmark \degree \ldots \cdots \vdots \ddots`),
            kw: 'infinity partial nabla gradient planck real imaginary angle triangle degree dots ellipsis 无穷 偏导 梯度 角 三角形 度 省略号',
          },
          {
            id: 'math-accents',
            title: { en: 'Accents and vectors', zh: '帽子、横线与向量' },
            support: 'ext',
            md: symbols(raw`\hat{x} \widehat{xy} \bar{x} \overline{xy} \vec{v} \overrightarrow{AB} \dot{x} \ddot{x} \tilde{x} \widetilde{xy} \acute{x} \grave{x} \check{x} \breve{x} \underline{x}`),
            kw: 'hat bar vec vector dot tilde overline underline accent derivative mean 帽 横线 向量 导数 上划线 下划线 均值',
          },
          {
            id: 'math-over-under',
            title: { en: 'Braces, stacking and over/under', zh: '括线、叠放与上下标注' },
            support: 'ext',
            md: symbols(raw`\overbrace{a+b}^{n} \underbrace{a+b}_{n} \overset{!}{=} \underset{a}{b} \stackrel{def}{=} \xrightarrow{abc}`),
            kw: 'overbrace underbrace overset underset stackrel brace annotate label 上括线 下括线 叠放 标注',
          },
          {
            id: 'math-fonts',
            title: { en: 'Fonts: bold, blackboard, script', zh: '字体：粗体、黑板体、花体' },
            support: 'ext',
            md: symbols(raw`\mathbb{R} \mathbb{N} \mathbb{Z} \mathbb{Q} \mathbb{C} \mathcal{L} \mathcal{O} \mathfrak{g} \mathscr{F} \mathbf{x} \boldsymbol{\alpha} \mathrm{d} \mathit{abc} \mathsf{A} \mathtt{A}`),
            note: {
              en: '\\mathbb is for number sets (R, N, Z, Q, C), \\mathbf for bold vectors and matrices, \\mathrm for upright text such as units and the d in dx.',
              zh: '\\mathbb 用于数集（R、N、Z、Q、C），\\mathbf 用于粗体向量和矩阵，\\mathrm 用于正体文字，如单位和 dx 里的 d。',
            },
            kw: 'mathbb mathcal mathbf mathrm mathfrak mathscr boldsymbol blackboard calligraphic bold font real numbers 黑板粗体 花体 粗体 正体 字体 实数 自然数',
          },
          {
            id: 'math-text-spacing',
            title: { en: 'Text and spacing', zh: '文字与空格' },
            support: 'ext',
            md: raw`- Words inside a formula: $x = 5 \text{ if } y > 0$
- Thin, medium, thick space: $a\,b$, $a\:b$, $a\;b$
- Wide space: $a\quad b$, $a\qquad b$
- Back up a little: $a\!b$
- Invisible placeholder: $\phantom{xx}y$`,
            note: {
              en: 'TeX ignores the spaces you type inside a formula. Use \\text{…} for words and the commands above for spacing.',
              zh: '公式里手敲的空格会被 TeX 忽略。文字请用 \\text{…}，间距用上面的命令。',
            },
            kw: 'text space spacing quad qquad thin phantom hspace words 文字 空格 间距 空白 占位',
          },
          {
            id: 'math-brackets',
            title: { en: 'Brackets that grow', zh: '自动变大的括号' },
            support: 'ext',
            md: raw`- Automatic size: $\left( \frac{a}{b} \right)$, $\left[ \frac{a}{b} \right]$
- Braces: $\left\{ \frac{a}{b} \right\}$
- One side only: $\left. \frac{df}{dx} \right|_{x=0}$
- Fixed sizes: $\big( \Big( \bigg( \Bigg($
- Angle, floor, ceiling: $\langle x \rangle$, $\lfloor x \rfloor$, $\lceil x \rceil$
- Absolute value and norm: $\lvert x \rvert$, $\lVert x \rVert$`,
            note: {
              en: 'Every \\left needs a matching \\right. Use a dot (\\left. or \\right.) for the side that stays empty.',
              zh: '每个 \\left 都要有对应的 \\right；不需要的一侧用一个点（\\left. 或 \\right.）。',
            },
            kw: 'left right brackets parentheses braces abs norm floor ceiling angle big 括号 花括号 绝对值 范数 取整 尖括号',
          },
          {
            id: 'math-matrices',
            title: { en: 'Matrix and determinant', zh: '矩阵与行列式' },
            support: 'ext',
            md: raw`$$\begin{matrix} a & b \\ c & d \end{matrix} \quad \begin{pmatrix} a & b \\ c & d \end{pmatrix} \quad \begin{bmatrix} a & b \\ c & d \end{bmatrix}$$

$$\begin{Bmatrix} a & b \\ c & d \end{Bmatrix} \quad \begin{vmatrix} a & b \\ c & d \end{vmatrix} \quad \begin{Vmatrix} a & b \\ c & d \end{Vmatrix}$$`,
            note: {
              en: 'matrix (no brackets), pmatrix ( ), bmatrix [ ], Bmatrix { }, vmatrix | |, Vmatrix ‖ ‖. Columns are separated by &, rows by \\\\.',
              zh: 'matrix（无括号）、pmatrix（圆括号）、bmatrix（方括号）、Bmatrix（花括号）、vmatrix（竖线）、Vmatrix（双竖线）。列用 & 分隔，行用 \\\\ 分隔。',
            },
            kw: 'matrix pmatrix bmatrix vmatrix determinant array linear algebra 矩阵 行列式 线性代数',
          },
          {
            id: 'math-cases',
            title: { en: 'Piecewise functions (cases)', zh: '分段函数' },
            support: 'ext',
            md: raw`$$f(x) = \begin{cases} x^2 & x \ge 0 \\ -x & x < 0 \end{cases}$$

$$\begin{rcases} a & \text{if } b \\ c & \text{otherwise} \end{rcases} \Rightarrow d$$`,
            note: {
              en: 'Left of & is the value, right of & the condition. rcases puts the brace on the right.',
              zh: '& 左边是取值，右边是条件。rcases 把大括号放在右边。',
            },
            kw: 'cases piecewise rcases brace conditional 分段 条件 大括号',
          },
          {
            id: 'math-align',
            title: { en: 'Aligned equations', zh: '多行对齐公式' },
            support: 'ext',
            md: raw`$$
\begin{aligned}
(a+b)^2 &= (a+b)(a+b) \\
        &= a^2 + 2ab + b^2
\end{aligned}
$$

$$E = mc^2 \tag{1}$$`,
            note: {
              en: 'Inside $$ … $$, aligned lines up the & marks and \\\\ ends a line. \\tag{1} numbers an equation by hand.',
              zh: '在 $$ … $$ 里，aligned 会把各行的 & 对齐，\\\\ 表示换行。\\tag{1} 用来手动给公式编号。',
            },
            kw: 'align aligned gathered split equation multiline tag number 对齐 多行 编号 推导',
          },
          {
            id: 'math-array',
            title: { en: 'Arrays and grids in formulas', zh: '公式里的表格' },
            support: 'ext',
            md: raw`$$\begin{array}{c|cc} & a & b \\ \hline x & 1 & 2 \\ y & 3 & 4 \end{array}$$`,
            note: {
              en: 'array chooses each column\'s alignment (l, c, r) and draws lines: | between columns, \\hline between rows.',
              zh: 'array 可以指定每列的对齐方式（l、c、r）并画线：列之间用 |，行之间用 \\hline。',
            },
            kw: 'array table hline grid column alignment 表格 竖线 横线 列对齐',
          },
          {
            id: 'math-color',
            title: { en: 'Formula colors', zh: '公式里的颜色' },
            support: 'ext',
            md: raw`- Everything after it: $\color{red} x + y$
- Just one part: $\textcolor{#0969da}{x} + y$
- Highlighted: $\colorbox{yellow}{highlighted}$
- Framed: $\fcolorbox{red}{white}{framed}$`,
            note: {
              en: 'Color names and #rrggbb values both work.',
              zh: '颜色名和 #rrggbb 写法都可以。',
            },
            kw: 'color colour red blue textcolor colorbox background 颜色 红色 蓝色 高亮 背景',
          },
          {
            id: 'math-boxes',
            title: { en: 'Boxes and cross-outs', zh: '方框与划掉' },
            support: 'ext',
            md: raw`- Box: $\boxed{E = mc^2}$
- Cross out: $\cancel{x}$, $\bcancel{x}$, $\xcancel{x}$
- Strike through text: $\sout{old}$
- Frame text: $\fbox{note}$`,
            kw: 'box boxed cancel strike frame result answer 方框 框住 划掉 约分 结果',
          },
          {
            id: 'math-size',
            title: { en: 'Formula size', zh: '公式大小' },
            support: 'ext',
            md: raw`- Large form inside text: $\displaystyle \sum_{i=1}^{n} i$
- Normal form: $\sum_{i=1}^{n} i$
- Sizes: $\tiny a$ $\small a$ $\normalsize a$ $\large a$ $\Large a$ $\huge a$`,
            kw: 'displaystyle textstyle size font tiny large huge bigger smaller 大小 字号 放大 缩小',
          },
          {
            id: 'math-formulas-classic',
            title: { en: 'Formulas: classics', zh: '常用公式：经典' },
            support: 'ext',
            md: raw`**Quadratic formula**

$$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$$

**Euler's identity**

$$e^{i\pi} + 1 = 0$$

**Binomial theorem**

$$(x+y)^n = \sum_{k=0}^{n} \binom{n}{k} x^{n-k} y^k$$

**Gaussian integral**

$$\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}$$

**Definition of the derivative**

$$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$$

**Taylor series**

$$f(x) = \sum_{n=0}^{\infty} \frac{f^{(n)}(a)}{n!}(x-a)^n$$

**Bayes' theorem**

$$P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}$$

**Normal distribution**

$$f(x) = \frac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac{(x-\mu)^2}{2\sigma^2}}$$`,
            kw: 'quadratic euler binomial gaussian derivative taylor bayes normal distribution examples formula 二次 欧拉 二项式 高斯 导数 泰勒 贝叶斯 正态分布 公式 示例',
          },
          {
            id: 'math-formulas-ml',
            title: { en: 'Formulas: machine learning', zh: '常用公式：机器学习' },
            support: 'ext',
            md: raw`**Softmax**

$$\mathrm{softmax}(z)_i = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}}$$

**Cross-entropy loss**

$$\mathcal{L} = -\sum_{i} y_i \log \hat{y}_i$$

**Gradient descent step**

$$\theta \leftarrow \theta - \eta \nabla_\theta \mathcal{L}(\theta)$$

**Sigmoid**

$$\sigma(x) = \frac{1}{1 + e^{-x}}$$

**Scaled dot-product attention**

$$\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\left(\frac{QK^\top}{\sqrt{d_k}}\right)V$$

**KL divergence**

$$D_{\mathrm{KL}}(P \parallel Q) = \sum_x P(x) \log \frac{P(x)}{Q(x)}$$`,
            kw: 'softmax cross entropy loss gradient descent sigmoid attention transformer kl divergence deep learning neural 机器学习 深度学习 损失 梯度下降 注意力 散度 公式 示例',
          },
          {
            id: 'math-prices',
            title: { en: 'Dollar signs in text', zh: '文本里的美元符号' },
            support: 'ext',
            md: 'It costs $5 and $10.\n\nEscaped: \\$5',
            note: {
              en: 'A formula needs no space just inside the dollar signs, and the closing $ must not be followed by a digit. That keeps "$5 and $10" plain text; escape with \\$ if in doubt.',
              zh: '公式的美元符号内侧不能紧挨空格，结尾的 $ 后面也不能紧跟数字，所以“$5 和 $10”这类价格会按普通文本显示；拿不准时用 \\$ 转义。',
            },
            kw: 'price money currency escape \\$ 价格 金额 货币 转义',
          },
          {
            id: 'math-macros',
            title: { en: 'Your own shortcuts', zh: '自定义简写' },
            support: 'ext',
            md: raw`$$\newcommand{\norm}[1]{\left\lVert #1 \right\rVert} \norm{x} \le \norm{y}$$`,
            note: {
              en: 'Define a shortcut with \\newcommand{\\name}[1]{… #1 …} inside the formula: [1] is the number of arguments, #1 is the first one. It only exists in that one formula, and it cannot redefine a name KaTeX already has (use \\renewcommand for that).',
              zh: '在公式里用 \\newcommand{\\名字}[1]{… #1 …} 定义简写：[1] 是参数个数，#1 是第一个参数。它只在这一条公式里有效，也不能重新定义 KaTeX 已有的名字（那种情况请用 \\renewcommand）。',
            },
            kw: 'newcommand macro shortcut define alias 宏 简写 自定义 定义',
          },
          {
            id: 'math-errors',
            title: { en: 'When the TeX is wrong', zh: '公式写错时' },
            support: 'ext',
            md: raw`Valid: $x^2$

Unknown command: $\unknowncommand{x}$

Unclosed brace: $\frac{1}{$`,
            note: {
              en: 'An unknown command is shown in red where it stands. A structural mistake, such as an unclosed brace, shows the whole formula as red source text. Either way the rest of the document is not affected. KaTeX is not all of LaTeX: see the unsupported entries for what is missing.',
              zh: '未知的命令会在原位置显示成红色；结构性错误（比如花括号没闭合）会把整条公式显示成红色的源码。无论哪种，文档的其余部分都不受影响。KaTeX 并不是完整的 LaTeX：缺少的功能见“暂不渲染”里的条目。',
            },
            kw: 'error red invalid unknown command debug katex 错误 红色 无效 未知 命令 调试',
          },
        ],
      },

      // ------------------------------------------------------------------------------------- templates
      {
        id: 'templates',
        title: { en: 'Templates', zh: '常用模板' },
        short: { en: 'Templates', zh: '模板' },
        items: [
          {
            id: 'tpl-readme',
            title: { en: 'README', zh: 'README 自述文件' },
            md: {
              en: lines(
                '# Project name', '',
                'One sentence on what it does and who it is for.', '',
                '## Features', '',
                '- Fast and small',
                '- Works offline',
                '- Free and open source', '',
                '## Install', '',
                '```bash',
                'brew install --cask project',
                '```', '',
                '## Usage', '',
                '```bash',
                'project --help',
                '```', '',
                '## Contributing', '',
                'Pull requests are welcome. For big changes, please open an issue first.', '',
                '## License', '',
                '[MIT](LICENSE)'),
              zh: lines(
                '# 项目名称', '',
                '一句话说明它做什么、给谁用。', '',
                '## 功能', '',
                '- 小巧、快速',
                '- 可离线使用',
                '- 免费开源', '',
                '## 安装', '',
                '```bash',
                'brew install --cask project',
                '```', '',
                '## 使用', '',
                '```bash',
                'project --help',
                '```', '',
                '## 参与贡献', '',
                '欢迎提交 Pull Request。较大的改动请先开一个 issue 讨论。', '',
                '## 许可证', '',
                '[MIT](LICENSE)'),
            },
            kw: 'readme project documentation template starter github 自述 项目 文档 模板 说明',
          },
          {
            id: 'tpl-readme-header',
            title: { en: 'Centered README header', zh: '居中的 README 头部' },
            support: 'html',
            md: {
              en: lines(
                '<h1 align="center">Project name</h1>', '',
                '<p align="center">A small, fast tool for one job.<br>macOS, Windows and Linux.</p>', '',
                '<p align="center"><a href="https://example.com">Website</a> · <a href="https://example.com">Download</a> · <a href="https://example.com">Docs</a></p>'),
              zh: lines(
                '<h1 align="center">项目名称</h1>', '',
                '<p align="center">一个小巧、快速的工具，只做一件事。<br>支持 macOS、Windows 和 Linux。</p>', '',
                '<p align="center"><a href="https://example.com">官网</a> · <a href="https://example.com">下载</a> · <a href="https://example.com">文档</a></p>'),
            },
            note: {
              en: 'Each element is on its own and written in HTML, so the centering works. Add a logo with the centered image entry.',
              zh: '每个元素各占一块，并且都用 HTML 书写，所以居中才有效。需要 Logo 时，加上“图片居中”那一条的写法。',
            },
            kw: 'readme header banner title center logo badge github 头部 标题 居中 横幅 徽章',
          },
          {
            id: 'tpl-changelog',
            title: { en: 'Changelog', zh: '更新日志' },
            md: {
              en: lines(
                '# Changelog', '',
                '## [Unreleased]', '',
                '## [1.2.0] - 2026-12-15', '',
                '### Added', '',
                '- A searchable Markdown cheat sheet', '',
                '### Changed', '',
                '- Faster start-up', '',
                '### Fixed', '',
                '- The app no longer quits when you click New Document', '',
                '## [1.1.2] - 2026-11-18', '',
                '### Added', '',
                '- Reload the file when another program changes it'),
              zh: lines(
                '# 更新日志', '',
                '## [未发布]', '',
                '## [1.2.0] - 2026-12-15', '',
                '### 新增', '',
                '- 可搜索的 Markdown 速查表', '',
                '### 变更', '',
                '- 启动更快', '',
                '### 修复', '',
                '- 点击“新建文稿”时应用不再退出', '',
                '## [1.1.2] - 2026-11-18', '',
                '### 新增', '',
                '- 其他程序修改文件后自动重新载入'),
            },
            note: {
              en: 'The common "Keep a Changelog" layout: newest first, grouped as Added, Changed, Fixed (and Removed, Deprecated, Security).',
              zh: '常见的“Keep a Changelog”格式：最新版本在最上面，按 新增、变更、修复（以及 移除、弃用、安全）分组。',
            },
            kw: 'changelog release notes version history keep a changelog 更新日志 发布说明 版本 历史',
          },
          {
            id: 'tpl-meeting',
            title: { en: 'Meeting notes', zh: '会议纪要' },
            md: {
              en: lines(
                '# Weekly sync', '',
                '**Date:** 2026-12-15 · **Attendees:** Ada, Bo, Chen', '',
                '## Agenda', '',
                '1. Status update',
                '2. Release plan',
                '3. Open questions', '',
                '## Decisions', '',
                '- Ship on Friday',
                '- Bo owns the changelog', '',
                '## Action items', '',
                '- [ ] Ada: finish the review',
                '- [ ] Bo: update the website',
                '- [x] Chen: send the invite', '',
                '## Notes', '',
                '> Anything worth remembering goes here.'),
              zh: lines(
                '# 周会', '',
                '**日期：** 2026-12-15 · **参会人：** 小艾、小波、小陈', '',
                '## 议程', '',
                '1. 进度同步',
                '2. 发布计划',
                '3. 待讨论的问题', '',
                '## 决定', '',
                '- 周五发布',
                '- 小波负责更新日志', '',
                '## 待办事项', '',
                '- [ ] 小艾：完成评审',
                '- [ ] 小波：更新网站',
                '- [x] 小陈：发出邀请', '',
                '## 备注', '',
                '> 值得记住的内容写在这里。'),
            },
            kw: 'meeting notes minutes agenda attendees action items decisions 会议 纪要 议程 参会 待办 决定',
          },
          {
            id: 'tpl-daily',
            title: { en: 'Daily or weekly report', zh: '日报 / 周报' },
            md: {
              en: lines(
                '# Daily report: 2026-12-15', '',
                '## Done', '',
                '- [x] Reviewed the cheat sheet',
                '- [x] Fixed the launch crash', '',
                '## In progress', '',
                '- [ ] Release 1.2.0', '',
                '## Blockers', '',
                '> None today.'),
              zh: lines(
                '# 日报：2026-12-15', '',
                '## 已完成', '',
                '- [x] 评审速查表',
                '- [x] 修复启动崩溃', '',
                '## 进行中', '',
                '- [ ] 发布 1.2.0', '',
                '## 阻塞项', '',
                '> 今天没有。'),
            },
            kw: 'daily weekly report standup status progress done blockers 日报 周报 进度 汇报 完成 阻塞',
          },
          {
            id: 'tpl-bug',
            title: { en: 'Bug report', zh: '缺陷报告' },
            md: {
              en: lines(
                '## Bug report', '',
                '**Summary:** The app quits when I click New Document.', '',
                '### Steps to reproduce', '',
                '1. Open the app',
                '2. Click **New Document** in the Open panel',
                '3. The app quits', '',
                '### Expected and actual', '',
                '| Case | Result |',
                '| --- | --- |',
                '| Expected | A blank document opens |',
                '| Actual | The app quits |', '',
                '### Environment', '',
                '- Version: 1.1.1',
                '- OS: macOS 15', '',
                '### Logs', '',
                '```text',
                'paste the log here',
                '```'),
              zh: lines(
                '## 缺陷报告', '',
                '**概述：** 点击“新建文稿”后应用退出。', '',
                '### 复现步骤', '',
                '1. 打开应用',
                '2. 在打开面板里点击 **新建文稿**',
                '3. 应用退出', '',
                '### 预期与实际', '',
                '| 情况 | 结果 |',
                '| --- | --- |',
                '| 预期 | 打开一个空白文档 |',
                '| 实际 | 应用退出 |', '',
                '### 环境', '',
                '- 版本：1.1.1',
                '- 系统：macOS 15', '',
                '### 日志', '',
                '```text',
                '把日志粘贴在这里',
                '```'),
            },
            kw: 'bug issue report defect reproduce steps expected actual environment 缺陷 报告 问题 复现 预期 实际 环境',
          },
          {
            id: 'tpl-pr',
            title: { en: 'Pull request description', zh: 'Pull Request 描述' },
            md: {
              en: lines(
                '## Summary', '',
                'What changed and why, in two or three sentences.', '',
                '## Changes', '',
                '- Added the cheat sheet window',
                '- Fixed the quit on launch', '',
                '## Test plan', '',
                '- [x] Unit tests pass',
                '- [ ] Tried it on Windows',
                '- [ ] Screenshots attached', '',
                'Closes #123'),
              zh: lines(
                '## 概述', '',
                '用两三句话说明改了什么、为什么改。', '',
                '## 改动', '',
                '- 新增速查表窗口',
                '- 修复启动时退出的问题', '',
                '## 测试计划', '',
                '- [x] 单元测试通过',
                '- [ ] 在 Windows 上试过',
                '- [ ] 附上截图', '',
                'Closes #123'),
            },
            kw: 'pull request pr merge description review checklist test plan 合并请求 描述 评审 测试 清单',
          },
          {
            id: 'tpl-adr',
            title: { en: 'Decision record (ADR)', zh: '架构决策记录（ADR）' },
            md: {
              en: lines(
                '# ADR-001: Use PostgreSQL for storage', '',
                '- **Status:** Accepted',
                '- **Date:** 2026-12-15', '',
                '## Context', '',
                'We need transactions and ad-hoc queries, and the team already knows SQL.', '',
                '## Decision', '',
                'Store all application data in PostgreSQL.', '',
                '## Consequences', '',
                '- Good: mature tooling and hosting everywhere',
                '- Bad: one more service to run and back up'),
              zh: lines(
                '# ADR-001：使用 PostgreSQL 存储数据', '',
                '- **状态：** 已采纳',
                '- **日期：** 2026-12-15', '',
                '## 背景', '',
                '我们需要事务和灵活的查询，而且团队已经熟悉 SQL。', '',
                '## 决定', '',
                '所有应用数据都存放在 PostgreSQL 中。', '',
                '## 影响', '',
                '- 好处：工具成熟，到处都能托管',
                '- 代价：多一个需要运行和备份的服务'),
            },
            kw: 'adr architecture decision record context consequences design 架构 决策 记录 背景 影响 设计',
          },
          {
            id: 'tpl-api',
            title: { en: 'API endpoint', zh: 'API 接口文档' },
            md: {
              en: lines(
                '## GET /api/notes/{id}', '',
                'Returns one note.', '',
                '### Parameters', '',
                '| Name | In | Type | Required | Description |',
                '| --- | --- | --- | :---: | --- |',
                '| `id` | path | integer | ✅ | Note id |',
                '| `fields` | query | string | | Comma-separated fields |', '',
                '### Example', '',
                '```bash',
                'curl https://api.example.com/api/notes/42',
                '```', '',
                '```json',
                '{ "id": 42, "title": "Hello", "tags": ["md"] }',
                '```', '',
                '### Errors', '',
                '| Status | Meaning |',
                '| --- | --- |',
                '| 404 | The note does not exist |'),
              zh: lines(
                '## GET /api/notes/{id}', '',
                '返回一条笔记。', '',
                '### 参数', '',
                '| 名称 | 位置 | 类型 | 必填 | 说明 |',
                '| --- | --- | --- | :---: | --- |',
                '| `id` | 路径 | integer | ✅ | 笔记 id |',
                '| `fields` | 查询 | string | | 用逗号分隔的字段 |', '',
                '### 示例', '',
                '```bash',
                'curl https://api.example.com/api/notes/42',
                '```', '',
                '```json',
                '{ "id": 42, "title": "Hello", "tags": ["md"] }',
                '```', '',
                '### 错误', '',
                '| 状态码 | 含义 |',
                '| --- | --- |',
                '| 404 | 笔记不存在 |'),
            },
            kw: 'api endpoint rest http request response parameters errors json curl 接口 文档 请求 响应 参数 错误',
          },
          {
            id: 'tpl-compare',
            title: { en: 'Options comparison', zh: '方案对比' },
            md: {
              en: lines(
                '## Options', '',
                '| Criterion | Option A | Option B |',
                '| --- | --- | --- |',
                '| Cost | Low | High |',
                '| Effort | 2 days | 1 week |',
                '| Risk | ⚠️ Medium | ✅ Low |', '',
                '**Decision:** Option A, because it ships this week.'),
              zh: lines(
                '## 方案', '',
                '| 维度 | 方案 A | 方案 B |',
                '| --- | --- | --- |',
                '| 成本 | 低 | 高 |',
                '| 工作量 | 2 天 | 1 周 |',
                '| 风险 | ⚠️ 中 | ✅ 低 |', '',
                '**结论：** 选方案 A，因为本周就能上线。'),
            },
            kw: 'compare comparison options decision pros cons evaluation matrix 对比 方案 选型 优缺点 评估 决策',
          },
          {
            id: 'tpl-blog',
            title: { en: 'Blog post with front matter', zh: '带头信息的博客文章' },
            support: 'ext',
            md: {
              en: lines(
                '---',
                'title: "Writing notes in Markdown"',
                'date: 2026-12-15',
                'tags: [markdown, notes]',
                'draft: true',
                '---', '',
                '# Writing notes in Markdown', '',
                'An introduction in one paragraph.', '',
                '## First idea', '',
                'Text.'),
              zh: lines(
                '---',
                'title: "用 Markdown 写笔记"',
                'date: 2026-12-15',
                'tags: [markdown, 笔记]',
                'draft: true',
                '---', '',
                '# 用 Markdown 写笔记', '',
                '一段话的引言。', '',
                '## 第一个想法', '',
                '正文。'),
            },
            note: {
              en: 'Static site generators read the block between the --- lines. MDEditor shows it dimmed and does not interpret it.',
              zh: '静态网站生成器会读取两条 --- 之间的内容。MDEditor 只把它淡色显示，不做解析。',
            },
            kw: 'blog post front matter yaml hugo jekyll static site article 博客 文章 头信息 元数据',
          },
          {
            id: 'tpl-faq',
            title: { en: 'FAQ with collapsible answers', zh: '可折叠的常见问题' },
            support: 'html',
            md: {
              en: lines(
                '## FAQ', '',
                '<details>',
                '<summary>Does it work offline?</summary>',
                'Yes. Everything runs on your computer.',
                '</details>', '',
                '<details>',
                '<summary>Is it free?</summary>',
                'Yes, and open source.',
                '</details>'),
              zh: lines(
                '## 常见问题', '',
                '<details>',
                '<summary>可以离线使用吗？</summary>',
                '可以，所有功能都在你的电脑上运行。',
                '</details>', '',
                '<details>',
                '<summary>免费吗？</summary>',
                '免费，而且开源。',
                '</details>'),
            },
            note: {
              en: 'One <details> block per question, each written without blank lines.',
              zh: '每个问题一个 <details> 块，块内不留空行。',
            },
            kw: 'faq questions answers collapsible details accordion help 常见问题 问答 折叠 帮助',
          },
        ],
      },

      // ------------------------------------------------------------------------------------- pitfalls
      {
        id: 'pitfalls',
        title: { en: 'Common pitfalls', zh: '常见问题' },
        short: { en: 'Pitfalls', zh: '避坑' },
        items: [
          {
            id: 'pit-cjk-emphasis',
            title: { en: 'Bold next to Chinese punctuation', zh: '中文标点旁边的粗体' },
            md: '这是**“粗体”**文本：星号没有生效。\n\n这是 **“粗体”** 文本：两侧加空格就生效。\n\n也可以写成<b>“粗体”</b>文本。\n\n*斜体*文字可以，_斜体_文字不行。',
            note: {
              en: 'A ** next to punctuation such as “ ” ： （ ） or ¥, with a Chinese character right on its other side, is not read as bold. Add a space on both sides, or use <b>…</b>. For italics next to Chinese text use * rather than _.',
              zh: '当 ** 紧贴“ ” ： （ ） ¥ 这类标点，而它的另一侧又直接挨着汉字时，不会被识别为粗体。请在两侧各加一个空格，或改用 <b>…</b>。汉字旁边的斜体请用 *，不要用 _。',
            },
            kw: 'chinese cjk bold italic punctuation quotes fullwidth emphasis not working 中文 粗体 斜体 标点 引号 星号 不生效 失效 加粗 全角',
          },
          {
            id: 'pit-list-after-text',
            title: { en: 'A list right after a paragraph', zh: '段落后面紧跟列表' },
            md: 'Intro text\n3. Not a list: it continues the paragraph\n\nIntro text\n\n3. A real list: blank line first\n4. Next',
            note: {
              en: 'A bulleted list, or a numbered one that starts at 1, may follow a paragraph directly. Any other number needs a blank line before it, or it is read as text.',
              zh: '无序列表，或从 1 开始的有序列表，可以紧跟在段落后面。其他数字开头的列表前面必须留空行，否则会被当成普通文字。',
            },
            kw: 'list paragraph blank line numbered start not working 列表 段落 空行 编号 不生效',
          },
          {
            id: 'pit-nested-indent',
            title: { en: 'Nested list indentation', zh: '嵌套列表的缩进' },
            md: '1. Parent\n  - two spaces: not a child, a new list\n\n1. Parent\n   - three spaces: a real child',
            note: {
              en: 'Indent a child to the text of its parent: 2 spaces under "- ", 3 under "1. ". Count the marker and the space after it.',
              zh: '子项要缩进到父项文字的位置：“- ”后面是 2 个空格，“1. ”后面是 3 个。要把标记和它后面的空格一起算上。',
            },
            kw: 'nested indent sublist child spaces tab not nested 嵌套 缩进 子列表 空格 不缩进',
          },
          {
            id: 'pit-angle-brackets',
            title: { en: 'Text in angle brackets disappears', zh: '尖括号里的文字消失' },
            md: 'Wrong: copy <your-name> into the file.\n\nRight: copy `<your-name>` into the file, or &lt;your-name&gt;.',
            note: {
              en: 'Text in < > that looks like an HTML tag is treated as a tag, and unknown tags are removed. Put it in backticks, or write &lt; and &gt;.',
              zh: '< > 里看起来像 HTML 标签的内容会被当成标签，不认识的标签会被移除。请放进反引号，或写成 &lt; 和 &gt;。',
            },
            kw: 'angle brackets less than greater placeholder tag missing disappears lt gt 尖括号 消失 占位符 标签 不显示',
          },
          {
            id: 'pit-html-markdown',
            title: { en: 'Markdown inside HTML blocks', zh: 'HTML 块里的 Markdown' },
            support: 'html',
            md: '<div>\n**Not bold: Markdown is not converted inside an HTML block**\n</div>\n\n<div>\n\n**Bold, but outside the div: the blank lines end the block**\n\n</div>\n\n<div><b>Bold</b> inside, written in HTML</div>',
            note: {
              en: 'MDEditor does not convert Markdown inside an HTML block, and a blank line ends the block, so what follows is shown outside the element. Write HTML tags inside, or keep the element on one line. GitHub is more lenient here.',
              zh: 'MDEditor 不会转换 HTML 块里的 Markdown，空行还会结束这个块，后面的内容会显示在元素外面。请在里面写 HTML 标签，或把元素写在同一行。GitHub 在这方面更宽松。',
            },
            kw: 'html block markdown inside div details blank line not rendered outside 块 空行 内部 不渲染 折叠 居中',
          },
          {
            id: 'pit-tilde-sub',
            title: { en: 'Subscript and superscript shorthand', zh: '上下标简写' },
            md: 'H~2~O strikes out the 2.\n\nH<sub>2</sub>O is the way to write a subscript.\n\nx^2^ stays as typed. Write x<sup>2</sup>, or use math: $x^2$.',
            note: {
              en: 'Some editors accept ~sub~ and ^sup^. Here ~2~ is strikethrough and ^2^ is plain text.',
              zh: '有些编辑器支持 ~下标~ 和 ^上标^。在这里 ~2~ 是删除线，^2^ 只是普通文字。',
            },
            kw: 'subscript superscript tilde caret strike shorthand 下标 上标 波浪线 脱字符 删除线 简写',
          },
          {
            id: 'pit-heading-space',
            title: { en: 'Heading without a space', zh: '# 后面没有空格' },
            md: '#NoSpace stays plain text.\n\n# With a space it is a heading',
            note: {
              en: 'A heading needs a space after the #. That is also why #hashtags are safe.',
              zh: '# 后面必须有一个空格才是标题。所以 #话题标签 不会被误认成标题。',
            },
            kw: 'heading hash space atx not working hashtag 标题 井号 空格 话题 不生效',
          },
          {
            id: 'pit-emphasis-spaces',
            title: { en: 'Spaces inside the markers', zh: '标记内侧的空格' },
            md: 'Typed with spaces: ** not bold ** and * not italic *\n\nTyped without: **bold** and *italic*',
            note: {
              en: 'No spaces just inside the markers: ** bold ** is shown as typed.',
              zh: '标记内侧不能紧挨空格：** 粗体 ** 会原样显示。',
            },
            kw: 'bold italic space inside markers not working asterisk 粗体 斜体 空格 星号 不生效',
          },
          {
            id: 'pit-unclosed-fence',
            title: { en: 'An unclosed code fence', zh: '没有闭合的代码围栏' },
            md: '```js\nconst a = 1;\n\nEverything below an unclosed fence is code.',
            note: {
              en: 'A fence stays open until its closing fence, so one missing ``` turns the rest of the document into code. If the preview suddenly goes monospace, look for it.',
              zh: '围栏会一直打开到闭合围栏为止，所以少一个 ``` 就会让后面的整篇文档都变成代码。如果预览突然全变成等宽字体，请检查这里。',
            },
            kw: 'fence unclosed missing closing code block everything monospace 围栏 未闭合 缺少 代码块 全是代码',
          },
        ],
      },

      // ----------------------------------------------------------------------------------------- other
      {
        id: 'other',
        title: { en: 'Not rendered here', zh: '暂不渲染' },
        short: { en: 'Other', zh: '其他' },
        items: [
          {
            id: 'footnote',
            title: { en: 'Footnotes', zh: '脚注' },
            support: 'none',
            md: 'Text with a footnote[^1].\n\n[^1]: The footnote text.',
            note: {
              en: 'Common on GitHub, but MDEditor does not render it yet: it shows as plain text. A one-word or URL definition such as [^1]: https://example.com is even read as a link reference, which turns the marker into a link.',
              zh: 'GitHub 上很常见，但 MDEditor 暂不渲染，会按普通文本显示。定义只有一个词或一个网址（如 [^1]: https://example.com）时，还会被当成链接引用，让标记变成一个链接。',
            },
            kw: 'footnote [^1] reference 脚注 注释',
          },
          {
            id: 'emoji',
            title: { en: 'Emoji shortcodes', zh: '表情短代码' },
            support: 'none',
            md: ':smile: :rocket: :+1:',
            note: {
              en: 'Not converted by MDEditor. Paste the emoji character itself instead (see "Symbols and emoji").',
              zh: 'MDEditor 不会转换。请直接粘贴 emoji 字符（见“符号与表情”）。',
            },
            kw: 'emoji shortcode :smile: 表情 短代码 颜文字',
          },
          {
            id: 'mermaid',
            title: { en: 'Mermaid diagrams', zh: 'Mermaid 图表' },
            support: 'none',
            md: '```mermaid\ngraph TD;\n  A-->B;\n```',
            note: {
              en: 'Shown as a plain code block, not as a diagram.',
              zh: '只会显示为普通代码块，不会渲染成图。',
            },
            kw: 'diagram flowchart chart graph 流程图 图表 绘图',
          },
          {
            id: 'definition-list',
            title: { en: 'Definition lists', zh: '定义列表' },
            support: 'none',
            md: 'Term\n: Definition of the term',
            note: {
              en: 'Not supported; shown as plain text. Use an HTML <dl> list instead (see "Definition list" under HTML tricks).',
              zh: '不支持，会按普通文本显示。请改用 HTML 的 <dl> 列表（见“HTML 技巧”里的“定义列表”）。',
            },
            kw: 'dl dt dd term 术语 定义',
          },
          {
            id: 'toc',
            title: { en: 'Table of contents', zh: '目录' },
            support: 'none',
            md: '[TOC]',
            note: {
              en: 'Not generated. Link to headings by hand (see "Link to a heading").',
              zh: '不会自动生成。请手动链接到标题（见“链接到标题”）。',
            },
            kw: '[toc] [[toc]] contents outline 目录 大纲',
          },
          {
            id: 'highlight-mark',
            title: { en: '==Highlight==', zh: '==高亮==' },
            support: 'none',
            md: '==highlighted text==',
            note: {
              en: 'Not a standard syntax. Use <mark>…</mark> instead; that does render.',
              zh: '不属于标准语法。请改用 <mark>…</mark>，它可以渲染。',
            },
            kw: 'mark highlight == 高亮 标记',
          },
          {
            id: 'math-chem',
            title: { en: 'Chemistry formulas (\\ce)', zh: '化学式（\\ce）' },
            support: 'none',
            md: raw`$\ce{H2O}$ and $\ce{2H2 + O2 -> 2H2O}$`,
            note: {
              en: 'The mhchem extension is not bundled, so \\ce is an error. Write chemistry with \\mathrm and subscripts: $\\mathrm{H_2O}$.',
              zh: '没有内置 mhchem 扩展，\\ce 会报错。化学式请用 \\mathrm 加下标：$\\mathrm{H_2O}$。',
            },
            kw: 'chemistry mhchem ce chemical equation 化学 化学式 化学方程式',
          },
          {
            id: 'math-label',
            title: { en: 'Equation labels and references', zh: '公式标签与引用' },
            support: 'none',
            md: raw`$$E = mc^2 \label{eq:energy}$$

See \eqref{eq:energy}.`,
            note: {
              en: '\\label and \\eqref are not available. Number an equation by hand with \\tag{1}.',
              zh: '不支持 \\label 和 \\eqref。请用 \\tag{1} 手动编号。',
            },
            kw: 'label eqref ref reference number equation 标签 引用 编号 公式',
          },
          {
            id: 'math-latex-delims',
            title: { en: 'LaTeX delimiters \\( \\) and \\[ \\]', zh: 'LaTeX 定界符 \\( \\) 与 \\[ \\]' },
            support: 'none',
            md: raw`Inline: \(x^2\)

Display: \[y^2\]`,
            note: {
              en: 'Not recognized: the backslashes are consumed and plain text is left. Use $ … $ and $$ … $$.',
              zh: '不会被识别：反斜杠被当作转义吃掉，只剩下普通文字。请使用 $ … $ 和 $$ … $$。',
            },
            kw: 'latex delimiters parentheses brackets \\( \\[ mathjax 定界符 括号 方括号',
          },
          {
            id: 'math-fence',
            title: { en: 'math code fence', zh: 'math 代码围栏' },
            support: 'none',
            md: '```math\nx^2 + y^2 = z^2\n```',
            note: {
              en: 'GitHub renders this as a formula; MDEditor shows it as a plain code block. Use $$ … $$ instead.',
              zh: 'GitHub 会把它渲染成公式；MDEditor 只显示为普通代码块。请改用 $$ … $$。',
            },
            kw: 'math fence code block github formula ``` 围栏 公式 代码块',
          },
          {
            id: 'abbr-md',
            title: { en: 'Abbreviation definitions', zh: '缩写定义' },
            support: 'none',
            md: '*[HTML]: Hyper Text Markup Language\n\nThe HTML spec.',
            note: {
              en: 'Not supported: the definition line stays as text. Use <abbr title="…">HTML</abbr>, which does render.',
              zh: '不支持：定义行会按普通文字显示。请改用 <abbr title="…">HTML</abbr>，它可以渲染。',
            },
            kw: 'abbreviation abbr acronym tooltip 缩写 悬停 提示',
          },
          {
            id: 'heading-custom-id',
            title: { en: 'Heading ids ({#id})', zh: '标题自定义 id（{#id}）' },
            support: 'none',
            md: '## Install {#setup}',
            note: {
              en: 'The {#setup} stays in the heading and the id is still generated from the text. For another anchor, add <a id="…"></a> (see "Your own anchor").',
              zh: '{#setup} 会留在标题文字里，id 仍由标题文字生成。需要别的锚点时，请放 <a id="…"></a>（见“自定义锚点”）。',
            },
            kw: 'heading id custom attribute anchor {#id} 标题 自定义 id 锚点 属性',
          },
          {
            id: 'html-blocked',
            title: { en: 'Scripts, iframes and unsafe links', zh: '脚本、iframe 与不安全链接' },
            support: 'none',
            md: '<script>alert("hi")</script>\n\n<iframe src="https://example.com"></iframe>\n\n<span onclick="alert(1)">Click</span>\n\n[Run](javascript:alert(1))\n\n[Local file](file:///etc/hosts)',
            note: {
              en: 'Removed by the sanitizer: script and style tags, iframes, event attributes such as onclick, and javascript: or file: links. This is what keeps a document from running code.',
              zh: '会被清理器移除：script 和 style 标签、iframe、onclick 等事件属性，以及 javascript: 和 file: 链接。这样文档就不会执行代码。',
            },
            kw: 'script iframe style onclick javascript file security sanitize xss unsafe 脚本 安全 清理 过滤 不安全 链接',
          },
        ],
      },

      // -------------------------------------------------------------------------------------- MDEditor
      {
        id: 'mdeditor',
        title: { en: 'MDEditor shortcuts & tips', zh: 'MDEditor 快捷键与技巧' },
        short: { en: 'Shortcuts', zh: '快捷键' },
        items: [
          sc('bold', 'Bold', '粗体', '⌘B', 'Ctrl+B', '**text**'),
          sc('italic', 'Italic', '斜体', '⌘I', 'Ctrl+I', '*text*'),
          sc('strike', 'Strikethrough', '删除线', '⇧⌘X', 'Ctrl+Shift+X', '~~text~~'),
          sc('code', 'Inline code', '行内代码', '⌥⌘C', 'Ctrl+E', '`code`'),
          sc('link', 'Link', '链接', '⌘K', 'Ctrl+K', '[text](url)'),
          sc('h1', 'Heading 1', '一级标题', '⌥⌘1', 'Ctrl+1', '# Heading'),
          sc('h2', 'Heading 2', '二级标题', '⌥⌘2', 'Ctrl+2', '## Heading'),
          sc('h3', 'Heading 3', '三级标题', '⌥⌘3', 'Ctrl+3', '### Heading'),
          sc('quote', 'Quote', '引用', "⌘'", 'Ctrl+Shift+Q', '> Quote'),
          sc('bullet', 'Bulleted list', '无序列表', '⇧⌘8', 'Ctrl+Shift+L', '- Item'),
          sc('task', 'Task list', '任务列表', '⌥⌘T', 'Ctrl+Shift+T', '- [ ] Task'),
          sc('codeblock', 'Code block', '代码块', '⌥⌘K', 'Ctrl+Shift+K', '```\ncode\n```'),
          sc('view-editor', 'Editor only', '仅编辑器', '⌘1', 'Ctrl+Shift+1', '', 'view mode 视图'),
          sc('view-split', 'Split view', '分栏视图', '⌘2', 'Ctrl+Shift+2', '', 'view mode 视图'),
          sc('view-preview', 'Preview only', '仅预览', '⌘3', 'Ctrl+Shift+3', '', 'view mode 视图'),
          sc('find', 'Find', '查找', '⌘F', 'Ctrl+F', '', 'search 搜索'),
          sc('replace', 'Replace', '替换', '⌥⌘F', 'Ctrl+H', '', 'find replace 查找替换'),
          sc('find-next', 'Find next', '查找下一个', '⌘G', 'F3', '', 'search 搜索'),
          sc('find-prev', 'Find previous', '查找上一个', '⇧⌘G', 'Shift+F3', '', 'search 搜索'),
          sc('zoom-in', 'Zoom in', '放大', '⌘+', 'Ctrl+=', '', 'bigger 缩放'),
          sc('zoom-out', 'Zoom out', '缩小', '⌘-', 'Ctrl+-', '', 'smaller 缩放'),
          sc('zoom-reset', 'Actual size', '实际大小', '⌘0', 'Ctrl+0', '', 'reset zoom 缩放 重置'),
          sc('print', 'Print', '打印', '⌘P', 'Ctrl+P', '', 'pdf export 导出'),
          sc('cheatsheet', 'Open this cheat sheet', '打开本速查表', '⌘/', 'F1', '', 'help 帮助 cheat sheet 速查'),
          sc('new', 'New document', '新建文档', '⌘N', 'Ctrl+N', '', 'file create 文件 新建'),
          sc('open', 'Open…', '打开…', '⌘O', 'Ctrl+O', '', 'file 文件 打开'),
          sc('save', 'Save', '保存', '⌘S', 'Ctrl+S', '', 'file 文件 保存'),
          sc('close', 'Close window', '关闭窗口', '⌘W', 'Ctrl+W', '', 'file quit 文件 关闭'),
          sc('undo', 'Undo', '撤销', '⌘Z', 'Ctrl+Z', '', 'edit 编辑 撤销'),
          sc('redo', 'Redo', '重做', '⇧⌘Z', 'Ctrl+Y / Ctrl+Shift+Z', '', 'edit 编辑 重做'),
          sc('cut', 'Cut', '剪切', '⌘X', 'Ctrl+X', '', 'edit clipboard 编辑 剪贴板'),
          sc('copy', 'Copy', '复制', '⌘C', 'Ctrl+C', '', 'edit clipboard 编辑 剪贴板'),
          sc('paste', 'Paste', '粘贴', '⌘V', 'Ctrl+V', '', 'edit clipboard 编辑 剪贴板'),
          sc('select-all', 'Select all', '全选', '⌘A', 'Ctrl+A', '', 'edit 编辑 全选'),
          {
            id: 'tip-continue',
            type: 'tip',
            title: { en: 'Return continues lists', zh: '回车自动续写列表' },
            note: {
              en: 'On a bulleted, numbered or task list line, or a > quote, Return starts the next item (or quote line). Return on an empty item ends the list.',
              zh: '在无序、有序、任务列表或 > 引用行按回车，会自动开始下一项（下一行引用）；在空项上按回车则结束列表。',
            },
            kw: 'enter return continue autocomplete list quote 回车 续写 自动 列表 引用',
          },
          {
            id: 'tip-indent',
            type: 'tip',
            title: { en: 'Tab indents', zh: 'Tab 缩进' },
            keys: { mac: 'Tab / Shift+Tab', win: 'Tab / Shift+Tab' },
            note: {
              en: 'Tab indents the selected lines (or the current list item) by 4 spaces; Shift+Tab takes them back.',
              zh: 'Tab 把所选行（或当前列表项）缩进 4 个空格；Shift+Tab 反向缩进。',
            },
            kw: 'tab indent outdent 缩进 反向缩进',
          },
          {
            id: 'tip-toggle',
            type: 'tip',
            title: { en: 'Format shortcuts toggle', zh: '格式快捷键可反复切换' },
            note: {
              en: 'Press a format shortcut again to remove the formatting. With nothing selected, bold, italic and code insert a pair of markers with the caret between them.',
              zh: '再按一次格式快捷键即可取消格式；未选中文字时，粗体、斜体和代码会插入一对标记，并把光标放在中间。',
            },
            kw: 'toggle format wrap unwrap 切换 取消 格式',
          },
          {
            id: 'tip-jump',
            type: 'tip',
            title: { en: 'Double-click the preview', zh: '双击预览跳转到源码' },
            note: {
              en: 'Double-click a word in the preview to select the same text in the editor.',
              zh: '在预览中双击一个词，编辑器会选中对应的源码。',
            },
            kw: 'double click jump source sync 双击 跳转 源码 定位',
          },
          {
            id: 'tip-reload',
            type: 'tip',
            title: { en: 'The file reloads when another program changes it', zh: '其他程序修改文件后自动重新载入' },
            note: {
              en: 'An editor, sync client, script or AI agent can change the open file: MDEditor shows the new version within about a second. If you have unsaved edits of your own, it asks which version to keep.',
              zh: '编辑器、同步工具、脚本或 AI 智能体修改了正在打开的文件后，MDEditor 约一秒内就会显示新版本。如果你自己还有未保存的修改，它会问你保留哪个版本。',
            },
            kw: 'reload external change file watcher sync agent conflict 重新载入 外部 修改 同步 冲突 自动刷新',
          },
          {
            id: 'tip-links-images',
            type: 'tip',
            title: { en: 'Relative images and links', zh: '相对路径的图片与链接' },
            note: {
              en: 'Relative image paths resolve against the document’s folder. A link to a .md file opens it in MDEditor; images, PDFs and text open in their default app. Save a new document once so it has a folder.',
              zh: '相对路径的图片以文档所在文件夹为基准。指向 .md 文件的链接会在 MDEditor 中打开；图片、PDF 和文本用默认应用打开。新文档请先保存一次，这样才有所在的文件夹。',
            },
            kw: 'relative path image link folder open file untitled 相对路径 图片 链接 文件夹 未命名 保存',
          },
          {
            id: 'tip-safe',
            type: 'tip',
            title: { en: 'Documents cannot run code', zh: '文档不会执行代码' },
            note: {
              en: 'The preview is sanitized, so a <script> in a document never runs. Links to executables are never launched: MDEditor only shows them in Finder or Explorer.',
              zh: '预览经过清理，文档里的 <script> 不会执行。指向可执行文件的链接绝不会被运行，MDEditor 只会在访达或资源管理器中显示它们。',
            },
            kw: 'security safe sanitize script executable link launch 安全 清理 脚本 可执行 链接 运行',
          },
          {
            id: 'tip-pdf',
            type: 'tip',
            title: { en: 'Print and PDF', zh: '打印与导出 PDF' },
            note: {
              en: 'Print the rendered preview with ⌘P (macOS) or Ctrl+P (Windows). To make a PDF: choose PDF in the macOS print dialog, or File ▸ Export as PDF… on Windows.',
              zh: '用 ⌘P（macOS）或 Ctrl+P（Windows）打印渲染后的预览。要生成 PDF：macOS 在打印对话框里选择 PDF，Windows 用 文件 ▸ 导出为 PDF…。',
            },
            kw: 'print pdf export save paper 打印 导出 PDF 纸张',
          },
          {
            id: 'tip-spelling',
            type: 'tip',
            title: { en: 'English spell checking', zh: '英文拼写检查' },
            note: {
              en: 'Misspelled English words get a red underline as you type; Chinese text is never flagged. Right-click a word to correct it, ignore it or add it to the dictionary. Code (blocks and inline code), front matter, URLs, HTML tags, link addresses and math are skipped. Turn it off or on under Edit ▸ Check Spelling While Typing. Windows: off by default, and for now it checks every word, code included, with no suggestion menu.',
              zh: '输入时，拼错的英文单词会显示红色波浪线；中文不会被标记。右键点击单词可以改正、忽略或加入词典。代码（代码块和行内代码）、文件头信息、网址、HTML 标签、链接地址和公式会被跳过。可以在 编辑 ▸ 键入时检查拼写 里关闭或打开。Windows：默认关闭，目前会检查所有单词（包括代码），也没有改正建议菜单。',
            },
            kw: 'spell spelling spellcheck typo misspelled dictionary red underline 拼写 检查 错别字 拼错 词典 波浪线',
          },
          {
            id: 'tip-wordcount',
            type: 'tip',
            title: { en: 'Word count and reading time', zh: '字数与阅读时间' },
            note: {
              en: 'MDEditor shows the word count and an estimated reading time. Every Chinese, Japanese or Korean character counts as one word.',
              zh: 'MDEditor 会显示字数和预计阅读时间。每个中文、日文或韩文字符都算作一个字。',
            },
            kw: 'word count reading time statistics cjk characters 字数 阅读时间 统计 字符',
          },
          {
            id: 'tip-search',
            type: 'tip',
            title: { en: 'Searching this cheat sheet', zh: '在速查表里搜索' },
            note: {
              en: 'Type a name in English or Chinese, or the syntax itself: | --- |, ```, - [ ], $$, ctrl+k. Press / or Ctrl/⌘+F to jump to the search box, Esc to clear it, and Esc again to close.',
              zh: '可以输入中英文名称，也可以直接输入语法本身：| --- |、```、- [ ]、$$、ctrl+k。按 / 或 Ctrl/⌘+F 跳到搜索框，Esc 清空，再按一次 Esc 关闭窗口。',
            },
            kw: 'search find filter cheat sheet esc slash 搜索 查找 筛选 速查表',
          },
        ],
      },
    ],
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
