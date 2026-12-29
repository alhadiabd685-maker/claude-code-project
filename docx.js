/* محرّر Word: يعرض فقرات document.xml للتعديل، ثم يعيد كتابة الفقرات التي تغيّرت وحدها.
   كل ما عداها (الأنماط والهوامش والترويسة والصور والجداول) يبقى في الملف كما كان. */
(() => {
const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kids = (e, n) => e ? [...e.children].filter(c => c.namespaceURI === W && (!n || c.localName === n)) : [];
const kid = (e, n) => kids(e, n)[0];
const val = (e, a = 'val') => e ? e.getAttributeNS(W, a) || e.getAttribute('w:' + a) : null;
const on = e => !!e && !['0', 'false', 'none', 'off'].includes(val(e));
const ARABIC = /[\u0590-\u08ff\ufb1d-\ufefc]/;
const hex = s => /^[0-9a-f]{6}$/i.test(s || '') ? s.toLowerCase() : '';
const HL = {yellow:'ffff00',green:'00ff00',cyan:'00ffff',magenta:'ff00ff',blue:'0000ff',red:'ff0000',darkBlue:'000080',darkCyan:'008080',darkGreen:'008000',darkMagenta:'800080',darkRed:'800000',darkYellow:'808000',darkGray:'808080',lightGray:'c0c0c0',black:'000000'};
const RPR = 'rStyle rFonts b bCs i iCs caps smallCaps strike dstrike outline shadow emboss imprint noProof snapToGrid vanish webHidden color spacing w kern position sz szCs highlight u effect bdr shd fitText vertAlign rtl cs em lang eastAsianLayout specVanish oMath'.split(' ');
const PPR = 'pStyle keepNext keepLines pageBreakBefore framePr widowControl numPr suppressLineNumbers pBdr shd tabs suppressAutoHyphens kinsoku wordWrap overflowPunct topLinePunct autoSpaceDE autoSpaceDN bidi adjustRightInd snapToGrid spacing ind contextualSpacing mirrorIndents suppressOverlap jc textDirection textAlignment textboxTightWrap outlineLvl divId cnfStyle rPr sectPr pPrChange'.split(' ');
const EDITABLE = new Set(['rPr', 't', 'tab', 'br', 'cr', 'lastRenderedPageBreak', 'noBreakHyphen']);

function setEl(parent, order, name, attrs) {
  kids(parent, name).forEach(e => e.remove());
  if (!attrs) return;
  const e = parent.ownerDocument.createElementNS(W, 'w:' + name);
  for (const k in attrs) e.setAttributeNS(W, 'w:' + k, attrs[k]);
  const at = order.indexOf(name);
  const next = kids(parent).find(c => order.indexOf(c.localName) > at);
  parent.insertBefore(e, next || null);
}
function parseR(e) {
  const o = {};
  for (const c of kids(e)) switch (c.localName) {
    case 'b': o.b = on(c); break; case 'bCs': o.bCs = on(c); break;
    case 'i': o.i = on(c); break; case 'iCs': o.iCs = on(c); break;
    case 'u': o.u = on(c); break; case 'rtl': o.rtl = on(c); break;
    case 'color': o.c = hex(val(c)); break;
    case 'sz': o.sz = val(c) / 2; break; case 'szCs': o.szCs = val(c) / 2; break;
    case 'highlight': o.h = HL[val(c)] || ''; break;
    case 'shd': if (o.h === undefined) o.h = hex(val(c, 'fill')); break;
    case 'vertAlign': o.v = val(c); break;
    case 'rFonts': o.f = val(c, 'ascii') || o.f; o.fCs = val(c, 'cs') || o.fCs; break;
    case 'rStyle': o.style = val(c);
  }
  return o;
}

class Doc {
  static async open(bytes) {
    const d = new Doc();
    d.zip = await JSZip.loadAsync(bytes);
    const xml = async p => { const f = d.zip.file(p); if (!f) return null;
      const x = new DOMParser().parseFromString(await f.async('string'), 'application/xml');
      if (x.getElementsByTagName('parsererror').length) throw new Error('bad xml'); return x; };
    d.main = await xml('word/document.xml');
    if (!d.main) throw new Error('not a word document');
    d.body = kid(d.main.documentElement, 'body');
    d.notes = await xml('word/footnotes.xml');
    d.styles = {}; d.defR = {}; d.defP = null;
    const st = await xml('word/styles.xml');
    if (st) {
      const dd = kid(st.documentElement, 'docDefaults');
      d.defR = parseR(kid(kid(dd, 'rPrDefault'), 'rPr'));
      for (const s of kids(st.documentElement, 'style')) {
        const id = val(s, 'styleId');
        d.styles[id] = {base: val(kid(s, 'basedOn')), r: parseR(kid(s, 'rPr')), p: kid(s, 'pPr')};
        if (val(s, 'type') === 'paragraph' && ['1', 'true'].includes(val(s, 'default'))) d.defP = id;
      }
    }
    d.nums = {};
    const nx = await xml('word/numbering.xml');
    if (nx) {
      const abs = {};
      for (const a of kids(nx.documentElement, 'abstractNum')) {
        abs[val(a, 'abstractNumId')] = Object.fromEntries(kids(a, 'lvl').map(l => [val(l, 'ilvl'), val(kid(l, 'numFmt'))]));
      }
      for (const n of kids(nx.documentElement, 'num')) d.nums[val(n, 'numId')] = abs[val(kid(n, 'abstractNumId'))] || {};
    }
    d.img = {};
    const rel = await xml('word/_rels/document.xml.rels');
    if (rel) for (const r of rel.documentElement.children) {
      const t = r.getAttribute('Target') || '', m = /\.(png|jpe?g|gif|webp)$/i.exec(t);
      const f = m && d.zip.file(t.startsWith('/') ? t.slice(1) : 'word/' + t);
      if (f) d.img[r.getAttribute('Id')] = URL.createObjectURL(new Blob([await f.async('uint8array')], {type: 'image/' + m[1].toLowerCase().replace('jpg', 'jpeg')}));
    }
    return d;
  }
  /* النص المجرّد: سطر لكل فقرة، ثم الهوامش */
  plain() { return [this.body, this.notes?.documentElement].filter(Boolean).flatMap(x => [...x.getElementsByTagNameNS(W, 'p')]).map(p => this.text(p).replace(/\s+/g, ' ')).filter(t => t.trim()).join('\n'); }
  close() { Object.values(this.img).forEach(u => URL.revokeObjectURL(u)); }

  chain(id) { const out = []; for (let n = 0; id && this.styles[id] && n < 12; n++) { out.unshift(this.styles[id]); id = this.styles[id].base; } return out; }
  /* الخصائص الفعلية لمقطع نص */
  eff(pPr, rPr, text) {
    const own = parseR(rPr), o = Object.assign({}, this.defR);
    for (const s of this.chain(val(kid(pPr, 'pStyle')) || this.defP)) Object.assign(o, s.r);
    for (const s of this.chain(own.style)) Object.assign(o, s.r);
    Object.assign(o, own);
    const cs = o.rtl || ARABIC.test(text || '');
    return {b: !!(cs ? o.bCs ?? false : o.b), i: !!(cs ? o.iCs : o.i), u: !!o.u, c: o.c || '', h: o.h || '',
      s: (cs ? o.szCs : o.sz) || o.sz || 10, f: (cs ? o.fCs : o.f) || '', v: o.v || ''};
  }
  pProp(pPr, name) {
    const own = kid(pPr, name); if (own) return own;
    for (const s of this.chain(val(kid(pPr, 'pStyle')) || this.defP).reverse()) { const e = kid(s.p, name); if (e) return e; }
    return null;
  }
  align(pPr) {
    const rtl = on(this.pProp(pPr, 'bidi')), j = val(this.pProp(pPr, 'jc')) || 'start';
    if (j === 'center') return 'center';
    if (['both', 'distribute'].includes(j) || /Kashida/.test(j)) return 'justify';
    return (j === 'right' || j === 'end') === rtl ? 'left' : 'right';
  }
  css(e) {
    const dark = e.c && parseInt(e.c.slice(0, 2), 16) + parseInt(e.c.slice(2, 4), 16) + parseInt(e.c.slice(4), 16) < 150;
    const view = this.view, f = e.f.replace(/[^\p{L}\p{N} _-]/gu, '');
    return `font-size:${view ? `calc(${e.s}pt*var(--z,1))` : e.s + 'pt'};font-weight:${e.b ? 700 : 400};font-style:${e.i ? 'italic' : 'normal'};`
      + (e.u ? 'text-decoration-line:underline;' : '') + (e.c && !(view && dark) ? `color:#${e.c};` : '')
      + (e.h ? `background-color:#${e.h};${view ? 'color:#000;' : ''}` : '')
      + (f && !view ? `font-family:'${f}','Noto Naskh Arabic',serif;` : '')
      + (/script/.test(e.v) ? `vertical-align:${e.v === 'superscript' ? 'super' : 'sub'};` : '');
  }
  ref(n) { this.nodes.push(n); return this.nodes.length - 1; }

  atom(n, body, extra = '') { return `<span data-a="${this.ref(n)}" contenteditable="false" ${extra}>${body}</span>`; }
  hidden(n) { return this.atom(n, '', 'hidden'); }
  text(n) { return [...n.getElementsByTagNameNS(W, 't')].map(t => t.textContent).join(''); }
  run(r, pPr) {
    const c = kids(r), names = c.map(x => x.localName), t = this.text(r), e = this.eff(pPr, kid(r, 'rPr'), t);
    const foreign = r.children.length !== c.length;
    if (!foreign && names.every(n => EDITABLE.has(n)) && !c.some(x => x.localName === 'br' && ['page', 'column'].includes(val(x, 'type')))) {
      const inner = c.map(x => ({t: () => esc(x.textContent), tab: () => '\t', br: () => '<br data-br="1">', cr: () => '<br data-br="1">', noBreakHyphen: () => '\u2011'}[x.localName] || (() => ''))()).join('');
      return inner ? `<span data-r="${this.ref(r)}" style="${this.css(e)}">${inner}</span>` : this.hidden(r);
    }
    const has = n => names.includes(n), sup = 'style="vertical-align:super;font-size:.7em"';
    if (has('footnoteReference')) { const id = val(kid(r, 'footnoteReference'), 'id'); this.fn[id] ??= ++this.fnCount; return this.atom(r, this.fn[id], sup); }
    if (has('footnoteRef')) return this.atom(r, this.curNote, sup);
    if (has('endnoteReference')) return this.atom(r, '*', sup);
    if (has('br')) return this.atom(r, '— فاصل صفحة —' + esc(t), 'class="pgbreak"');
    const blip = r.getElementsByTagNameNS(A, 'blip')[0];
    if (blip) { const k = blip.getAttributeNS(R, 'embed'), u = this.img[k]; return this.atom(r, u ? `<img alt="صورة من الملف" data-k="${esc(k)}" src="${u}">` : '[صورة]'); }
    if (has('sym')) return this.atom(r, '•');
    if (has('fldChar') || has('instrText')) return this.hidden(r);
    return t ? this.atom(r, esc(t)) : foreign || has('drawing') || has('pict') || has('object') ? this.atom(r, '[شكل]') : this.hidden(r);
  }
  para(p) {
    const pPr = kid(p, 'pPr'), e = this.eff(pPr, kid(pPr, 'rPr'), 'ع');
    let inner = '';
    for (const c of p.children) {
      if (c === pPr) continue;
      const n = c.namespaceURI === W ? c.localName : '';
      if (n === 'r') inner += this.run(c, pPr);
      else if (['hyperlink', 'ins', 'smartTag', 'sdt', 'fldSimple'].includes(n)) inner += this.atom(c, esc(this.text(c)), n === 'hyperlink' ? 'class="lnk"' : '');
      else if (n !== 'proofErr') inner += this.hidden(c);
    }
    let num = '';
    const np = this.pProp(pPr, 'numPr'), id = val(kid(np, 'numId'));
    if (id && id !== '0') {
      const l = val(kid(np, 'ilvl')) || '0', fmt = this.nums[id]?.[l], k = id + '/' + l;
      if (fmt === 'bullet') num = '•'; else if (fmt && fmt !== 'none') num = (this.count[k] = (this.count[k] || 0) + 1) + '.';
    }
    const visible = this.text(p) || /<img|data-r/.test(inner);
    return `<p data-p="${this.ref(p)}" ${num ? `data-n="${num}"` : ''} dir="${on(this.pProp(pPr, 'bidi')) || ARABIC.test(this.text(p)) ? 'rtl' : 'ltr'}" style="text-align:${this.align(pPr)};${this.css({...e, h: ''})}">${inner}${visible ? '' : '<br>'}</p>`;
  }
  blocks(c) {
    let h = '';
    for (const n of c.children) {
      const l = n.namespaceURI === W ? n.localName : '';
      if (l === 'p') h += this.para(n);
      else if (l === 'tbl') h += `<table data-t="${this.ref(n)}" ${on(kid(kid(n, 'tblPr'), 'bidiVisual')) ? 'dir="rtl"' : 'dir="ltr"'}><tbody>` + kids(n, 'tr').map(tr => `<tr data-tr="${this.ref(tr)}">` + kids(tr, 'tc').map(tc =>
        `<td data-c="${this.ref(tc)}" colspan="${parseInt(val(kid(kid(tc, 'tcPr'), 'gridSpan'))) || 1}">${this.blocks(tc)}</td>`).join('') + '</tr>').join('') + '</tbody></table>';
      else if (l === 'sdt') h += `<div data-a="${this.ref(n)}" contenteditable="false" class="fixed">${[...n.getElementsByTagNameNS(W, 'p')].map(p => `<p>${esc(this.text(p))}</p>`).join('')}</div>`;
      else if (l === 'tcPr' || l === 'sectPr') continue;
      else h += `<div data-a="${this.ref(n)}" contenteditable="false" hidden></div>`;
    }
    return h;
  }
  /* يعرض المستند داخل عنصر. view: قراءة فقط */
  mount(el, view = false) {
    this.view = view; this.nodes = []; this.fn = {}; this.fnCount = 0; this.count = {};
    const ed = view ? '' : 'contenteditable="true" spellcheck="false"';
    let h = `<div data-c="${this.ref(this.body)}" ${ed} class="doc" dir="rtl">${this.blocks(this.body)}</div>`;
    const notes = this.notes ? kids(this.notes.documentElement, 'footnote').filter(n => this.fn[val(n, 'id')]) : [];
    notes.sort((a, b) => this.fn[val(a, 'id')] - this.fn[val(b, 'id')]);
    if (notes.length) h += '<div class="fnhead">الهوامش</div>' + notes.map(n => { this.curNote = this.fn[val(n, 'id')]; return `<div data-c="${this.ref(n)}" ${ed} class="doc note" dir="rtl">${this.blocks(n)}</div>`; }).join('');
    el.innerHTML = h; this.el = el;
    this.snap = {};
    el.querySelectorAll('[data-p]').forEach(p => this.snap[p.dataset.p] = this.sig(p));
  }
  sig(p) { return p.style.textAlign + '|' + p.innerHTML; }

  /* التنسيق الظاهر حول نص، حتى حدود الفقرة */
  shown(node, stop) {
    const r = {};
    for (let e = node.parentElement; e && e !== stop; e = e.parentElement) {
      const s = e.style, t = e.tagName;
      if (r.b === undefined) { if (s.fontWeight) r.b = s.fontWeight === 'bold' || +s.fontWeight >= 600; else if (t === 'B' || t === 'STRONG') r.b = true; }
      if (r.i === undefined) { if (s.fontStyle) r.i = s.fontStyle === 'italic'; else if (t === 'I' || t === 'EM') r.i = true; }
      if (r.u === undefined) { const d = s.textDecorationLine || s.textDecoration; if (d) r.u = /underline/.test(d); else if (t === 'U') r.u = true; }
      if (r.c === undefined && s.color) r.c = rgb(s.color);
      if (r.h === undefined && s.backgroundColor) r.h = rgb(s.backgroundColor);
      if (r.s === undefined && /pt$/.test(s.fontSize)) r.s = parseFloat(s.fontSize);
    }
    return r;
  }
  build(el, fresh) {
    const src = this.nodes[el.dataset?.p], X = this.doc, out = X.createElementNS(W, 'w:p');
    const srcPr = kid(src, 'pPr');
    let pPr = srcPr ? srcPr.cloneNode(true) : null;
    const needPr = () => pPr ||= X.createElementNS(W, 'w:pPr');
    if (!src) setEl(needPr(), PPR, 'bidi', {});
    if (fresh && pPr) kids(pPr, 'sectPr').forEach(e => e.remove());
    const al = el.style?.textAlign;
    if (al && al !== this.align(pPr)) {
      const rtl = on(this.pProp(pPr, 'bidi'));
      setEl(needPr(), PPR, 'jc', {val: al === 'center' ? 'center' : al === 'justify' ? 'both' : (al === 'right') === rtl ? 'left' : 'right'});
    }
    if (pPr) out.appendChild(pPr);
    const firstRun = kids(src, 'r').find(r => kid(r, 't'));
    let last = kid(firstRun, 'rPr') || kid(srcPr, 'rPr') || null;
    const emit = (node, text) => {
      const holder = node.parentElement?.closest('[data-r]'), own = holder && this.nodes[holder.dataset.r];
      if (own) last = kid(own, 'rPr') || null;
      const rPr = X.createElementNS(W, 'w:rPr');
      if (last) for (const c of kids(last)) if (!['ins', 'del', 'rPrChange', 'moveFrom', 'moveTo'].includes(c.localName)) rPr.appendChild(X.importNode(c, true));
      const was = this.eff(pPr, rPr, text), now = this.shown(node, el);
      const diff = k => now[k] !== undefined && now[k] !== was[k];
      if (diff('b')) for (const n of ['b', 'bCs']) setEl(rPr, RPR, n, now.b ? {} : {val: '0'});
      if (diff('i')) for (const n of ['i', 'iCs']) setEl(rPr, RPR, n, now.i ? {} : {val: '0'});
      if (diff('u')) setEl(rPr, RPR, 'u', {val: now.u ? 'single' : 'none'});
      if (diff('c')) setEl(rPr, RPR, 'color', {val: now.c || 'auto'});
      if (diff('s')) for (const n of ['sz', 'szCs']) setEl(rPr, RPR, n, {val: Math.round(now.s * 2)});
      if (diff('h')) { setEl(rPr, RPR, 'highlight', null); setEl(rPr, RPR, 'shd', now.h ? {val: 'clear', color: 'auto', fill: now.h} : null); }
      if (!own && ARABIC.test(text) && !kid(rPr, 'rtl')) setEl(rPr, RPR, 'rtl', {});
      const r = X.createElementNS(W, 'w:r');
      if (rPr.children.length) r.appendChild(rPr);
      for (const part of text.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, '').split(/(\t|\n)/)) {
        if (!part) continue;
        const t = X.createElementNS(W, part === '\t' ? 'w:tab' : part === '\n' ? 'w:br' : 'w:t');
        if (t.localName === 't') { t.textContent = part; t.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve'); }
        r.appendChild(t);
      }
      if (r.lastElementChild && r.lastElementChild.localName !== 'rPr') out.appendChild(r);
    };
    const walk = n => {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) { if (c.data) emit(c, c.data.replace(/\u00a0/g, ' ')); }
        else if (c.nodeType !== 1) continue;
        else if (c.dataset.a) { const x = this.nodes[c.dataset.a]; if (x && !this.used.has(x)) { this.used.add(x); out.appendChild(x.ownerDocument === X ? x.cloneNode(true) : X.importNode(x, true)); } }
        else if (c.tagName === 'BR') { if (c.dataset.br || this.follows(c, el)) emit(c, '\n'); }
        else walk(c);
      }
    };
    if (el.nodeType === 3) emit(el, el.data); else walk(el);
    /* علامات خفية (إشارات مرجعية وتعليقات) حُذف موضعها: تبقى في الفقرة */
    if (!fresh && src) for (const c of kids(src)) if (/^(bookmark|comment|perm)/.test(c.localName) && !this.used.has(c)) { this.used.add(c); out.appendChild(c.cloneNode(true)); }
    return out;
  }
  follows(br, stop) { const w = document.createTreeWalker(stop, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); w.currentNode = br; for (let n; (n = w.nextNode());) if (n.nodeType === 3 ? n.data : n.dataset.a || n.tagName === 'BR') return true; return false; }

  write(xml, dom) {
    this.doc = xml.ownerDocument;
    const out = [];
    const visit = parent => {
      for (const n of parent.childNodes) {
        if (n.nodeType === 3) { if (n.data.trim()) out.push(this.build(n, true)); continue; }
        if (n.nodeType !== 1) continue;
        if (n.dataset.t) {
          const t = this.nodes[n.dataset.t]; if (this.used.has(t)) continue; this.used.add(t);
          const keep = new Set([...n.querySelectorAll('tr[data-tr]')].map(tr => this.nodes[tr.dataset.tr]));
          if (!keep.size) continue;
          kids(t, 'tr').forEach(tr => { if (!keep.has(tr)) tr.remove(); });
          n.querySelectorAll('td[data-c]').forEach(td => { if (td.closest('table') === n) this.write(this.nodes[td.dataset.c], td); });
          out.push(t);
        } else if (n.dataset.a && n.tagName === 'DIV') { const x = this.nodes[n.dataset.a]; if (!this.used.has(x)) { this.used.add(x); out.push(x); } }
        else if (n.querySelector('p,div,table,li')) visit(n);
        else {
          const src = this.nodes[n.dataset.p], again = src && this.used.has(src);
          if (src && !again && this.snap[n.dataset.p] === this.sig(n)) { this.used.add(src); out.push(src); continue; }
          if (src) this.used.add(src);
          const p = this.build(n, !src || again);
          /* فاصل المقطع يتبع آخر جزء من الفقرة المقسومة */
          if (again) { const old = this.sect.get(src), s = old && kid(kid(old, 'pPr'), 'sectPr'); if (s) { let q = kid(p, 'pPr'); if (!q) p.prepend(q = this.doc.createElementNS(W, 'w:pPr')); const ch = kid(q, 'pPrChange'); q.insertBefore(s, ch || null); } }
          if (src) this.sect.set(src, p);
          out.push(p);
        }
      }
    };
    visit(dom);
    const head = kids(xml, 'tcPr'), tail = kids(xml, 'sectPr');
    const stray = kids(xml).filter(c => /^(bookmark|comment|perm)/.test(c.localName) && !out.includes(c));
    if (!out.length || out[out.length - 1].localName === 'tbl' && xml.localName === 'tc') out.push(this.doc.createElementNS(W, 'w:p'));
    [...xml.children].forEach(c => c.remove());
    xml.append(...head, ...out, ...stray, ...tail);
  }
  /* حقل فقد بدايته أو نهايته يُفسد الملف، فتُحذف بقيّته */
  balance(root) {
    const stack = [], bad = [];
    for (const r of [...root.getElementsByTagNameNS(W, 'r')]) {
      const f = kid(r, 'fldChar'), t = val(f, 'fldCharType');
      if (t === 'begin') stack.push([r]);
      else if (t === 'end') { if (stack.length) stack.pop(); else bad.push(r); }
      else if (t === 'separate' || kid(r, 'instrText')) { if (stack.length) stack[stack.length - 1].push(r); else bad.push(r); }
    }
    [...bad, ...stack.flat()].forEach(r => r.remove());
  }
  async save() {
    this.used = new Set(); this.sect = new Map();
    for (const c of this.el.children) if (c.dataset.c) this.write(this.nodes[c.dataset.c], c);
    this.balance(this.body);
    const put = (p, x) => { const s = new XMLSerializer().serializeToString(x); this.zip.file(p, s.startsWith('<?xml') ? s : '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + s); };
    put('word/document.xml', this.main);
    if (this.notes) put('word/footnotes.xml', this.notes);
    return this.zip.generateAsync({type: 'uint8array', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  }
}
function rgb(s) {
  if (s[0] === '#') return s.slice(1).toLowerCase();
  const m = s.match(/[\d.]+/g); if (!m || (m.length > 3 && +m[3] === 0)) return '';
  return m.slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join('');
}
/* مستند Word جديد بالعربية */
async function blank(title) {
  const z = new JSZip(), H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', T = 'application/vnd.openxmlformats-officedocument.wordprocessingml.', RT = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
  z.file('[Content_Types].xml', `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${T}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${T}styles+xml"/></Types>`);
  z.file('_rels/.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RT}officeDocument" Target="word/document.xml"/></Relationships>`);
  z.file('word/_rels/document.xml.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RT}styles" Target="styles.xml"/></Relationships>`);
  z.file('word/styles.xml', `${H}<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Traditional Arabic" w:hAnsi="Traditional Arabic" w:cs="Traditional Arabic"/><w:sz w:val="32"/><w:szCs w:val="32"/><w:lang w:bidi="ar-IQ"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:bidi/><w:spacing w:after="120" w:line="300" w:lineRule="auto"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:jc w:val="center"/></w:pPr><w:rPr><w:b/><w:bCs/><w:sz w:val="44"/><w:szCs w:val="44"/></w:rPr></w:style></w:styles>`);
  const p = (st, t) => `<w:p>${st ? `<w:pPr><w:pStyle w:val="${st}"/></w:pPr>` : ''}<w:r><w:rPr><w:rtl/></w:rPr><w:t>${esc(t)}</w:t></w:r></w:p>`;
  z.file('word/document.xml', `${H}<w:document xmlns:w="${W}"><w:body>${p('Title', title)}${p('', 'بسم الله الرحمن الرحيم')}<w:p/><w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/><w:bidi/></w:sectPr></w:body></w:document>`);
  return z.generateAsync({type: 'uint8array', compression: 'DEFLATE'});
}
window.Docx = {open: b => Doc.open(b), blank};
})();
