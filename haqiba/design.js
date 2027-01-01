/* نظام التصميم: الألوان والخطوط والزخارف وتخطيطات الأغلفة. كل المخرجات تقرأ منه. */
window.Design = (() => {
const hex2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/* mix(a,b,t): t=0 يعطي a و t=1 يعطي b */
const mix = (a, b, t) => { const x = hex2(a), y = hex2(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = h => { const [r, g, b] = hex2(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const on = (bg, ink = '#16181d') => contrast(bg, '#ffffff') >= 4.3 || contrast(bg, '#ffffff') > contrast(bg, ink) ? '#ffffff' : ink;
/* يغمّق اللون حتى يُقرأ على الخلفية المعطاة */
const readable = (c, bg = '#ffffff', min = 4.6) => { let o = c; for (let i = 0; i < 20 && contrast(o, bg) < min; i++) o = mix(o, lum(bg) > .4 ? '#000000' : '#ffffff', .1); return o; };

const FONTS = {
  Alexandria: {ar: 'الإسكندرية', w: [400, 700], file: 'Alexandria'},
  'IBM Plex Sans Arabic': {ar: 'بلكس العربي', w: [400, 700], file: 'IBMPlexSansArabic'},
  Cairo: {ar: 'القاهرة', w: [400, 800], file: 'Cairo'},
  Tajawal: {ar: 'تجوّل', w: [400, 800], file: 'Tajawal'},
  Almarai: {ar: 'المراعي', w: [400, 800], file: 'Almarai'},
  'Noto Kufi Arabic': {ar: 'كوفي نوتو', w: [400, 800], file: 'NotoKufiArabic'},
  'El Messiri': {ar: 'المسيري', w: [400, 700], file: 'ElMessiri'},
  Amiri: {ar: 'الأميري (نسخ كلاسيكي)', w: [400, 700], file: 'Amiri'},
  Rakkas: {ar: 'رقّاص (عناوين فقط)', w: [400], file: 'Rakkas'},
};
const fontUrl = (f, w) => `fonts/${FONTS[f].file}-${w}.ttf`;

const THEMES = [
  {id: 'majlis', name: 'رواق', for: 'برامج القيادة والإدارة', c: ['#1f3a5f', '#4f83a8', '#e2a33b'], head: 'Alexandria', body: 'IBM Plex Sans Arabic', art: 'muqarnas', layout: 'top', r: 6},
  {id: 'zukhruf', name: 'زخرف', for: 'العلوم الإسلامية والتراث', c: ['#0b5d5a', '#c39a4a', '#b3452f'], head: 'El Messiri', body: 'IBM Plex Sans Arabic', art: 'girih', layout: 'low', r: 2},
  {id: 'fusayfsa', name: 'فسيفساء', for: 'المهارات الشخصية والإبداع', c: ['#d1432b', '#f0a07c', '#17606b'], head: 'Cairo', body: 'Cairo', art: 'mosaic', layout: 'top', r: 0},
  {id: 'madar', name: 'مدار', for: 'التقنية والتحوّل الرقمي', c: ['#2c2a72', '#6f7fe0', '#ff7657'], head: 'Alexandria', body: 'Almarai', art: 'orbit', layout: 'low', r: 14},
  {id: 'waha', name: 'واحة', for: 'الصحة والبيئة والمجتمع', c: ['#1d5f46', '#86b66a', '#f0ab2e'], head: 'Almarai', body: 'Almarai', art: 'waves', layout: 'top', r: 16},
  {id: 'hibr', name: 'حبر', for: 'الإعلام والكتابة والتصميم', c: ['#1b1c21', '#9a9ca5', '#e22f35'], head: 'Noto Kufi Arabic', body: 'IBM Plex Sans Arabic', art: 'lines', layout: 'side', r: 0},
  {id: 'mukaab', name: 'مكعّبات', for: 'تعليم الأطفال والمعلمين', c: ['#1558b8', '#41b3e3', '#ffc62e'], head: 'Cairo', body: 'Tajawal', art: 'bauhaus', layout: 'side', r: 10},
  {id: 'rumman', name: 'رمّان', for: 'الأسرة والإرشاد والعلاقات', c: ['#7c1f45', '#d9788d', '#eeb04f'], head: 'El Messiri', body: 'Tajawal', art: 'waves', layout: 'full', r: 18},
  {id: 'qubba', name: 'قبّة', for: 'المؤسسات الرسمية والجامعات', c: ['#3a2f5b', '#a98f5d', '#8d2b3f'], head: 'Amiri', body: 'IBM Plex Sans Arabic', art: 'muqarnas', layout: 'side', r: 3},
  {id: 'marsa', name: 'مرسى', for: 'خدمة العملاء والمبيعات', c: ['#00626e', '#6fc1b8', '#f0604d'], head: 'Tajawal', body: 'Tajawal', art: 'mosaic', layout: 'full', r: 12},
];
const ARTS = {muqarnas: 'مقرنصات', girih: 'نجمة ثمانية', mosaic: 'فسيفساء', bauhaus: 'أشكال هندسية', waves: 'كثبان', orbit: 'مدارات', lines: 'خطوط'};
const LAYOUTS = {top: 'زخرفة في الأعلى', low: 'زخرفة في الأسفل', full: 'زخرفة كاملة ولوحة', side: 'شريط جانبي'};

/* يحوّل إعدادات التصميم إلى مجموعة الألوان المشتقّة */
function tokens(d) {
  const [p, s, a] = d.c, W = '#ffffff';
  const ink = mix(p, '#15171c', .8);
  return {p, s, a, W, ink, mute: mix(ink, W, .36), line: mix(p, W, .8),
    pt: mix(p, W, .92), pt2: mix(p, W, .84), pd: mix(p, '#000000', .28), pl: mix(p, W, .22), st: mix(s, W, .78), at: mix(a, W, .86),
    op: on(p), oa: on(a, ink), os: on(s, ink), ax: readable(a), px: readable(p), sx: readable(s),
    ap: readable(a, p, 3.2), head: d.head, body: d.body, r: d.r, hw: FONTS[d.head].w.at(-1), bw: FONTS[d.body].w.at(-1)};
}

const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const f1 = n => +n.toFixed(1);
let uid = 0;

const ART = {
  /* صفوف عقود مدبّبة متداخلة كالمقرنص */
  muqarnas(w, h, C, R) {
    const n = Math.max(2, Math.round(w / 190)), u = w / n, rh = u * .62, rows = Math.ceil(h / rh) + 2;
    const arch = (x, y, a, b) => `M${f1(x - a)} ${f1(y + b)}V${f1(y + b * .46)}Q${f1(x - a)} ${f1(y + b * .17)} ${f1(x)} ${f1(y)}Q${f1(x + a)} ${f1(y + b * .17)} ${f1(x + a)} ${f1(y + b * .46)}V${f1(y + b)}Z`;
    let o = '';
    for (let j = -1; j < rows; j++) for (let i = -1; i <= n; i++) {
      const x = (i + .5 + (j & 1 ? .5 : 0)) * u, y = j * rh, hot = R() < .16;
      const set = hot ? [C.a, mix(C.a, C.W, .25), C.a, C.pd] : j & 1 ? [C.p, C.pl, C.s, C.pd] : [C.pd, C.p, C.pl, C.s];
      [1, .76, .52, .27].forEach((k, q) => { o += `<path d="${arch(x, y + u * (1 - k) * .55, u / 2 * k, u * 1.25)}" fill="${set[q]}"/>`; });
      o += `<path d="${arch(x, y, u / 2, u * 1.25)}" fill="none" stroke="${C.W}" stroke-opacity=".28" stroke-width="1.4"/>`;
    }
    return o;
  },
  girih(w, h, C, R) {
    const u = w / Math.max(3, Math.round(w / 150)); let o = '';
    const star = (x, y, r, k) => { let s = ''; for (let i = 0; i < 16; i++) { const q = i & 1 ? r * k : r, t = Math.PI / 8 * i; s += `${f1(x + q * Math.cos(t))},${f1(y + q * Math.sin(t))} `; } return s; };
    const q = u / 2, K = .765;
    for (let y = 0; y <= h + u; y += u) for (let x = 0; x <= w + 1; x += u) {
      const hot = R() < .2;
      o += `<polygon points="${star(x, y, q, K)}" fill="${hot ? C.a : C.pd}" stroke="${C.s}" stroke-width="2.2"/><polygon points="${star(x, y, q * .62, K)}" fill="${hot ? mix(C.a, C.W, .2) : C.p}" stroke="${C.s}" stroke-width="1.4"/><polygon points="${star(x, y, q * .3, .55)}" fill="${C.s}"/>`;
      const cx = x + q, cy = y + q, e = q * .33;
      o += `<path d="M${f1(cx)} ${f1(cy - q)}V${f1(cy + q)}M${f1(cx - q)} ${f1(cy)}H${f1(cx + q)}" stroke="${C.s}" stroke-width="1.2" stroke-opacity=".55"/><rect x="${f1(cx - e / 2)}" y="${f1(cy - e / 2)}" width="${f1(e)}" height="${f1(e)}" fill="${C.pl}" stroke="${C.s}" stroke-width="1.6" transform="rotate(45 ${f1(cx)} ${f1(cy)})"/>`;
    }
    return o;
  },
  mosaic(w, h, C, R) { return tiles(w, h, C, R, 110, [0, 0, 0, 1, 1, 2, 3]); },
  bauhaus(w, h, C, R) { return tiles(w, h, C, R, 128, [0, 2, 3, 4, 5, 6, 7]); },
  waves(w, h, C, R) {
    const sky = mix(C.s, C.W, .55), r = Math.min(w, h) * .17; let o = `<rect width="${w}" height="${h}" fill="${sky}"/>`;
    o += `<circle cx="${f1(w * (.2 + R() * .2))}" cy="${f1(h * .27)}" r="${f1(r)}" fill="${C.a}"/>`;
    const n = 7;
    for (let i = 0; i < n; i++) {
      const y = h * (.24 + .62 * i / (n - 1)), A = h * (.05 + R() * .07), ph = R() * 6.3, k = (1 + R() * .9) * Math.PI * 1.5 / w;
      const fn = x => y + A * Math.sin(k * x + ph);
      let d = `M0 ${h}`, d2 = ''; for (let x = 0; x <= w + 8; x += 8) { d += `L${x} ${f1(fn(x))}`; d2 += `${x ? 'L' : 'M'}${x} ${f1(fn(x))}`; }
      o += `<path d="${d}V${h}Z" fill="${i < 3 ? mix(sky, C.p, .25 + .22 * i) : mix(C.p, C.pd, (i - 3) / 3)}"/><path d="${d2}" fill="none" stroke="${C.W}" stroke-opacity=".2" stroke-width="1.5"/>`;
    }
    return o;
  },
  orbit(w, h, C, R) {
    const m = Math.max(w, h), cx = w * .22, cy = h * .72, cols = [C.s, C.pl, C.a, C.pl, C.s, mix(C.s, C.W, .45), C.pl];
    let o = `<rect width="${w}" height="${h}" fill="${C.pd}"/>`;
    for (let i = 9; i > 0; i--) {
      const r = m * .1 * i, th = i % 3 === 0 ? m * .034 : i % 2 ? 2 : m * .014, L = 2 * Math.PI * r, seg = .25 + R() * .5, rot = R() * 360;
      o += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="none" stroke="${C.W}" stroke-opacity=".12" stroke-width="1.2"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="none" stroke="${cols[i % 7]}" stroke-width="${f1(th)}" stroke-dasharray="${f1(L * seg)} ${f1(L)}" stroke-linecap="round" transform="rotate(${f1(rot)} ${f1(cx)} ${f1(cy)})"/>`;
      const t = (rot + 360 * seg + 14) * Math.PI / 180;
      o += `<circle cx="${f1(cx + r * Math.cos(t))}" cy="${f1(cy + r * Math.sin(t))}" r="${f1(m * (.007 + R() * .014))}" fill="${i % 2 ? C.a : C.W}"/>`;
    }
    return o + `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(m * .055)}" fill="${C.a}"/>`;
  },
  lines(w, h, C, R) {
    const m = w + h; let o = `<rect width="${w}" height="${h}" fill="${C.p}"/>`, x = -h;
    while (x < w + 20) { const t = 3 + R() ** 2 * 46, g = 7 + R() * 20, c = R() < .17 ? C.a : R() < .3 ? C.s : R() < .5 ? C.W : C.pl; o += `<polygon points="${f1(x)},${h} ${f1(x + t)},${h} ${f1(x + t + h)},0 ${f1(x + h)},0" fill="${c}"/>`; x += t + g; }
    const r = Math.min(w, h) * .29;
    return o + `<circle cx="${f1(w * .5)}" cy="${f1(h * .5)}" r="${f1(r)}" fill="${C.a}"/><circle cx="${f1(w * .5)}" cy="${f1(h * .5)}" r="${f1(r * .45)}" fill="${C.p}"/>`;
  },
};
function tiles(w, h, C, R, size, kinds) {
  const n = Math.max(2, Math.round(w / size)), u = w / n, m = Math.ceil(h / u - .05), v = h / m, pick = a => a[Math.floor(R() * a.length)];
  const bgs = [C.p, C.p, C.p, C.pd, C.s, mix(C.s, C.W, .62)], fgs = [C.a, C.s, C.pl, C.W, mix(C.s, C.W, .5), C.pd]; let o = '', last;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    let b = pick(bgs), f = pick(fgs), k; do k = pick(kinds); while (k === last && R() < .7); last = k; while (contrast(f, b) < 1.35) f = pick(fgs);
    const rot = pick([0, 90, 180, 270]);
    const s = [`<path d="M0 0H100A100 100 0 0 1 0 100Z" fill="${f}"/>`, `<path d="M0 0H100A100 100 0 0 1 0 100Z" fill="${f}"/><path d="M0 0H50A50 50 0 0 1 0 50Z" fill="${b}"/>`,
      `<path d="M0 50A50 50 0 0 1 100 50Z" fill="${f}"/><path d="M0 100A50 50 0 0 1 100 100Z" fill="${f}"/>`, `<circle cx="50" cy="50" r="33" fill="${f}"/><circle cx="50" cy="50" r="13" fill="${b}"/>`,
      `<path d="M0 0H100L0 100Z" fill="${f}"/>`, `<path d="M0 0H100L50 50ZM0 100H100L50 50Z" fill="${f}"/>`, `<path d="M0 0H20V100H0ZM40 0H60V100H40ZM80 0H100V100H80Z" fill="${f}"/>`, `<path d="M50 8L92 50L50 92L8 50Z" fill="${f}"/>`][k];
    o += `<g transform="translate(${f1(i * u)} ${f1(j * v)}) scale(${(u / 100).toFixed(4)} ${(v / 100).toFixed(4)})"><rect width="101" height="101" fill="${b}"/><g transform="rotate(${rot} 50 50)">${s}</g></g>`;
  }
  return o;
}
/* زخرفة كاملة كعنصر SVG مستقل */
function art(type, w, h, C, seed = 7) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" style="display:block"><rect width="${w}" height="${h}" fill="${C.p}"/>${ART[type](w, h, C, rng(seed * 7919 + w))}</svg>`;
}
const icon = (n, c = 'currentColor', s = 20, sw = 2) => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`;
/* علامة صغيرة من روح الزخرفة تسبق العناوين */
const GLYPH = {muqarnas: 'M2 20V11Q2 5 11 1Q20 5 20 11V20Z', girih: 'M11 0L14.3 3.2H18.8V7.7L22 11L18.8 14.3V18.8H14.3L11 22L7.7 18.8H3.2V14.3L0 11L3.2 7.7V3.2H7.7Z', mosaic: 'M1 1H21A20 20 0 0 1 1 21Z', bauhaus: 'M11 1L21 11L11 21L1 11Z', waves: 'M1 15Q6 5 11 11T21 7V21H1Z', orbit: 'M11 1A10 10 0 1 0 21 11H15A4 4 0 1 1 11 7Z', lines: 'M8 1H21L14 21H1Z'};
const glyph = (t, c, s = 18) => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 22 22"><path d="${GLYPH[t]}" fill="${c}"/></svg>`;

/* يستخرج ثلاثة ألوان من الشعار */
async function fromImage(src) {
  const im = new Image(); im.src = src; await im.decode();
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0, 64, 64);
  const d = g.getImageData(0, 0, 64, 64).data, bins = {};
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; const v = [d[i], d[i + 1], d[i + 2]], mx = Math.max(...v), mn = Math.min(...v); if (mn > 232) continue;
    const k = v.map(x => x >> 5).join(); const b = bins[k] ||= {n: 0, s: [0, 0, 0], w: 0}; b.n++; b.w += .25 + (mx - mn) / 255; v.forEach((x, j) => b.s[j] += x); }
  const L = Object.values(bins).map(b => ({w: b.w, c: toHex(b.s.map(x => x / b.n))})).sort((a, b) => b.w - a.w);
  if (!L.length) return null;
  const dist = (a, b) => Math.hypot(...hex2(a).map((v, i) => v - hex2(b)[i])), out = [L[0].c];
  for (const x of L) if (out.length < 3 && out.every(o => dist(o, x.c) > 90)) out.push(x.c);
  let [p, s, a] = out.slice().sort((x, y) => out.length > 1 ? lum(x) - lum(y) : 0);
  while (contrast(p, '#ffffff') < 5.5) p = mix(p, '#000000', .1);
  return [p, s || mix(p, '#ffffff', .45), a || '#e2a33b'];
}
return {THEMES, FONTS, ARTS, LAYOUTS, tokens, art, icon, glyph, mix, on, readable, contrast, fontUrl, fromImage,
  ofTheme: id => { const t = THEMES.find(t => t.id === id) || THEMES[0]; return {theme: t.id, c: [...t.c], head: t.head, body: t.body, art: t.art, layout: t.layout, r: t.r, seed: 3}; }};
})();
