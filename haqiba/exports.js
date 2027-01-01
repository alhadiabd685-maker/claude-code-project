/* المصدّرات: PDF وWord وPowerPoint وصفحة طباعة وحزمة كاملة. تقرأ كلها من Pages وDesign. */
window.Exports = (() => {
const D = Design, P = Pages, {esc, paras, items} = P;
const b64 = async url => { const r = await fetch(url); if (!r.ok) throw Error('تعذّر تحميل الخط'); const u = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const fontCache = {};
const fontCSS = async fams => (await Promise.all([...new Set(fams)].flatMap(f => D.FONTS[f].w.map(async w => `@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/ttf;base64,${fontCache[f + w] ||= await b64(D.fontUrl(f, w))}) format('truetype')}`)))).join('');
const tick = () => new Promise(r => setTimeout(r));

/* يرسم صفحة HTML على لوحة عبر foreignObject، فيبقى تشكيل العربية كما يرسمه المتصفح */
async function raster(html, w, h, scale, css, bg = '#ffffff') {
  const t = document.createElement('template'); t.innerHTML = html;
  const x = new XMLSerializer().serializeToString(t.content.firstElementChild);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}"><foreignObject x="0" y="0" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml"><style>${css.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</style>${x}</div></foreignObject></svg>`;
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode();
  const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale); const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
  g.drawImage(im, 0, 0, c.width, c.height); return c;
}
const toBytes = (c, type, q) => new Promise((ok, no) => c.toBlob(async b => b ? ok(new Uint8Array(await b.arrayBuffer())) : no(Error('تعذّر رسم الصفحة')), type, q));
async function svgPNG(svg, w, h, scale = 2, type = 'image/png') {
  const fam = svg.match(/font-family="'([^']+)'"/)?.[1]; /* زخرفة الحروف تحتاج إلى خطّها داخل الصورة */
  if (fam && D.FONTS[fam]) { const u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('>', `><style>${await fontCSS([fam])}</style>`)), a = new Image(); a.src = u; await a.decode(); await new Promise(r => setTimeout(r, 120)); svg = svg.replace('>', `><style>${await fontCSS([fam])}</style>`); }
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return toBytes(c, type, .92); }
const dataBytes = u => Uint8Array.from(atob(u.split(',')[1]), c => c.charCodeAt(0));

/* ── PDF: كل صفحة صورة عالية الدقة بمقاسها الحقيقي ── */
async function pdf(k, doc, prog = () => {}) {
  const R = await P.make(k, doc), css = await fontCSS([k.design.head, k.design.body, 'IBM Plex Sans Arabic']) + P.CSS, n = R.pages.length, parts = [], off = [0]; let pos = 0; const te = new TextEncoder();
  const put = x => { const u = typeof x === 'string' ? te.encode(x) : x; parts.push(u); pos += u.length; }, obj = (i, head, body) => { off[i] = pos; put(`${i} 0 obj\n${head}`); if (body) { put('\nstream\n'); put(body); put('\nendstream'); } put('\nendobj\n'); };
  put('%PDF-1.5\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  await raster(R.pages[0].html, 100, 100, 1, css); await new Promise(r => setTimeout(r, 250)); /* تسخين الخطوط */
  const kids = [];
  for (let i = 0; i < n; i++) {
    const p = R.pages[i], sc = doc === 's' ? 1.5 : 2, c = await raster(p.html, p.w, p.h, sc, css), j = await toBytes(c, 'image/jpeg', .93), a = 4 + i * 3, pw = (p.w * .75).toFixed(2), ph = (p.h * .75).toFixed(2);
    obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</I ${a + 2} 0 R>>>>/Contents ${a + 1} 0 R>>`); const s = `q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`;
    obj(a + 1, `<</Length ${s.length}>>`, s); obj(a + 2, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>`, j);
    kids.push(a + ' 0 R'); c.width = 0; prog((i + 1) / n, `صفحة ${i + 1} من ${n}`); await tick();
  }
  const hex = 'FEFF' + [...k.title].flatMap(c => c.length > 1 ? [c.charCodeAt(0), c.charCodeAt(1)] : [c.charCodeAt(0)]).map(c => c.toString(16).padStart(4, '0')).join('');
  obj(1, '<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</Direction/R2L/DisplayDocTitle true>>>>'); obj(2, `<</Type/Pages/Count ${n}/Kids[${kids.join(' ')}]>>`); obj(3, `<</Title<${hex}>>>`);
  const m = 3 + n * 3, x = pos; put(`xref\n0 ${m + 1}\n0000000000 65535 f \n` + Array.from({length: m}, (_, i) => String(off[i + 1]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${m + 1}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, {type: 'application/pdf'});
}

/* ── صفحة طباعة مستقلة: نص حقيقي وأعلى جودة عند الطباعة من المتصفح ── */
async function html(k, doc) {
  const R = await P.make(k, doc), css = await fontCSS([k.design.head, k.design.body]), {w, h} = R.pages[0];
  return new Blob([`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=${w}"><title>${esc(k.title)}</title><style>${css}${P.CSS}@page{size:${w}px ${h}px;margin:0}body{margin:0;background:#8a8d94}.pg{margin:16px auto;break-after:page}button{position:fixed;inset-block-start:14px;inset-inline-start:14px;font:700 16px 'IBM Plex Sans Arabic',sans-serif;padding:10px 18px;z-index:9}@media print{body{background:none}.pg{margin:0}button{display:none}}</style></head><body><button onclick="print()">طباعة أو حفظ PDF</button>${R.pages.map(p => p.html).join('\n')}</body></html>`], {type: 'text/html'});
}

/* ── PowerPoint: نصوص وأشكال أصلية قابلة للتعديل، والزخارف صور ── */
async function pptx(k, doc = 's', prog = () => {}) {
  const R = await P.make(k, doc), C = R.C, X = new PptxGenJS(), q = v => v / 96, hx = c => c.replace('#', '').toUpperCase(), cache = {};
  const {w, h} = R.pages[0]; X.defineLayout({name: 'K', width: q(w), height: q(h)}); X.layout = 'K'; X.rtlMode = true; X.title = k.title; X.author = k.trainer; X.company = k.org; X.theme = {headFontFace: C.head, bodyFontFace: C.body};
  for (const [i, pg] of R.pages.entries()) {
    const s = X.addSlide(); s.background = {color: hx(pg.bg.length < 7 ? '#ffffff' : pg.bg)};
    for (const p of pg.pr) {
      const at = {x: q(p.x), y: q(p.y), w: q(p.w), h: q(p.h)};
      if (p.k === 'rect') { const rad = Math.min(p.r || 0, p.h / 2, p.w / 2), ell = rad >= Math.min(p.w, p.h) / 2 - .5 && Math.abs(p.w - p.h) < 1; s.addShape(ell ? 'ellipse' : rad ? 'roundRect' : 'rect', {...at, ...(rad && !ell ? {rectRadius: q(rad)} : {}), fill: p.f === 'transparent' ? {type: 'none'} : {color: hx(p.f), transparency: Math.round(100 - p.o * 100)}, line: p.ln ? {color: hx(p.ln), width: (p.lw || 2) * .75} : {type: 'none'}}); }
      else if (p.k === 'svg') { const u = await svgPNG(p.svg, p.w, p.h, p.w > 300 ? 1.6 : 3); let b = ''; for (let j = 0; j < u.length; j += 32768) b += String.fromCharCode(...u.subarray(j, j + 32768)); s.addImage({data: 'image/png;base64,' + btoa(b), ...at}); }
      else if (p.k === 'img') { const im = new Image(); im.src = p.src; await im.decode(); const r = im.width / im.height, c = document.createElement('canvas'); if (p.fit === 'cover') { c.width = p.w * 1.5; c.height = p.h * 1.5; const z = Math.max(c.width / im.width, c.height / im.height); c.getContext('2d').drawImage(im, (c.width - im.width * z) / 2, (c.height - im.height * z) / 2, im.width * z, im.height * z); s.addImage({data: c.toDataURL('image/jpeg', .88), ...at}); } else { const iw = Math.min(p.w, p.h * r), ih = iw / r; s.addImage({data: p.src, x: q(p.x + (p.w - iw) / 2), y: q(p.y + (p.h - ih) / 2), w: q(iw), h: q(ih)}); } }
      else { const L = p.t.split('\n'), runs = L.flatMap((ln, li) => { const seg = ln.split(/\*\*(.+?)\*\*/g).map((t, j) => [t, j % 2]).filter(x => x[0]); if (!seg.length) seg.push([' ', 0]); return seg.map(([t, bo], j) => ({text: t, options: {bold: !!p.b || !!bo, rtlMode: true, align: p.al === 'c' ? 'center' : p.al === 'l' ? 'left' : 'right', lang: 'ar-SA', ...(j === seg.length - 1 && li < L.length - 1 ? {breakLine: true} : {})}})); });
        s.addText(runs, {...at, fontFace: p.hf ? C.head : C.body, fontSize: Math.round(p.s * 7.5) / 10, color: hx(p.c), align: p.al === 'c' ? 'center' : p.al === 'l' ? 'left' : 'right', valign: p.va === 'm' ? 'middle' : p.va === 'b' ? 'bottom' : 'top', margin: 0, rtlMode: true, lang: 'ar-SA', lineSpacing: Math.round(p.s * p.lh * 7.5) / 10, wrap: true}); }
    }
    if (pg.note) s.addNotes(pg.note); prog((i + 1) / R.pages.length, `شريحة ${i + 1} من ${R.pages.length}`); await tick();
  }
  return X.write({outputType: 'blob'});
}

/* ── Word ── */
async function docxFile(k, mode, prog = () => {}) {
  await P.ready(k);
  const X = docx, C = D.tokens(k.design), tr = mode === 't', h = c => c.replace('#', ''), tw = px => Math.round(px * 15), hp = px => Math.max(2, Math.round(px * 1.5)), CWt = tw(P.CW), label = tr ? 'دليل المدرب' : 'حقيبة المتدرب';
  const font = hf => { const f = hf ? C.head : C.body; return {ascii: f, hAnsi: f, cs: f, eastAsia: f}; };
  const run = (t, o = {}) => new X.TextRun({text: t, rightToLeft: true, font: font(o.hf), size: hp((o.s || 15) * ((o.s || 15) < 17 ? C.den.fs / 15.5 : 1)), color: h(o.c || C.ink), bold: !!o.b, ...(o.brk ? {break: 1} : {})});
  const runs = (t, o) => String(t ?? '').split(/\*\*(.+?)\*\*/g).map((x, i) => x && run(x, {...o, b: o?.b || i % 2})).filter(Boolean);
  const Pg = (t, o = {}) => new X.Paragraph({bidirectional: true, alignment: o.al === 'c' ? X.AlignmentType.CENTER : X.AlignmentType.START, spacing: {before: tw(o.bf || 0), after: tw(o.af ?? 8), line: Math.round(240 * (o.lh || 1.25) * C.den.lh / 1.85), lineRule: 'auto'}, ...(o.sh ? {shading: {type: X.ShadingType.CLEAR, color: 'auto', fill: h(o.sh)}} : {}), keepNext: !!o.kn, keepLines: true, pageBreakBefore: !!o.pb, ...(o.head ? {heading: o.head} : {}), ...(o.ind ? {indent: {start: tw(o.ind), hanging: o.hang ? tw(o.hang) : 0}} : {}), ...(o.bd ? {border: o.bd} : {}), ...(o.frame ? {frame: o.frame} : {}), children: [...(o.pre || []), ...(Array.isArray(t) ? t : runs(t, o))]});
  const NB = {style: X.BorderStyle.NONE, size: 0, color: 'auto'}, none = {top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB}, ln = (c, s = 6, st = X.BorderStyle.SINGLE) => ({style: st, size: s, color: h(c)}), box = (c, s = 8, st) => ({top: ln(c, s, st), bottom: ln(c, s, st), left: ln(c, s, st), right: ln(c, s, st)});
  const cell = (ch, w, o = {}) => new X.TableCell({children: ch.length ? ch : [Pg('')], width: {size: tw(w), type: X.WidthType.DXA}, verticalAlign: o.va || X.VerticalAlignTable.CENTER, margins: {top: tw(o.my ?? 7), bottom: tw(o.my ?? 7), left: tw(o.mx ?? 12), right: tw(o.mx ?? 12)}, borders: {...{top: NB, bottom: NB, left: NB, right: NB}, ...(o.bd || {})}, ...(o.f ? {shading: {type: X.ShadingType.CLEAR, color: 'auto', fill: h(o.f)}} : {}), ...(o.span ? {columnSpan: o.span} : {})});
  const tab = (rows, ws, o = {}) => new X.Table({visuallyRightToLeft: true, width: {size: ws.reduce((a, b) => a + tw(b), 0), type: X.WidthType.DXA}, columnWidths: ws.map(tw), layout: X.TableLayoutType.FIXED, borders: none, rows: rows.map((c, i) => new X.TableRow({children: c, cantSplit: o.split ? false : true, tableHeader: !!o.hd && i === 0, ...(o.hs && !(o.hd && i === 0) ? {height: {value: tw(o.hs), rule: X.HeightRule.ATLEAST}} : {})}))});
  const gap = (px = 14) => new X.Paragraph({spacing: {before: 0, after: 0, line: tw(px), lineRule: X.LineRuleType.EXACT}, children: []});
  const pic = async (svg, w, ht, sc = 3) => new X.ImageRun({type: 'png', data: await svgPNG(svg, w, ht, sc), transformation: {width: w, height: ht}});
  const gl = {}; const glyph = async (c, s = 16) => pic(gl[c] ||= D.glyph(k.design.art, c, s).replace(/width="\d+" height="\d+"/, `width="${s * 3}" height="${s * 3}"`), s, s);
  const ic = (n, c, s) => pic(D.icon(n, c, s * 3), s, s);
  const H2 = (t, o = {}) => Pg(t, {head: X.HeadingLevel.HEADING_2, hf: 1, b: 1, s: 30, c: C.px, af: 12, kn: 1, ...o});
  const H3 = async t => C.hs === 'band' ? Pg('  ' + t, {hf: 1, b: 1, s: 19, c: C.op, sh: C.p, bd: {top: {...ln(C.p, 8), space: 5}, bottom: {...ln(C.p, 8), space: 5}}, head: X.HeadingLevel.HEADING_3, bf: 12, af: 8, kn: 1}) : C.hs === 'rule' ? Pg(t, {hf: 1, b: 1, s: 20, c: C.px, bd: {bottom: {...ln(C.a, 18), space: 3}}, head: X.HeadingLevel.HEADING_3, bf: 12, af: 8, kn: 1}) : C.hs === 'mark' ? Pg([new X.TextRun({text: ' ' + t + ' ', rightToLeft: true, font: font(1), size: hp(20), bold: true, color: h(C.ink), shading: {type: X.ShadingType.CLEAR, color: 'auto', fill: h(D.mix(C.a, '#ffffff', .45))}})], {head: X.HeadingLevel.HEADING_3, bf: 12, af: 7, kn: 1}) : Pg([await glyph(C.a), run('  '), ...runs(t, {hf: 1, b: 1, s: 20, c: C.px})], {head: X.HeadingLevel.HEADING_3, bf: 12, af: 7, kn: 1});
  const bullets = async (a, o = {}) => Promise.all(a.map(async x => Pg([await glyph(o.g || C.a, 11), run('   ', o), ...runs(x, o)], {af: o.af ?? 6, ind: 24, hang: 24, lh: 1.3})));
  const dataTab = (hd, rs, ws, o = {}) => tab([hd.map((t, i) => cell([Pg(t, {b: 1, s: 14.5, c: o.cmp && i ? C.oa : C.op, af: 0, al: o.ctr && i ? 'c' : ''})], ws[i], {f: o.cmp && i ? C.a : C.p})), ...rs.map((r, j) => r.map((t, i) => cell([Pg(t, {s: 14.5, b: !i && !o.plain, af: 0, al: o.ctr && i ? 'c' : ''})], ws[i], {f: j % 2 ? C.pt : '', bd: {bottom: ln(C.line, 4)}})))], ws, {hd: 1, hs: o.hs});
  const writing = n => n > 0 ? [tab(Array.from({length: n}, () => [cell([Pg('', {af: 0, s: 10, kn: 1})], P.CW, {my: 0, bd: {bottom: ln(C.mute, 6, X.BorderStyle.DOTTED)}})]), [P.CW], {hs: 32}), gap()] : [];
  const boxed = async (t, title, icon, f, bc, tc) => [tab([[cell([Pg([await ic(icon, tc, 15), run('  '), ...runs(title, {b: 1, s: 14, c: tc})], {af: 3, kn: 1}), ...paras(t).map(p => Pg(p, {s: 14, af: 3}))], P.CW, {f, bd: box(bc, 8, X.BorderStyle.DASHED), mx: 15})]], [P.CW]), gap()];
  const noteBox = t => t ? boxed(t, 'ملاحظة للمدرب', 'mic', C.at, C.a, D.readable(C.a, C.at)) : [], keyBox = t => t ? boxed(t, 'إجابة نموذجية', 'key', C.st, C.sx, C.ink) : [];
  const numbered = a => a.map((x, i) => Pg([run(`${i + 1}.  `, {b: 1, c: C.px}), ...runs(x)], {af: 5, ind: 26, hang: 26}));
  const callout = async (f, icon, fi, ci, title, ps, tc = C.ink) => [tab([[cell([new X.Paragraph({alignment: X.AlignmentType.CENTER, children: [await ic(icon, ci, 24)]})], 60, {f: fi, mx: 4, my: 12}), cell([Pg(title, {b: 1, s: 15.5, c: tc, af: 2, kn: 1}), ...ps.map(p => Pg(p, {af: 3}))], P.CW - 60, {f, mx: 16, my: 12})]], [60, P.CW - 60]), gap()];
  const quiz = (L, tr) => L.flatMap((q, i) => [Pg([run(` ${i + 1} `, {b: 1, c: C.px}), ...runs(' ' + q.q, {b: 1})], {kn: 1, af: 4, bf: 6}), tab(Array.from({length: Math.ceil(q.o.length / 2)}, (_, r) => [0, 1].map(j => { const n = r * 2 + j, o = q.o[n], ok = tr && n === q.c; return cell([Pg(o ? [run(`${P.LET[n]})  `, {b: 1, c: ok ? C.oa : C.px}), ...runs(o, {b: ok, c: ok ? C.oa : C.ink})] : '', {af: 0})], P.CW / 2, {my: 4, f: ok ? C.a : ''}); })), [P.CW / 2, P.CW / 2]), gap(10)]);
  const likert = L => [dataTab(['العبارة', '1', '2', '3', '4', '5'], L.map(x => [x, ...Array(5).fill('○')]), [P.CW - 230, 46, 46, 46, 46, 46], {plain: 1, ctr: 1}), gap()];
  const checks = a => [tab(a.map(x => [cell([Pg('☐', {s: 20, c: C.px, af: 0, al: 'c'})], 40, {mx: 2, my: 4, bd: {bottom: ln(C.line, 4)}}), cell([Pg(x, {af: 0})], P.CW - 40, {my: 4, bd: {bottom: ln(C.line, 4)}})]), [40, P.CW - 40]), gap()];
  async function block(b) {
    const o = [], L = items(b.items), t = async () => { if (b.h) o.push(await H3(b.h)); };
    switch (b.type) {
      case 'text': await t(); o.push(...paras(b.body).map(p => Pg(p, {lh: 1.4}))); break;
      case 'points': await t(); o.push(...await bullets(L)); break;
      case 'cards': { await t(); const n = L.length === 2 || L.length === 4 ? 2 : Math.min(3, L.length || 1), g = 12, w = (P.CW - g * (n - 1)) / n, cols = Array.from({length: n * 2 - 1}, (_, i) => i % 2 ? g : w);
        for (let i = 0; i < L.length; i += n) o.push(tab([cols.map((cw, j) => { const x = L[i + j / 2]; return j % 2 || !x ? cell([Pg('', {af: 0})], cw, {mx: 0}) : cell([Pg(x.t, {b: 1, s: 15.5, c: C.px, af: 2}), Pg(x.d, {s: 14, af: 0})], cw, {f: C.pt, va: X.VerticalAlignTable.TOP, my: 11, mx: 14, bd: {top: ln([C.s, C.a, C.p][(j / 2) % 3], 30)}}); })], cols), gap(12)); break; }
      case 'steps': await t(); o.push(tab(L.map((x, i) => [cell([Pg(String(i + 1), {b: 1, hf: 1, s: 20, c: C.op, al: 'c', af: 0})], 50, {f: i % 2 ? C.pd : C.p, mx: 2}), cell([Pg(x.t, {b: 1, c: C.px, s: 15.5, af: 1}), ...(x.d ? [Pg(x.d, {af: 0, s: 14.5})] : [])], P.CW - 50, {bd: {bottom: ln(C.line, 4)}, mx: 16})]), [50, P.CW - 50]), gap()); break;
      case 'diagram': { await t(); if (!L.length) break; const ht = P.diaH(b), pr = P.fit(P.diagram({...b, h: ''}, P.CW, ht, C), C), css = await fontCSS([C.head, C.body]), pg = P.primPage(pr, P.CW, ht, C, '#fff'); await raster(pg, P.CW, ht, 1, css + P.CSS); const c = await raster(pg, P.CW, ht, 2.5, css + P.CSS);
        o.push(new X.Paragraph({alignment: X.AlignmentType.CENTER, spacing: {after: tw(12)}, children: [new X.ImageRun({type: 'png', data: await toBytes(c, 'image/png'), transformation: {width: P.CW, height: ht}, altText: {name: b.h || 'مخطّط', title: b.h || 'مخطّط', description: L.map(x => `${x.t}: ${x.d}`).join('؛ ')}})]})); break; }
      case 'compare': await t(); o.push(dataTab([b.a, b.b], L.map(x => [x.t, x.d]), [P.CW / 2, P.CW / 2], {cmp: 1, plain: 1}), gap()); break;
      case 'table': { await t(); const [hd, ...rs] = b.rows, w = P.CW / hd.length; o.push(dataTab(hd, rs.filter(r => r.some(c => c.trim())), hd.map(() => w)), gap()); break; }
      case 'callout': if (b.kind === 'quote') o.push(tab([[cell([Pg(b.body, {hf: 1, b: 1, s: 21, c: C.op, al: 'c', af: b.h ? 6 : 0, lh: 1.4}), ...(b.h ? [Pg(b.h, {s: 14, c: C.op, al: 'c', af: 0})] : [])], P.CW, {f: C.p, my: 24, mx: 30})]], [P.CW]), gap());
        else { const [f, fi, ci] = {info: [C.st, C.s, C.os], story: [C.pt, C.p, C.op]}[b.kind] || [C.at, C.a, C.oa]; o.push(...await callout(f, {info: 'info', tip: 'bulb', warn: 'warn', story: 'story'}[b.kind], fi, ci, b.h || Kit.CALL[b.kind], paras(b.body))); } break;
      case 'activity': case 'case': { const cs = b.type === 'case', f = cs ? C.sx : C.p, c = cs ? '#ffffff' : C.op, bw = box(f, 12);
        const body = cs ? paras(b.body).map(p => Pg(p, {lh: 1.35})) : [...(b.goal ? [Pg([run('الهدف: ', {b: 1, c: C.px}), ...runs(b.goal)])] : []), ...numbered(L), ...(b.tools ? [Pg([run('الأدوات: ', {b: 1, c: C.px}), ...runs(b.tools)], {af: 2})] : [])];
        o.push(gap(6), tab([[cell([Pg(cs ? 'دراسة حالة' : 'نشاط ' + Kit.MODE[b.mode], {s: 13, c, af: 0, kn: 1}), Pg(b.h, {hf: 1, b: 1, s: 18, c, af: 0, kn: 1})], P.CW - 120, {f, mx: 16}), cell([Pg(Kit.dur(b.min), {b: 1, s: 14, c: C.oa, al: 'c', af: 0})], 120, {f: C.a, mx: 4})], [cell(body, P.CW, {span: 2, bd: bw, mx: 18, my: 11})]], [P.CW - 120, 120]), gap());
        if (cs) L.forEach((q, i) => o.push(Pg(`${i + 1}. ${q}`, {b: 1, c: C.px, kn: !tr}), ...(tr ? [] : writing(b.lines)))); else if (!tr) o.push(...writing(b.lines)); if (tr) o.push(...await keyBox(b.answer)); break; }
      case 'quiz': await t(); o.push(...quiz(L, tr)); break;
      case 'scale': await t(); if (b.body) o.push(Pg(b.body, {kn: 1})); o.push(...likert(L)); break;
      case 'check': await t(); o.push(...checks(L)); break;
      case 'image': { const s = P.img(k, b.img); if (s) { const im = new Image(); im.src = s; await im.decode(); const z = Math.min(1, P.CW / im.width, 480 / im.height); o.push(new X.Paragraph({alignment: X.AlignmentType.CENTER, keepNext: !!b.h, spacing: {after: tw(5)}, children: [new X.ImageRun({type: s.includes('/png') ? 'png' : 'jpg', data: s.includes('/webp') ? await svgPNG(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${im.width} ${im.height}"><image href="${s}" width="${im.width}" height="${im.height}"/></svg>`, im.width, im.height, 1) : dataBytes(s), transformation: {width: Math.round(im.width * z), height: Math.round(im.height * z)}})]})); if (b.h) o.push(Pg(b.h, {s: 13.5, c: C.mute, al: 'c'})); } }
    }
    if (tr) o.push(...await noteBox(b.note)); return o;
  }
  /* صفحة مصمّمة: خلفية كاملة خلف النص، والنصوص في إطارات موضعية قابلة للتحرير */
  const designed = async (pr, bg, head, bm) => {
    const back = pr.filter(p => p.k !== 'txt'), html = P.primPage(back, P.W, P.H, C, bg), fc = k.design.art === 'huruf' ? await fontCSS([C.head]) : '', c = (fc && await raster(html, 99, 99, 1, fc + P.CSS), fc && await new Promise(r => setTimeout(r, 120)), await raster(html, P.W, P.H, 2, fc + P.CSS)), kids = [new X.Paragraph({spacing: {before: 0, after: 0}, children: [...(bm ? [new X.Bookmark({id: bm, children: []})] : []), new X.ImageRun({type: 'jpg', data: await toBytes(c, 'image/jpeg', .92), transformation: {width: P.W, height: P.H}, floating: {horizontalPosition: {relative: X.HorizontalPositionRelativeFrom.PAGE, offset: 0}, verticalPosition: {relative: X.VerticalPositionRelativeFrom.PAGE, offset: 0}, behindDocument: true, allowOverlap: true, wrap: {type: X.TextWrappingType.NONE}}})]})];
    for (const p of pr) if (p.k === 'txt') { const L = p.t.split('\n'), th = p.mh || p.s * p.lh * L.length, y = p.va === 'm' ? p.y + (p.h - th) / 2 : p.va === 'b' ? p.y + p.h - th : p.y;
      const frame = {type: 'absolute', position: {x: tw(p.x), y: tw(Math.max(0, y))}, width: tw(p.w), height: tw(p.va === 't' ? p.h : th), rule: X.HeightRule.ATLEAST, anchor: {horizontal: X.FrameAnchorType.PAGE, vertical: X.FrameAnchorType.PAGE}};
      kids.push(new X.Paragraph({bidirectional: true, ...(p === head ? {heading: X.HeadingLevel.HEADING_1} : {}), alignment: p.al === 'c' ? X.AlignmentType.CENTER : X.AlignmentType.START, spacing: {before: 0, after: 0, line: tw(p.s * p.lh), lineRule: X.LineRuleType.EXACT}, frame, children: L.flatMap((x, i) => { const r = runs(x || ' ', {s: p.s, c: p.c, b: p.b, hf: p.hf}); if (i) r.unshift(new X.TextRun({break: 1})); return r; })})); }
    kids.push(new X.Paragraph({spacing: {before: 0, after: 0, line: 20, lineRule: X.LineRuleType.EXACT}, children: []}));
    return {properties: {page: {size: {width: 11906, height: 16838}, margin: {top: 720, bottom: 500, left: tw(64), right: tw(64), header: 0, footer: 0}}}, headers: {default: new X.Header({children: [new X.Paragraph({children: []})]})}, footers: {default: new X.Footer({children: [new X.Paragraph({children: []})]})}, children: kids};
  };
  const flow = (children, title) => ({properties: {page: {size: {width: 11906, height: 16838}, margin: {top: tw(100), bottom: tw(84), left: tw(64), right: tw(64), header: tw(40), footer: tw(28)}}},
    headers: {default: new X.Header({children: [new X.Paragraph({bidirectional: true, alignment: X.AlignmentType.START, tabStops: [{type: X.TabStopType.END, position: CWt}], border: {bottom: {...ln(C.line, 8), space: 6}}, children: [run(title, {b: 1, s: 12.5, c: C.px}), new X.TextRun({children: [new X.Tab()]}), run(k.title, {s: 12.5, c: C.mute})]})]})},
    footers: {default: new X.Footer({children: [new X.Paragraph({bidirectional: true, alignment: X.AlignmentType.START, tabStops: [{type: X.TabStopType.END, position: CWt}], children: [run(k.org || label, {s: 12.5, c: C.mute}), new X.TextRun({children: [new X.Tab()]}), new X.TextRun({children: [X.PageNumber.CURRENT], bold: true, size: hp(16), color: h(C.px), font: font(1)})]})]})}, children});
  const S = [], O = k.opts, half = P.CW / 2; S.push(await designed(P.cover(k, C, label)));
  const T0 = Kit.total(k), kv = [['الفئة المستهدفة', k.audience], ['المدة', T0 ? Kit.dur(T0) : ''], ['الوحدات', k.units.length ? Kit.count(k.units.length, 'وحدة واحدة', 'وحدتان', 'وحدات', 'وحدة') : ''], ['المستوى', k.level], ['المجال', k.field], ['المدرب', k.trainer], ['التاريخ', k.date], ['المكان', k.place]].filter(x => x[1]), kr = []; for (let i = 0; i < kv.length; i += 2) kr.push([0, 1].map(j => kv[i + j] ? cell([Pg(kv[i + j][0], {s: 13, c: C.mute, af: 0}), Pg(kv[i + j][1], {b: 1, af: 0})], half, {f: (i / 2 + j) % 2 ? C.pt : C.pt2, my: 8, mx: 15}) : cell([Pg('', {af: 0})], half)));
  const objs = items(k.objectives);
  S.push(flow([H2('بطاقة البرنامج'), ...(k.goal ? [tab([[cell([Pg('الهدف العام', {s: 13.5, c: C.op, af: 2}), Pg(k.goal, {s: 17, c: C.op, af: 0, lh: 1.35})], P.CW, {f: C.p, my: 16, mx: 22})]], [P.CW]), gap()] : []), ...(kr.length ? [tab(kr, [half, half]), gap()] : []), ...(objs.length ? [await H3('الأهداف التفصيلية'), Pg('في نهاية البرنامج يُتوقّع من المتدرب أن:', {kn: 1}), ...await bullets(objs)] : []), ...(k.prereq ? await callout(C.st, 'info', C.s, C.os, 'قبل الحضور', [k.prereq]) : [])], 'بطاقة البرنامج'));
  if (O.toc && k.units.length) S.push(flow([H2('المحتويات'), tab(k.units.map((u, i) => [cell([Pg(String(i + 1), {hf: 1, b: 1, s: 22, c: C.op, al: 'c', af: 0})], 56, {f: C.p, mx: 2}), cell([new X.Paragraph({bidirectional: true, alignment: X.AlignmentType.START, spacing: {after: 20}, children: [new X.InternalHyperlink({anchor: 'u_' + u.id, children: runs(u.title, {hf: 1, b: 1, s: 17, c: C.px})})]}), ...(u.summary ? [Pg(u.summary, {s: 13.5, c: C.mute, af: 0})] : [])], P.CW - 186, {bd: {bottom: ln(C.line, 4)}, mx: 16, my: 10}), cell([Pg(Kit.dur(Kit.mins(u)), {s: 13.5, c: C.mute, al: 'c', af: 0})], 130, {bd: {bottom: ln(C.line, 4)}})]), [56, P.CW - 186, 130])], 'المحتويات'));
  if (tr) S.push(flow([H2('قبل أن تبدأ'), Pg('هذا الدليل يضم محتوى المتدرب كاملًا، ومعه الخطط الزمنية وملاحظات التنفيذ والإجابات النموذجية.', {c: C.mute}), await H3('توزيع وقت البرنامج'), dataTab(['النوع', 'المدة', 'النسبة'], Object.entries(Kit.balance(k)).map(([a, b]) => [a, Kit.dur(b), Math.round(100 * b / (T0 || 1)) + '%']), [P.CW / 3, P.CW / 3, P.CW / 3]), gap(), await H3('قائمة تجهيز القاعة'), ...checks([...new Set(['حقيبة مطبوعة لكل متدرب', 'العرض التقديمي مجرّب على جهاز القاعة', 'ترتيب المقاعد بما يناسب العمل الجماعي', 'كشف الحضور وبطاقات الأسماء', ...k.units.flatMap(u => u.blocks.map(b => b.tools).filter(Boolean))])].slice(0, 16))], 'قبل أن تبدأ'));
  if (O.timetable && k.units.length) { const A = [H2('الجدول الزمني')]; for (const d of Kit.timetable(k)) A.push(await H3(Kit.dayName(d.day)), dataTab(['الوقت', 'الجلسة', 'المدة'], d.rows.map(r => [`${r.from} – ${r.to}`, r.brk ? 'استراحة' : r.u.title, Kit.dur(r.min)]), [140, P.CW - 290, 150]), gap()); S.push(flow(A, 'الجدول الزمني')); }
  const exam = t => flow([H2(t), ...(tr ? [] : [Pg('الاسم: ........................................        الدرجة: ................', {c: C.mute, af: 12})]), ...quiz(k.exam, tr)], t);
  if (O.exam && k.exam.length) S.push(exam(tr ? 'الاختبار القبلي والبعدي' : 'الاختبار القبلي'));
  for (const [i, u] of k.units.entries()) {
    prog((i + .3) / (k.units.length + 1), u.title); await tick();
    const pr = P.opener(k, C, u, i); S.push(await designed(pr, '#fff', pr.find(p => p.t === u.title), 'u_' + u.id));
    const A = []; if (tr) { let t = Kit.timetable(k).flatMap(d => d.rows).find(r => r.i === i).at; A.push(H2('خطة الجلسة'), dataTab(['الوقت', 'المحتوى', 'الأسلوب', 'المدة'], u.blocks.map(b => { const a = t; t += +b.min || 0; return [`${Kit.hm(a)} – ${Kit.hm(t)}`, b.h || Kit.CALL[b.kind] || Kit.B[b.type].n, b.type === 'activity' ? 'نشاط ' + Kit.MODE[b.mode] : Kit.B[b.type].n, Kit.dur(b.min)]; }), [130, P.CW - 350, 120, 100]), gap()); }
    for (const b of u.blocks) A.push(...await block(b));
    if (u.takeaways.length) A.push(gap(6), tab([[cell([Pg('خلاصة الوحدة', {hf: 1, b: 1, s: 20, c: C.op, af: 6}), ...await bullets(u.takeaways, {c: C.op, g: C.ap, af: 4})], P.CW, {f: C.p, my: 18, mx: 24})]], [P.CW]), gap());
    if (!tr && O.notes) A.push(await H3('ملاحظاتي'), ...writing(5)); S.push(flow(A.length ? A : [Pg('')], u.title));
  }
  if (!tr) { if (O.exam && k.exam.length) S.push(exam('الاختبار البعدي'));
    if (O.plan) S.push(flow([H2('خطة نقل أثر التدريب'), Pg('اختر ثلاثة أشياء فقط، والتزم بها خلال ثلاثين يومًا.', {c: C.mute}), dataTab(['ما سأطبّقه', 'متى أبدأ', 'ما أحتاجه', 'كيف أعرف أنني نجحت'], [1, 2, 3].map(() => ['', '', '', '']), Array(4).fill(P.CW / 4), {hs: 80}), gap(), ...await callout(C.at, 'flag', C.a, C.oa, 'التزامي', ['أول خطوة سأنفّذها خلال 48 ساعة من انتهاء البرنامج:', '..................................................................................']), Pg('الاسم والتوقيع: ............................        زميل يتابعني: ............................', {bf: 10})], 'خطة نقل أثر التدريب'));
    if (O.evalForm) S.push(flow([H2('تقييم البرنامج'), Pg('1 ضعيف، 5 ممتاز.', {c: C.mute}), ...likert(['وضوح أهداف البرنامج', 'ارتباط المحتوى بعملي', 'تسلسل الوحدات وتنظيمها', 'كفاية الأنشطة والتطبيقات', 'تمكّن المدرب من المادة', 'أسلوب المدرب في التفاعل', 'جودة الحقيبة التدريبية', 'ملاءمة القاعة والوقت']), Pg('أكثر ما أفادني', {b: 1, c: C.px, kn: 1}), ...writing(3), Pg('ما أقترح تحسينه', {b: 1, c: C.px, kn: 1}), ...writing(3)], 'تقييم البرنامج')); }
  else S.push(flow([H2('كشف الحضور'), dataTab(['م', 'الاسم', 'جهة العمل', 'الهاتف', 'التوقيع'], Array.from({length: 18}, (_, i) => [String(i + 1), k.names.split('\n').map(s => s.trim()).filter(Boolean)[i] || '', '', '', '']), [46, 230, 150, 120, 120], {plain: 1, hs: 38})], 'كشف الحضور'));
  const refs = items(k.refs); if (refs.length) S.push(flow([H2('المراجع'), ...numbered(refs)], 'المراجع'));
  S.push(await designed(P.backCover(k, C), C.p));
  const fonts = await Promise.all([...new Set([C.head, C.body])].map(async f => ({name: f, data: new Uint8Array(await (await fetch(D.fontUrl(f, D.FONTS[f].w[0]))).arrayBuffer())})));
  const st = (s, c, hf) => ({run: {size: hp(s), color: h(c), bold: true, font: font(hf)}, paragraph: {spacing: {before: 0, after: 0}}});
  const doc = new X.Document({title: k.title, creator: k.trainer || k.org || '', description: k.goal, fonts, styles: {default: {document: {run: {font: font(0), size: hp(15), color: h(C.ink)}}, heading1: st(46, C.px, 1), heading2: st(30, C.px, 1), heading3: st(20, C.px, 1)}}, sections: S});
  prog(1, 'تجميع الملف'); return X.Packer.toBlob(doc);
}

/* ── الحزمة الكاملة ── */
async function bundle(k, prog = () => {}) {
  const Z = new JSZip(), n = safe(k.title), jobs = [['حقيبة المتدرب.pdf', p => pdf(k, 'm', p)], ['حقيبة المتدرب.docx', p => docxFile(k, 'm', p)], ['دليل المدرب.pdf', p => pdf(k, 't', p)], ['دليل المدرب.docx', p => docxFile(k, 't', p)], ['العرض التقديمي.pptx', p => pptx(k, 's', p)], ['الشهادات.pdf', p => pdf(k, 'c', p)], ['الشهادات.pptx', p => pptx(k, 'c', p)]];
  for (const [i, [f, fn]] of jobs.entries()) Z.file(`${n}/${f}`, await fn((x, t) => prog((i + x) / jobs.length, `${f}: ${t}`)));
  for (const f of new Set([k.design.head, k.design.body])) for (const w of D.FONTS[f].w) Z.file(`${n}/الخطوط/${D.FONTS[f].file}-${w}.ttf`, await (await fetch(D.fontUrl(f, w))).arrayBuffer());
  Z.file(`${n}/اقرأني أولًا.txt`, `ثبّت الخطوط الموجودة في مجلد «الخطوط» قبل فتح ملفات Word وPowerPoint كي تظهر كما صُمّمت.\nعلى ويندوز: حدّد الملفات، ثم زر الفأرة الأيمن، ثم «تثبيت».\nملفات PDF لا تحتاج إلى أي تثبيت.`);
  return Z.generateAsync({type: 'blob'});
}
const safe = s => s.replace(/[\\/:*?"<>|\n]+/g, ' ').trim().slice(0, 60) || 'حقيبة';
return {pdf, html, pptx, docx: docxFile, bundle, safe};
})();
