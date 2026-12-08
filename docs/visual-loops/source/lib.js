const Q = new URLSearchParams(location.search);
const LANG = Q.get('lang') === 'en' ? 'en' : 'fr';
const MOBILE = Q.get('m') === '1';
const T = (fr, en) => (LANG === 'fr' ? fr : en);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eo = (x) => 1 - Math.pow(1 - x, 3);
const lerp = (a, b, x) => a + (b - a) * x;
const NB = ' ';
function money(n) {
  if (LANG === 'fr') {
    const s = n.toFixed(2).replace('.', ',');
    const [i, d] = s.split(',');
    return i.replace(/\B(?=(\d{3})+(?!\d))/g, NB) + ',' + d + NB + '€';
  }
  return '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function pct(n) {
  return LANG === 'fr' ? String(n).replace('.', ',') + NB + '%' : n + '%';
}
function el(parent, cls, html, style) {
  const e = document.createElement('div');
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (style) Object.assign(e.style, style);
  parent.appendChild(e);
  return e;
}
function box(parent, x, y, w, h, cls, html) {
  return el(parent, 'abs ' + (cls || ''), html, { left: x + 'px', top: y + 'px', width: w == null ? '' : w + 'px', height: h == null ? '' : h + 'px' });
}
function set(e, props) {
  for (const k in props) e.style[k] = props[k];
}
const ISS = ['Lumina Cover', 'Atelier Protect', 'Rive Prévoyance'];
const RATE = [0.34, 0.29, 0.41];
const COST = [4218, 3640, 5102];
const QUOT = [100, 50, 100];
const ROWS = () => [T('Taux', 'Rate'), T('Coût total', 'Total cost'), T('Quotité', 'Cover ratio')];
const VALS = () => [RATE.map(pct), COST.map(money), QUOT.map(pct)];
const CURSOR_SVG = '<svg viewBox="0 0 18 24" width="18" height="24"><path d="M1 1 L1 19 L5.5 14.8 L8.6 22 L11.6 20.7 L8.6 13.6 L14.6 13.6 Z" fill="#161616" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';

// Excel window builder: returns {root, cells[r][c], fx}
function excel(parent, x, y, w, opts) {
  const o = Object.assign({ file: 'comparatif-adp.xlsx', fx: true, cols: [0.28, 0.24, 0.24, 0.24], head: null, rows: ROWS(), headColor: null, rowH: 30 }, opts || {});
  const root = box(parent, x, y, w, null, 'xl');
  el(root, 'xl-bar', `<span class="ic">X</span>${o.file}<span class="dots">● ● ●</span>`);
  let fx = null;
  if (o.fx) {
    const f = el(root, 'xl-fx', '<span class="ref">B2</span><span class="f">fx</span><span class="v"></span>');
    fx = { ref: f.children[0], v: f.children[2] };
  }
  const tbl = document.createElement('table');
  tbl.className = 'sh';
  root.appendChild(tbl);
  const cg = document.createElement('colgroup');
  o.cols.forEach((c) => { const col = document.createElement('col'); col.style.width = c * 100 + '%'; cg.appendChild(col); });
  tbl.appendChild(cg);
  const head = o.head || [T('Garantie', 'Guarantee'), ...ISS];
  const hr = tbl.insertRow();
  hr.className = 'hd';
  head.forEach((h, i) => { const td = hr.insertCell(); td.textContent = h; td.style.height = o.rowH + 'px'; if (i) td.style.textAlign = 'right'; if (o.headColor) { td.style.background = o.headColor; td.style.borderColor = o.headColor; } });
  const cells = [];
  o.rows.forEach((r) => {
    const tr = tbl.insertRow();
    const row = [];
    const l = tr.insertCell(); l.className = 'lab'; l.textContent = r; l.style.height = o.rowH + 'px';
    for (let i = 1; i < head.length; i++) { const td = tr.insertCell(); td.className = 'num'; td.innerHTML = '<span class="tick">✓</span><span class="val"></span>'; row.push(td); }
    cells.push(row);
  });
  return { root, cells, fx, tbl, headRow: hr };
}
function fillCell(td, text, shown, selected, tickOn) {
  td.querySelector('.val').textContent = shown ? text : '';
  td.querySelector('.tick').style.opacity = tickOn ? 1 : 0;
  td.classList.toggle('sel', !!selected);
}
function cursor(parent) {
  return box(parent, -50, -50, 18, 24, 'cursor', CURSOR_SVG);
}
function swapTicks() {
  const w = document.createTreeWalker(document.getElementById('stage'), NodeFilter.SHOW_TEXT); const hits = [];
  while (w.nextNode()) if (w.currentNode.nodeValue.includes('\u2713')) hits.push(w.currentNode);
  hits.forEach((n) => { const parts = n.nodeValue.split('\u2713'); const frag = document.createDocumentFragment();
    parts.forEach((p, i) => { if (i) { const s = document.createElement('span'); s.className = 'ck'; frag.appendChild(s); } if (p) frag.appendChild(document.createTextNode(p)); });
    n.parentNode.replaceChild(frag, n); });
}
window.addEventListener('load', () => { const r = window.render; window.render = (t) => { r(t); swapTicks(); }; });
window.addEventListener('load', () => { document.fonts.ready.then(() => { window.render(Number(Q.get('t') || 0)); window.READY = true; }); });
