'use strict';

/*
 * Markdown cheat sheet content, shared by the macOS and Windows apps (rendered by cheatsheet.js).
 *
 * Every entry is bilingual (en / zh); the page always searches both languages, whichever one it shows.
 *
 *   id        unique, used for anchors and tests
 *   title     {en, zh}
 *   md        the Markdown source: shown, copyable, and rendered as the "Result"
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
 * and an entry marked none must not. Tests/CheatSheet checks that every renderable example parses.
 */
(function (root) {
  const sc = (id, en, zh, mac, win, md, kw) => ({
    id: 'key-' + id, type: 'shortcut', title: { en, zh }, keys: { mac, win }, md, kw: kw || '',
  });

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
              en: 'Two trailing spaces, a backslash or <br> force a line break. A plain newline does not.',
              zh: '行尾留两个空格、加反斜杠或使用 <br> 可强制换行；普通换行不会换行。',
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
            id: 'strike',
            title: { en: 'Strikethrough', zh: '删除线' },
            support: 'gfm',
            md: '~~strikethrough~~',
            kw: 'del strike cross out ~~ 划线 删除',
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
            id: 'details',
            title: { en: 'Collapsible section', zh: '折叠内容' },
            support: 'html',
            md: '<details>\n<summary>Click to expand</summary>\n\nHidden **Markdown** goes here.\n\n</details>',
            note: {
              en: 'Keep a blank line after </summary> so the Markdown inside is rendered.',
              zh: '</summary> 之后留一个空行，里面的 Markdown 才会被渲染。',
            },
            kw: 'details summary collapse accordion fold spoiler 折叠 展开 收起',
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
            id: 'task-list',
            title: { en: 'Task list', zh: '任务列表' },
            support: 'gfm',
            md: '- [x] Done\n- [ ] To do\n- [ ] Also to do',
            kw: 'checkbox todo checklist - [ ] - [x] 待办 复选框 清单',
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
            id: 'anchor',
            title: { en: 'Link to a heading', zh: '链接到标题' },
            md: '[Jump to Install](#install)\n\n## Install',
            note: {
              en: 'The anchor is the heading text in lowercase, spaces turned into -, punctuation removed.',
              zh: '锚点是小写的标题文字：空格换成 -，去掉标点。',
            },
            kw: 'anchor id fragment toc jump # 锚点 跳转 目录',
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
            id: 'image-link',
            title: { en: 'Image as a link', zh: '图片链接' },
            md: '[![Alt text](./images/logo.png)](https://example.com)',
            kw: 'badge button linked image 徽章 点击图片',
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
              en: 'Common on GitHub, but MDEditor does not render it yet: it shows as plain text.',
              zh: 'GitHub 上很常见，但 MDEditor 暂不渲染，会按普通文本显示。',
            },
            kw: 'footnote [^1] reference 脚注 注释',
          },
          {
            id: 'emoji',
            title: { en: 'Emoji shortcodes', zh: '表情短代码' },
            support: 'none',
            md: ':smile: :rocket: :+1:',
            note: {
              en: 'Not converted by MDEditor. Paste the emoji character itself instead.',
              zh: 'MDEditor 不会转换。请直接粘贴 emoji 字符。',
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
            note: { en: 'Not supported; shown as plain text.', zh: '不支持，会按普通文本显示。' },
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
        ],
      },
    ],
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
