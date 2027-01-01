/* جلسة التصميم: مقابلة بصرية تفهم العمل والذوق، ثم تبني منهما هوية الحقيبة.
   الذوق متجه من أربعة محاور (الحيوية، الحداثة، الثراء، الدفء) يُستنتج من مفاضلات بين أغلفة حقيقية،
   وبه تُرتَّب الألوان والخطوط والزخارف والتخطيطات في الأسئلة التالية. */
window.Studio = (() => {
const D = Design, {esc} = Pages, ic = (n, s = 20) => D.icon(n, 'currentColor', s);
const AX = [['هادئ', 'حيوي'], ['تراثي', 'معاصر'], ['بسيط', 'غني'], ['بارد', 'دافئ']];
const AV = {muqarnas: [0, -.6, .5, 0], girih: [-.2, -1, .8, .1], mosaic: [.7, .4, .6, .2], bauhaus: [.9, .7, .5, .1], waves: [-.7, .1, -.3, .3], orbit: [.2, 1, .1, -.5], lines: [.6, .9, -.2, 0], sadu: [.5, -.8, .8, .6], topo: [-.5, .6, -.3, -.1], paper: [.2, .3, .2, .3], huruf: [.5, .1, .3, .1], rumuz: [.4, .6, .3, .1]};
const LV = {top: [-.1, 0, 0, 0], low: [.1, .3, .1, 0], full: [.6, .1, .8, .1], side: [-.5, .5, -.7, 0], arch: [-.4, -.8, .1, .2], frame: [-.3, -.5, .5, 0], type: [.8, .9, -.5, 0]};
const FV = {Alexandria: [.2, .8, 0, 0], 'IBM Plex Sans Arabic': [-.3, .7, -.5, -.2], Cairo: [.5, .5, .1, .1], Tajawal: [-.1, .6, -.4, .1], Almarai: [-.1, .5, -.3, .1], 'Noto Kufi Arabic': [.2, .2, .2, -.1], 'El Messiri': [0, -.4, .4, .4], Amiri: [-.6, -1, .3, .3], Rakkas: [.9, -.5, .8, .5]};
const BODY = {Alexandria: 'IBM Plex Sans Arabic', 'IBM Plex Sans Arabic': 'IBM Plex Sans Arabic', Cairo: 'Cairo', Tajawal: 'Tajawal', Almarai: 'Almarai', 'Noto Kufi Arabic': 'IBM Plex Sans Arabic', 'El Messiri': 'Almarai', Amiri: 'IBM Plex Sans Arabic', Rakkas: 'Tajawal'};
/* لوحات الألوان: أساسي، مساند، مميّز، ثم موضعها على المحاور */
const PALS = [
  ['ليل وذهب', '#1f3a5f', '#4f83a8', '#e2a33b', [-.3, 0, .2, -.2]], ['زمرد قديم', '#0b5d5a', '#c39a4a', '#b3452f', [-.1, -.8, .6, .2]], ['طين مشرق', '#d1432b', '#f0a07c', '#17606b', [.8, .2, .5, .9]],
  ['بنفسج المجرّة', '#2c2a72', '#6f7fe0', '#ff7657', [.4, .9, .3, -.5]], ['بستان', '#1d5f46', '#86b66a', '#f0ab2e', [.1, .1, .2, .1]], ['حبر وقرمز', '#1b1c21', '#9a9ca5', '#e22f35', [.5, .9, -.6, 0]],
  ['ألعاب', '#1558b8', '#41b3e3', '#ffc62e', [.9, .7, .5, -.3]], ['رمّان', '#7c1f45', '#d9788d', '#eeb04f', [.3, -.2, .6, .8]], ['أرجوان رسمي', '#3a2f5b', '#a98f5d', '#8d2b3f', [-.6, -.7, .4, .1]], ['مرجان البحر', '#00626e', '#6fc1b8', '#f0604d', [.5, .6, .3, -.2]],
  ['قهوة وهيل', '#4a3022', '#b98b5e', '#6f8f4e', [-.5, -.6, .1, .8]], ['وردة الصحراء', '#8c4a3b', '#e0b29a', '#3f6b6a', [-.4, -.2, .1, .8]], ['ثلج وكوبالت', '#153f8a', '#a9c6ea', '#13a3b8', [-.4, .8, -.5, -.9]], ['زيتون', '#4b5320', '#b3b26a', '#c4552d', [-.3, -.4, .2, .5]],
  ['غروب', '#6b2d5c', '#f0836a', '#f7c04a', [.7, .3, .8, .8]], ['رماد ونعناع', '#2f3e46', '#84a98c', '#f2b84b', [-.6, .5, -.4, -.2]], ['عنابي وكريم', '#6a1b2a', '#d8b98a', '#2f5d62', [-.3, -.7, .4, .7]], ['ليمون وفحم', '#23272e', '#7f8b99', '#d3dc3a', [.8, 1, -.3, 0]],
  ['فيروز نيسابور', '#0a6c8c', '#3fb8b0', '#d9a441', [.2, -.6, .6, -.5]], ['خزامى', '#5b4b8a', '#b9a7dd', '#f2a65a', [-.4, .4, .1, 0]], ['مشمش وكحلي', '#22375c', '#f2b28c', '#e8623f', [.3, .5, .2, .5]], ['حنّاء', '#9a3b1b', '#d9a05b', '#1f4e4a', [.2, -.8, .6, 1]],
].map(([n, p, s, a, v]) => ({n, c: [p, s, a], v}));
const hue = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), x = Math.max(r, g, b), m = Math.min(r, g, b), d = x - m; if (d < .1) return 'gray'; const H = (x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; return H < 16 || H >= 335 ? 'red' : H < 46 ? (x < .6 ? 'brown' : 'orange') : H < 70 ? 'yellow' : H < 165 ? 'green' : H < 200 ? 'teal' : H < 250 ? 'blue' : 'violet'; };
const HUES = {red: ['الأحمر والوردي', '#c8324a'], orange: ['البرتقالي', '#e8853a'], yellow: ['الأصفر', '#f2cb3c'], green: ['الأخضر', '#3f8f56'], teal: ['الفيروزي', '#1f9aa0'], blue: ['الأزرق', '#2f62b5'], violet: ['البنفسجي', '#7150a8'], brown: ['البنّي', '#7d5436']};
/* لوحات متناسقة من لون واحد يحبه المستخدم */
function fromColor(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), x = Math.max(r, g, b), m = Math.min(r, g, b), l = (x + m) / 2, d = x - m, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = d ? (x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 210;
  const H = (h, s, l) => { h = (h + 360) % 360; const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  const S = Math.max(.12, Math.min(s, .82)); let p = hex; while (D.contrast(p, '#ffffff') < 5) p = D.mix(p, '#000000', .1);
  return [['أليفة', h + 28, h - 30, .55, .6], ['متقابلة', h + 12, h + 180, .6, .56], ['مثلّثة', h + 120, h + 240, .6, .58], ['معدنية', h, 42, .68, .58], ['ليلية', h + 200, h + 40, .5, .6], ['هادئة', h, h + 160, .72, .5]].map(([n, a, c, la, lc], i) => ({n, c: [i === 4 ? D.mix(p, '#0c1020', .4) : p, H(a, i === 5 ? S * .4 : S * .7, la), H(c, n === 'معدنية' ? .6 : Math.min(.85, S + .15), lc)], v: [0, 0, 0, 0]}));
}
const Q1 = {
  aud: ['متحمّسون للموضوع', 'حضورهم إلزامي', 'خبراء في مجالهم', 'يبدؤون من الصفر', 'خبراتهم متفاوتة'],
  size: ['أقل من 12', 'من 12 إلى 25', 'أكثر من 25'],
  place: [['brief', 'قاعة تدريب', 'نسخ مطبوعة وأنشطة على الطاولات'], ['laptop', 'عن بُعد', 'شاشة مشتركة وغرف نقاش'], ['shuffle', 'مدمج', 'لقاء حضوري ومتابعة رقمية'], ['user', 'تعلّم ذاتي', 'المتدرب وحده مع الحقيبة']],
  change: ['مهارة يؤدّونها بإتقان', 'سلوك يتغيّر في العمل', 'قناعة جديدة', 'نظام أو أداة يستعملونها', 'شهادة أو اختبار يجتازونه'],
  tone: [['رسمي', 'تُعدّ إدارة الأولويات ركيزة أساسية في رفع كفاءة الأداء، وتقوم على تصنيف المهام وفق الأهمية والإلحاح.'], ['ودود', 'كلّنا نبدأ يومنا بقائمة طويلة، وننهيه وهي أطول. تعال نرتّبها معًا، خطوة بعد خطوة.'], ['قصصي', 'في الثامنة صباحًا فتح سالم بريده، فوجد سبعين رسالة. عند الظهر كان قد ردّ عليها كلها، ولم ينجز شيئًا.'], ['مباشر', 'اكتب ثلاث مهام. احذف واحدة. ابدأ بالأصعب الآن.']],
  acts: ['تمثيل أدوار', 'دراسات حالة', 'ألعاب ومنافسات', 'عمل مجموعات', 'تأمّل فردي وكتابة', 'تطبيق على عمل المتدرب نفسه', 'نقاش مفتوح', 'اختبارات قصيرة'],
  proof: ['آيات وأحاديث', 'أبيات وأمثال', 'أرقام وإحصاءات', 'قصص من الواقع', 'نماذج عالمية', 'تجارب عربية ومحلية'],
};
let A, X, root, gen = 0;
const r4 = () => [0, 0, 0, 0], sc = v => -v.reduce((n, x, i) => n + (x - A.w[i]) ** 2, 0), rank = (L, f) => [...L].sort((a, b) => sc(f(b)) - sc(f(a)));
const shuffle = (a, r) => a.map(x => [r(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const near = c => PALS.find(p => p.c.join() === c.join());

/* ── المفاضلة ── */
function pair() {
  const arts = Object.keys(AV), lays = Object.keys(LV), fonts = Object.keys(FV), R = Math.random, at = a => a[Math.floor(R() * a.length)], C = [];
  for (let i = 0; i < 70; i++) { const art = at(arts), layout = at(lays), head = at(fonts), pal = at(PALS); if (A.seen[art] > 1 || A.seen[pal.n] || (A.avoid || []).includes(hue(pal.c[0]))) continue; C.push({d: {...D.ofTheme('majlis'), art, layout, head, body: BODY[head], c: [...pal.c], r: FV[head][1] > .4 ? 12 : 3, seed: 1 + Math.floor(R() * 90), icons: A.d.icons}, n: pal.n, v: AV[art].map((x, j) => .38 * x + .24 * LV[layout][j] + .14 * FV[head][j] + .24 * pal.v[j])}); }
  let best = null, bs = -9; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const a = C[i], b = C[j]; if (a.d.art === b.d.art || a.d.layout === b.d.layout || a.n === b.n) continue; const s = a.v.reduce((n, x, q) => n + A.u[q] * Math.abs(x - b.v[q]), 0) + .5 * (sc(a.v) + sc(b.v)); if (s > bs) { bs = s; best = [a, b]; } }
  return best || [C[0], C[1]];
}
function learn(i) {
  const [a, b] = A.pair, mid = a.v.map((x, j) => (x + b.v[j]) / 2), dif = a.v.map((x, j) => x - b.v[j]);
  if (i < 2) { const s = i ? -1 : 1, e = 1 / (1 + Math.exp(3 * s * dif.reduce((n, x, j) => n + x * A.w[j], 0))); A.w = A.w.map((x, j) => x + s * dif[j] * (.26 + .34 * e)); A.like.push(A.pair[i].d); }
  else A.w = A.w.map((x, j) => x + (i === 2 ? .35 : -.35) * (mid[j] - (i === 2 ? x : 0)));
  A.w = A.w.map(x => Math.max(-1, Math.min(1, x))); A.u = A.u.map((x, j) => Math.max(.15, x - Math.abs(dif[j]) * .45));
  for (const p of A.pair) { A.seen[p.d.art] = (A.seen[p.d.art] || 0) + 1; A.seen[p.n] = 1; }
  A.n++; A.pair = A.n < 6 ? pair() : null; if (!A.pair) settle();
}
/* يملأ كل اختيار لم يُحسم بعد بما يوافق الذوق */
function settle(force) {
  const t = A.touched, d = A.d, ok = PALS.filter(p => !A.avoid.includes(hue(p.c[0])) && !A.avoid.includes(hue(p.c[2])));
  if (!t.c) d.c = [...rank(ok.length ? ok : PALS, p => p.v)[0].c];
  if (!t.art) d.art = A.kind === 'rumuz' || A.kind === 'huruf' ? A.kind : rank(arts(), a => AV[a])[0];
  if (!t.head) { d.head = rank(Object.keys(FV), f => FV[f])[0]; d.body = BODY[d.head]; }
  if (!t.layout) d.layout = rank(Object.keys(LV), l => LV[l])[0];
  if (!t.r) d.r = A.w[1] > .25 ? (A.w[0] > .2 ? 16 : 8) : 2;
  if (!t.hs) d.hs = A.w[0] > .45 ? 'band' : A.w[2] < -.3 ? 'rule' : A.w[1] > .5 && A.w[0] > .1 ? 'mark' : 'glyph';
}
const SCENE = ['waves', 'paper', 'topo'], arts = () => A.kind === 'scene' ? SCENE : Object.keys(AV).filter(a => !['rumuz', 'huruf'].includes(a) && (A.kind !== 'orn' || !SCENE.includes(a)));

/* ── الحقيبة التجريبية للمعاينة ── */
const kit = (d = A.d, full) => Kit.normalize({title: A.title || 'عنوان برنامجك', subtitle: A.sub || (A.audience ? 'إلى ' + A.audience : 'سطر يصف البرنامج'), org: A.org, trainer: A.trainer, logo: A.logo, cover: A.kind === 'photo' ? A.photos[0] : '', photos: A.kind === 'photo' ? A.photos : [], images: A.images, design: d, opts: Object.fromEntries(Object.keys(Kit.OPT).map(k => [k, false])), units: full ? [{...SAMPLE.units[1], title: 'صفحة من الداخل'}] : []});
const cover = async d => { const k = kit(d), C = D.tokens(k.design); await Pages.ready(k); return Pages.primPage(Pages.cover(k, C, 'حقيبة المتدرب'), 794, 1123, C); };
const inner = async (d, n = 3) => { const r = await Pages.make(kit(d, 1), 'm'), f = r.pages.filter(p => p.flow); return (f[n - 2] || f.at(-1)).html; };
const slide = async d => { const r = await Pages.make(kit(d, 1), 's'); return (r.pages.find(p => p.ref && /polygon/.test(p.html)) || r.pages[3] || r.pages[0]).html; };
/* يرسم كل اللوحات المصغّرة في السؤال الحالي */
async function paint() {
  const g = ++gen; for (const e of root.querySelectorAll('[data-v]')) { if (g !== gen) return; const f = V[+e.dataset.v]; if (!f) continue; try { const h = await f.fn(f.d); if (g !== gen) return; X.mount(e, h, f.w || 794); } catch (x) { console.error(x); } await new Promise(r => setTimeout(r)); }
}
let V = []; const view = (d, fn = cover, w = 794, cls = '') => { V.push({d, fn, w}); return `<div class="kp ${cls}" data-v="${V.length - 1}"></div>`; };

/* ── الأسئلة ── */
const chips = (k, L, multi) => `<div class="sq">${L.map(x => `<button data-s="chip" data-k="${k}" data-x="${esc(x)}" ${multi ? 'data-m="1"' : ''} aria-pressed="${multi ? (A[k] || []).includes(x) : A[k] === x}">${esc(x)}</button>`).join('')}</div>`;
const field = (k, l, ph, area) => `<label class="f">${l}${area ? `<textarea id="s-${k}" data-sk="${k}" rows="2" placeholder="${esc(ph)}">${esc(A[k])}</textarea>` : `<input id="s-${k}" data-sk="${k}" maxlength="160" placeholder="${esc(ph)}" value="${esc(A[k])}">`}</label>`;
const opts = (key, L, cls = '', kc = '') => `<div class="so ${cls}">${L.map(([v, n, dd, fn, w, sub]) => `<button data-s="opt" data-k="${key}" data-x="${esc(v)}" aria-pressed="${String(key === 'kind' ? A.kind : key === 'pal' ? A.d.c.join() : A.d[key]) === String(v)}">${view(dd, fn, w, kc)}<b>${esc(n)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`).join('')}</div>`;
const design = () => A.mode !== 'content', content = () => A.mode !== 'redo';
const STEPS = [
  {id: 'again', sec: 'البداية', if: () => A.taste && A.mode !== 'redo', q: 'أحتفظ بهوية حقيبتك السابقة. هل نبني عليها؟', why: 'الهوية الثابتة تجعل حقائبك سلسلة واحدة يعرفها جمهورك.', h: () => `<div class="so two">${[['yes', 'نعم، الهوية نفسها', A.taste.d], ['no', 'لا، أريد هوية جديدة', null]].map(([v, n, d]) => `<button data-s="again" data-x="${v}" aria-pressed="${A.again === v}">${d ? view({...d, icons: A.d.icons}) : `<div class="kp q">${ic('shuffle', 54)}</div>`}<b>${n}</b></button>`).join('')}</div>`},
  {id: 'who', sec: 'العمل', if: content, q: 'من سيجلس أمامك؟', why: 'الملزَم بالحضور يحتاج إلى افتتاح يكسبه، والخبير يضيق بالشرح الأولي.', h: () => field('title', 'موضوع البرنامج', 'إدارة الوقت للمعلمين') + field('audience', 'الفئة المستهدفة', 'معلمو المرحلة الابتدائية') + `<h3>أقرب وصف لهم</h3>` + chips('aud', Q1.aud, 1) + `<h3>عددهم في القاعة</h3>` + chips('size', Q1.size)},
  {id: 'place', sec: 'العمل', if: content, q: 'أين يجري التدريب؟', why: 'يغيّر المكان نوع الأنشطة ومساحات الكتابة وحجم الخط.', h: () => `<div class="sl">${Q1.place.map(([i, n, s]) => `<button data-s="chip" data-k="place" data-x="${n}" aria-pressed="${A.place === n}">${ic(i, 30)}<span><b>${n}</b><small>${s}</small></span></button>`).join('')}</div>`},
  {id: 'change', sec: 'العمل', if: content, q: 'بعد شهر من البرنامج، ما الذي تريد أن تراه مختلفًا؟', why: 'من هذا الجواب تُشتق الأهداف والأنشطة والاختبار.', h: () => field('goal', 'صف موقفًا واحدًا تراه بعينك', 'يخرج المعلم من المدرسة وقد أنهى التصحيح', 1) + `<h3>وهو في الأغلب</h3>` + chips('change', Q1.change, 1)},
  {id: 'tone', sec: 'العمل', if: content, q: 'أي فقرة تشبه صوتك؟', why: 'الفكرة واحدة في الأربع، والأسلوب مختلف. سيُكتب محتوى الحقيبة بالأسلوب الذي تختاره.', h: () => `<div class="sl par">${Q1.tone.map(([n, t]) => `<button data-s="chip" data-k="voice" data-x="${n}" aria-pressed="${A.voice === n}"><span><b>${n}</b>${t}</span></button>`).join('')}</div>`},
  {id: 'acts', sec: 'العمل', if: content, q: 'كيف تحب أن تدير القاعة؟', why: 'اختر ما يناسبك حقًا. لن يُكتب نشاط لا ترتاح إلى تنفيذه.', h: () => chips('acts', Q1.acts, 1) + `<h3>وبماذا تستشهد؟</h3>` + chips('proof', Q1.proof, 1) + `<p class="mut">لا تُكتب آية أو حديث أو رقم من الذاكرة. يُترك مكانها معلَّمًا لتوثّقها بنفسك.</p>`},
  {id: 'tailor', sec: 'العمل', if: () => content() && X.ai, q: 'أسئلة تخصّ موضوعك', why: 'كتبها Claude بعد قراءة إجاباتك السابقة.', enter: tailor, h: () => !A.qs ? `<p class="wait"><i></i>يقرأ Claude إجاباتك ويصوغ الأسئلة…</p>` : !A.qs.length ? `<p>تعذّر تجهيز الأسئلة الآن. تابع، فبقية الجلسة لا تعتمد عليها.</p><button class="b" data-s="retry">أعد المحاولة</button>` : A.qs.map((q, i) => `<h3>${esc(q.q)}</h3><div class="sq">${q.o.map(o => `<button data-s="qa" data-i="${i}" data-x="${esc(o)}" aria-pressed="${(A.qa[i] || []).includes(o)}">${esc(o)}</button>`).join('')}</div>`).join('') + field('more', 'شيء لم أسألك عنه', 'اكتبه هنا', 1)},
  {id: 'duel', sec: 'الذوق', if: design, q: 'أيهما أقرب إلى ذوقك؟', why: 'أجب بأول انطباع. من ست مفاضلات أعرف ما يصعب وصفه بالكلام.', enter: () => { if (!A.pair && A.n < 6) A.pair = pair(); }, h: () => A.pair ? `<p class="cnt">${Kit.count(6 - A.n, 'المفاضلة الأخيرة', 'بقيت مفاضلتان', 'مفاضلات باقية', 'مفاضلة باقية')}</p><div class="so two">${A.pair.map((p, i) => `<button data-s="duel" data-x="${i}" aria-label="${i ? 'الغلاف الثاني' : 'الغلاف الأول'}">${view(p.d)}</button>`).join('')}</div><div class="row"><button class="b" data-s="duel" data-x="2">كلاهما يعجبني</button><button class="b" data-s="duel" data-x="3">لا هذا ولا ذاك</button></div>` : `<p>انتهت المفاضلات. تجد قراءتي لذوقك في السؤال التالي.</p><button class="b" data-s="reduel">${ic('shuffle', 18)}أعد المفاضلات</button>`, auto: () => { A.pair = null; A.n = 6; settle(); }},
  {id: 'read', sec: 'الذوق', if: design, q: 'هكذا قرأت ذوقك. صحّحني إن أخطأت', why: 'حرّك أي مؤشر، وسيتغيّر الغلاف والاقتراحات القادمة معه.', h: () => `<div class="ax">${AX.map(([a, b], i) => `<label><span>${a}</span><input type="range" id="s-ax${i}" min="-1" max="1" step=".1" value="${A.w[i].toFixed(1)}" data-ax="${i}" aria-label="${a} أو ${b}"><span>${b}</span></label>`).join('')}</div>`},
  {id: 'src', sec: 'اللون', if: design, q: 'من أين تأتي ألوانك؟', why: 'إن كان لجهتك شعار فألوانه أولى، وإلا فلونك المفضّل أو اقتراحي.', h: () => `<div class="sl">${[['logo', 'image', 'من شعار الجهة', 'أستخرج الألوان من ملف الشعار'], ['own', 'palette', 'من لون أحبه', 'أبني حوله مجموعة متناسقة'], ['me', 'spark', 'اقترح أنت', 'بحسب ذوقك الذي قرأته']].map(([v, i, n, s]) => `<button data-s="src" data-x="${v}" aria-pressed="${A.src === v}">${ic(i, 30)}<span><b>${n}</b><small>${s}</small></span></button>`).join('')}</div>${A.src === 'logo' ? `<div class="row">${A.images[A.logo]?.data ? `<img class="lg" src="${A.images[A.logo].data}" alt="الشعار">` : ''}<button class="b" data-s="logo">${ic('upload', 18)}${A.logo ? 'غيّر الشعار' : 'ارفع الشعار'}</button></div>` : ''}${A.src === 'own' ? `<label class="f">لونك<input type="color" id="s-own" data-own="1" value="${A.own}"></label>` : ''}<h3>ألوان لا تريد رؤيتها</h3><div class="sq sw2">${Object.entries(HUES).map(([k, [n, c]]) => `<button data-s="avoid" data-x="${k}" aria-pressed="${A.avoid.includes(k)}"><i style="background:${c}"></i>${n}</button>`).join('')}</div>`},
  {id: 'pal', sec: 'اللون', if: design, q: 'أي مجموعة ألوان تراها على غلافك؟', why: 'اللون الأول للمساحات الكبيرة، والثاني يسانده، والثالث لما يجب أن تراه العين أولًا.', h: () => { const L = pals(); return opts('pal', L.map(p => [p.c.join(), p.n, {...A.d, c: p.c}]), 'four') + `<div class="row cs">${['الأساسي', 'المساند', 'المميّز'].map((n, i) => `<label class="f">${n}<input type="color" id="s-c${i}" data-c="${i}" value="${A.d.c[i]}"></label>`).join('')}</div>`; }},
  {id: 'kind', sec: 'الصور', if: design, q: 'ما الذي تراه العين أولًا على الغلاف؟', why: 'كلها تُرسم من عنوانك وألوانك. التطبيق لا يولّد صورًا فوتوغرافية، لكنه يعالج صورك ويؤطّرها.', h: () => opts('kind', [['orn', 'زخرفة', {...A.d, art: rank(Object.keys(AV).filter(a => !SCENE.includes(a) && !['rumuz', 'huruf'].includes(a)), a => AV[a])[0]}, bare], ['scene', 'مشهد مرسوم', {...A.d, art: rank(SCENE, a => AV[a])[0]}, bare], ['rumuz', 'رموز من موضوعك', {...A.d, art: 'rumuz'}, bare], ['huruf', 'حروف عنوانك', {...A.d, art: 'huruf'}, bare]]) + `<button class="b wide" data-s="photo" aria-pressed="${A.kind === 'photo'}">${ic('camera')}صوري الفوتوغرافية</button>`},
  {id: 'art', sec: 'الصور', if: () => design() && ['orn', 'scene'].includes(A.kind), q: () => A.kind === 'scene' ? 'أي مشهد؟' : 'أي زخرفة؟', why: 'رتّبتها من الأقرب إلى ذوقك. وزر التوزيع يعطيك رسمة جديدة من النوع نفسه.', h: () => opts('art', rank(arts(), a => AV[a]).slice(0, 8).map(a => [a, D.ARTS[a], {...A.d, art: a}]), 'four') + `<button class="b" data-s="seed">${ic('shuffle', 18)}توزيع جديد</button>`},
  {id: 'icons', sec: 'الصور', if: () => design() && A.kind === 'rumuz', q: 'أي الرموز تمثّل موضوعك؟', why: 'اخترت لك الأقرب إلى العنوان. أضف أو احذف، من 3 إلى 12 رمزًا.', h: () => `<div class="sg">${[...new Set([...A.d.icons, ...Object.keys(ICONS).filter(i => !UI.has(i))])].map(i => `<button data-s="icon" data-x="${i}" aria-pressed="${A.d.icons.includes(i)}" aria-label="${i}">${ic(i, 26)}</button>`).join('')}</div><button class="b" data-s="seed">${ic('shuffle', 18)}توزيع جديد</button>`},
  {id: 'photos', sec: 'الصور', if: () => design() && A.kind === 'photo', q: 'أرني صورك', why: 'الأولى للغلاف، والبقية تتوالى على فواتح الوحدات. الأفضل صور عريضة، وفيها مساحة خالية.', h: () => `<div class="sp">${A.photos.map((p, i) => `<div><img src="${A.images[p]?.data || ''}" alt="صورة ${i + 1}"><button class="ib" data-s="rmphoto" data-i="${i}" aria-label="حذف الصورة ${i + 1}">${ic('x', 18)}</button>${i ? `<button class="b sm" data-s="first" data-i="${i}">للغلاف</button>` : '<b>الغلاف</b>'}</div>`).join('')}<button class="b" data-s="addphoto" ${A.photos.length > 7 ? 'disabled' : ''}>${ic('plus')}أضف صورًا</button></div>`},
  {id: 'treat', sec: 'الصور', if: () => design() && A.kind === 'photo' && A.photos.length, q: 'كيف نعالج الصور؟', why: 'المعالجة الواحدة تجعل الصور المتفرقة كأنها من جلسة تصوير واحدة.', h: () => opts('tone', Object.entries(D.TONES).map(([k, n]) => [k, n, {...A.d, tone: k}])) },
  {id: 'mask', sec: 'الصور', if: () => design() && A.kind === 'photo' && A.photos.length, q: 'داخل أي شكل؟', why: 'حين يكون للصورة شكل، تظهر الزخرفة خلفها.', h: () => opts('mask', Object.entries(D.MASKS).map(([k, n]) => [k, n, {...A.d, mask: k, ...(['arch', 'frame', 'type'].includes(A.d.layout) ? {layout: 'top'} : {})}]), 'five')},
  {id: 'font', sec: 'الخط', if: design, q: 'بأي خط تسمع عنوانك؟', why: 'الخط نبرة. اقرأ عنوانك في كل واحد منها، واختر ما يشبه صوتك.', h: () => `<div class="sf">${rank(Object.keys(FV), f => FV[f]).map(f => `<button data-s="font" data-x="${f}" aria-pressed="${A.d.head === f}"><span style="font-family:'${f}';font-weight:${D.FONTS[f].w.at(-1)}">${esc(A.title || 'عنوان برنامجك')}</span><small>${D.FONTS[f].ar}</small></button>`).join('')}</div>`},
  {id: 'body', sec: 'الخط', if: design, q: 'وأي خط تقرأ به صفحة كاملة؟', why: 'الجمال هنا يأتي بعد راحة العين.', h: () => `<div class="sl par">${['IBM Plex Sans Arabic', 'Tajawal', 'Almarai', 'Cairo', 'Amiri', 'Noto Kufi Arabic'].map(f => `<button data-s="bodyf" data-x="${f}" aria-pressed="${A.d.body === f}"><span style="font-family:'${f}'"><b style="font-family:var(--f)">${D.FONTS[f].ar}</b>يتذكّر المتدرب ما طبّقه بيده أكثر مما سمعه، ولذلك تبدأ كل وحدة بسؤال وتنتهي بتمرين مدته 15 دقيقة.</span></button>`).join('')}</div>`},
  {id: 'layout', sec: 'التشكيل', if: design, q: 'كيف يتوزّع الغلاف؟', why: 'التوزيع يحدّد من يقود: الصورة أم العنوان.', h: () => opts('layout', rank(Object.keys(LV), l => LV[l]).map(l => [l, D.LAYOUTS[l], {...A.d, layout: l}]), 'four')},
  {id: 'hs', sec: 'التشكيل', if: design, q: 'كيف تظهر العناوين داخل الصفحات؟', why: 'هذا ما يراه المتدرب في كل صفحة، أكثر من الغلاف.', h: () => opts('hs', Object.entries(D.HEADS).map(([k, n]) => [k, n, {...A.d, hs: k}, inner]), '', 'cr') + `<h3>الزوايا</h3><div class="sq cr">${[[0, 'حادّة'], [6, 'ناعمة'], [18, 'مستديرة']].map(([v, n]) => `<button data-s="corner" data-x="${v}" aria-pressed="${v === (A.d.r < 3 ? 0 : A.d.r < 12 ? 6 : 18)}"><i style="border-start-start-radius:${v}px"></i>${n}</button>`).join('')}</div>`},
  {id: 'den', sec: 'التشكيل', if: design, q: 'كم من الهواء تريد في الصفحة؟', why: 'المريحة أسهل قراءة وأكثر ورقًا، والمكثّفة أوفر عند الطباعة.', h: () => opts('den', Object.entries(D.DENS).map(([k, x]) => [k, x.n, {...A.d, den: k}, inner]), 'three', 'cr')},
  {id: 'id', sec: 'الختام', if: content, q: 'باسم من تصدر الحقيبة؟', why: 'تظهر الأسماء على الغلاف والشهادات. ويمكن تركها الآن.', h: () => `<div class="g2">${field('trainer', 'المدرب', 'الاسم كما يظهر على الغلاف')}${field('org', 'الجهة', 'اسم المركز أو المؤسسة')}</div><div class="row">${A.images[A.logo]?.data ? `<img class="lg" src="${A.images[A.logo].data}" alt="الشعار">` : ''}<button class="b" data-s="logo">${ic('upload', 18)}${A.logo ? 'غيّر الشعار' : 'ارفع الشعار'}</button></div>${field('no', 'شيء لا تريد رؤيته في الحقيبة أبدًا', 'مصطلحات أجنبية، أو أمثلة من الشركات', 1)}`},
  {id: 'final', sec: 'الختام', if: () => 1, q: 'ثلاثة اتجاهات من إجاباتك. أيّها حقيبتك؟', why: 'الأول كما وصفت، والثاني يدفعه نحو الجرأة، والثالث يهدّئه.', enter: () => { A.dirs = dirs(); A.pick ??= 0; }, h: () => `<div class="sd">${A.dirs.map((x, i) => `<button data-s="dir" data-x="${i}" aria-pressed="${A.pick === i}"><div>${view(x.d)}<div>${view(x.d, inner)}${view(x.d, slide, 1280, 'wd')}</div></div><b>${x.n}</b><small>${esc(x.s)}</small></button>`).join('')}</div>${content() ? `<details ${A.bo ? 'open' : ''}><summary>الموجز الذي سيعمل عليه ${X.ai ? 'Claude' : 'التطبيق'}</summary><div><textarea id="s-brief" data-sk="brief" rows="8" aria-label="الموجز">${esc(A.brief ||= brief())}</textarea></div></details>` : ''}`},
];
const UI = new Set(['up', 'down', 'trash', 'plus', 'copy', 'undo', 'redo', 'dl', 'back', 'x', 'dots', 'grip', 'upload', 'shuffle', 'table', 'steps', 'cards', 'diagram', 'compare', 'text', 'points', 'quote', 'layers', 'info', 'pair']);
/* غلاف بلا صور، لمقارنة الأنواع بعضها ببعض */
const bare = async d => { const k = kit(d), C = D.tokens(k.design); k.cover = ''; await Pages.ready(k); return Pages.primPage(Pages.cover(k, C, 'حقيبة المتدرب'), 794, 1123, C); };
const pals = () => { const bad = p => A.avoid.includes(hue(p.c[0])) || A.avoid.includes(hue(p.c[2])) || A.avoid.includes(hue(p.c[1])), g = rank(PALS.filter(p => !bad(p)), p => p.v); const L = A.src === 'logo' && A.logoC ? [{n: 'ألوان الشعار', c: A.logoC}, ...fromColor(A.logoC[0]).slice(0, 5)] : A.src === 'own' ? fromColor(A.own) : []; const o = [...L, ...g].slice(0, 8); return o.length ? o : rank(PALS, p => p.v).slice(0, 8); };
const name = d => [near(d.c)?.n && `ألوان ${near(d.c).n}`, A.kind === 'photo' && A.photos.length ? 'صورك' : D.ARTS[d.art], `خط ${D.FONTS[d.head].ar.split(' (')[0]}`].filter(Boolean).join('، ');
function dirs() {
  const d = {...A.d, c: [...A.d.c]}, other = (o, k) => o.find(x => x !== d[k]), W0 = A.w, near2 = w => { A.w = w; const r = {lay: rank(Object.keys(LV), l => LV[l]), art: rank(arts(), a => AV[a]), f: rank(Object.keys(FV), f => FV[f])}; A.w = W0; return r; };
  const b = near2([1, W0[1] + .2, .7, W0[3]]), q = near2([-1, W0[1], -1, W0[3]]), keep = ['rumuz', 'huruf', 'photo'].includes(A.kind), dark = D.contrast(d.c[2], '#ffffff') > 3.4;
  const bold = {...d, c: dark ? [D.readable(d.c[2], '#ffffff', 4.6), d.c[1], d.c[0]] : [D.mix(d.c[0], '#000000', .18), d.c[2], d.c[1]], layout: other(b.lay, 'layout'), art: keep ? d.art : other(b.art, 'art'), hs: 'band', head: other(b.f, 'head') === 'Rakkas' && A.w[1] > 0 ? d.head : other(b.f, 'head')};
  if (D.contrast(bold.c[0], bold.c[2]) < 1.6) bold.c[2] = d.c[1] === bold.c[1] ? '#f2c14e' : d.c[1];
  const calm = {...d, c: [d.c[0], D.mix(d.c[1], '#ffffff', .3), D.mix(d.c[2], d.c[0], .18)], layout: other(q.lay, 'layout'), hs: 'rule', den: 'airy'};
  return [{n: 'كما وصفت', d}, {n: 'أجرأ', d: bold}, {n: 'أهدأ', d: calm}].map(x => ({...x, s: name(x.d) + `، ${D.LAYOUTS[x.d.layout]}`}));
}
/* ما جُمع حتى الآن، يراه صاحبه وهو يجيب */
const known = () => { const L = [A.title && `الموضوع: ${A.title}`, A.audience && `الفئة: ${A.audience}`, ...brief().split('\n').filter(l => l && !/^(أسلوب الكتابة|روح التصميم)/.test(l)), A.voice && `أسلوب الكتابة: ${A.voice}`].filter(Boolean); return `<h3>ما فهمته حتى الآن</h3>${L.length ? `<dl>${L.map(l => { const i = l.search(/:\s/); return `<div><dt>${esc(l.slice(0, i))}</dt><dd>${esc(l.slice(i + 2))}</dd></div>`; }).join('')}</dl>` : '<p class="mut">يمتلئ هذا الموجز مع إجاباتك.</p>'}`; };
function brief() {
  const L = [], p = (l, v) => { v = Array.isArray(v) ? v.join('، ') : v; if (v) L.push(`${l}: ${v}`); };
  p('حال المتدربين', A.aud); p('عددهم', A.size); p('مكان التدريب', A.place); p('التغيير المطلوب بعد شهر', A.goal); p('نوع التغيير', A.change); p('أسلوب الكتابة', A.voice && `${A.voice}، كهذا المثال: «${Q1.tone.find(t => t[0] === A.voice)[1]}»`); p('الأنشطة المفضّلة', A.acts); p('الشواهد المفضّلة', A.proof);
  (A.qs || []).forEach((q, i) => p(q.q, A.qa[i])); p('ملاحظة', A.more); p('ممنوع في الحقيبة', A.no); p('روح التصميم', AX.map(([a, b], i) => Math.abs(A.w[i]) > .3 && (A.w[i] < 0 ? a : b)).filter(Boolean)); return L.join('\n');
}
async function tailor() {
  if (A.qs || A.busy) return; A.busy = 1; const a = A;
  try { const r = await AI.tailor({title: A.title, audience: A.audience, brief: brief()}); a.qs = r.qs; if (r.icons.length >= 4 && !a.touched.icons) a.d.icons = r.icons; if (r.sub) a.sub = r.sub; } catch (e) { a.qs = []; X.toast(AI.msg(e)); }
  a.busy = 0; if (A === a && cur()?.id === 'tailor') draw();
}

/* ── الواجهة ── */
const list = () => STEPS.filter(s => s.if()), cur = () => STEPS.find(s => s.id === A.at);
function go(id) { A.at = id; const s = cur(); s.enter?.(); draw(1); keep(); }
const move = n => { const L = list(), i = L.findIndex(s => s.id === A.at), t = L[Math.max(0, Math.min(L.length - 1, i + n))]; if (t && t.id !== A.at) go(t.id); };
function draw(top) {
  const L = list(), s = cur(), i = L.indexOf(s), secs = [...new Set(L.map(x => x.sec))], fin = s.id === 'final', y = root.querySelector('.sb')?.scrollTop; V = [];
  const f = document.activeElement?.id, v = fin || ['duel', 'again', 'kind'].includes(s.id) ? '' : `${s.sec === 'العمل' && A.mode === 'new' ? `<aside class="se kn" aria-label="ما فهمته حتى الآن">${known()}</aside>` : `<aside class="se" aria-label="المعاينة">${view(A.d)}<div class="se2">${view(A.d, inner)}${view(A.d, slide, 1280, 'wd')}</div></aside>`}`;
  root.innerHTML = `<header class="sh"><button class="ib" data-s="exit" aria-label="إغلاق الجلسة">${ic('x')}</button><nav>${secs.map(x => `<button data-s="sec" data-x="${x}" ${x === s.sec ? 'aria-current="step"' : ''} ${L.findIndex(q => q.sec === x) <= i ? 'class="dn"' : 'disabled'}>${x}</button>`).join('')}</nav><span>${i + 1} من ${L.length}</span></header>
  <div class="stm ${v ? '' : 'one'}"><div class="sb"><div><h2 tabindex="-1">${typeof s.q === 'function' ? s.q() : esc(s.q)}</h2><p class="why">${esc(s.why)}</p>${s.h()}</div></div>${v}</div>
  <footer><button class="b" data-s="back" ${i ? '' : 'disabled'}>السابق</button>${fin ? '' : `<button class="lk" data-s="rest">أكمل الباقي عني</button>`}<span class="grow"></span>${fin ? `<button class="b hot" data-s="done">${ic(content() && X.ai ? 'spark' : 'check')}${A.mode === 'redo' ? 'طبّق التصميم' : X.ai ? 'ألّف حقيبتي' : 'أنشئ حقيبتي'}</button>` : `<button class="b hot" data-s="next">${s.id === 'duel' && A.pair ? 'اختر عني' : 'التالي'}</button>`}</footer>`;
  if (!top && y) root.querySelector('.sb').scrollTop = y; if (top) root.querySelector('h2').focus({preventScroll: true}); else if (f) document.getElementById(f)?.focus({preventScroll: true});
  root.querySelector('[aria-current]')?.scrollIntoView({block: 'nearest', inline: 'center'}); paint();
}
let kt; const keep = () => { clearTimeout(kt); kt = setTimeout(() => A && X.keep(state()), 400); };
const state = () => A && {...A, busy: 0, dirs: null, images: Object.fromEntries(Object.entries(A.images).map(([i, v]) => [i, v.asset ? {asset: v.asset} : v]))};
const refresh = () => { clearTimeout(refresh.t); refresh.t = setTimeout(() => { gen++; paint(); }, 220); };
async function photo(files, logo) { for (const f of files) { try { const id = await X.addImage(f, logo ? 500 : 1500, logo, A); if (logo) { A.logo = id; const c = await D.fromImage(A.images[id].data).catch(() => null); if (c) { A.logoC = c; if (A.at === 'src') { A.d.c = [...c]; A.touched.c = A.touched.any = 1; } } else X.toast('لم أجد في الشعار ألوانًا واضحة.'); } else if (A.photos.length < 8) A.photos.push(id); } catch (e) { X.toast(e.message); } } draw(); keep(); }
const H = {
  next: () => { const s = cur(); if (s.id === 'duel' && A.pair) s.auto(); if (s.id === 'who' && !A.title.trim()) { X.toast('اكتب موضوع البرنامج أولًا.'); return root.querySelector('#s-title').focus(); } move(1); }, back: () => move(-1), sec: e => go(list().find(s => s.sec === e.x).id),
  rest: () => { if (content() && !A.title.trim()) { X.toast('اكتب موضوع البرنامج أولًا.'); return go('who'); } if (design()) { A.pair = null; A.n = 6; settle(); } go('final'); },
  exit: () => { X.keep(state()); root.hidden = true; const r = A.mode === 'redo'; A = null; gen++; X.exit(r); },
  chip: e => { A.brief = ''; if (e.m) { const a = A[e.k] ||= [], i = a.indexOf(e.x); i < 0 ? a.push(e.x) : a.splice(i, 1); } else A[e.k] = A[e.k] === e.x ? '' : e.x; if (e.k === 'place' && !A.touched.den) A.d.den = A.place === 'تعلّم ذاتي' || A.place === 'عن بُعد' ? 'airy' : 'mid'; draw(); },
  qa: e => { A.brief = ''; const a = A.qa[e.i] ||= [], i = a.indexOf(e.x); i < 0 ? a.push(e.x) : a.splice(i, 1); draw(); }, retry: () => { A.qs = null; tailor(); draw(); },
  again: e => { A.again = e.x; if (e.x === 'yes') { A.d = {...A.d, ...structuredClone(A.taste.d), icons: A.d.icons}; A.w = [...A.taste.w]; A.mode = 'content'; A.n = 6; A.kind = ['rumuz', 'huruf'].includes(A.d.art) ? A.d.art : 'orn'; } else A.mode = 'new'; move(1); },
  duel: e => { learn(+e.x); if (A.pair) { draw(); keep(); } else move(1); }, reduel: () => { A.n = 0; A.seen = {}; A.u = [1, 1, 1, 1]; A.like = []; A.touched = {}; A.pair = pair(); draw(); },
  src: e => { A.src = e.x; if (e.x === 'me') { delete A.touched.c; settle(); } if (e.x === 'own') own(); if (e.x === 'logo' && A.logoC) { A.d.c = [...A.logoC]; A.touched.c = 1; } draw(); }, avoid: e => { const i = A.avoid.indexOf(e.x); i < 0 ? A.avoid.push(e.x) : A.avoid.splice(i, 1); settle(); draw(); },
  logo: () => X.pick('image/*', f => photo([f], 1)), addphoto: () => X.pick('image/*', (f, L) => photo([...L]), 1), photo: () => { A.kind = 'photo'; A.touched.any = 1; move(1); }, rmphoto: e => { A.photos.splice(+e.i, 1); draw(); }, first: e => { A.photos.unshift(...A.photos.splice(+e.i, 1)); draw(); },
  opt: e => { if (e.k === 'kind') { A.kind = e.x; delete A.touched.art; settle(); } else if (e.k === 'pal') { A.d.c = e.x.split(','); A.touched.c = 1; } else { A.d[e.k] = e.x; A.touched[e.k] = 1; if (e.k === 'mask' && e.x !== 'none' && ['arch', 'frame', 'type'].includes(A.d.layout)) A.d.layout = 'top'; } A.touched.any = 1; draw(); },
  seed: () => { A.d.seed = 1 + Math.floor(Math.random() * 9999); draw(); }, icon: e => { const a = A.d.icons, i = a.indexOf(e.x); if (i >= 0) { if (a.length < 4) return X.toast('أبقِ ثلاثة رموز على الأقل.'); a.splice(i, 1); } else { if (a.length > 11) return X.toast('يكفي 12 رمزًا. احذف واحدًا لتضيف غيره.'); a.push(e.x); } A.touched.icons = 1; root.querySelector(`[data-s=icon][data-x="${e.x}"]`).setAttribute('aria-pressed', i < 0); refresh(); },
  font: e => { A.d.head = e.x; if (!A.touched.body) A.d.body = BODY[e.x]; A.touched.head = A.touched.any = 1; draw(); }, bodyf: e => { A.d.body = e.x; A.touched.body = 1; draw(); }, corner: e => { A.d.r = +e.x; A.touched.r = 1; draw(); },
  dir: e => { A.pick = +e.x; root.querySelectorAll('[data-s=dir]').forEach((b, i) => b.setAttribute('aria-pressed', i === A.pick)); },
  done: () => { const a = A, d = a.dirs[a.pick].d; X.finish({mode: a.mode === 'redo' ? 'redo' : 'new', design: d, w: a.w, title: a.title.trim(), audience: a.audience, brief: content() ? a.brief : '', trainer: a.trainer, org: a.org, sub: a.sub, logo: a.logo, photos: a.kind === 'photo' ? a.photos : [], images: a.images, kind: a.kind}); },
};
const own = () => { A.d.c = [...fromColor(A.own)[0].c]; A.touched.c = A.touched.any = 1; };
const close = () => { root.hidden = true; A = null; gen++; };
function open(o) {
  X = o; root = document.getElementById('stu'); root.hidden = false; const t = D.topic(o.title || '');
  A = {title: '', audience: '', sub: '', goal: '', voice: '', place: '', size: '', aud: [], change: [], acts: [], proof: [], qa: {}, qs: null, more: '', no: '', trainer: '', org: '', logo: '', photos: [], images: {}, avoid: [], src: 'me', own: '#1f6f8b', kind: 'orn', d: {...D.ofTheme(t.theme), icons: [...t.icons]}, w: r4(), u: [1, 1, 1, 1], n: 0, seen: {}, like: [], touched: {}, mode: 'new', brief: '', ...structuredClone(o.state || {})};
  if (!o.state) { const T = D.THEMES.find(x => x.id === t.theme); A.w = AV[T.art].map((x, i) => .25 * (x + FV[T.head][i])); Object.assign(A, {title: o.title || '', audience: o.audience || '', mode: o.mode || 'new', taste: o.taste || null});
    if (o.kit) { const k = o.kit; Object.assign(A, {title: k.title, audience: k.audience, sub: k.subtitle, org: k.org, trainer: k.trainer, logo: k.logo, images: {...k.images}, photos: [...new Set([k.cover, ...k.photos])].filter(Boolean), d: structuredClone(k.design)}); if (!A.d.icons.length) A.d.icons = [...t.icons]; A.kind = A.photos.length ? 'photo' : ['rumuz', 'huruf'].includes(A.d.art) ? A.d.art : 'orn'; } }
  if (!root.dataset.on) { root.dataset.on = 1;
    root.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b || b.disabled) return; e.stopPropagation(); H[b.dataset.s]?.(b.dataset); keep(); });
    root.addEventListener('input', e => { const t = e.target, d = t.dataset; if (d.sk) { A[d.sk] = t.value; if (d.sk !== 'brief') { A.brief = ''; const e = root.querySelector('.kn'); if (e) e.innerHTML = known(); } if (d.sk === 'title' && !A.touched.icons) A.d.icons = [...D.topic(t.value).icons]; if (['title', 'trainer', 'org', 'audience'].includes(d.sk)) refresh(); } else if (d.ax) { A.w[+d.ax] = +t.value; settle(); refreshAll(); } else if (d.own) { A.own = t.value; own(); refreshAll(); } else if (d.c) { A.d.c = A.d.c.map((c, i) => i === +d.c ? t.value : c); A.touched.c = 1; refreshAll(); } keep(); });
    root.addEventListener('toggle', e => { if (e.target.matches('details')) A.bo = e.target.open; }, true);
    document.addEventListener('keydown', e => { if (root.hidden || !A || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (A.at === 'duel' && A.pair && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); H.duel({x: e.key === 'ArrowRight' ? 0 : 1}); } }); }
  const L = list(); go(L.some(s => s.id === A.at) ? A.at : L[0].id); return A;
}
/* المعاينة الجانبية وحدها تتغيّر أثناء السحب، فيبقى المؤشر في يد المستخدم */
const refreshAll = () => { clearTimeout(refresh.t); refresh.t = setTimeout(() => { V.forEach(v => { if (root.querySelector(`.se [data-v="${V.indexOf(v)}"]`)) v.d = A.d; }); gen++; paint(); }, 160); };
return {open, close, state: () => A && state(), active: () => !!A};
})();
