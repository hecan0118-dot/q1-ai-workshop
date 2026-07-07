// markdown(3 份三板斧清单) -> docx。依据真实 skill 提取的内容。
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, LevelFormat, HeadingLevel, BorderStyle, WidthType,
  ShadingType, PageBreak, TableOfContents, Header, Footer, PageNumber, VerticalAlign,
  TabStopType
} = require('docx');

const SRC = '/Users/cuiqq/Desktop/AI教学/板书/_src';
const OUT = '/Users/cuiqq/Desktop/AI教学/板书/可视化三板斧-技能详解清单.docx';
const CONTENT_W = 9026; // A4 - 2*1440

const FONT = { name: 'Arial', eastAsia: 'Microsoft YaHei' };
const MONO = { name: 'Consolas', eastAsia: 'Microsoft YaHei' };
const ACCENT = '2E5AAC', ACCENT_D = '1F3D75', CODEBG = 'F4F4F7', HEADBG = '2E5AAC', ZEBRA = 'F2F5FB', QUOTEBG = 'EEF3FB';

// ---------- 行内：**bold** 与 `code` ----------
function inlineRuns(text, base = {}) {
  const runs = [];
  // 先按 `code` 切，再在非 code 段处理 **bold**
  const parts = text.split(/(`[^`]+`)/);
  for (const p of parts) {
    if (!p) continue;
    if (p.startsWith('`') && p.endsWith('`') && p.length >= 2) {
      runs.push(new TextRun({ text: p.slice(1, -1), font: MONO, size: base.size || 20, color: 'B02A5B', shading: { type: ShadingType.CLEAR, fill: 'F3E9EF' }, bold: base.bold }));
    } else {
      const seg = p.split(/(\*\*[^*]+\*\*)/);
      for (const s of seg) {
        if (!s) continue;
        if (s.startsWith('**') && s.endsWith('**')) {
          runs.push(new TextRun({ text: s.slice(2, -2), font: FONT, bold: true, size: base.size || 20, color: base.color }));
        } else {
          runs.push(new TextRun({ text: s, font: FONT, bold: base.bold, size: base.size || 20, color: base.color }));
        }
      }
    }
  }
  if (!runs.length) runs.push(new TextRun({ text: '', font: FONT, size: base.size || 20 }));
  return runs;
}

// ---------- 代码块：单元格阴影盒，逐行 Paragraph ----------
function codeBox(lines, lang) {
  const kids = [];
  if (lang) kids.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: lang.toUpperCase(), font: MONO, size: 14, color: '8A8A99' })] }));
  for (const ln of lines) {
    kids.push(new Paragraph({ spacing: { before: 0, after: 0, line: 240 }, children: [new TextRun({ text: ln === '' ? ' ' : ln, font: MONO, size: 17, color: '1D1D22' })] }));
  }
  const cell = new TableCell({
    width: { size: CONTENT_W, type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, fill: CODEBG },
    margins: { top: 100, bottom: 100, left: 160, right: 120 },
    borders: edge('E0E0E8'),
    children: kids,
  });
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: [CONTENT_W], rows: [new TableRow({ children: [cell] })] });
}
function edge(color) {
  const b = { style: BorderStyle.SINGLE, size: 2, color };
  return { top: b, bottom: b, left: { style: BorderStyle.SINGLE, size: 12, color: ACCENT }, right: b };
}

// ---------- 引用块 ----------
function quote(lines) {
  const kids = lines.map((ln, i) => new Paragraph({ spacing: { before: i ? 40 : 0, after: 0 }, children: inlineRuns(ln, { color: '33415A' }) }));
  const cell = new TableCell({
    width: { size: CONTENT_W, type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, fill: QUOTEBG },
    margins: { top: 100, bottom: 100, left: 160, right: 140 },
    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, left: { style: BorderStyle.SINGLE, size: 18, color: ACCENT } },
    children: kids,
  });
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: [CONTENT_W], rows: [new TableRow({ children: [cell] })] });
}

// ---------- 表格 ----------
function mdTable(rows) {
  const cells = rows.filter(r => !/^\s*\|[\s:\-|]+\|\s*$/.test(r)).map(r => {
    let t = r.trim().replace(/^\|/, '').replace(/\|$/, '');
    return t.split('|').map(c => c.trim());
  });
  if (!cells.length) return null;
  const ncol = Math.max(...cells.map(c => c.length));
  const cw = Math.floor(CONTENT_W / ncol);
  const widths = Array(ncol).fill(cw); widths[ncol - 1] = CONTENT_W - cw * (ncol - 1);
  const bd = { style: BorderStyle.SINGLE, size: 2, color: 'C9CEDA' };
  const borders = { top: bd, bottom: bd, left: bd, right: bd };
  const trs = cells.map((row, ri) => new TableRow({
    tableHeader: ri === 0,
    children: Array.from({ length: ncol }, (_, ci) => {
      const txt = row[ci] || '';
      return new TableCell({
        width: { size: widths[ci], type: WidthType.DXA },
        borders,
        shading: { type: ShadingType.CLEAR, fill: ri === 0 ? HEADBG : (ri % 2 === 0 ? ZEBRA : 'FFFFFF') },
        margins: { top: 60, bottom: 60, left: 110, right: 90 },
        verticalAlign: VerticalAlign.CENTER,
        children: [new Paragraph({ spacing: { before: 0, after: 0 }, children: inlineRuns(txt, ri === 0 ? { color: 'FFFFFF', bold: true, size: 18 } : { size: 18 }) })],
      });
    }),
  }));
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: widths, rows: trs });
}

// ---------- 主解析 ----------
function parse(md) {
  const lines = md.split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    let ln = lines[i];
    // 代码块
    if (ln.startsWith('```')) {
      const lang = ln.slice(3).trim(); const code = []; i++;
      while (i < lines.length && !lines[i].startsWith('```')) { code.push(lines[i]); i++; }
      i++; out.push(codeBox(code, lang)); out.push(gap()); continue;
    }
    // 表格
    if (ln.trimStart().startsWith('|')) {
      const t = []; while (i < lines.length && lines[i].trimStart().startsWith('|')) { t.push(lines[i]); i++; }
      const tbl = mdTable(t); if (tbl) { out.push(tbl); out.push(gap()); } continue;
    }
    // 引用
    if (ln.startsWith('>')) {
      const q = []; while (i < lines.length && lines[i].startsWith('>')) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
      out.push(quote(q)); out.push(gap()); continue;
    }
    // 标题
    let m = ln.match(/^(#{1,6})\s+(.*)$/);
    if (m) {
      out.push(heading(m[1].length, m[2])); i++; continue;
    }
    // 水平线
    if (/^---+$/.test(ln.trim())) { i++; continue; }
    // 列表
    if (/^\s*([-*]|\d+\.)\s+/.test(ln)) {
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        out.push(listItem(lines[i])); i++;
      }
      out.push(gap()); continue;
    }
    if (ln.trim() === '') { i++; continue; }
    // 段落
    const para = [ln]; i++;
    while (i < lines.length && lines[i].trim() !== '' && !/^(#{1,6}\s|```|>|\s*([-*]|\d+\.)\s|\|)/.test(lines[i]) && !/^---+$/.test(lines[i].trim())) { para.push(lines[i]); i++; }
    out.push(new Paragraph({ spacing: { before: 40, after: 80, line: 276 }, children: inlineRuns(para.join(' ')) }));
  }
  return out;
}
function gap() { return new Paragraph({ spacing: { before: 0, after: 60 }, children: [new TextRun({ text: '', size: 6 })] }); }
function heading(lvl, txt) {
  if (lvl === 1) return new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, spacing: { before: 120, after: 160 }, children: inlineRuns(txt, { size: 34, color: ACCENT_D, bold: true }) });
  if (lvl === 2) return new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 220, after: 110 }, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: ACCENT, space: 4 } }, children: inlineRuns(txt, { size: 27, color: ACCENT, bold: true }) });
  if (lvl === 3) return new Paragraph({ heading: HeadingLevel.HEADING_3, spacing: { before: 160, after: 70 }, children: inlineRuns(txt, { size: 22, color: '2B2B33', bold: true }) });
  return new Paragraph({ spacing: { before: 120, after: 50 }, children: inlineRuns(txt, { size: 20, color: '3A3A44', bold: true }) });
}
function listItem(raw) {
  const m = raw.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
  const ordered = /\d+\./.test(m[2]);
  let txt = m[3];
  const cb = txt.match(/^\[([ xX])\]\s+(.*)$/);
  if (cb) {
    const box = cb[1].toLowerCase() === 'x' ? '☑ ' : '☐ ';
    return new Paragraph({ spacing: { before: 20, after: 20 }, indent: { left: 360, hanging: 260 }, children: [new TextRun({ text: box, font: FONT, size: 20 }), ...inlineRuns(cb[2])] });
  }
  return new Paragraph({ numbering: { reference: ordered ? 'nums' : 'buls', level: 0 }, spacing: { before: 20, after: 20 }, children: inlineRuns(txt) });
}

// ---------- 组装 ----------
const files = [
  { path: `${SRC}/axe1-structure.md`, },
  { path: `${SRC}/axe2-motion.md`, },
  { path: `${SRC}/axe3-threejs.md`, },
];
const body = [];
// 封面
body.push(new Paragraph({ spacing: { before: 800, after: 60 }, children: [new TextRun({ text: 'Q1 AI WORKSHOP', font: FONT, size: 22, color: ACCENT, bold: true, characterSpacing: 60 })] }));
body.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: '可视化三板斧', font: FONT, size: 64, bold: true, color: ACCENT_D })] }));
body.push(new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text: '技能详解清单', font: FONT, size: 40, bold: true, color: '2B2B33' })] }));
body.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: '把看不见的，变成看得见的。', font: FONT, size: 24, color: '555555' })] }));
body.push(new Paragraph({ spacing: { after: 30 }, children: [new TextRun({ text: '① 结构图（mermaid / excalidraw）· 讲清「关系」', font: FONT, size: 21, color: '444444' })] }));
body.push(new Paragraph({ spacing: { after: 30 }, children: [new TextRun({ text: '② 动效（GSAP）· 讲清「过程与节奏」', font: FONT, size: 21, color: '444444' })] }));
body.push(new Paragraph({ spacing: { after: 30 }, children: [new TextRun({ text: '③ 3D 数学（Three.js）· 讲清「公式与空间」', font: FONT, size: 21, color: '444444' })] }));
body.push(new Paragraph({ spacing: { before: 260 }, children: [new TextRun({ text: '本清单依据 workspace 内真实 skill 定义（mermaid-visualizer / excalidraw-diagram / gsap-* / threejs-*）逐条提取，API、语法、图型、参数均来自源文件，可作课堂速查与作业参考。', font: FONT, size: 18, color: '777777', italics: true })] }));
// 目录
body.push(new Paragraph({ pageBreakBefore: true, spacing: { after: 120 }, children: [new TextRun({ text: '目录', font: FONT, size: 30, bold: true, color: ACCENT_D })] }));
body.push(new TableOfContents('Contents', { hyperlink: true, headingStyleRange: '1-2' }));
// 三份内容
for (const f of files) {
  const md = fs.readFileSync(f.path, 'utf8');
  body.push(...parse(md));
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: FONT, size: 20 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 34, bold: true, font: FONT, color: ACCENT_D }, paragraph: { spacing: { before: 120, after: 160 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 27, bold: true, font: FONT, color: ACCENT }, paragraph: { spacing: { before: 220, after: 110 }, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 22, bold: true, font: FONT }, paragraph: { spacing: { before: 160, after: 70 }, outlineLevel: 2 } },
    ],
  },
  numbering: {
    config: [
      { reference: 'buls', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { run: { color: ACCENT }, paragraph: { indent: { left: 420, hanging: 240 } } } }] },
      { reference: 'nums', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { run: { color: ACCENT, bold: true }, paragraph: { indent: { left: 420, hanging: 260 } } } }] },
    ],
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    headers: { default: new Header({ children: [new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'D8DCE6', space: 2 } }, tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_W }], children: [new TextRun({ text: 'Q1 AI Workshop · 可视化三板斧', font: FONT, size: 15, color: '9AA0B0' }), new TextRun({ text: '\t技能详解清单', font: FONT, size: 15, color: '9AA0B0' })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '', font: FONT, size: 16, color: '9AA0B0' }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: '9AA0B0' })] })] }) },
    children: body,
  }],
});

Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('写入:', OUT, '·', (buf.length / 1024).toFixed(0), 'KB'); });
