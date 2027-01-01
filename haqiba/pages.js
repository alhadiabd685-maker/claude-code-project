/* محرّك الإخراج: يحوّل الحقيبة إلى صفحات A4 وشرائح 16:9 وشهادات.
   الصفحات المصمّمة (أغلفة، شرائح، شهادات) تُبنى من عناصر أولية موضعية (prims) يقرؤها العرض وPDF وWord وPowerPoint معًا،
   وصفحات المحتوى تُبنى من قطع HTML تُقاس ثم تُوزَّع على الصفحات. */
window.Pages = (() => {
const D = Design, W = 794, H = 1123, CW = 666, CH = 922, SW = 1280, SH = 720;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const paras = s => String(s || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
const items = a => (a || []).filter(x => typeof x === 'string' ? x.trim() : (x.t || x.d || x.q));

const CSS = `
.pg{position:relative;overflow:hidden;background:#fff;color:var(--ink);font:400 var(--fs)/var(--lh) var(--bf);direction:rtl;text-align:right;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg *{box-sizing:border-box}.pg b{font-weight:var(--bw)}
.pg .x{position:absolute}.pg .x svg,.pg .x img{display:block;width:100%;height:100%}
.pg .tx{display:flex;flex-direction:column;white-space:pre-wrap;overflow-wrap:break-word}
.hd{position:absolute;top:36px;inset-inline:64px;display:flex;justify-content:space-between;font-size:12.5px;color:var(--mute);border-bottom:1.5px solid var(--line);padding-bottom:9px;line-height:1.5}
.hd b{color:var(--px)}.ft{position:absolute;bottom:0;inset-inline:64px;height:58px;display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:var(--mute)}
.ft b{display:grid;place-items:center;align-self:stretch;width:50px;background:var(--p);color:var(--op);font-size:16px;border-radius:var(--r) var(--r) 0 0;font-family:var(--hf)}
.bd{position:absolute;top:96px;right:64px;width:${CW}px;height:${CH}px}.at{display:flow-root;width:${CW}px;padding-bottom:var(--gp)}.at.tight{padding-bottom:calc(var(--gp)*.45)}
.pg h2,.pg h3,.pg p,.pg ol,.pg ul{margin:0;padding:0}.pg li{list-style:none}
.pg h2{font:var(--hw) 31px/1.35 var(--hf);color:var(--px)}.pg h2+p{color:var(--mute);margin-top:4px}
.pg h3{font:var(--hw) 20px/1.5 var(--hf);color:var(--px);display:flex;align-items:center;gap:10px}.pg h3 svg{flex:none}
.hs-band h3:not(.sum h3){background:var(--p);color:var(--op);padding:6px 16px;border-radius:var(--r)}.hs-rule h3:not(.sum h3){border-bottom:2.5px solid var(--a);padding-bottom:5px}.hs-mark h3:not(.sum h3){width:fit-content;padding-inline:3px 10px;background:linear-gradient(transparent 42%,var(--hl) 42%,var(--hl) 88%,transparent 88%)}:is(.hs-band,.hs-rule,.hs-mark) h3:not(.sum h3) svg{display:none}
.pg h4{margin:0;font:var(--hw) 15.5px/1.6 var(--bf);color:var(--px)}
.pts{display:grid;gap:9px}.pts li{display:flex;gap:11px}.pts svg{flex:none;margin-top:9px}
.cds{display:grid;gap:12px;grid-auto-rows:1fr}.cds>div{background:var(--pt);border-radius:var(--r);padding:15px 17px 16px;border-top:4px solid var(--s)}.cds>div:nth-child(3n+2){border-color:var(--a)}.cds>div:nth-child(3n){border-color:var(--p)}.cds p{font-size:calc(var(--fs) - 1px);line-height:1.75;margin-top:3px}
.stp{display:grid;grid-template-columns:42px 1fr;gap:0 15px;position:relative}.stp i{font-style:normal;width:42px;height:42px;display:grid;place-items:center;background:var(--p);color:var(--op);border-radius:var(--r);font:var(--hw) 18px/1 var(--hf);position:relative;z-index:1}.stp::before{content:"";position:absolute;right:20px;top:40px;bottom:-12px;width:2px;background:var(--s)}.stp.end::before{display:none}.stp p{line-height:1.75}
.pg table{width:100%;border-collapse:separate;border-spacing:0;font-size:calc(var(--fs) - 1px);line-height:1.65}.pg th{background:var(--p);color:var(--op);font-weight:var(--bw);text-align:right;padding:10px 13px}.pg th:first-child{border-start-start-radius:var(--r)}.pg th:last-child{border-start-end-radius:var(--r)}.pg td{padding:9px 13px;border-bottom:1px solid var(--line);vertical-align:top}.pg tr:nth-child(even) td{background:var(--pt)}.pg td:first-child{font-weight:var(--bw)}
.pg .plain td:first-child{font-weight:400}.pg .tc th+th,.pg .tc td+td{text-align:center;padding-inline:4px}
.cmp th:nth-child(2){background:var(--a);color:var(--oa)}.cmp td:first-child{font-weight:400}
.co{display:grid;grid-template-columns:46px 1fr;gap:15px;border-radius:var(--r);padding:17px 19px;background:var(--at)}.co>span{width:46px;height:46px;border-radius:var(--r);display:grid;place-items:center;background:var(--a);color:var(--oa)}.co h4{color:var(--axt)}
.co.info{background:var(--st)}.co.info>span{background:var(--s);color:var(--os)}.co.info h4,.co.story h4{color:var(--ink)}.co.story{background:var(--pt)}.co.story>span{background:var(--p);color:var(--op)}
.qt{background:var(--p);color:var(--op);border-radius:var(--r);padding:30px 36px;text-align:center}.qt p{font:var(--hw) 22px/1.75 var(--hf)}.qt small{display:block;margin-top:8px;font-size:14px;color:var(--op);opacity:.85}
.ac{border:2px solid var(--p);border-radius:var(--r);overflow:hidden}.ac>header{background:var(--p);color:var(--op);display:flex;align-items:center;gap:13px;padding:11px 17px}.ac>header div{flex:1}.ac>header strong{display:block;font:var(--hw) 18px/1.5 var(--hf)}.ac>header small{font-size:13px;opacity:.9}.ac>header em{font-style:normal;background:var(--a);color:var(--oa);border-radius:var(--r);padding:3px 12px;font-weight:var(--bw);font-size:13.5px;white-space:nowrap}
.ac.cs{border-color:var(--sx)}.ac.cs>header{background:var(--sx);color:#fff}.ac>div{padding:14px 18px 15px;display:grid;gap:9px}.ac ol{display:grid;gap:5px;counter-reset:n}.ac ol li{counter-increment:n;display:flex;gap:10px}.ac ol li::before{content:counter(n);flex:none;width:25px;height:25px;margin-top:2px;border-radius:50%;background:var(--pt2);color:var(--px);display:grid;place-items:center;font-weight:var(--bw);font-size:13.5px;line-height:1}.ac b.k{color:var(--px)}
.ln{height:33px;border-bottom:1.3px dotted var(--mute)}.lnh{font-weight:var(--bw);color:var(--px)}
.tn{border:1.5px dashed var(--a);border-radius:var(--r);background:var(--at);padding:11px 16px;font-size:14px;line-height:1.75}.tn strong{display:flex;gap:8px;align-items:center;color:var(--axt)}.tn.key{border-color:var(--sx);background:var(--st)}.tn.key strong{color:var(--ink)}
.qz strong{display:flex;gap:11px}.qz strong i{font-style:normal;flex:none;width:28px;height:28px;border-radius:var(--r);background:var(--p);color:var(--op);display:grid;place-items:center;font-size:14px}.qz ul{display:grid;grid-template-columns:1fr 1fr;gap:5px 20px;margin:7px 39px 0 0}.qz li{display:flex;gap:9px;align-items:start}.qz li u{text-decoration:none;flex:none;width:23px;height:23px;margin-top:3px;border:1.6px solid var(--mute);border-radius:50%;display:grid;place-items:center;font-size:12.5px;line-height:1}.qz li.ok{font-weight:var(--bw)}.qz li.ok u{background:var(--a);border-color:var(--a);color:var(--oa)}
.ck li{display:flex;gap:12px;padding:8px 2px;border-bottom:1px solid var(--line)}.ck li::before{content:"";flex:none;width:21px;height:21px;margin-top:4px;border:2px solid var(--p);border-radius:min(var(--r),6px)}
.dot{display:inline-block;width:19px;height:19px;border:1.6px solid var(--mute);border-radius:50%;vertical-align:middle;background:#fff}
.sum{background:var(--p);color:var(--op);border-radius:var(--r);padding:22px 26px}.sum h3{color:var(--op);margin-bottom:9px}
.kv{display:grid;grid-template-columns:1fr 1fr;gap:10px}.kv div{background:var(--pt);border-radius:var(--r);padding:11px 15px;display:flex;gap:12px;align-items:center;line-height:1.55}.kv small{display:block;color:var(--mute);font-size:13px}.kv svg{flex:none;color:var(--px)}.goal{background:var(--p);color:var(--op);border-radius:var(--r);padding:20px 24px;font-size:17px}.goal small{display:block;opacity:.85;font-size:13.5px}
.tocu{display:grid;grid-template-columns:52px 1fr auto;gap:16px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line)}.tocu i{font-style:normal;width:52px;height:52px;border-radius:var(--r);background:var(--p);color:var(--op);display:grid;place-items:center;font:var(--hw) 22px/1 var(--hf)}.tocu.sm{grid-template-columns:1fr auto;padding:8px 0}.tocu strong{font:var(--hw) 17px/1.5 var(--hf);color:var(--px)}.tocu small{display:block;color:var(--mute);font-size:13.5px;line-height:1.5}.tocu>b{font-size:17px;color:var(--px)}
.brk td{background:var(--at)!important;font-size:13.5px;color:var(--ink);padding-block:5px}.bar{display:flex;height:40px;border-radius:var(--r);overflow:hidden;font-size:13.5px;font-weight:var(--bw)}.bar span{display:grid;place-items:center;white-space:nowrap;overflow:hidden}
.fig{text-align:center}.fig img{max-width:100%;max-height:520px;border-radius:var(--r);display:block;margin:auto}.fig small{color:var(--mute);font-size:13.5px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:26px}.sig{border-bottom:1.3px dotted var(--mute);height:38px}`;

const vars = C => `--p:${C.p};--s:${C.s};--a:${C.a};--ink:${C.ink};--mute:${C.mute};--line:${C.line};--pt:${C.pt};--pt2:${C.pt2};--st:${C.st};--at:${C.at};--op:${C.op};--oa:${C.oa};--os:${C.os};--px:${C.px};--sx:${C.sx};--axt:${D.readable(C.a, C.at, 4.6)};--r:${C.r}px;--hf:'${C.head}','IBM Plex Sans Arabic',sans-serif;--bf:'${C.body}','IBM Plex Sans Arabic',sans-serif;--hw:${C.hw};--bw:${C.bw};--fs:${C.den.fs}px;--lh:${C.den.lh};--gp:${C.den.gp}px;--hl:${D.mix(C.a, '#ffffff', .62)}`;

/* ── العناصر الأولية ── */
const R = (x, y, w, h, f, r = 0, o = 1) => ({k: 'rect', x, y, w, h, f, r, o});
const T = (x, y, w, h, t, s, c, o = {}) => ({k: 'txt', x, y, w, h, t: String(t ?? ''), s, c, al: 'r', va: 't', lh: 1.5, ...o});
const V = (x, y, w, h, svg) => ({k: 'svg', x, y, w, h, svg});
const I = (x, y, w, h, src, fit = 'contain') => ({k: 'img', x, y, w, h, src, fit});
let host;
function measureHost(C) {
  if (!host) { const el = document.createElement('div'); el.style.cssText = 'position:fixed;left:-9999px;top:0;width:800px;visibility:hidden;pointer-events:none'; el.setAttribute('aria-hidden', 'true'); document.body.append(el); host = el.attachShadow({mode: 'open'}); host.innerHTML = `<style>${CSS}.pg{overflow:visible!important}</style><div class="pg"></div>`; }
  const pg = host.querySelector('.pg'); pg.className = 'pg hs-' + C.hs; pg.style.cssText = vars(C) + ';width:794px'; pg.innerHTML = ''; return pg;
}
const txStyle = (p, C) => `font-family:${p.hf ? 'var(--hf)' : 'var(--bf)'};font-weight:${p.b ? (p.hf ? C.hw : C.bw) : 400};font-size:${p.s}px;line-height:${p.lh};color:${p.c};text-align:${p.al === 'c' ? 'center' : p.al === 'l' ? 'left' : 'right'}`;
/* يصغّر النص حتى يدخل صندوقه؛ والحجم الناتج يستعمله كل مخرج */
function fit(prims, C) {
  const pg = measureHost(C), t = document.createElement('div'); pg.append(t);
  let gap = 0; /* العناصر المعلَّمة up تصعد بقدر الفراغ الذي تركه النص الذي فوقها */
  for (const p of prims) { if (p.up && !p.done) { p.y -= gap; if (p.k !== 'txt') p.done = 1; } if (p.k === 'txt' && p.t && !p.done) {
    for (let i = 0; i < 24; i++) { t.style.cssText = `position:absolute;white-space:pre-wrap;width:${p.w}px;` + txStyle(p, C); t.innerHTML = rich(p.t); if ((t.offsetHeight <= p.h + 2 && t.scrollWidth <= p.w + 1) || p.s < 9) break; p.s = +(p.s * .94).toFixed(1); }
    p.mh = t.offsetHeight; if (p.st) gap += Math.max(0, p.h - t.offsetHeight); p.done = 1;
  } }
  t.remove(); return prims;
}
const primHTML = (p, C) => {
  const b = `left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;`;
  if (p.k === 'rect') return `<div class="x" style="${b}background:${p.f};border-radius:${p.r}px;${p.o < 1 ? `opacity:${p.o};` : ''}${p.ln ? `border:${p.lw || 2}px solid ${p.ln}` : ''}"></div>`;
  if (p.k === 'svg') return `<div class="x" style="${b}overflow:hidden">${p.svg}</div>`;
  if (p.k === 'img') return `<div class="x" style="${b}"><img src="${p.src}" alt="" style="object-fit:${p.fit}"></div>`;
  return `<div class="x tx" style="${b}justify-content:${p.va === 'm' ? 'center' : p.va === 'b' ? 'flex-end' : 'flex-start'};${txStyle(p, C)}"><div>${rich(p.t)}</div></div>`;
};
const primPage = (pr, w, h, C, bg, extra = '') => `<section class="pg" ${extra} style="width:${w}px;height:${h}px;background:${bg || '#fff'};${vars(C)}">${pr.map(p => primHTML(p, C)).join('')}</section>`;

/* ── المخططات ── */
const svgBox = (w, h, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>`;
function diagram(b, w, h, C, k = 1) {
  const L = items(b.items).slice(0, 6), n = L.length, P = [], cols = [C.p, C.s, C.a, C.pl, C.sx, C.pd], fs = 15 * k; if (!n) return P;
  const col = i => cols[i % cols.length], onc = c => D.on(c, C.ink);
  const side = (x, y, ww, hh, it) => { const two = it.t && it.d; if (two) { const th = Math.min(hh * .42, 27 * k); P.push(T(x, y + hh / 2 - th - 1, ww, th, it.t, fs * 1.12, C.px, {b: 1, va: 'b', lh: 1.45}), T(x, y + hh / 2 + 1, ww, hh / 2 - 3, it.d, fs * .95, C.ink, {lh: 1.45})); } else P.push(T(x, y, ww, hh, it.t || it.d, fs * 1.1, C.px, {b: 1, va: 'm'})); };
  if (b.kind === 'pyramid' || b.kind === 'funnel') {
    const bw = Math.min(w * .52, h * 1.25), x0 = w - bw, lh = h / n, g = 5 * k, inv = b.kind === 'funnel'; let s = '';
    L.forEach((it, i) => { const y1 = i * lh + (i ? g / 2 : 0), y2 = (i + 1) * lh - (i < n - 1 ? g / 2 : 0), hw = y => bw / 2 * (inv ? 1 - y / h * .78 : y / h); s += `<polygon points="${bw / 2 - hw(y1)},${y1} ${bw / 2 + hw(y1)},${y1} ${bw / 2 + hw(y2)},${y2} ${bw / 2 - hw(y2)},${y2}" fill="${col(i)}"/>`; });
    for (let i = 0; i < n; i++) { const y = (i + .5) * lh; s += ''; P.push(R(0, (i + 1) * lh - 1, w * .44, i < n - 1 ? 1.5 : 0, C.line)); }
    P.unshift(V(x0, 0, bw, h, svgBox(bw, h, s)));
    L.forEach((it, i) => { const c = col(i), dy = !inv && i === 0 ? lh * .16 : 0; P.push(T(x0 + bw / 2 - 30 * k, i * lh + dy, 60 * k, lh, i + 1, 24 * k, onc(c), {b: 1, hf: 1, al: 'c', va: 'm', lh: 1.2})); side(0, i * lh + 3, w * .44, lh - 8, it); });
  } else if (b.kind === 'matrix') {
    const g = 10 * k, cw = (w - g) / 2, rows = Math.ceil(Math.min(n, 4) / 2), ch = (h - g * (rows - 1)) / rows;
    L.slice(0, 4).forEach((it, i) => { const x = i % 2 ? 0 : cw + g, y = Math.floor(i / 2) * (ch + g), c = [C.p, C.s, C.a, C.pl][i], o = onc(c); P.push(R(x, y, cw, ch, c, C.r), T(x + 20 * k, y + 16 * k, cw - 40 * k, ch * .36, it.t, 21 * k, o, {b: 1, hf: 1, lh: 1.35}), T(x + 20 * k, y + 16 * k + ch * .37, cw - 40 * k, ch * .63 - 30 * k, it.d, fs, o)); });
  } else if (b.kind === 'tree') {
    const rh = Math.min(66 * k, h * .24), g = 12 * k, cw = (w - g * (n - 1)) / n, y2 = rh + h * .16, rw = Math.min(w * .6, 420 * k); let s = `<path d="M${w / 2} ${rh}V${(rh + y2) / 2}`;
    L.forEach((_, i) => { const x = i * (cw + g) + cw / 2; s += `M${w / 2} ${(rh + y2) / 2}H${x}V${y2}`; });
    P.push(V(0, 0, w, h, svgBox(w, h, s + `" fill="none" stroke="${C.s}" stroke-width="${3 * k}"/>`)), R((w - rw) / 2, 0, rw, rh, C.p, C.r), T((w - rw) / 2 + 12, 4, rw - 24, rh - 8, b.h || '', 21 * k, C.op, {b: 1, hf: 1, al: 'c', va: 'm', lh: 1.3}));
    L.forEach((it, i) => { const x = (n - 1 - i) * (cw + g), c = [C.s, C.a, C.pl][i % 3], o = onc(c); P.push(R(x, y2, cw, h - y2, C.pt, C.r), R(x, y2, cw, 50 * k, c, C.r), T(x + 6, y2 + 2, cw - 12, 46 * k, it.t, 17 * k, o, {b: 1, al: 'c', va: 'm', lh: 1.3}), T(x + 10 * k, y2 + 58 * k, cw - 20 * k, h - y2 - 66 * k, it.d, fs, C.ink, {al: 'c'})); });
  } else {
    const r = h * .345, cd = Math.min(h * .3, r * 2 * Math.sin(Math.PI / Math.max(n, 2)) * .8), cx = w - h / 2, cy = h / 2; let s = '';
    for (let i = 0; i < n; i++) { const pad = (cd / 2 + 7 * k) / r, a1 = -Math.PI / 2 - 2 * Math.PI * i / n - pad, a2 = -Math.PI / 2 - 2 * Math.PI * (i + 1) / n + pad; if (n < 2 || a1 <= a2) continue;
      const q = (a, rr = r) => [h / 2 + rr * Math.cos(a), cy + rr * Math.sin(a)], [x1, y1] = q(a1), [x2, y2] = q(a2), t = 11 * k, ah = t / r, [b1x, b1y] = q(a2 + ah * 1.1, r + t * .75), [b2x, b2y] = q(a2 + ah * 1.1, r - t * .75), [mx, my] = q(a2 + ah);
      s += `<path d="M${x1} ${y1}A${r} ${r} 0 0 0 ${mx} ${my}" fill="none" stroke="${C.s}" stroke-width="${4 * k}"/><polygon points="${x2},${y2} ${b1x},${b1y} ${b2x},${b2y}" fill="${C.s}"/>`; }
    P.push(V(w - h, 0, h, h, svgBox(h, h, s)), T(cx - r * .48, cy - r * .3, r * .96, r * .6, b.h || '', 18 * k, C.px, {b: 1, hf: 1, al: 'c', va: 'm', lh: 1.35}));
    const lw = w - h - 16 * k, lh = h / n;
    L.forEach((it, i) => { const a = -Math.PI / 2 - 2 * Math.PI * i / n, x = cx + r * Math.cos(a) - cd / 2, y = cy + r * Math.sin(a) - cd / 2, c = [C.p, C.a, C.pl, C.s][i % 4]; P.push(R(x, y, cd, cd, c, cd / 2), T(x + cd * .1, y + cd * .1, cd * .8, cd * .8, it.t, 17 * k, onc(c), {b: 1, al: 'c', va: 'm', lh: 1.25})); side(0, i * lh + 3, lw, lh - 6, it); if (i) P.push(R(0, i * lh, lw, 1.5, C.line)); });
  }
  return P;
}
const diaH = b => ({matrix: 270, tree: 280, cycle: 360}[b.kind] || Math.max(220, items(b.items).length * 74));

/* ── الأغلفة ── */
const img = (k, i) => i && k.images[i]?.data || '';
function artBox(k, C, x, y, w, h, seed = 0, photo = '', mask) {
  const X = {...C, word: k.title}, g = () => D.art(k.design.art, w, h, X, k.design.seed + seed), m = mask ?? k.design.mask;
  return [V(x, y, w, h, photo ? D.photo(w, h, photo, C, {tone: k.design.tone, mask: m, back: m !== 'none' ? g() : ''}) : g())];
}
function logoBox(k, x, y, w, h, chip) { const s = img(k, k.logo); return s ? [...(chip ? [R(x - 10, y - 8, w + 20, h + 16, '#ffffff', 8)] : []), I(x, y, w, h, s)] : []; }
const by = k => [k.trainer && 'إعداد وتقديم: ' + k.trainer, k.org].filter(Boolean).join('\n');
function cover(k, C, label) {
  const ph = img(k, k.cover), L = k.design.layout, P = [], pill = (x, y, c, o) => P.push(R(x - 190, y, 190, 42, c, C.r), T(x - 184, y + 3, 178, 36, label, 17, o, {b: 1, al: 'c', va: 'm'}));
  const tt = (x, y, w, h, c, s = 56) => P.push(T(x, y, w, h, k.title, s, c, {b: 1, hf: 1, lh: 1.3, st: 1}));
  if (L === 'top') { P.push(...artBox(k, C, 0, 0, W, 590, 0, ph)); pill(730, 634, C.a, C.oa); tt(64, 694, 666, 160, C.px); P.push(T(64, 862, 666, 70, k.subtitle, 22, C.mute, {up: 1}), R(64, 984, 666, 2, C.line), T(260, 1002, 470, 66, by(k), 17, C.ink), ...logoBox(k, 64, 998, 150, 76)); }
  else if (L === 'low') { P.push(R(0, 0, W, H, C.p), ...artBox(k, C, 0, 500, W, H - 500, 0, ph)); pill(730, 72, C.a, C.oa); tt(64, 132, 666, 190, C.op, 62); P.push(T(64, 328, 666, 70, k.subtitle, 22, C.op, {up: 1}), T(260, 410, 470, 62, by(k), 17, C.op), ...logoBox(k, 74, 410, 130, 60, 1)); }
  else if (L === 'full') { P.push(...artBox(k, C, 0, 0, W, H, 0, ph, 'none'), R(64, 352, 730, 420, C.p)); pill(730, 392, C.a, C.oa); tt(104, 452, 626, 170, C.op); P.push(T(104, 628, 626, 60, k.subtitle, 21, C.op, {up: 1}), T(104, 694, 626, 60, by(k), 16, C.op), ...logoBox(k, 74, 1000, 150, 70, 1)); }
  else if (L === 'arch') { const a = 250, y = 74, h = 640, x = W / 2, d = `M${x - a} ${y + h}V${y + h * .42}Q${x - a} ${y + h * .15} ${x} ${y}Q${x + a} ${y + h * .15} ${x + a} ${y + h * .42}V${y + h}Z`, inner = ph ? D.photo(2 * a, h, ph, C, {tone: k.design.tone}) : D.art(k.design.art, 2 * a, h, {...C, word: k.title}, k.design.seed), i = 'w' + Math.round(k.design.seed) + k.design.art;
    P.push(R(0, 0, W, H, C.pt), R(0, H - 26, W, 26, C.p), V(0, 0, W, 740, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 740" width="${W}" height="740"><defs><clipPath id="${i}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="none" stroke="${C.a}" stroke-width="3" transform="translate(${x} ${y + h}) scale(1.085 1.05) translate(-${x} -${y + h})"/><g clip-path="url(#${i})"><g transform="translate(${x - a} ${y})">${inner}</g></g></svg>`), R(x - 95, 694, 190, 42, C.a, C.r), T(x - 89, 697, 178, 36, label, 17, C.oa, {b: 1, al: 'c', va: 'm'}), T(90, 760, 614, 140, k.title, 54, C.px, {b: 1, hf: 1, lh: 1.3, al: 'c', st: 1}), T(120, 906, 554, 64, k.subtitle, 21, C.mute, {al: 'c', up: 1}), T(190, 994, 414, 62, by(k), 17, C.ink, {al: 'c'}), ...logoBox(k, 50, 984, 120, 72)); }
  else if (L === 'frame') { P.push(...artBox(k, C, 0, 0, W, H, 0, ph, 'none'), R(112, 112, 570, 899, '#ffffff', C.r), {...R(130, 130, 534, 863, 'transparent', Math.max(0, C.r - 4)), ln: C.a, lw: 2}, ...logoBox(k, W / 2 - 80, 190, 160, 90), R(W / 2 - 95, 330, 190, 42, C.p, C.r), T(W / 2 - 89, 333, 178, 36, label, 17, C.op, {b: 1, al: 'c', va: 'm'}), T(160, 400, 474, 250, k.title, 58, C.px, {b: 1, hf: 1, lh: 1.3, al: 'c', va: 'm'}), R(W / 2 - 40, 676, 80, 5, C.a), T(170, 704, 454, 100, k.subtitle, 21, C.mute, {al: 'c'}), T(170, 880, 454, 70, by(k), 17, C.ink, {al: 'c', va: 'b'})); }
  else if (L === 'type') { P.push(R(0, 0, W, H, C.p), R(64, 64, 70, 70, C.a, C.r >= 12 ? 35 : 0), T(300, 70, 430, 40, label, 20, C.op, {b: 1}), T(64, 180, 666, 560, k.title, 132, C.op, {b: 1, hf: 1, lh: 1.16, va: 'b'}), T(64, 758, 666, 76, k.subtitle, 24, C.op), T(260, 848, 470, 62, by(k), 17, C.op), ...logoBox(k, 74, 846, 140, 60, 1), ...artBox(k, C, 0, 938, W, 185, 0, ph, 'none')); }
  else { P.push(...artBox(k, C, 0, 0, 250, H, 0, ph)); pill(730, 130, C.a, C.oa); tt(290, 200, 440, 330, C.px, 60); P.push(T(290, 546, 440, 130, k.subtitle, 22, C.mute, {up: 1}), R(290, 944, 440, 2, C.line), T(290, 962, 440, 66, by(k), 17, C.ink), ...logoBox(k, 580, 820, 150, 90)); }
  return fit(P.filter(p => p.k !== 'txt' || p.t), C);
}
/* صور المستخدم تتوالى على فواتح الوحدات */
const unitPhoto = (k, i) => { const L = k.photos.filter(x => x !== k.cover && img(k, x)); return L.length ? img(k, L[i % L.length]) : ''; };
function opener(k, C, u, i, trainer) {
  const P = [...artBox(k, C, 0, 0, W, 420, i + 1, unitPhoto(k, i)), R(560, 334, 170, 170, C.a, C.r), T(560, 340, 170, 158, i + 1, 104, C.oa, {b: 1, hf: 1, al: 'c', va: 'm', lh: 1.15}), T(64, 436, 470, 40, `${Kit.ord(i)}  |  ${Kit.dur(Kit.mins(u))}`, 17, C.mute, {va: 'm'}),
    T(64, 522, 666, 130, u.title, 48, C.px, {b: 1, hf: 1, lh: 1.3, st: 1}), T(64, 658, 666, 86, u.summary, 20, C.mute, {lh: 1.6, up: 1, st: 1})];
  const O = u.objectives.slice(0, 7);
  if (O.length) { P.push(T(64, 764, 666, 34, 'في نهاية الوحدة يُتوقّع من المتدرب أن:', 17, C.px, {b: 1, up: 1})); const h = Math.min(56, 290 / O.length); O.forEach((o, j) => P.push({...V(708, 808 + j * h + 5, 18, 18, D.glyph(k.design.art, C.a)), up: 1}, T(64, 808 + j * h, 628, h - 4, o, 17.5, C.ink, {lh: 1.55, up: 1}))); }
  return fit(P.filter(p => p.k !== 'txt' || p.t), C);
}
function backCover(k, C) {
  return fit([R(0, 0, W, H, C.p), ...artBox(k, C, 0, H - 300, W, 300, 40), T(100, 330, 594, 160, k.title, 40, C.op, {b: 1, hf: 1, al: 'c', va: 'm', lh: 1.35}), R(347, 510, 100, 5, C.a), T(100, 540, 594, 120, k.goal, 17, C.op, {al: 'c', lh: 1.8}), ...logoBox(k, 322, 190, 150, 90, 1), T(100, 700, 594, 60, k.org, 18, C.op, {al: 'c', b: 1})].filter(p => p.k !== 'txt' || p.t), C);
}

/* ── قطع المحتوى ── */
const lines = n => '<div class="ln"></div>'.repeat(Math.max(0, n));
const note = (t, h = 'ملاحظة للمدرب', i = 'mic', c = '') => t ? `<div class="tn ${c}"><strong>${D.icon(i, 'currentColor', 17)}${h}</strong>${paras(t).map(p => `<p>${rich(p)}</p>`).join('')}</div>` : '';
const LET = 'أبجده';
/* يقسّم الفقرة الطويلة عند نهايات الجمل كي تنتقل بين الصفحات */
const splitLong = (p, n = 620) => { if (p.length <= n) return [p]; const o = []; let c = ''; for (const s of p.match(/[^.؟!؛]+[.؟!؛]*\s*/g) || [p]) { if (c && (c + s).length > n) { o.push(c.trim()); c = ''; } c += s; } if (c.trim()) o.push(c.trim()); return o; };
function atoms(b, k, C, tr) {
  const A = [], g = D.glyph(k.design.art, C.a), push = (h, o = {}) => A.push({h, id: b.id, ...o}), L = items(b.items);
  const head = () => b.h && push(`<h3>${g}${esc(b.h)}</h3>`, {keep: 1, tight: 1});
  const pts = a => a.forEach((s, i) => push(`<ul class="pts"><li>${D.glyph(k.design.art, i % 2 ? C.s : C.p, 11)}<span>${rich(s)}</span></li></ul>`, {tight: i < a.length - 1, keep: i === 0 && a.length > 1}));
  switch (b.type) {
    case 'text': { head(); const ps = paras(b.body).flatMap(p => splitLong(p)); ps.forEach((p, i) => push(`<p>${rich(p)}</p>`, {tight: i < ps.length - 1})); break; }
    case 'points': head(); pts(L); break;
    case 'cards': { head(); const n = L.length === 4 || L.length === 2 ? 2 : Math.min(3, L.length || 1); for (let i = 0; i < L.length; i += n) push(`<div class="cds" style="grid-template-columns:repeat(${n},1fr)">${L.slice(i, i + n).map(x => `<div><h4>${rich(x.t)}</h4><p>${rich(x.d)}</p></div>`).join('')}</div>`, {tight: i + n < L.length}); break; }
    case 'steps': head(); L.forEach((x, i) => push(`<div class="stp ${i === L.length - 1 ? 'end' : ''}"><i>${i + 1}</i><div><h4>${rich(x.t)}</h4><p>${rich(x.d)}</p></div></div>`, {tight: i < L.length - 1, keep: i === 0 && L.length > 1})); break;
    case 'diagram': { if (b.kind !== 'tree') head(); const h = diaH(b), pr = fit(diagram(b.kind === 'cycle' ? {...b, h: ''} : b, CW, h, C), C); if (pr.length) push(`<div style="position:relative;height:${h}px">${pr.map(p => primHTML(p, C)).join('')}</div>`); break; }
    case 'compare': head(); for (let i = 0; i < L.length; i += 9) push(`<table class="cmp"><thead><tr><th style="width:50%">${esc(b.a)}</th><th>${esc(b.b)}</th></tr></thead><tbody>${L.slice(i, i + 9).map(x => `<tr><td>${rich(x.t)}</td><td>${rich(x.d)}</td></tr>`).join('')}</tbody></table>`); break;
    case 'table': { head(); const [hd, ...rs] = b.rows.length ? b.rows : [[]], rr = rs.filter(r => r.some(c => c.trim())); for (let i = 0; i < Math.max(1, rr.length); i += 8) push(`<table><thead><tr>${hd.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rr.slice(i, i + 8).map(r => `<tr>${r.map(c => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`); break; }
    case 'callout': if (b.kind === 'quote') push(`<div class="qt"><p>${rich(b.body)}</p>${b.h ? `<small>${esc(b.h)}</small>` : ''}</div>`);
      else push(`<div class="co ${b.kind}"><span>${D.icon({info: 'info', tip: 'bulb', warn: 'warn', story: 'story'}[b.kind], 'currentColor', 24)}</span><div><h4>${esc(b.h || Kit.CALL[b.kind])}</h4>${paras(b.body).map(p => `<p>${rich(p)}</p>`).join('')}</div></div>`); break;
    case 'activity': { const ic = {solo: 'user', pair: 'pair', open: 'story', ice: 'spark', role: 'mic'}[b.mode] || 'users';
      push(`<div class="ac"><header>${D.icon(ic, 'currentColor', 28)}<div><small>نشاط ${Kit.MODE[b.mode]}</small><strong>${esc(b.h)}</strong></div><em>${Kit.dur(b.min)}</em></header><div>${b.goal ? `<p><b class="k">الهدف:</b> ${rich(b.goal)}</p>` : ''}${L.length ? `<ol>${L.map(x => `<li><span>${rich(x)}</span></li>`).join('')}</ol>` : ''}${b.tools ? `<p><b class="k">الأدوات:</b> ${rich(b.tools)}</p>` : ''}${!tr && b.lines ? `<div>${lines(b.lines)}</div>` : ''}</div></div>`);
      if (tr) { const a = note(b.answer, 'إجابة نموذجية', 'key', 'key'); if (a) push(a); } break; }
    case 'case': push(`<div class="ac cs"><header>${D.icon('brief', 'currentColor', 28)}<div><small>دراسة حالة</small><strong>${esc(b.h)}</strong></div><em>${Kit.dur(b.min)}</em></header><div>${paras(b.body).map(p => `<p>${rich(p)}</p>`).join('')}</div></div>`, {keep: L.length > 0, tight: 1});
      L.forEach((q, i) => push(`<p><b class="lnh">${i + 1}. ${rich(q)}</b></p>${tr ? '' : lines(b.lines)}`, {tight: i < L.length - 1})); if (tr && b.answer) push(note(b.answer, 'إجابة نموذجية', 'key', 'key')); break;
    case 'quiz': head(); L.forEach((q, i) => push(`<div class="qz"><strong><i>${i + 1}</i><span>${rich(q.q)}</span></strong><ul>${q.o.map((o, j) => o && `<li class="${tr && j === q.c ? 'ok' : ''}"><u>${LET[j]}</u><span>${rich(o)}</span></li>`).join('')}</ul></div>`)); break;
    case 'scale': head(); push(`${b.body ? `<p style="margin-bottom:8px">${rich(b.body)}</p>` : ''}<table class="tc plain"><thead><tr><th>العبارة</th>${[1, 2, 3, 4, 5].map(n => `<th style="width:46px">${n}</th>`).join('')}</tr></thead><tbody>${L.map(x => `<tr><td>${rich(x)}</td>${'<td><i class="dot"></i></td>'.repeat(5)}</tr>`).join('')}</tbody></table>`); break;
    case 'check': head(); push(`<ul class="ck">${L.map(x => `<li><span>${rich(x)}</span></li>`).join('')}</ul>`); break;
    case 'image': { const s = img(k, b.img); push(s ? `<div class="fig"><img src="${s}" alt="">${b.h ? `<small>${esc(b.h)}</small>` : ''}</div>` : `<div class="co story"><span>${D.icon('image', 'currentColor', 24)}</span><div><h4>${esc(b.h || 'صورة')}</h4><p>اختر صورة من لوحة المحتوى.</p></div></div>`); }
  }
  if (tr && b.note) { if (A.length) A.at(-1).keep = A.at(-1).tight = 1; push(note(b.note)); }
  return A;
}
const sec = (t, s = '') => ({h: `<h2>${esc(t)}</h2>${s ? `<p>${esc(s)}</p>` : ''}`, keep: 1});
const ul = (k, C, a) => `<ul class="pts">${a.map(o => `<li>${D.glyph(k.design.art, C.a, 14)}<span>${rich(o)}</span></li>`).join('')}</ul>`;

/* يوزّع القطع على صفحات، ويعيد الارتفاع المتبقي في كل صفحة */
async function paginate(A, C, one) {
  const pg = measureHost(C); pg.innerHTML = A.map(a => `<div class="at ${a.tight ? 'tight' : ''}">${a.h}</div>`).join('');
  await Promise.all([...pg.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
  const hs = [...pg.children].map(e => e.offsetHeight), out = []; let cur = [], y = 0; pg.innerHTML = '';
  const sum = hs.reduce((a, b) => a + b, 0); if (one && sum > CH && sum < CH * 1.3) { const z = CH / sum * .985; return [{a: A.map(a => ({...a, z})), left: 0}]; } /* صفحة واحدة بتصغير طفيف بدل سطر يتيم */
  const flush = () => { if (cur.length) out.push({a: cur, left: CH - y}); cur = []; y = 0; };
  for (let i = 0; i < A.length; i++) {
    let need = hs[i]; for (let j = i; A[j].keep && j + 1 < A.length && j < i + 4; j++) need += hs[j + 1];
    if (A[i].brk || (y && y + Math.min(need, need > CH ? hs[i] : need) > CH + 14)) flush();
    const z = hs[i] > CH ? CH / hs[i] : 1; cur.push({...A[i], z}); y += hs[i] * z;
  }
  flush(); return out;
}

async function build(k, mode) {
  const C = D.tokens(k.design), tr = mode === 't', O = k.opts, out = [], toc = [];
  await ready(k);
  const prim = (pr, name, bg, ref) => out.push({pr, w: W, h: H, bg, name, ref});
  const flow = async (A, title, o = {}) => { const ps = await paginate(A, C, o.one); ps.forEach((p, i) => out.push({w: W, h: H, flow: p, title, name: title, last: i === ps.length - 1, ...o})); };
  const mark = (t, extra) => toc.push({t, n: out.length + 1, ...extra});
  const label = tr ? 'دليل المدرب' : 'حقيبة المتدرب';
  prim(cover(k, C, label), 'الغلاف');
  /* بطاقة البرنامج */
  const T0 = Kit.total(k), nd = Math.max(1, ...k.units.map(u => u.day)), kv = [['users', 'الفئة المستهدفة', k.audience], ['clock', 'المدة', T0 ? `${Kit.dur(T0)}${nd > 1 ? ` على ${Kit.count(nd, 'يوم', 'يومين', 'أيام', 'يومًا')}` : ''}` : ''], ['layers', 'الوحدات', k.units.length ? Kit.count(k.units.length, 'وحدة واحدة', 'وحدتان', 'وحدات', 'وحدة') : ''], ['gauge', 'المستوى', k.level], ['brief', 'المجال', k.field], ['user', 'المدرب', k.trainer], ['cal', 'التاريخ', k.date], ['pin', 'المكان', k.place]].filter(x => x[2]);
  mark('بطاقة البرنامج');
  await flow([sec('بطاقة البرنامج'), ...(k.goal ? [{h: `<div class="goal"><small>الهدف العام</small>${rich(k.goal)}</div>`}] : []), {h: `<div class="kv">${kv.map(([i, l, v]) => `<div>${D.icon(i, 'currentColor', 24)}<span><small>${l}</small>${esc(v)}</span></div>`).join('')}</div>`}, ...(items(k.objectives).length ? [{h: `<h3>${D.glyph(k.design.art, C.a)}الأهداف التفصيلية</h3><p>في نهاية البرنامج يُتوقّع من المتدرب أن:</p>`, keep: 1, tight: 1}, {h: ul(k, C, items(k.objectives))}] : []), ...(k.prereq ? [{h: `<div class="co info"><span>${D.icon('info', 'currentColor', 24)}</span><div><h4>قبل الحضور</h4><p>${rich(k.prereq)}</p></div></div>`}] : [])], 'بطاقة البرنامج', {one: 1});
  let tocAt = -1; if (O.toc) { tocAt = out.length; out.push(null); }
  if (tr) { mark('قبل أن تبدأ');
    const b = Kit.balance(k), t = T0 || 1, col = {'عرض': [C.p, C.op], 'تطبيق': [C.a, C.oa], 'تقويم': [C.s, C.os]};
    await flow([sec('قبل أن تبدأ', 'هذا الدليل يضم محتوى المتدرب كاملًا، ومعه الخطط الزمنية وملاحظات التنفيذ والإجابات النموذجية.'), {h: `<h3>${D.glyph(k.design.art, C.a)}توزيع وقت البرنامج</h3>`, keep: 1, tight: 1}, {h: `<div class="bar">${Object.keys(b).filter(x => b[x]).map(x => `<span style="width:${100 * b[x] / t}%;background:${col[x][0]};color:${col[x][1]}">${x} ${Math.round(100 * b[x] / t)}%</span>`).join('')}</div>`},
      {h: `<h3>${D.glyph(k.design.art, C.a)}قائمة تجهيز القاعة</h3>`, keep: 1, tight: 1}, {h: `<ul class="ck">${['حقيبة مطبوعة لكل متدرب', 'العرض التقديمي مجرّب على جهاز القاعة', 'ترتيب المقاعد بما يناسب العمل الجماعي', 'كشف الحضور وبطاقات الأسماء', ...new Set(k.units.flatMap(u => u.blocks.map(b => b.tools).filter(Boolean)))].slice(0, 14).map(x => `<li><span>${esc(x)}</span></li>`).join('')}</ul>`},
      {h: note('تظهر ملاحظاتك في إطار متقطّع بهذا الشكل، وهي لا تُطبع في حقيبة المتدرب.')}, {h: note('تظهر الإجابات النموذجية بهذا اللون بعد كل نشاط أو حالة.', 'إجابة نموذجية', 'key', 'key')}], 'قبل أن تبدأ'); }
  if (O.legend && !tr && k.units.length) { const M = {callout: 'فكرة قصيرة تستحق التوقّف', activity: 'عمل تنفّذه بنفسك أو مع مجموعتك', case: 'موقف واقعي تحلّله', quiz: 'أسئلة تختبر فهمك', scale: 'تقيس به مستواك بصدق', check: 'بنود تتأكد من إنجازها', diagram: 'نموذج بصري يلخّص الفكرة', steps: 'إجراء مرتّب للتطبيق'}, used = Object.keys(M).filter(t => k.units.some(u => u.blocks.some(b => b.type === t)));
    if (used.length) { mark('دليل الرموز'); await flow([sec('دليل الرموز', 'علامات تتكرر في الحقيبة، ومعنى كل منها.'), {h: `<div class="kv">${used.map(t => `<div>${D.icon(Kit.B[t].i, 'currentColor', 28)}<span><b>${Kit.B[t].n}</b><small>${M[t]}</small></span></div>`).join('')}</div>`}, {h: `<h3>${D.glyph(k.design.art, C.a)}توقّعاتي من البرنامج</h3>${lines(7)}`}], 'دليل الرموز'); } }
  if (O.timetable && k.units.length) { mark('الجدول الزمني'); const A = [sec('الجدول الزمني')]; for (const d of Kit.timetable(k)) A.push({h: `<h3>${D.glyph(k.design.art, C.a)}${Kit.dayName(d.day)}</h3>`, keep: 1, tight: 1}, {h: `<table><thead><tr><th style="width:130px">الوقت</th><th>الجلسة</th><th style="width:150px">المدة</th></tr></thead><tbody>${d.rows.map(r => r.brk ? `<tr class="brk"><td>${r.from} – ${r.to}</td><td>استراحة</td><td>${Kit.dur(r.min)}</td></tr>` : `<tr><td>${r.from} – ${r.to}</td><td>${esc(r.u.title)}</td><td>${Kit.dur(r.min)}</td></tr>`).join('')}</tbody></table>`}); await flow(A, 'الجدول الزمني'); }
  const examA = (t, s) => [sec(t, s), ...(tr ? [] : [{h: '<div class="two"><div>الاسم<div class="sig"></div></div><div>الدرجة<div class="sig"></div></div></div>'}]), ...atoms({id: 'exam', type: 'quiz', h: '', items: k.exam}, k, C, tr)];
  if (O.exam && k.exam.length) { mark(tr ? 'الاختبار القبلي والبعدي مع الإجابات' : 'الاختبار القبلي'); await flow(examA(tr ? 'الاختبار القبلي والبعدي' : 'الاختبار القبلي', tr ? 'يُوزَّع قبل البدء وبعد الختام. الإجابة الصحيحة مظلّلة.' : 'أجب قبل بدء البرنامج. لا يؤثّر الخطأ هنا في تقييمك.'), 'الاختبار القبلي'); }
  /* الوحدات */
  for (const [i, u] of k.units.entries()) {
    mark(u.title, {u: i, s: u.summary}); prim(opener(k, C, u, i), u.title, '', u.id);
    const A = [];
    if (tr) { let t = Kit.timetable(k).flatMap(d => d.rows).find(r => r.i === i).at;
      A.push(sec('خطة الجلسة'), {h: `<table><thead><tr><th style="width:128px">الوقت</th><th>المحتوى</th><th style="width:96px">الأسلوب</th><th style="width:88px">المدة</th></tr></thead><tbody>${u.blocks.map(b => { const a = t; t += +b.min || 0; return `<tr><td style="white-space:nowrap">${Kit.hm(a)} – ${Kit.hm(t)}</td><td>${esc(b.h || Kit.CALL[b.kind] || Kit.B[b.type].n)}</td><td>${b.type === 'activity' ? 'نشاط ' + Kit.MODE[b.mode] : Kit.B[b.type].n}</td><td>${Kit.dur(b.min)}</td></tr>`; }).join('')}</tbody></table>`}); }
    u.blocks.forEach((b, j) => { const a = atoms(b, k, C, tr); if (tr && j === 0 && a[0]) a[0].brk = u.blocks.length > 7; A.push(...a); });
    if (u.takeaways.length) A.push({h: `<div class="sum"><h3>${D.glyph(k.design.art, C.ap)}خلاصة الوحدة</h3><ul class="pts">${u.takeaways.map(x => `<li>${D.glyph(k.design.art, C.ap, 12)}<span>${rich(x)}</span></li>`).join('')}</ul></div>`, id: u.id});
    if (!A.length) A.push({h: '<p>هذه الوحدة بلا محتوى بعد.</p>'});
    await flow(A, u.title, {fill: O.notes});
  }
  if (!tr) {
    if (O.exam && k.exam.length) { mark('الاختبار البعدي'); await flow(examA('الاختبار البعدي', 'أجب الآن، ثم قارن درجتك بدرجة الاختبار القبلي.'), 'الاختبار البعدي'); }
    if (O.plan) { mark('خطة نقل أثر التدريب'); await flow([sec('خطة نقل أثر التدريب', 'اختر ثلاثة أشياء فقط، والتزم بها خلال ثلاثين يومًا.'), {h: `<table class="plain"><thead><tr>${['ما سأطبّقه', 'متى أبدأ', 'ما أحتاجه', 'كيف أعرف أنني نجحت'].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${`<tr>${'<td style="height:84px"></td>'.repeat(4)}</tr>`.repeat(3)}</tbody></table>`}, {h: `<div class="co"><span>${D.icon('flag', 'currentColor', 24)}</span><div><h4>التزامي</h4><p>أول خطوة سأنفّذها خلال 48 ساعة من انتهاء البرنامج:</p>${lines(2)}</div></div>`}, {h: '<div class="two"><div>الاسم والتوقيع<div class="sig"></div></div><div>زميل يتابعني<div class="sig"></div></div></div>'}, {h: `<h3>${D.glyph(k.design.art, C.a)}مراجعة بعد ثلاثين يومًا</h3><p>ما الذي تغيّر في أدائي؟ وما الذي لم ينجح؟</p>${lines(3)}`}], 'خطة نقل أثر التدريب'); }
    if (O.evalForm) { mark('تقييم البرنامج'); await flow([sec('تقييم البرنامج', 'رأيك يحسّن النسخة القادمة. 1 ضعيف، 5 ممتاز.'), ...atoms({type: 'scale', items: ['وضوح أهداف البرنامج', 'ارتباط المحتوى بعملي', 'تسلسل الوحدات وتنظيمها', 'كفاية الأنشطة والتطبيقات', 'تمكّن المدرب من المادة', 'أسلوب المدرب في التفاعل', 'جودة الحقيبة التدريبية', 'ملاءمة القاعة والوقت']}, k, C), {h: `<p><b class="lnh">أكثر ما أفادني</b></p>${lines(3)}`}, {h: `<p><b class="lnh">ما أقترح تحسينه</b></p>${lines(3)}`}], 'تقييم البرنامج'); }
  } else { mark('كشف الحضور'); await flow([sec('كشف الحضور', k.title), {h: `<table class="plain"><thead><tr><th style="width:44px">م</th><th>الاسم</th><th style="width:150px">جهة العمل</th><th style="width:110px">الهاتف</th><th style="width:110px">التوقيع</th></tr></thead><tbody>${Array.from({length: 17}, (_, i) => `<tr><td>${i + 1}</td><td style="height:42px">${esc(k.names.split('\n').map(s => s.trim()).filter(Boolean)[i] || '')}</td><td></td><td></td><td></td></tr>`).join('')}</tbody></table>`}], 'كشف الحضور'); }
  if (items(k.refs).length) { mark('المراجع'); await flow([sec('المراجع'), ...items(k.refs).map((r, i) => ({h: `<div style="display:flex;gap:12px"><b>${i + 1}.</b><span style="overflow-wrap:anywhere">${esc(r)}</span></div>`, tight: 1}))], 'المراجع'); }
  prim(backCover(k, C), 'الغلاف الخلفي');
  if (tocAt >= 0) { const us = toc.filter(x => x.u != null), ot = toc.filter(x => x.u == null), row = x => `<div class="tocu sm"><span>${esc(x.t)}</span><b>${x.n}</b></div>`, fi = ot.filter(x => !us.length || x.n < us[0].n), la = ot.filter(x => us.length && x.n > us[0].n);
    const A = [sec('المحتويات'), ...(fi.length ? [{h: fi.map(row).join('')}] : []), ...us.map(x => ({h: `<div class="tocu"><i>${x.u + 1}</i><div><strong>${esc(x.t)}</strong><small>${esc(x.s)}</small></div><b>${x.n}</b></div>`, tight: 1})), ...(la.length ? [{h: la.map(row).join('')}] : [])];
    /* الفهرس صفحة واحدة دائمًا كي لا تتغيّر الأرقام: يُصغَّر إن طال */
    const pg = measureHost(C); pg.innerHTML = A.map(a => `<div class="at ${a.tight ? 'tight' : ''}">${a.h}</div>`).join(''); const h = [...pg.children].reduce((n, e) => n + e.offsetHeight, 0); pg.innerHTML = '';
    const z = Math.min(1, CH / h); out[tocAt] = {w: W, h: H, title: 'المحتويات', name: 'المحتويات', flow: {a: A.map(a => ({...a, z})), left: 0}}; }
  return {C, pages: out.map((p, i) => ({...p, html: p.pr ? primPage(p.pr, W, H, C, p.bg, `data-n="${i + 1}"${p.ref ? ` data-b="${p.ref}"` : ''}`) : flowPage(p, i + 1, k, C, label)}))};
}
function flowPage(p, n, k, C, label) {
  const f = p.flow; let extra = '';
  if (p.fill && p.last && f.left > 190) extra = `<div class="at"><h3>${D.glyph(k.design.art, C.a)}${label === 'دليل المدرب' ? 'ملاحظاتي بعد التنفيذ' : 'ملاحظاتي'}</h3>${lines(Math.floor((f.left - 66) / 33))}</div>`;
  return `<section class="pg hs-${C.hs}" data-n="${n}" style="width:${W}px;height:${H}px;${vars(C)}"><div class="hd"><b>${esc(p.title)}</b><span>${esc(k.title)}</span></div><div class="bd">${f.a.map(a => `<div class="at ${a.tight ? 'tight' : ''}"${a.id ? ` data-b="${a.id}"` : ''}${a.z < 1 ? ` style="zoom:${a.z.toFixed(3)};width:${CW / a.z}px"` : ''}>${a.h}</div>`).join('')}${extra}</div><div class="ft"><span>${esc(k.org || label)}</span><b>${n}</b></div></section>`;
}

/* ── الشرائح ── */
function slides(k) {
  const C = D.tokens(k.design), S = [], X = 96, CWs = 1104, Y = 158, Hh = 490, g = (c, s) => D.glyph(k.design.art, c, s);
  const add = (pr, o = {}) => S.push({w: SW, h: SH, bg: '#ffffff', ...o, pr: fit(pr.filter(p => p.k !== 'txt' || p.t), C)});
  const frame = (t, body, o = {}) => add([...artBox(k, C, 0, 0, 40, SH, S.length % 7), V(1180, 64, 30, 30, g(C.a, 30)), T(X, 44, 1068, 72, t, 38, C.px, {b: 1, hf: 1, va: 'm', lh: 1.3}), R(X, 124, CWs, 2, C.line), ...body, T(X + 500, 672, 604, 28, o.u ? `${k.title}  |  ${o.u.title}` : k.title, 14, C.mute), T(X, 672, 90, 28, S.length + 1, 14, C.mute, {al: 'l', b: 1})], {note: o.note, ref: o.ref});
  const chunk = (a, n) => Array.from({length: Math.ceil(a.length / n)}, (_, i) => a.slice(i * n, i * n + n));
  const list = (a, o = {}) => { const n = a.length, h = Math.min(Hh / n, 104); return a.flatMap((t, i) => [o.num ? R(1152, Y + i * h + 4, 48, 48, C.p, C.r) : V(1172, Y + i * h + 15, 22, 22, g(i % 2 ? C.s : C.a, 22)), ...(o.num ? [T(1152, Y + i * h + 6, 48, 44, i + 1, 22, C.op, {b: 1, al: 'c', va: 'm', lh: 1.2})] : []), T(X, Y + i * h, 1040, h - 8, t, 28, C.ink, {lh: 1.5, va: o.num ? 'm' : 't'})]); };
  const grid = (L, fn) => { const n = L.length, cols = n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), gp = 20, w = (CWs - gp * (cols - 1)) / cols, h = Math.min(rows === 1 ? 360 : 400, (Hh - gp * (rows - 1)) / rows); return L.flatMap((x, i) => fn(x, i, X + CWs - w - (i % cols) * (w + gp), Y + Math.floor(i / cols) * (h + gp), w, h)); };
  const tbl = (hd, rs, fc) => { const n = hd.length, w = CWs / n, h = Math.min(74, Hh / (rs.length + 1)); return [...hd.flatMap((t, i) => { const x = X + CWs - (i + 1) * w, f = fc && i ? C.a : C.p; return [R(x, Y, w, h, f), T(x + 14, Y + 3, w - 28, h - 6, t, 22, fc && i ? C.oa : C.op, {b: 1, va: 'm', lh: 1.35})]; }), ...rs.flatMap((r, j) => [R(X, Y + (j + 1) * h, CWs, h, j % 2 ? C.pt : '#ffffff'), ...r.map((t, i) => T(X + CWs - (i + 1) * w + 14, Y + (j + 1) * h + 3, w - 28, h - 6, t, 21, C.ink, {va: 'm', lh: 1.35, b: !i && !fc}))])]; };
  const big = (f, o, kick, t, sub, note, ref) => add([R(0, 0, SW, SH, f), ...artBox(k, C, 0, 0, 200, SH, S.length % 9), T(280, 110, 900, 40, kick, 20, o, {b: 1}), T(280, 160, 900, 400, t, 44, o, {b: 1, hf: 1, va: 'm', lh: 1.6}), T(280, 580, 900, 50, sub, 20, o)], {note, ref});
  const ph = img(k, k.cover), full = ['low', 'full', 'type'].includes(k.design.layout);
  add([...(full ? [R(0, 0, SW, SH, C.p)] : []), ...artBox(k, C, 0, 0, 500, SH, 0, ph), R(1010, 120, 190, 42, C.a, C.r), T(1016, 123, 178, 36, 'برنامج تدريبي', 17, C.oa, {b: 1, al: 'c', va: 'm'}), T(560, 180, 640, 230, k.title, 62, full ? C.op : C.px, {b: 1, hf: 1, lh: 1.3, va: 'm'}), T(560, 420, 640, 80, k.subtitle, 25, full ? C.op : C.mute), T(760, 590, 440, 70, by(k), 18, full ? C.op : C.ink), ...logoBox(k, 570, 580, 160, 80, full)], {name: 'الافتتاح'});
  if (k.goal || items(k.objectives).length) frame('ماذا ستتقن في هذا البرنامج؟', list(items(k.objectives).length ? items(k.objectives).slice(0, 7) : [k.goal], {num: items(k.objectives).length > 1}), {note: k.goal});
  if (k.units.length) chunk(k.units.map((u, i) => [u, i]), 6).forEach(ch => frame('خارطة البرنامج', grid(ch, ([u, i], _, x, y, w, h) => [R(x, y, w, Math.min(h, 230), C.pt, C.r), R(x + w - 74, y + 18, 56, 56, C.p, C.r), T(x + w - 74, y + 20, 56, 52, i + 1, 27, C.op, {b: 1, hf: 1, al: 'c', va: 'm', lh: 1.2}), T(x + 20, y + 22, w - 110, 48, Kit.dur(Kit.mins(u)), 17, C.mute, {va: 'm'}), T(x + 20, y + 86, w - 40, Math.min(h, 230) - 100, u.title, 25, C.px, {b: 1, hf: 1, lh: 1.4})])));
  k.units.forEach((u, i) => {
    add([R(0, 0, SW, SH, C.p), ...artBox(k, C, 0, 0, 520, SH, i + 1, unitPhoto(k, i)), R(440, 120, 160, 160, C.a, C.r), T(440, 124, 160, 152, i + 1, 96, C.oa, {b: 1, hf: 1, al: 'c', va: 'm', lh: 1.15}), T(640, 150, 560, 40, `${Kit.ord(i)}  |  ${Kit.dur(Kit.mins(u))}`, 20, C.op), T(640, 300, 560, 190, u.title, 54, C.op, {b: 1, hf: 1, lh: 1.35, st: 1}), T(640, 500, 560, 120, u.summary, 23, C.op, {lh: 1.65, up: 1})], {note: u.objectives.length ? 'أهداف الوحدة:\n' + u.objectives.join('\n') : '', ref: u.id, name: u.title});
    for (const b of u.blocks) {
      if (b.slide === false || Kit.empty(b)) continue;
      const L = items(b.items), o = {u, ref: b.id, note: [b.note, b.answer && 'إجابة نموذجية:\n' + b.answer].filter(Boolean).join('\n\n')}, t = b.h || Kit.B[b.type].n;
      if (b.type === 'text') { const q = []; let c = ''; for (const p of paras(b.body).flatMap(p => splitLong(p, 330))) { if (c && (c + p).length > 400) { q.push(c); c = ''; } c += (c ? '\n' : '') + p; } if (c) q.push(c); q.forEach(p => frame(t, [T(X, Y + 6, CWs, Hh - 20, p, 29, C.ink, {lh: 1.85})], o)); }
      else if (b.type === 'points') chunk(L, 6).forEach(c => frame(t, list(c), o));
      else if (b.type === 'check') chunk(L, 7).forEach(c => frame(t, c.flatMap((x, j) => { const h = Math.min(68, Hh / c.length); return [{...R(1166, Y + j * h + 10, 32, 32, '#ffffff', Math.min(C.r, 8)), ln: C.p, lw: 3}, T(X, Y + j * h, 1044, h - 6, x, 25, C.ink, {va: 'm'})]; }), o));
      else if (b.type === 'cards') chunk(L, 6).forEach(c => frame(t, grid(c, (x, j, xx, y, w, h) => [R(xx, y, w, h, C.pt, C.r), R(xx, y, w, 7, [C.s, C.a, C.p][j % 3]), T(xx + 24, y + 28, w - 48, Math.min(76, h * .34), x.t, 27, C.px, {b: 1, hf: 1, lh: 1.35}), T(xx + 24, y + 28 + Math.min(82, h * .36), w - 48, h - 46 - Math.min(82, h * .36), x.d, 22, C.ink, {lh: 1.6})]), o));
      else if (b.type === 'steps') chunk(L, 5).forEach((c, ci) => frame(t, [R(X, Y + 50, CWs, 4, C.s), ...c.flatMap((x, j) => { const gp = 18, w = (CWs - gp * (c.length - 1)) / c.length, xx = X + CWs - w - j * (w + gp); return [R(xx + w / 2 - 36, Y + 16, 72, 72, j % 2 ? C.a : C.p, C.r), T(xx + w / 2 - 36, Y + 18, 72, 68, ci * 5 + j + 1, 32, j % 2 ? C.oa : C.op, {b: 1, hf: 1, al: 'c', va: 'm', lh: 1.2}), R(xx, Y + 112, w, 300, C.pt, C.r), T(xx + 14, Y + 130, w - 28, 80, x.t, 25, C.px, {b: 1, al: 'c', va: 'm', lh: 1.35}), T(xx + 16, Y + 220, w - 32, 180, x.d, 22, C.ink, {al: 'c', lh: 1.6})]; })], o));
      else if (b.type === 'diagram') frame(t, diagram({...b, h: b.kind === 'cycle' ? '' : b.h}, CWs, 480, C, 1.5).map(p => ({...p, x: p.x + X, y: p.y + Y})), o);
      else if (b.type === 'compare') chunk(L, 5).forEach(c => frame(t, tbl([b.a, b.b], c.map(x => [x.t, x.d]), 1), o));
      else if (b.type === 'table') { const [hd, ...rs] = b.rows; chunk(rs.filter(r => r.some(c => c.trim())), 6).forEach(c => frame(t, tbl(hd, c), o)); }
      else if (b.type === 'callout') { const f = {quote: C.p, info: C.s, tip: C.a, warn: C.a, story: C.pd}[b.kind]; big(f, D.on(f, C.ink), b.kind === 'quote' ? '' : Kit.CALL[b.kind], b.body, b.kind === 'quote' ? b.h : (b.h !== Kit.CALL[b.kind] ? b.h : ''), o.note, b.id); }
      else if (b.type === 'activity' || b.type === 'case') { const cs = b.type === 'case', st = L.slice(0, 6), th = cs ? 190 : 46, yy = Y + 92 + (b.goal || cs ? th + 12 : 0), h = Math.min(70, (640 - yy) / Math.max(1, st.length));
        add([R(0, 0, SW, 130, cs ? C.sx : C.p), V(1146, 36, 56, 56, D.icon(Kit.B[b.type].i, cs ? '#ffffff' : C.op, 56)), T(360, 20, 764, 34, cs ? 'دراسة حالة' : 'نشاط ' + Kit.MODE[b.mode], 18, cs ? '#ffffff' : C.op), T(360, 50, 764, 62, b.h, 34, cs ? '#ffffff' : C.op, {b: 1, hf: 1, lh: 1.3}), R(96, 32, 210, 66, C.a, C.r), T(100, 36, 202, 58, Kit.dur(b.min), 25, C.oa, {b: 1, al: 'c', va: 'm', lh: 1.3}),
          T(X, Y + 20, CWs, cs ? 240 : 60, cs ? b.body : b.goal && 'الهدف: ' + b.goal, 24, C.ink, {lh: 1.7}), ...st.flatMap((x, j) => { const y = yy + (cs ? 0 : -50) + j * h; return [R(1156, y + 6, 44, 44, C.pt2, 22), T(1156, y + 8, 44, 40, j + 1, 20, C.px, {b: 1, al: 'c', va: 'm', lh: 1.2}), T(X, y, 1044, h - 6, x, 25, C.ink, {va: 'm', lh: 1.45})]; }), T(X, 660, CWs, 34, b.tools && 'الأدوات: ' + b.tools, 18, C.mute)], o); }
      else if (b.type === 'quiz') L.forEach(q => { const mk = a => frame(q.q, grid(q.o.slice(0, 4).filter(Boolean), (x, j, xx, y, w, h) => { const ok = a && j === q.c, f = ok ? C.a : C.pt, hh = Math.min(h, 150), yy = Y + 40 + (y - Y) * (hh + 20) / (h + 20); return [R(xx, yy, w, hh, f, C.r), T(xx + w - 76, yy, 52, hh, LET[j], 32, ok ? C.oa : C.px, {b: 1, al: 'c', va: 'm'}), T(xx + 20, yy + 6, w - 104, hh - 12, x, 25, ok ? C.oa : C.ink, {va: 'm', b: ok})]; }), {...o, note: 'الإجابة: ' + (q.o[q.c] || '')}); mk(0); mk(1); });
      else if (b.type === 'scale') frame(t, list(L.slice(0, 7)), o);
      else if (b.type === 'image' && img(k, b.img)) frame(t, [I(X, Y, CWs, Hh, img(k, b.img))], o);
    }
    if (u.takeaways.length) { const a = u.takeaways.slice(0, 6), h = Math.min(100, 400 / a.length); add([R(0, 0, SW, SH, C.p), ...artBox(k, C, 0, 0, 200, SH, i + 20), T(280, 70, 920, 76, 'خلاصة الوحدة', 40, C.op, {b: 1, hf: 1}), ...a.flatMap((x, j) => [V(1172, 190 + j * h + 12, 26, 26, g(C.ap, 26)), T(280, 190 + j * h, 870, h - 8, x, 28, C.op)])], {note: '', ref: u.id}); }
  });
  add([R(0, 0, SW, SH, C.p), ...artBox(k, C, 0, 0, SW, 230, 50), T(140, 290, 1000, 120, 'شكرًا لكم', 76, C.op, {b: 1, hf: 1, al: 'c', va: 'm', lh: 1.3}), T(140, 430, 1000, 60, 'اختر فكرة واحدة وطبّقها خلال 48 ساعة', 27, C.op, {al: 'c'}), T(140, 560, 1000, 80, by(k), 19, C.op, {al: 'c'})], {name: 'الختام'});
  return {C, pages: S.map((s, i) => ({...s, name: s.name || 'شريحة ' + (i + 1), html: primPage(s.pr, SW, SH, C, s.bg, `data-n="${i + 1}"${s.ref ? ` data-b="${s.ref}"` : ''}`)}))};
}

/* ── الشهادات ── */
function certs(k) {
  const C = D.tokens(k.design), w = H, h = W, N = k.names.split('\n').map(s => s.trim()).filter(Boolean), hrs = Math.max(1, Math.round(Kit.total(k) / 30) / 2), ht = hrs === 1 ? 'ساعة تدريبية واحدة' : hrs === 2 ? 'ساعتين تدريبيتين' : `${hrs} ${hrs >= 3 && hrs <= 10 ? 'ساعات تدريبية' : 'ساعة تدريبية'}`;
  const pages = (N.length ? N : ['.................................']).map((n, i) => { const pr = fit([...artBox(k, C, 0, 0, w, h, 9), R(56, 56, w - 112, h - 112, '#ffffff', C.r), {...R(72, 72, w - 144, h - 144, 'transparent', Math.max(0, C.r - 4)), ln: C.a, lw: 2},
    ...logoBox(k, w / 2 - 75, 92, 150, 70), T(150, img(k, k.logo) ? 168 : 120, w - 300, 90, 'شهادة إتمام', 54, C.px, {b: 1, hf: 1, al: 'c', va: 'm', lh: 1.3}), T(150, 266, w - 300, 36, k.org ? `يشهد ${k.org} بأنّ` : 'نشهد بأنّ', 19, C.mute, {al: 'c'}), T(130, 306, w - 260, 84, n, 48, C.ink, {b: 1, hf: 1, al: 'c', va: 'm', lh: 1.35}), R(w / 2 - 60, 396, 120, 4, C.a),
    T(150, 418, w - 300, 36, 'أتمّ بنجاح متطلّبات البرنامج التدريبي', 19, C.mute, {al: 'c'}), T(140, 456, w - 280, 64, k.title, 31, C.px, {b: 1, hf: 1, al: 'c', va: 'm', lh: 1.35}), T(150, 526, w - 300, 34, `بواقع ${ht}${k.date ? `، بتاريخ ${k.date}` : ''}`, 18, C.ink, {al: 'c'}),
    T(700, 592, 260, 30, 'المدرب', 15, C.mute, {al: 'c'}), T(700, 620, 260, 32, k.trainer, 18, C.ink, {b: 1, al: 'c'}), R(720, 666, 220, 1.5, C.mute), T(163, 592, 260, 30, 'إدارة التدريب', 15, C.mute, {al: 'c'}), T(163, 620, 260, 32, k.org, 18, C.ink, {b: 1, al: 'c'}), R(183, 666, 220, 1.5, C.mute)].filter(p => p.k !== 'txt' || p.t), C); return {pr, w, h, bg: '#fff', name: n, html: primPage(pr, w, h, C, '#fff', `data-n="${i + 1}"`)}; });
  return {C, pages};
}
/* ينتظر خطوط التصميم قبل القياس */
const ready = k => Promise.all([k.design.head, k.design.body].flatMap(f => D.FONTS[f].w.map(w => document.fonts.load(`${w} 20px '${f}'`, 'أبجد 123').catch(() => {}))));
const make = async (k, doc) => { await ready(k); return doc === 's' ? slides(k) : doc === 'c' ? certs(k) : build(k, doc); };
return {make, CSS, vars, esc, rich, paras, items, cover, opener, backCover, diagram, diaH, fit, primHTML, primPage, ready, img, splitLong, W, H, CW, LET};
})();
