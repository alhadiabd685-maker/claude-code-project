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
const ARTS = {muqarnas: 'مقرنصات', girih: 'نجمة ثمانية', mosaic: 'فسيفساء', bauhaus: 'أشكال هندسية', waves: 'كثبان', orbit: 'مدارات', lines: 'خطوط', sadu: 'سدو', topo: 'تضاريس', paper: 'ورق مقصوص', huruf: 'حروف من العنوان', rumuz: 'رموز الموضوع'};
const LAYOUTS = {top: 'زخرفة في الأعلى', low: 'زخرفة في الأسفل', full: 'زخرفة كاملة ولوحة', side: 'شريط جانبي', arch: 'نافذة عقد', frame: 'إطار كامل', type: 'عنوان ضخم'};
const HEADS = {glyph: 'علامة صغيرة', band: 'شريط ملوّن', rule: 'خط سفلي', mark: 'تظليل قلم'};
const DENS = {airy: {n: 'مريحة', fs: 16.5, lh: 2, gp: 27}, mid: {n: 'متوازنة', fs: 15.5, lh: 1.85, gp: 20}, dense: {n: 'مكثّفة', fs: 14, lh: 1.68, gp: 13}};
const TONES = {tint: 'مسحة من لونك', duo: 'بلونين', mono: 'أبيض وأسود', natural: 'كما هي'};
const MASKS = {none: 'تملأ المساحة', arch: 'داخل عقد', circle: 'داخل دائرة', star: 'داخل نجمة', strips: 'شرائح متدرّجة'};
/* مجالات البرامج: كلمات تدلّ عليها، والتصميم الأقرب، ورموز تُرسم في الزخرفة */
const TOPICS = [
  [/قرآن|قران|حديث|فقه|إسلام|اسلام|دعو|خطيب|خطاب[ةه]|عقيد|تجويد|ديني|حسيني|تزكي|أخلاق/, 'zukhruf', ['moon', 'book', 'lamp', 'scroll', 'bank', 'star', 'heart', 'pen']],
  [/تقني|رقمي|برمج|حاسوب|ذكاء|بيانات|سيبران|إلكترون|الكترون|تطبيقات/, 'madar', ['cpu', 'code', 'cloud', 'data', 'bot', 'laptop', 'phone', 'shield']],
  [/أطفال|اطفال|طفل|معلم|مدرس|تعليم|تدريس|طلاب|صف|مناهج|تربو/, 'mukaab', ['grad', 'school', 'pencil', 'book', 'apple', 'bag', 'ruler', 'bulb']],
  [/صح[ةي]|طب|تمريض|إسعاف|اسعاف|مريض|دواء|تغذي|غذاء/, 'waha', ['pulse', 'steth', 'pill', 'hospital', 'heart', 'leaf', 'apple', 'care']],
  [/بيئ|زراع|مياه|طاق[ةه]|استدام/, 'waha', ['leaf', 'sprout', 'trees', 'drop', 'sun', 'recycle', 'globe', 'mountain']],
  [/أسر|اسر|زوج|والد|إرشاد|ارشاد|علاق|نفسي|عاطف/, 'rumman', ['heart', 'home', 'care', 'baby', 'chat', 'ear', 'smile', 'brain']],
  [/مبيع|عملاء|خدم[ةه]|تسويق|بيع|متجر|ضياف/, 'marsa', ['shake', 'shop', 'head', 'smile', 'store', 'chart', 'chat', 'star']],
  [/مال|محاسب|ميزاني|استثمار|ادخار|اقتصاد|بنك/, 'qubba', ['coins', 'wallet', 'chart', 'bank', 'calc', 'scale', 'key', 'target']],
  [/قانون|حوكم|امتثال|رقاب|تدقيق|إداري|اداري|رسمي/, 'qubba', ['scale', 'gavel', 'stamp', 'bank', 'shield', 'file', 'search', 'check']],
  [/سلام[ةه]|أمن|امن|حريق|مخاطر|طوارئ/, 'hibr', ['hat', 'shield', 'siren', 'flame', 'warn', 'search', 'check', 'map']],
  [/إعلام|اعلام|صحاف|كتاب[ةه]|تصوير|تصميم|محتوى|مونتاج/, 'hibr', ['camera', 'mega', 'news', 'video', 'pen', 'mic', 'palette', 'eye']],
  [/هندس|صيان|مصنع|إنتاج|انتاج|جود[ةه]|لوجست|نقل/, 'majlis', ['wrench', 'draft', 'factory', 'cog', 'truck', 'gauge', 'check', 'ruler']],
  [/وقت|إنتاجي|انتاجي|أولويات|تنظيم|تخطيط/, 'marsa', ['hour', 'alarm', 'cal', 'target', 'check', 'route', 'flag', 'sun']],
  [/إلقاء|القاء|عرض|تواصل|حوار|تفاوض|إقناع|اقناع/, 'fusayfsa', ['mic', 'chat', 'ear', 'present', 'mega', 'smile', 'users', 'bulb']],
  [/قياد|إدار|ادار|فريق|استراتيج|قرار/, 'majlis', ['crown', 'compass', 'mountain', 'flag', 'users', 'trophy', 'route', 'target']],
];
const ICONS0 = ['target', 'bulb', 'rocket', 'puzzle', 'star', 'compass', 'route', 'sprout'];
const topic = t => { const x = TOPICS.find(x => x[0].test(t || '')); return x ? {theme: x[1], icons: x[2]} : {theme: 'majlis', icons: ICONS0}; };

/* يحوّل إعدادات التصميم إلى مجموعة الألوان المشتقّة */
function tokens(d) {
  const [p, s, a] = d.c, W = '#ffffff';
  const ink = mix(p, '#15171c', .8);
  return {p, s, a, W, ink, mute: mix(ink, W, .36), line: mix(p, W, .8),
    pt: mix(p, W, .92), pt2: mix(p, W, .84), pd: mix(p, '#000000', .28), pl: mix(p, W, .22), st: mix(s, W, .78), at: mix(a, W, .86),
    op: on(p), oa: on(a, ink), os: on(s, ink), ax: readable(a), px: readable(p), sx: readable(s),
    ap: readable(a, p, 3.2), head: d.head, body: d.body, r: d.r, hs: d.hs || 'glyph', den: DENS[d.den] || DENS.mid, icons: d.icons?.length ? d.icons : ICONS0, hw: FONTS[d.head].w.at(-1), bw: FONTS[d.body].w.at(-1)};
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
  /* نسيج السدو: أشرطة أفقية من مثلثات ومعيّنات وأسنان */
  sadu(w, h, C, R) {
    const n = Math.max(1, Math.round(w / 74)), u = w / n, cols = [C.p, C.a, C.pd, C.s, C.W]; let o = '', y = 0, last = -1;
    while (y < h) {
      let k; do k = Math.floor(R() * 5); while (k === last); last = k;
      const f = cols[Math.floor(R() * 4)]; let g; do g = cols[Math.floor(R() * 5)]; while (contrast(f, g) < 1.5);
      const H = [u * .8, u, u * .2, u * .34, u * .5][k]; o += `<rect y="${f1(y)}" width="${w}" height="${f1(H + 1)}" fill="${f}"/>`;
      for (let i = -1; i <= n; i++) { const x = i * u, c = x + u / 2;
        if (k === 0) o += `<path d="M${f1(x)} ${f1(y + H)}L${f1(c)} ${f1(y)}L${f1(x + u)} ${f1(y + H)}Z" fill="${g}"/><path d="M${f1(x + u * .28)} ${f1(y + H)}L${f1(c)} ${f1(y + H * .46)}L${f1(x + u * .72)} ${f1(y + H)}Z" fill="${f}"/>`;
        if (k === 1) o += `<path d="M${f1(c)} ${f1(y + H * .04)}L${f1(x + u * .96)} ${f1(y + H / 2)}L${f1(c)} ${f1(y + H * .96)}L${f1(x + u * .04)} ${f1(y + H / 2)}Z" fill="${g}"/><path d="M${f1(c)} ${f1(y + H * .26)}L${f1(x + u * .74)} ${f1(y + H / 2)}L${f1(c)} ${f1(y + H * .74)}L${f1(x + u * .26)} ${f1(y + H / 2)}Z" fill="${C.a === g ? C.p : C.a}"/>`;
        if (k === 3) o += `<path d="M${f1(x)} ${f1(y)}h${f1(u / 4)}v${f1(H)}h-${f1(u / 4)}ZM${f1(c)} ${f1(y)}h${f1(u / 4)}v${f1(H)}h-${f1(u / 4)}Z" fill="${g}"/>`;
        if (k === 4) o += `<path d="M${f1(x)} ${f1(y)}L${f1(c)} ${f1(y + H * .7)}L${f1(x + u)} ${f1(y)}" fill="none" stroke="${g}" stroke-width="${f1(u * .11)}"/>`; }
      y += H; o += `<rect y="${f1(y - u * .03)}" width="${w}" height="${f1(u * .05)}" fill="${C.W}" fill-opacity=".75"/>`; y += u * .03;
    }
    return o;
  },
  /* خطوط ارتفاع كخرائط التضاريس */
  topo(w, h, C, R) {
    let o = `<rect width="${w}" height="${h}" fill="${C.p}"/>`; const m = Math.max(w, h), N = 13;
    const peaks = [[w * (.12 + R() * .3), h * (.15 + R() * .3)], [w * (.6 + R() * .35), h * (.6 + R() * .3)]];
    for (let i = 0; i < N; i++) peaks.forEach(([cx, cy], q) => { const t = i / (N - 1), r = m * (q ? .62 : .5) * (1 - t) ** 1.15 + m * .022, a = q * 2.1; let d = '';
      for (let j = 0; j <= 72; j++) { const A = j / 72 * Math.PI * 2, rr = r * (1 + .2 * Math.sin(2 * A + a + t * .9) + .11 * Math.sin(3 * A - a + t * 1.6) + .05 * Math.sin(5 * A + a * 2)); d += `${j ? 'L' : 'M'}${f1(cx + rr * Math.cos(A))} ${f1(cy + rr * Math.sin(A))}`; }
      const top = i === N - 1; o += `<path d="${d}Z" fill="${top ? C.a : mix(q ? C.pd : C.p, C.s, t * .85)}" stroke="${i % 4 === 2 ? C.a : C.W}" stroke-opacity="${i % 4 === 2 ? .95 : .38}" stroke-width="${i % 4 === 2 ? 2.4 : 1.2}"/>`; });
    return o;
  },
  /* طبقات ورق مقصوص تحيط بضوء في الوسط */
  paper(w, h, C, R) {
    const N = 6, cx = w * (.42 + R() * .16), cy = h * (.42 + R() * .16); let o = `<rect width="${w}" height="${h}" fill="${mix(C.a, C.W, .25)}"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(Math.min(w, h) * .13)}" fill="${C.W}" fill-opacity=".85"/>`;
    const f = [mix(C.s, C.W, .55), mix(C.s, C.W, .15), mix(C.s, C.p, .4), C.pl, C.p, C.pd];
    for (let i = 0; i < N; i++) { const t = (i + 1) / N, a = R() * 6.3, b = R() * 6.3, e = R() * 6.3, P = [];
      for (let j = 0; j < 90; j++) { const A = j / 90 * Math.PI * 2, k = (.24 + .36 * t) * (1 + .13 * Math.sin(3 * A + a) + .09 * Math.sin(5 * A + b) + .05 * Math.sin(8 * A + e)); P.push(f1(cx + w * k * Math.cos(A)) + ' ' + f1(cy + h * k * Math.sin(A))); }
      const d = `M-20 -20H${w + 20}V${h + 20}H-20ZM${P.join('L')}Z`; [[14, .1], [8, .13], [3, .17]].forEach(([y, q]) => { o += `<path d="${d}" fill-rule="evenodd" fill="#000" fill-opacity="${q}" transform="translate(0 ${y})"/>`; });
      o += `<path d="${d}" fill-rule="evenodd" fill="${f[i]}"/>`; }
    return o;
  },
  /* حروف عنوان البرنامج نفسه، مكبّرة ومقصوصة */
  huruf(w, h, C, R) {
    const L = [...new Set(String(C.word || 'حقيبة').replace(/[^\u0621-\u064Aa-zA-Z]/g, ''))], A = L.length ? L : ['ح'], n = Math.max(1, Math.round(w / 165)), u = w / n, m = Math.ceil(h / u - .05), v = h / m, bg = [C.p, C.pd, C.s, C.p, C.a, mix(C.s, C.W, .72)]; let o = '', q = Math.floor(R() * A.length), lb = -1;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { let b; do b = Math.floor(R() * bg.length); while (b === lb); lb = b; const F = [C.W, C.a, C.p, C.pd, C.s].filter(c => contrast(c, bg[b]) > 2), c = F[Math.floor(R() * F.length)] || on(bg[b]), z = 74 + R() * 62;
      o += `<svg x="${f1(i * u)}" y="${f1(j * v)}" width="${f1(u + .6)}" height="${f1(v + .6)}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><rect width="100" height="100" fill="${bg[b]}"/><text x="${f1(50 + (R() - .5) * 16)}" y="${f1(56 + z * .18)}" font-family="'${C.head}'" font-weight="${C.hw}" font-size="${f1(z)}" text-anchor="middle" fill="${c}" direction="rtl">${A[q++ % A.length]}</text></svg>`; }
    return o;
  },
  /* بلاط من رموز تخصّ موضوع البرنامج */
  rumuz(w, h, C, R) {
    const A = C.icons, n = Math.max(1, Math.round(w / 132)), u = w / n, m = Math.ceil(h / u - .05), v = h / m, bg = [C.p, C.pd, C.s, C.a, C.p, mix(C.s, C.W, .7)]; let o = '', q = Math.floor(R() * A.length), lb = -1;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { let b; do b = Math.floor(R() * bg.length); while (b === lb); lb = b; const g = bg[b], F = [C.W, C.a, C.pd].filter(c => contrast(c, g) > 2.4), c = F[Math.floor(R() * F.length)] || on(g), sh = R(), rot = [0, 90, 180, 270][Math.floor(R() * 4)];
      o += `<g transform="translate(${f1(i * u)} ${f1(j * v)}) scale(${(u / 100).toFixed(4)} ${(v / 100).toFixed(4)})"><rect width="101" height="101" fill="${g}"/>${sh < .3 ? `<path d="M0 0H100A100 100 0 0 1 0 100Z" fill="${mix(g, C.W, .16)}" transform="rotate(${rot} 50 50)"/>` : sh < .5 ? `<circle cx="50" cy="50" r="42" fill="${mix(g, '#000000', .13)}"/>` : ''}<g transform="translate(25 25) scale(2.083)" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[A[q++ % A.length]] || ''}</g></g>`; }
    return o;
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
  /* الأشرطة الضيّقة تُقتطع من رسم أوسع كي تبقى الطبقات مقروءة */
  if (w < 90 && (type === 'paper' || type === 'topo')) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block">${ART[type](420, h, C, rng(seed * 7919 + w))}</svg>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" style="display:block"><rect width="${w}" height="${h}" fill="${C.p}"/>${ART[type](w, h, C, rng(seed * 7919 + w))}</svg>`;
}
/* صورة المستخدم بمعالجة لونية وداخل شكل؛ الزخرفة خلفها حين يكون لها شكل */
function photo(w, h, src, C, {tone = 'tint', mask = 'none', back = ''} = {}) {
  const i = 'p' + ++uid, ch = (a, b) => [0, 1, 2].map(j => `<feFunc${'RGB'[j]} type="table" tableValues="${(hex2(a)[j] / 255).toFixed(3)} ${(hex2(b)[j] / 255).toFixed(3)}"/>`).join(''), gray = '<feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/>';
  const flt = tone === 'duo' ? `<filter id="${i}f" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1">${gray}<feComponentTransfer>${ch(C.pd, mix(C.s, C.W, .72))}</feComponentTransfer></filter>` : tone === 'mono' ? `<filter id="${i}f" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1">${gray}</filter>` : '';
  const S = maskPath(mask, w, h), [x, y, W2, H2] = S ? S.b : [0, 0, w, h];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block"><defs>${flt}${S ? `<clipPath id="${i}c"><path d="${S.d}"/></clipPath>` : ''}</defs>${S ? back + `<path d="${S.d}" fill="${C.W}" stroke="${C.W}" stroke-width="${f1(Math.min(w, h) * .05)}" stroke-linejoin="round"/>` : ''}<g ${S ? `clip-path="url(#${i}c)"` : ''}><image href="${src}" x="${f1(x)}" y="${f1(y)}" width="${f1(W2)}" height="${f1(H2)}" preserveAspectRatio="xMidYMid slice" ${flt ? `filter="url(#${i}f)"` : ''}/>${tone === 'tint' ? `<rect width="${w}" height="${h}" fill="${C.p}" fill-opacity=".3"/>` : ''}</g></svg>`;
}
function maskPath(m, w, h) {
  const cx = w / 2, cy = h / 2, s = Math.min(w, h) * .4;
  if (m === 'circle') return {d: `M${f1(cx - s)} ${f1(cy)}a${f1(s)} ${f1(s)} 0 1 0 ${f1(2 * s)} 0a${f1(s)} ${f1(s)} 0 1 0 -${f1(2 * s)} 0Z`, b: [cx - s, cy - s, 2 * s, 2 * s]};
  if (m === 'star') { const r = s * 1.12; let d = ''; for (let i = 0; i < 16; i++) { const q = i & 1 ? r * .765 : r, t = Math.PI / 8 * i - Math.PI / 2; d += `${i ? 'L' : 'M'}${f1(cx + q * Math.cos(t))} ${f1(cy + q * Math.sin(t))}`; } return {d: d + 'Z', b: [cx - r, cy - r, 2 * r, 2 * r]}; }
  if (m === 'arch') { const H = Math.min(h * .86, w * 1.5), a = Math.min(w * .39, H * .36), y = (h - H) / 2 + h * .01; return {d: `M${f1(cx - a)} ${f1(y + H)}V${f1(y + H * .42)}Q${f1(cx - a)} ${f1(y + H * .15)} ${f1(cx)} ${f1(y)}Q${f1(cx + a)} ${f1(y + H * .15)} ${f1(cx + a)} ${f1(y + H * .42)}V${f1(y + H)}Z`, b: [cx - a, y, 2 * a, H]}; }
  if (m === 'strips') { const n = 5, g = w * .018, a = (w * .84 - g * (n - 1)) / n; let d = ''; for (let i = 0; i < n; i++) { const o = [.13, .05, .1, .03, .15][i] * h; d += `M${f1(w * .08 + i * (a + g))} ${f1(o)}h${f1(a)}v${f1(h * .82)}h-${f1(a)}Z`; } return {d, b: [w * .08, h * .03, w * .84, h * .95]}; }
  return null;
}
const icon = (n, c = 'currentColor', s = 20, sw = 2) => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`;
/* علامة صغيرة من روح الزخرفة تسبق العناوين */
const GLYPH = {muqarnas: 'M2 20V11Q2 5 11 1Q20 5 20 11V20Z', girih: 'M11 0L14.3 3.2H18.8V7.7L22 11L18.8 14.3V18.8H14.3L11 22L7.7 18.8H3.2V14.3L0 11L3.2 7.7V3.2H7.7Z', mosaic: 'M1 1H21A20 20 0 0 1 1 21Z', bauhaus: 'M11 1L21 11L11 21L1 11Z', waves: 'M1 15Q6 5 11 11T21 7V21H1Z', orbit: 'M11 1A10 10 0 1 0 21 11H15A4 4 0 1 1 11 7Z', lines: 'M8 1H21L14 21H1Z', sadu: 'M11 1L21 11L11 21L1 11ZM11 7L7 11L11 15L15 11Z', topo: 'M1 19L8 5L12 12L15 8L21 19Z', paper: 'M4 3Q12 -1 18 4T19 17Q12 23 5 18T4 3Z', huruf: 'M1 3Q11 9 21 3V11Q11 17 1 11ZM8 18H14V22H8Z', rumuz: 'M3 1H19A2 2 0 0 1 21 3V19A2 2 0 0 1 19 21H3A2 2 0 0 1 1 19V3A2 2 0 0 1 3 1Z'};
const glyph = (t, c, s = 18) => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 22 22"><path d="${GLYPH[t]}" fill="${c}" fill-rule="evenodd"/></svg>`;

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
return {HEADS, DENS, TONES, MASKS, ICONS0, topic, photo, lum, THEMES, FONTS, ARTS, LAYOUTS, tokens, art, icon, glyph, mix, on, readable, contrast, fontUrl, fromImage,
  ofTheme: id => { const t = THEMES.find(t => t.id === id) || THEMES[0]; return {theme: t.id, c: [...t.c], head: t.head, body: t.body, art: t.art, layout: t.layout, r: t.r, seed: 3, hs: 'glyph', den: 'mid', tone: 'tint', mask: 'none', icons: []}; }};
})();
