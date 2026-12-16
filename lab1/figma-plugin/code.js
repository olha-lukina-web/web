// LR1: Skillforge (Online IT Courses Catalog) — builds design system + 4 pages x (desktop, mobile)
const C = {
  bg: '#F8FAFC', surface: '#FFFFFF', text: '#0F172A', muted: '#475569',
  primary: '#4F46E5', primaryHover: '#4338CA', accent: '#F59E0B',
  soft: '#E0E7FF', border: '#E2E8F0', error: '#B91C1C', disabled: '#CBD5E1'
};
function hex(h) { const n = parseInt(h.slice(1), 16); return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }; }
function solid(h) { return [{ type: 'SOLID', color: hex(h) }]; }

let HEAD = { family: 'Poppins', style: 'SemiBold' };
let BODY = { family: 'Inter', style: 'Regular' };
let BODYM = { family: 'Inter', style: 'Medium' };
let BODYB = { family: 'Inter', style: 'Semi Bold' };
let TS = {};

async function tryLoad(family, styles) {
  for (const style of styles) {
    try { await figma.loadFontAsync({ family, style }); return { family, style }; } catch (e) {}
  }
  return null;
}
async function loadFonts() {
  BODY = (await tryLoad('Inter', ['Regular'])) || (await tryLoad('Roboto', ['Regular']));
  const fam = BODY.family;
  BODYM = (await tryLoad(fam, ['Medium'])) || BODY;
  BODYB = (await tryLoad(fam, ['Semi Bold', 'SemiBold', 'Bold'])) || BODY;
  HEAD = (await tryLoad('Poppins', ['SemiBold', 'Semi Bold', 'Bold'])) || BODYB;
  console.log('Fonts:', JSON.stringify([HEAD, BODY, BODYM, BODYB]));
}

function defineTS() {
  TS = {
    h1: { n: 'Heading/H1 Desktop', font: HEAD, size: 48, lh: 56 },
    h1m: { n: 'Heading/H1 Mobile', font: HEAD, size: 32, lh: 40 },
    h2: { n: 'Heading/H2 Desktop', font: HEAD, size: 32, lh: 40 },
    h2m: { n: 'Heading/H2 Mobile', font: HEAD, size: 24, lh: 32 },
    h3: { n: 'Heading/H3', font: HEAD, size: 20, lh: 28 },
    body: { n: 'Body/Regular', font: BODY, size: 16, lh: 24 },
    small: { n: 'Body/Small', font: BODY, size: 14, lh: 20 },
    smallM: { n: 'Body/Small Medium', font: BODYM, size: 14, lh: 20 },
    button: { n: 'Body/Button', font: BODYB, size: 16, lh: 24 }
  };
}
function setupStyles() {
  defineTS();
  const names = { bg: 'Background', surface: 'Surface', text: 'Text', muted: 'Text muted', primary: 'Primary', primaryHover: 'Primary hover', accent: 'Accent', soft: 'Primary soft', border: 'Border', error: 'Error', disabled: 'Disabled' };
  for (const k in names) { const s = figma.createPaintStyle(); s.name = 'Color/' + names[k]; s.paints = solid(C[k]); }
  for (const k in TS) {
    const t = TS[k]; const s = figma.createTextStyle();
    s.name = t.n; s.fontName = t.font; s.fontSize = t.size; s.lineHeight = { value: t.lh, unit: 'PIXELS' };
    t.id = s.id;
  }
  try {
    const col = figma.variables.createVariableCollection('Colors');
    const mode = col.modes[0].modeId;
    for (const k in names) {
      let v;
      try { v = figma.variables.createVariable('color/' + k, col, 'COLOR'); } catch (e) { v = figma.variables.createVariable('color/' + k, col.id, 'COLOR'); }
      v.setValueForMode(mode, hex(C[k]));
    }
  } catch (e) { console.log('Variables skipped: ' + e); }
}

// ---------- helpers ----------
function starAll(t) {
  const c = t.characters;
  for (let i = 0; i < c.length; i++) { if (c[i] === '\u2605') { try { t.setRangeFills(i, i + 1, solid(C.accent)); } catch (e) {} } }
}
function txt(str, s, color, name) {
  const t = figma.createText();
  t.fontName = s.font; t.fontSize = s.size; t.lineHeight = { value: s.lh, unit: 'PIXELS' };
  t.characters = str; t.fills = solid(color || C.text);
  if (s.id) { try { t.textStyleId = s.id; } catch (e) {} }
  if (name) t.name = name;
  if (str.indexOf('\u2605') >= 0) starAll(t);
  return t;
}
function box(name, o) {
  o = o || {};
  const f = figma.createFrame(); f.name = name; f.clipsContent = false;
  f.layoutMode = o.dir || 'VERTICAL';
  f.itemSpacing = o.gap || 0;
  f.paddingTop = f.paddingBottom = (o.py !== undefined ? o.py : (o.p || 0));
  f.paddingLeft = f.paddingRight = (o.px !== undefined ? o.px : (o.p || 0));
  f.fills = o.fill ? solid(o.fill) : [];
  if (o.r) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = solid(o.stroke); f.strokeWeight = o.sw || 1; f.strokeAlign = 'INSIDE'; }
  if (o.w) {
    f.resize(o.w, 10);
    if (f.layoutMode === 'VERTICAL') { f.counterAxisSizingMode = 'FIXED'; f.primaryAxisSizingMode = 'AUTO'; }
    else { f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'AUTO'; }
  } else { f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO'; }
  if (o.align) f.counterAxisAlignItems = o.align;
  if (o.justify) f.primaryAxisAlignItems = o.justify;
  return f;
}
function put(p, n, mode) {
  p.appendChild(n);
  if (mode === 'stretch' || mode === 'grow') {
    try {
      if (mode === 'grow') n.layoutSizingHorizontal = 'FILL';
      else if (p.layoutMode === 'HORIZONTAL') n.layoutSizingVertical = 'FILL';
      else n.layoutSizingHorizontal = 'FILL';
      if (n.type === 'TEXT') n.textAutoResize = 'HEIGHT';
    } catch (e) {
      if (n.type === 'TEXT') n.textAutoResize = 'HEIGHT';
      if (mode === 'stretch') n.layoutAlign = 'STRETCH'; else n.layoutGrow = 1;
    }
  }
  return n;
}
function placeholder(w, h, label) {
  const f = figma.createFrame(); f.name = 'Image placeholder'; f.layoutMode = 'HORIZONTAL';
  f.resize(w, h); f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED';
  f.primaryAxisAlignItems = 'CENTER'; f.counterAxisAlignItems = 'CENTER';
  f.fills = solid(C.soft); f.cornerRadius = 16;
  f.appendChild(txt(label, TS.small, C.primary));
  return f;
}
function pill(label, filled) {
  const f = box('Chip', { dir: 'HORIZONTAL', px: 16, py: 8, r: 999, fill: filled ? C.primary : C.surface, stroke: filled ? undefined : C.border, align: 'CENTER' });
  f.appendChild(txt(label, TS.smallM, filled ? '#FFFFFF' : C.text));
  return f;
}
function grid(items, perRow, gap, fixed) {
  gap = gap || 24;
  const wrap = box('Grid', { gap });
  for (let k = 0; k < items.length; k += perRow) {
    const row = box('Row', { dir: 'HORIZONTAL', gap });
    items.slice(k, k + perRow).forEach(i => put(row, i, fixed ? null : 'grow'));
    put(wrap, row, 'stretch');
  }
  return wrap;
}
function setTexts(i, texts) {
  for (const k in texts) { const t = i.findOne(n => n.type === 'TEXT' && n.name === k); if (t) { t.characters = texts[k]; starAll(t); } }
  return i;
}

// ---------- components ----------
const BTN = {}, INP = {}, CARD = {};
const COURSES = [
  { t: 'JavaScript from Zero to Pro', c: 'Web Development', i: 'Anna Kovalenko', r: '4.8', d: '32 h', p: '$49' },
  { t: 'React for Beginners', c: 'Web Development', i: 'Ihor Melnyk', r: '4.7', d: '24 h', p: '$59' },
  { t: 'Python for Data Analysis', c: 'Data Science', i: 'Olena Shevchuk', r: '4.9', d: '40 h', p: '$69' },
  { t: 'Docker and Kubernetes Basics', c: 'DevOps', i: 'Taras Bondar', r: '4.6', d: '18 h', p: '$54' },
  { t: 'UI/UX Design Fundamentals', c: 'UI/UX Design', i: 'Maria Lysenko', r: '4.8', d: '20 h', p: '$39' },
  { t: 'Node.js REST API', c: 'Web Development', i: 'Dmytro Savchenko', r: '4.7', d: '28 h', p: '$59' }
];

function buildButtons(parent) {
  const list = [];
  const specs = {
    'Primary/Normal': [C.primary, null, '#FFFFFF'], 'Primary/Hover': [C.primaryHover, null, '#FFFFFF'], 'Primary/Disabled': [C.disabled, null, '#475569'],
    'Secondary/Normal': [C.surface, C.primary, C.primary], 'Secondary/Hover': [C.soft, C.primary, C.primary], 'Secondary/Disabled': [C.surface, C.disabled, '#64748B']
  };
  let row = 0;
  ['Primary', 'Secondary'].forEach(type => {
    ['Normal', 'Hover', 'Disabled'].forEach((state, col) => {
      const sp = specs[type + '/' + state];
      const c = figma.createComponent(); c.name = 'Type=' + type + ', State=' + state;
      c.layoutMode = 'HORIZONTAL'; c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'AUTO';
      c.paddingLeft = c.paddingRight = 24; c.paddingTop = c.paddingBottom = 12; c.cornerRadius = 8;
      c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER';
      c.fills = solid(sp[0]);
      if (sp[1]) { c.strokes = solid(sp[1]); c.strokeWeight = 1; c.strokeAlign = 'INSIDE'; }
      c.appendChild(txt('Button', TS.button, sp[2], 'Label'));
      c.x = col * 180; c.y = row * 70;
      BTN[type + '/' + state] = c; list.push(c);
    });
    row++;
  });
  const set = figma.combineAsVariants(list, parent); set.name = 'Button';
  ensureAccentButtons(set);
  return set;
}
function ensureAccentButtons(set) {
  if (BTN['Accent/Normal']) return;
  const specs = { Normal: [C.accent, C.text], Hover: ['#D97706', C.text], Disabled: [C.disabled, '#475569'] };
  ['Normal', 'Hover', 'Disabled'].forEach((state, col) => {
    const sp = specs[state];
    const c = figma.createComponent(); c.name = 'Type=Accent, State=' + state;
    c.layoutMode = 'HORIZONTAL'; c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'AUTO';
    c.paddingLeft = c.paddingRight = 24; c.paddingTop = c.paddingBottom = 12; c.cornerRadius = 8;
    c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER';
    c.fills = solid(sp[0]);
    c.appendChild(txt('Button', TS.button, sp[1], 'Label'));
    set.appendChild(c); c.x = col * 180; c.y = 140;
    BTN['Accent/' + state] = c;
  });
  set.resize(Math.max(set.width, 560), Math.max(set.height, 215));
}
function buildInputs(parent) {
  const list = [];
  ['Normal', 'Focus', 'Error'].forEach((state, k) => {
    const c = figma.createComponent(); c.name = 'State=' + state;
    c.layoutMode = 'VERTICAL'; c.itemSpacing = 6; c.resize(320, 10);
    c.counterAxisSizingMode = 'FIXED'; c.primaryAxisSizingMode = 'AUTO'; c.fills = [];
    c.appendChild(txt('Label', TS.smallM, C.text, 'Label'));
    const field = box('Field', { dir: 'HORIZONTAL', px: 16, h: 48, r: 8, fill: C.surface, align: 'CENTER', stroke: state === 'Focus' ? C.primary : (state === 'Error' ? C.error : '#64748B'), sw: state === 'Normal' ? 1 : 2 });
    field.primaryAxisSizingMode = 'FIXED'; field.resize(320, 48); field.counterAxisSizingMode = 'FIXED';
    field.appendChild(txt('Placeholder', TS.body, '#64748B', 'Placeholder'));
    put(c, field, 'stretch');
    const h = txt('Please enter a valid value', TS.small, C.error, 'Helper');
    put(c, h, 'stretch'); if (state !== 'Error') h.visible = false;
    c.x = k * 380; c.y = 0;
    INP[state] = c; list.push(c);
  });
  const set = figma.combineAsVariants(list, parent); set.name = 'Input';
  return set;
}
function buildCards(parent) {
  const list = [];
  ['Default', 'Hover'].forEach((state, k) => {
    const d = COURSES[0];
    const c = figma.createComponent(); c.name = 'State=' + state;
    c.layoutMode = 'VERTICAL'; c.resize(360, 10); c.counterAxisSizingMode = 'FIXED'; c.primaryAxisSizingMode = 'AUTO';
    c.fills = solid(C.surface); c.cornerRadius = 12; c.clipsContent = true;
    c.strokes = solid(state === 'Hover' ? C.primary : C.border); c.strokeWeight = 1; c.strokeAlign = 'INSIDE';
    if (state === 'Hover') c.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.12 }, offset: { x: 0, y: 8 }, radius: 24, spread: 0, visible: true, blendMode: 'NORMAL' }];
    const th = placeholder(360, 160, 'Course cover 16:9'); th.cornerRadius = 0; put(c, th, 'stretch');
    const body = box('Body', { gap: 10, p: 20 });
    const badge = box('Badge', { dir: 'HORIZONTAL', px: 10, py: 4, r: 999, fill: C.soft });
    badge.appendChild(txt(d.c, { font: BODYM, size: 12, lh: 16 }, C.primary, 'Category'));
    body.appendChild(badge);
    put(body, txt(d.t, TS.h3, C.text, 'Title'), 'stretch');
    put(body, txt('by ' + d.i, TS.small, C.muted, 'Instructor'), 'stretch');
    put(body, txt('★ ' + d.r + '  ·  ' + d.d, TS.small, C.muted, 'Meta'), 'stretch');
    const foot = box('Footer', { dir: 'HORIZONTAL', gap: 12, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    foot.appendChild(txt(d.p, TS.h3, C.text, 'Price'));
    const b = BTN['Secondary/Normal'].createInstance(); setTexts(b, { Label: 'View course' }); foot.appendChild(b);
    put(body, foot, 'stretch');
    put(c, body, 'stretch');
    c.x = k * 420; c.y = 0;
    CARD[state] = c; list.push(c);
  });
  const set = figma.combineAsVariants(list, parent); set.name = 'Course card';
  return set;
}
function btn(type, label, stretch) { const i = BTN[type + '/Normal'].createInstance(); setTexts(i, { Label: label }); return i; }
function input(label, ph) { const i = INP.Normal.createInstance(); setTexts(i, { Label: label, Placeholder: ph }); return i; }
function card(d, m) { const i = CARD.Default.createInstance(); i.resize(m ? 328 : 357, i.height); i.primaryAxisSizingMode = 'AUTO'; setTexts(i, { Category: d.c, Title: d.t, Instructor: 'by ' + d.i, Meta: '★ ' + d.r + '  ·  ' + d.d, Price: d.p }); return i; }

// ---------- design system page ----------
function buildDesignSystem() {
  const root = box('Design System', { gap: 64, p: 64, fill: '#FFFFFF' });
  root.appendChild(txt('Skillforge — Design System', TS.h1, C.text));
  root.appendChild(txt('Online IT Courses Catalog · LR1', TS.body, C.muted));

  // colors
  const cs = box('Colors', { gap: 16 }); cs.appendChild(txt('Colors', TS.h2, C.text));
  const row = box('Swatches', { dir: 'HORIZONTAL', gap: 16 });
  const names = { bg: 'Background', surface: 'Surface', text: 'Text', muted: 'Text muted', primary: 'Primary', primaryHover: 'Primary hover', accent: 'Accent', soft: 'Primary soft', border: 'Border', error: 'Error' };
  for (const k in names) {
    const s = box('Swatch ' + names[k], { gap: 6 });
    const r = figma.createFrame(); r.resize(110, 72); r.fills = solid(C[k]); r.cornerRadius = 8; r.strokes = solid(C.border); r.strokeWeight = 1;
    s.appendChild(r); s.appendChild(txt(names[k], TS.smallM, C.text)); s.appendChild(txt(C[k], TS.small, C.muted));
    row.appendChild(s);
  }
  cs.appendChild(row);
  cs.appendChild(txt('Core palette: Background, Text, Primary, Accent (+ Surface). Others are supporting neutrals/states.', TS.small, C.muted));
  root.appendChild(cs);

  // typography
  const ts = box('Typography', { gap: 20 }); ts.appendChild(txt('Typography', TS.h2, C.text));
  for (const k in TS) {
    const t = TS[k];
    const r = box('Type ' + t.n, { gap: 4 });
    r.appendChild(txt('Learn IT skills online', t, C.text));
    r.appendChild(txt(t.n + '  —  ' + t.font.family + ' ' + t.font.style + ', ' + t.size + 'px / ' + t.lh + 'px', TS.small, C.muted));
    ts.appendChild(r);
  }
  root.appendChild(ts);

  // grid
  const gs = box('Grid', { gap: 16 }); gs.appendChild(txt('Layout grids', TS.h2, C.text));
  const gr = box('Grid samples', { dir: 'HORIZONTAL', gap: 48, align: 'MIN' });
  const d = figma.createFrame(); d.name = 'Grid desktop 1280'; d.resize(1280, 200); d.fills = solid(C.bg); d.layoutGrids = gridDef(false);
  const m = figma.createFrame(); m.name = 'Grid mobile 360'; m.resize(360, 200); m.fills = solid(C.bg); m.layoutGrids = gridDef(true);
  const dc = box('Desktop grid', { gap: 8 }); dc.appendChild(d); dc.appendChild(txt('Desktop ≥1280px: 12 columns, margin 80, gutter 24', TS.small, C.muted));
  const mc = box('Mobile grid', { gap: 8 }); mc.appendChild(m); mc.appendChild(txt('Mobile 360px: 4 columns, margin 16, gutter 16', TS.small, C.muted));
  gr.appendChild(dc); gr.appendChild(mc); gs.appendChild(gr); root.appendChild(gs);

  // components
  const bs = box('Buttons', { gap: 16 }); bs.appendChild(txt('Button (Type × State)', TS.h2, C.text)); buildButtons(bs); root.appendChild(bs);
  const is = box('Inputs', { gap: 16 }); is.appendChild(txt('Input (State)', TS.h2, C.text)); buildInputs(is); root.appendChild(is);
  const cds = box('Cards', { gap: 16 }); cds.appendChild(txt('Course card (State)', TS.h2, C.text)); buildCards(cds); root.appendChild(cds);
  return root;
}
function gridDef(m) {
  return [{ pattern: 'COLUMNS', alignment: 'STRETCH', count: m ? 4 : 12, gutterSize: m ? 16 : 24, offset: m ? 16 : 80, visible: true, color: { r: 0.31, g: 0.27, b: 0.9, a: 0.1 } }];
}

// ---------- pages ----------
function pageFrame(name, m) {
  const f = box(name, { w: m ? 360 : 1280, fill: C.bg });
  f.layoutGrids = gridDef(m);
  return f;
}
function sec(name, m, o) { o = o || {}; return box(name, { px: m ? 16 : 80, py: m ? 32 : 56, gap: o.gap || 24, fill: o.fill, dir: o.dir }); }
function header(m) {
  const h = box('Header', { dir: 'HORIZONTAL', px: m ? 16 : 80, py: 16, fill: C.surface, align: 'CENTER', justify: 'SPACE_BETWEEN' });
  h.appendChild(txt('Skillforge', TS.h3, C.primary));
  if (m) h.appendChild(txt('☰', { font: BODYM, size: 24, lh: 32 }, C.text, 'Menu'));
  else {
    const nav = box('Nav', { dir: 'HORIZONTAL', gap: 32, align: 'CENTER' });
    ['Home', 'Courses', 'Instructors', 'About'].forEach(l => nav.appendChild(txt(l, TS.smallM, C.text)));
    nav.appendChild(btn('Primary', 'Sign in'));
    h.appendChild(nav);
  }
  return h;
}
function footer(m) {
  const f = box('Footer', { dir: m ? 'VERTICAL' : 'HORIZONTAL', px: m ? 16 : 80, py: 32, gap: m ? 16 : 0, fill: C.text, align: m ? 'MIN' : 'CENTER', justify: 'SPACE_BETWEEN' });
  f.appendChild(txt('Skillforge', TS.h3, '#FFFFFF'));
  f.appendChild(txt('© 2026 Skillforge. All rights reserved.', TS.small, '#CBD5E1'));
  return f;
}
function h1(s, m) { return txt(s, m ? TS.h1m : TS.h1, C.text); }
function h2(s, m) { return txt(s, m ? TS.h2m : TS.h2, C.text); }
function crumbs(s) { return txt(s, TS.small, C.muted); }
function two(m, left, right, rightW) {
  const r = box('Content', { dir: m ? 'VERTICAL' : 'HORIZONTAL', gap: m ? 24 : 48, align: 'MIN' });
  put(r, left, m ? 'stretch' : 'grow');
  if (!m) { right.resize(rightW, right.height); right.primaryAxisSizingMode = 'AUTO'; }
  put(r, right, m ? 'stretch' : null);
  return r;
}

function homePage(m) {
  const p = pageFrame(m ? 'Home / Mobile' : 'Home / Desktop', m);
  put(p, header(m), 'stretch');
  const hero = sec('Hero', m, { gap: 32 });
  const row = box('Hero row', { dir: m ? 'VERTICAL' : 'HORIZONTAL', gap: 48, align: 'CENTER' });
  const left = box('Hero text', { gap: 20 });
  const tag = box('Tag', { dir: 'HORIZONTAL', px: 12, py: 6, r: 999, fill: '#FEF3C7' });
  tag.appendChild(txt('New courses every month', { font: BODYM, size: 12, lh: 16 }, '#92400E')); left.appendChild(tag);
  put(left, h1('Learn IT skills that get you hired', m), 'stretch');
  put(left, txt('Practical online courses in web development, data, DevOps and design — taught by working engineers.', TS.body, C.muted), 'stretch');
  const bs = box('Hero buttons', { dir: m ? 'VERTICAL' : 'HORIZONTAL', gap: 16 });
  put(bs, btn('Primary', 'Browse courses', m), m ? 'stretch' : null); put(bs, btn('Secondary', 'How it works', m), m ? 'stretch' : null);
  put(left, bs, 'stretch');
  put(row, left, m ? 'stretch' : 'grow');
  const img = placeholder(m ? 328 : 520, m ? 200 : 360, 'Hero image');
  put(row, img, m ? 'stretch' : null);
  put(hero, row, 'stretch'); put(p, hero, 'stretch');

  const st = sec('Stats', m, { gap: 16 });
  const stats = ['120+|Courses', '40|Instructors', '25k|Students'].map(s => {
    const a = s.split('|'); const c = box('Stat', { p: 24, gap: 4, r: 12, fill: C.surface, stroke: C.border });
    c.appendChild(txt(a[0], TS.h2, C.primary)); c.appendChild(txt(a[1], TS.body, C.muted)); return c;
  });
  put(st, grid(stats, m ? 1 : 3, 16), 'stretch'); put(p, st, 'stretch');

  const cat = sec('Categories', m);
  put(cat, h2('Browse by category', m), 'stretch');
  const cats = ['Web Development|48 courses', 'Data Science|26 courses', 'DevOps|18 courses', 'UI/UX Design|22 courses'].map((s, idx) => {
    const a = s.split('|'); const c = box('Category tile', { p: 20, gap: 8, r: 12, fill: C.surface, stroke: C.border });
    const ic = figma.createEllipse(); ic.resize(40, 40); ic.fills = solid(idx % 2 ? '#FEF3C7' : C.soft); c.appendChild(ic);
    put(c, txt(a[0], TS.h3, C.text), 'stretch'); put(c, txt(a[1], TS.small, C.muted), 'stretch'); return c;
  });
  put(cat, grid(cats, m ? 2 : 4, 16), 'stretch'); put(p, cat, 'stretch');

  const pop = sec('Popular courses', m);
  const hd = box('Heading row', { dir: 'HORIZONTAL', justify: 'SPACE_BETWEEN', align: 'CENTER' });
  hd.appendChild(h2('Popular courses', m)); if (!m) hd.appendChild(btn('Secondary', 'View all'));
  put(pop, hd, 'stretch');
  put(pop, grid(COURSES.slice(0, 3).map(d => card(d, m)), m ? 1 : 3, 24, true), 'stretch'); put(p, pop, 'stretch');

  const cta = sec('CTA', m);
  const cb = box('CTA banner', { p: m ? 24 : 48, gap: 16, r: 16, fill: C.primary, align: 'MIN' });
  put(cb, txt('Start learning today', m ? TS.h2m : TS.h2, '#FFFFFF'), 'stretch');
  put(cb, txt('Pick a course and enroll in under two minutes.', TS.body, '#E0E7FF'), 'stretch');
  cb.appendChild(btn('Accent', 'Enroll now'));
  put(cta, cb, 'stretch'); put(p, cta, 'stretch');
  put(p, footer(m), 'stretch');
  return p;
}

function coursesPage(m) {
  const p = pageFrame(m ? 'Courses / Mobile' : 'Courses / Desktop', m);
  put(p, header(m), 'stretch');
  const top = sec('Intro + filters', m, { gap: 20 });
  put(top, crumbs('Home / Courses'), 'stretch');
  put(top, h1('All courses', m), 'stretch');
  put(top, txt('Find the right course for your next career step.', TS.body, C.muted), 'stretch');
  const f = box('Filters', { dir: m ? 'VERTICAL' : 'HORIZONTAL', gap: 16, align: m ? 'MIN' : 'MAX' });
  const i1 = input('Search', 'Search courses'); put(f, i1, m ? 'stretch' : 'grow');
  const i2 = input('Category', 'All categories'); put(f, i2, m ? 'stretch' : 'grow');
  put(f, btn('Primary', 'Search', m), m ? 'stretch' : null);
  put(top, f, 'stretch');
  const chips = box('Chips', { dir: 'HORIZONTAL', gap: 8 });
  ['All', 'Web', 'Data', 'DevOps', 'Design'].forEach((c, k) => chips.appendChild(pill(c, k === 0)));
  chips.layoutWrap = 'WRAP'; put(top, chips, 'stretch'); try { chips.counterAxisSpacing = 8; } catch (e) {} put(p, top, 'stretch');
  const list = sec('Course list', m);
  put(list, grid(COURSES.map(d => card(d, m)), m ? 1 : 3, 24, true), 'stretch');
  const pg = box('Pagination', { dir: 'HORIZONTAL', gap: 8, justify: 'CENTER' });
  ['1', '2', '3', 'Next'].forEach((l, k) => pg.appendChild(btn(k === 0 ? 'Primary' : 'Secondary', l)));
  put(list, pg, 'stretch'); put(p, list, 'stretch');
  put(p, footer(m), 'stretch');
  return p;
}

function detailsPage(m) {
  const p = pageFrame(m ? 'Course details / Mobile' : 'Course details / Desktop', m);
  put(p, header(m), 'stretch');
  const s = sec('Course details', m, { gap: 24 });
  put(s, crumbs('Home / Courses / JavaScript from Zero to Pro'), 'stretch');
  const left = box('Main', { gap: 28 });
  const badge = box('Badge', { dir: 'HORIZONTAL', px: 10, py: 4, r: 999, fill: C.soft });
  badge.appendChild(txt('Web Development', { font: BODYM, size: 12, lh: 16 }, C.primary)); const bw = box('Badges', { dir: 'HORIZONTAL', gap: 8 }); bw.appendChild(badge);
  const best = box('Bestseller', { dir: 'HORIZONTAL', px: 10, py: 4, r: 999, fill: C.accent });
  best.appendChild(txt('Bestseller', { font: BODYM, size: 12, lh: 16 }, C.text)); bw.appendChild(best); left.appendChild(bw);
  put(left, h1('JavaScript from Zero to Pro', m), 'stretch');
  put(left, txt('by Anna Kovalenko  ·  ★ 4.8 (1,240 reviews)  ·  32 h  ·  Beginner', TS.small, C.muted), 'stretch');
  const img = placeholder(m ? 328 : 640, m ? 180 : 320, 'Course preview'); put(left, img, m ? 'stretch' : null);

  const enroll = box('Enroll card', { p: 24, gap: 16, r: 12, fill: C.surface, stroke: C.border });
  enroll.appendChild(txt('$49', TS.h2, C.text));
  put(enroll, txt('Lifetime access · Certificate · 30-day refund', TS.small, C.muted), 'stretch');
  put(enroll, btn('Accent', 'Enroll now', true), 'stretch');
  put(enroll, btn('Secondary', 'Add to wishlist', true), 'stretch');
  ['32 hours of video', '48 coding exercises', 'Final project'].forEach(l => put(enroll, txt('✓ ' + l, TS.small, C.text), 'stretch'));
  if (m) put(left, enroll, 'stretch');

  put(left, h2('About this course', m), 'stretch');
  put(left, txt('Learn modern JavaScript step by step: from variables and functions to async code, DOM and working with APIs. Every module ends with a hands-on task.', TS.body, C.muted), 'stretch');
  put(left, h2('What you will learn', m), 'stretch');
  ['Core language features (ES6+)', 'DOM manipulation and events', 'Fetch API and async/await', 'Building a small web app'].forEach(l => put(left, txt('✓ ' + l, TS.body, C.text), 'stretch'));
  put(left, h2('Curriculum', m), 'stretch');
  ['Module 1: Basics|6 lessons', 'Module 2: Functions and objects|8 lessons', 'Module 3: DOM and events|7 lessons', 'Module 4: Async and APIs|9 lessons'].forEach(l => {
    const a = l.split('|'); const r = box('Module', { dir: 'HORIZONTAL', p: 16, r: 8, fill: C.surface, stroke: C.border, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    put(r, txt(a[0], TS.smallM, C.text), 'grow'); r.appendChild(txt(a[1], TS.small, C.muted)); put(left, r, 'stretch');
  });
  put(left, h2('Instructor', m), 'stretch');
  const ins = box('Instructor', { dir: 'HORIZONTAL', gap: 16, align: 'CENTER' });
  const av = figma.createEllipse(); av.resize(56, 56); av.fills = solid(C.soft); ins.appendChild(av);
  const it = box('Instructor text', { gap: 2 }); it.appendChild(txt('Anna Kovalenko', TS.h3, C.text)); put(it, txt('Senior front-end engineer, 10 years of teaching', TS.small, C.muted), 'stretch');
  put(ins, it, 'grow'); put(left, ins, 'stretch');
  put(left, h2('Reviews', m), 'stretch');
  ['★ 5.0  —  Clear explanations and great exercises.', '★ 4.5  —  Perfect pace for beginners.'].forEach(l => {
    const r = box('Review', { p: 16, r: 8, fill: C.surface, stroke: C.border }); put(r, txt(l, TS.small, C.text), 'stretch'); put(left, r, 'stretch');
  });
  if (m) put(s, left, 'stretch'); else put(s, two(false, left, enroll, 360), 'stretch');
  put(p, s, 'stretch'); put(p, footer(m), 'stretch');
  return p;
}

function enrollPage(m) {
  const p = pageFrame(m ? 'Enrollment / Mobile' : 'Enrollment / Desktop', m);
  put(p, header(m), 'stretch');
  const s = sec('Enrollment', m, { gap: 24 });
  put(s, crumbs('Home / Courses / Enrollment'), 'stretch');
  put(s, h1('Enrollment', m), 'stretch');
  const form = box('Form', { p: m ? 20 : 32, gap: 20, r: 12, fill: C.surface, stroke: C.border });
  put(form, txt('Your details', TS.h3, C.text), 'stretch');
  [['Full name', 'e.g. Olha Petrenko'], ['Email', 'name@example.com'], ['Country', 'Select your country'], ['Phone (optional)', '+380 00 000 0000']].forEach(a => put(form, input(a[0], a[1]), 'stretch'));
  const ck = box('Terms', { dir: 'HORIZONTAL', gap: 12, align: 'CENTER' });
  const b = figma.createRectangle(); b.resize(20, 20); b.cornerRadius = 4; b.fills = solid(C.surface); b.strokes = solid('#64748B'); b.strokeWeight = 1.5; ck.appendChild(b);
  put(ck, txt('I agree to the Terms and the Privacy Policy', TS.small, C.text), 'grow'); put(form, ck, 'stretch');
  put(form, txt('This is a demo: no real payment is processed.', TS.small, C.muted), 'stretch');
  const act = box('Actions', { dir: m ? 'VERTICAL' : 'HORIZONTAL', gap: 12 });
  put(act, btn('Primary', 'Confirm enrollment', m), m ? 'stretch' : null); put(act, btn('Secondary', 'Cancel', m), m ? 'stretch' : null);
  put(form, act, 'stretch');

  const sum = box('Order summary', { p: 24, gap: 16, r: 12, fill: C.surface, stroke: C.border });
  put(sum, txt('Order summary', TS.h3, C.text), 'stretch');
  const th = placeholder(m ? 280 : 312, 120, 'Course cover'); put(sum, th, 'stretch');
  put(sum, txt('JavaScript from Zero to Pro', TS.smallM, C.text), 'stretch');
  put(sum, txt('by Anna Kovalenko', TS.small, C.muted), 'stretch');
  [['Course price', '$49'], ['Discount', '-$0'], ['Total', '$49']].forEach((a, k) => {
    const r = box('Line', { dir: 'HORIZONTAL', justify: 'SPACE_BETWEEN' });
    r.appendChild(txt(a[0], k === 2 ? TS.h3 : TS.small, k === 2 ? C.text : C.muted)); r.appendChild(txt(a[1], k === 2 ? TS.h3 : TS.small, C.text)); put(sum, r, 'stretch');
  });
  if (m) { put(s, form, 'stretch'); put(s, sum, 'stretch'); } else put(s, two(false, form, sum, 360), 'stretch');
  put(p, s, 'stretch'); put(p, footer(m), 'stretch');
  return p;
}

// ---------- main ----------
let STEP = 'start';
function findExisting(dsPage) {
  const ds = dsPage.findOne(n => n.type === 'FRAME' && n.name === 'Design System');
  if (!ds) return false;
  dsPage.findAll(n => n.type === 'COMPONENT_SET').forEach(set => {
    set.children.forEach(c => {
      const kv = {}; c.name.split(',').forEach(x => { const a = x.split('='); kv[a[0].trim()] = (a[1] || '').trim(); });
      if (set.name === 'Button') BTN[kv.Type + '/' + kv.State] = c;
      if (set.name === 'Input') INP[kv.State] = c;
      if (set.name === 'Course card') CARD[kv.State] = c;
    });
  });
  return !!(BTN['Primary/Normal'] && INP.Normal && CARD.Default);
}
function patchComponents(dsPage) {
  dsPage.findAll(n => n.type === 'COMPONENT').forEach(c => {
    c.findAll(n => 'layoutAlign' in n && (n.layoutAlign === 'STRETCH' || n.layoutGrow === 1)).forEach(n => {
      try {
        if (n.layoutGrow === 1) n.layoutSizingHorizontal = 'FILL';
        else if (n.parent && n.parent.layoutMode === 'HORIZONTAL') n.layoutSizingVertical = 'FILL';
        else n.layoutSizingHorizontal = 'FILL';
        if (n.type === 'TEXT') n.textAutoResize = 'HEIGHT';
      } catch (e) {}
    });
    c.findAll(n => n.name === 'Footer').forEach(f => { f.itemSpacing = 12; });
    c.findAll(n => n.type === 'TEXT' && n.name === 'Meta').forEach(starAll);
  });
}
function reloadTextStyleIds() {
  const by = {}; figma.getLocalTextStyles().forEach(x => { by[x.name] = x; });
  for (const k in TS) TS[k].id = by[TS[k].n] ? by[TS[k].n].id : undefined;
}
async function errorNote(page, text) {
  const t = figma.createText(); t.fontName = BODY; t.fontSize = 28; t.characters = text; t.fills = solid('#FF5555');
  page.appendChild(t); t.x = 0; t.y = -120;
}
async function main() {
  STEP = 'fonts'; await loadFonts();
  let dsPage = figma.root.children.find(p => p.name === 'Design System');
  let reuse = false;
  if (dsDefined(dsPage)) { defineTS(); reuse = findExisting(dsPage); if (reuse) { reloadTextStyleIds(); patchComponents(dsPage); const bset = dsPage.findOne(n => n.type === 'COMPONENT_SET' && n.name === 'Button'); if (bset) ensureAccentButtons(bset); } }
  if (!reuse) {
    STEP = 'styles'; dsPage = figma.root.children[0]; figma.currentPage = dsPage; setupStyles();
    STEP = 'design system'; dsPage.name = 'Design System';
    const ds = buildDesignSystem(); dsPage.appendChild(ds); ds.x = 0; ds.y = 0;
  }
  figma.currentPage = dsPage;
  STEP = 'create pages';
  // Starter plan allows only 3 pages: reuse spare pages instead of creating new ones
  const spare = () => figma.root.children.filter(p => p !== dsPage && p.name !== 'Desktop 1280' && p.name !== 'Mobile 360');
  function getPage(name) {
    let pg = figma.root.children.find(p => p.name === name);
    if (!pg) pg = spare()[0];
    if (!pg) pg = figma.createPage();
    pg.name = name;
    pg.children.slice().forEach(n => n.remove());
    return pg;
  }
  const dPage = getPage('Desktop 1280');
  const mPage = getPage('Mobile 360');
  const fns = [['home', homePage], ['courses', coursesPage], ['details', detailsPage], ['enroll', enrollPage]];
  const errs = [];
  for (let k = 0; k < fns.length; k++) {
    for (const mob of [false, true]) {
      STEP = fns[k][0] + (mob ? ' mobile' : ' desktop');
      try {
        const f = fns[k][1](mob); const pg = mob ? mPage : dPage; pg.appendChild(f); f.x = k * (mob ? 460 : 1400); f.y = 0;
      } catch (e) {
        const msg = (e && (e.message || e.stack)) ? (e.message || e.stack) : String(e);
        errs.push(STEP + ': ' + msg); console.error(STEP, e);
        await errorNote(mob ? mPage : dPage, 'ERROR in ' + STEP + ': ' + msg);
      }
    }
  }
  figma.closePlugin(errs.length ? ('Finished with ' + errs.length + ' error(s): ' + errs[0]) : 'Done: Design System + 4 pages (Desktop and Mobile) created.');
}
function dsDefined(p) { return !!p; }
main().catch(e => {
  const msg = (e && (e.message || e.stack)) ? (e.message || e.stack) : JSON.stringify(e) + ' / ' + String(e);
  console.error('FAILED at step: ' + STEP, e);
  figma.closePlugin('Failed at "' + STEP + '": ' + msg);
});
