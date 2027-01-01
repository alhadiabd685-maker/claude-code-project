/* نموذج الحقيبة: أنواع العناصر وحقولها، والإنشاء، والجدول الزمني، وفاحص الجودة. */
window.Kit = (() => {
const id = () => Math.random().toString(36).slice(2, 9);
/* نوع الحقل: t نص سطر، a نص طويل، n رقم، s اختيار، l قائمة نصوص، p قائمة (عنوان+شرح)، q أسئلة، g جدول، i صورة */
const H = ['h', 't', 'العنوان'];
const CALL = {info: 'معلومة', tip: 'نصيحة عملية', warn: 'تنبيه', story: 'من الواقع', quote: 'اقتباس'};
const MODE = {solo: 'فردي', pair: 'ثنائي', group: 'جماعي', open: 'نقاش مفتوح', ice: 'كسر الجمود', role: 'تمثيل أدوار'};
const DIA = {cycle: 'دورة', pyramid: 'هرم', matrix: 'مصفوفة رباعية', funnel: 'قمع', tree: 'تفرّع'};
const B = {
  text: {n: 'فقرة', i: 'text', f: [H, ['body', 'a', 'النص']], m: 'عرض'},
  points: {n: 'نقاط', i: 'points', f: [H, ['items', 'l', 'النقاط']], m: 'عرض'},
  cards: {n: 'بطاقات', i: 'cards', f: [H, ['items', 'p', 'البطاقات']], m: 'عرض'},
  steps: {n: 'خطوات', i: 'steps', f: [H, ['items', 'p', 'الخطوات']], m: 'عرض'},
  diagram: {n: 'مخطّط', i: 'diagram', f: [H, ['kind', 's', 'شكل المخطّط', DIA], ['items', 'p', 'العناصر (2–6)']], m: 'عرض'},
  compare: {n: 'مقارنة', i: 'compare', f: [H, ['a', 't', 'الطرف الأول'], ['b', 't', 'الطرف الثاني'], ['items', 'p', 'الأسطر (الأول ثم الثاني)']], m: 'عرض'},
  table: {n: 'جدول', i: 'table', f: [H, ['rows', 'g', 'الجدول (السطر الأول ترويسة)']], m: 'عرض'},
  callout: {n: 'ومضة', i: 'bulb', f: [['kind', 's', 'النوع', CALL], H, ['body', 'a', 'النص']], m: 'عرض'},
  activity: {n: 'نشاط', i: 'users', f: [H, ['mode', 's', 'طريقة التنفيذ', MODE], ['goal', 't', 'هدف النشاط'], ['items', 'l', 'خطوات التنفيذ'], ['tools', 't', 'الأدوات'], ['lines', 'n', 'أسطر الكتابة للمتدرب'], ['answer', 'a', 'إجابة نموذجية (للمدرب فقط)']], m: 'تطبيق'},
  case: {n: 'دراسة حالة', i: 'brief', f: [H, ['body', 'a', 'نص الحالة'], ['items', 'l', 'أسئلة التحليل'], ['lines', 'n', 'أسطر الكتابة لكل سؤال'], ['answer', 'a', 'إجابة نموذجية (للمدرب فقط)']], m: 'تطبيق'},
  quiz: {n: 'أسئلة اختيار', i: 'quiz', f: [H, ['items', 'q', 'الأسئلة']], m: 'تقويم'},
  scale: {n: 'تقييم ذاتي', i: 'gauge', f: [H, ['body', 't', 'تعليمات المقياس'], ['items', 'l', 'العبارات']], m: 'تقويم'},
  check: {n: 'قائمة تحقّق', i: 'check', f: [H, ['items', 'l', 'البنود']], m: 'تقويم'},
  image: {n: 'صورة', i: 'image', f: [['img', 'i', 'الصورة'], ['h', 't', 'التعليق تحت الصورة']], m: 'عرض'},
};
const MIN = {text: 8, points: 8, cards: 10, steps: 10, diagram: 10, compare: 8, table: 8, callout: 3, activity: 20, case: 25, quiz: 10, scale: 8, check: 5, image: 3};
const blank = type => {
  const b = {id: id(), type, h: '', min: MIN[type], note: '', slide: type !== 'scale'};
  for (const [k, t, , o] of B[type].f) if (k !== 'h') b[k] = t === 'l' ? ['', ''] : t === 'p' ? [{t: '', d: ''}, {t: '', d: ''}, {t: '', d: ''}] : t === 'q' ? [{q: '', o: ['', '', '', ''], c: 0}] : t === 'g' ? [['', ''], ['', ''], ['', '']] : t === 's' ? Object.keys(o)[0] : t === 'n' ? (type === 'case' ? 3 : 5) : '';
  return b;
};
const str = (v, n = 4000) => (v == null ? '' : typeof v === 'object' ? '' : String(v)).trim().slice(0, n);
const arr = v => Array.isArray(v) ? v : [];
/* يقبل أي كائن (من Claude أو من ملف) ويعيد عنصرًا سليم البنية أو null */
function clean(x) {
  if (!x || !B[x.type]) return null;
  const b = blank(x.type);
  b.h = str(x.h, 200); b.note = str(x.note, 1500); if (+x.min >= 0) b.min = Math.min(240, Math.round(+x.min)); if (x.slide === false) b.slide = false;
  if (x.id) b.id = str(x.id, 20).replace(/\W/g, '') || b.id;
  for (const [k, t, , o] of B[x.type].f) {
    const v = x[k]; if (k === 'h') continue;
    if (t === 't' || t === 'a') b[k] = str(v);
    else if (t === 'i') b[k] = str(v, 40).replace(/\W/g, '');
    else if (t === 'n') b[k] = Math.max(0, Math.min(24, Math.round(+v || 0)));
    else if (t === 's') b[k] = o[v] ? v : Object.keys(o)[0];
    else if (t === 'l') b[k] = arr(v).map(s => str(s?.t ?? s, 800));
    else if (t === 'p') b[k] = arr(v).map(s => typeof s === 'string' ? {t: str(s), d: ''} : {t: str(s?.t, 300), d: str(s?.d, 1200)});
    else if (t === 'q') b[k] = arr(v).map(q => ({q: str(q?.q, 600), o: arr(q?.o).slice(0, 5).map(s => str(s, 300)), c: Math.max(0, Math.min(4, Math.round(+q?.c || 0)))})).filter(q => q.q || q.o.length);
    else if (t === 'g') { const r = arr(v).map(r => arr(Array.isArray(r) ? r : r?.c).map(s => str(s, 600))), n = Math.min(6, Math.max(1, ...r.map(r => r.length))); b[k] = r.map(r => Array.from({length: n}, (_, i) => r[i] || '')); }
  }
  return b;
}
const cleanUnit = (u, i = 0) => ({id: str(u?.id, 20).replace(/\W/g, '') || id(), day: Math.max(1, Math.min(30, Math.round(+u?.day || 1))), title: str(u?.title, 160) || 'وحدة ' + (i + 1), summary: str(u?.summary, 600), objectives: arr(u?.objectives).map(s => str(s, 300)).filter(Boolean), takeaways: arr(u?.takeaways).map(s => str(s, 300)).filter(Boolean), blocks: arr(u?.blocks).map(clean).filter(Boolean)});
const OPT = {toc: 'الفهرس', legend: 'دليل الرموز', timetable: 'الجدول الزمني', exam: 'الاختباران القبلي والبعدي', plan: 'خطة نقل أثر التدريب', evalForm: 'استمارة تقييم البرنامج', notes: 'مساحات ملاحظات عند نهاية الوحدات'};
function normalize(k) {
  const o = {v: 1, id: str(k?.id, 30).replace(/\W/g, '') || id() + id(), title: str(k?.title, 160) || 'حقيبة بلا عنوان'};
  for (const f of ['subtitle', 'field', 'org', 'trainer', 'audience', 'level', 'goal', 'prereq', 'date', 'place', 'names']) o[f] = str(k?.[f], f === 'names' ? 20000 : 800);
  o.start = /^\d\d:\d\d$/.test(k?.start) ? k.start : '09:00'; o.breakMin = Number.isFinite(+k?.breakMin) ? Math.max(0, Math.min(120, +k.breakMin)) : 15;
  o.objectives = arr(k?.objectives).map(s => str(s, 300)); o.refs = arr(k?.refs).map(s => str(s, 500));
  o.exam = clean({type: 'quiz', items: k?.exam}).items; if (!arr(k?.exam).length) o.exam = [];
  o.logo = str(k?.logo, 40).replace(/\W/g, ''); o.cover = str(k?.cover, 40).replace(/\W/g, '');
  const d = k?.design || {}, base = Design.ofTheme(d.theme);
  o.design = {...base, c: [0, 1, 2].map(i => /^#[0-9a-f]{6}$/i.test(d.c?.[i]) ? d.c[i].toLowerCase() : base.c[i]), head: Design.FONTS[d.head] ? d.head : base.head, body: Design.FONTS[d.body] ? d.body : base.body, art: Design.ARTS[d.art] ? d.art : base.art, layout: Design.LAYOUTS[d.layout] ? d.layout : base.layout, r: d.r != null && Number.isFinite(+d.r) ? Math.max(0, Math.min(24, +d.r)) : base.r, seed: Math.round(+d.seed) || 3, hs: Design.HEADS[d.hs] ? d.hs : 'glyph', den: Design.DENS[d.den] ? d.den : 'mid', tone: Design.TONES[d.tone] ? d.tone : 'tint', mask: Design.MASKS[d.mask] ? d.mask : 'none', icons: arr(d.icons).filter(i => typeof i === 'string' && Object.hasOwn(ICONS, i)).slice(0, 12)};
  o.brief = str(k?.brief, 12000); o.photos = arr(k?.photos).map(i => str(i, 40).replace(/\W/g, '')).filter(Boolean).slice(0, 12);
  o.opts = {}; for (const f in OPT) o.opts[f] = k?.opts?.[f] !== false;
  o.units = arr(k?.units).map(cleanUnit);
  /* سجلّ الصور: المعرّف المحلي ← معرّف الملف المرفوع أو البيانات نفسها */
  o.images = {}; for (const i in k?.images || {}) { const v = k.images[i]; if (/^\w+$/.test(i) && v) o.images[i] = {asset: str(v.asset, 64).replace(/\W/g, ''), data: /^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(v.data || '') ? v.data : ''}; }
  o.sample = !!k?.sample; o.updated = +k?.updated || Date.now();
  return o;
}
const mins = u => u.blocks.reduce((n, b) => n + (+b.min || 0), 0);
const hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const dur = m => { const h = Math.floor(m / 60), r = m % 60, H = h === 1 ? 'ساعة' : h === 2 ? 'ساعتان' : h <= 10 ? h + ' ساعات' : h + ' ساعة', M = r === 1 ? 'دقيقة' : r === 2 ? 'دقيقتان' : r <= 10 ? r + ' دقائق' : r + ' دقيقة'; return !m ? '—' : !h ? M : !r ? H : `${H} و${M}`; };
const count = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`;
const ORD = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'];
const ORDM = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
const ord = i => 'الوحدة ' + (ORD[i] || i + 1), dayName = d => 'اليوم ' + (ORDM[d - 1] || d);
/* الجدول: لكل يوم جلساته وأوقاتها، مع استراحة بين الوحدات */
function timetable(k) {
  const days = {}; k.units.forEach((u, i) => (days[u.day] ||= []).push({u, i}));
  return Object.keys(days).map(Number).sort((a, b) => a - b).map(d => {
    let t = k.start.split(':').reduce((h, m) => +h * 60 + +m, 0); const rows = [], L = days[d];
    L.forEach(({u, i}, j) => { const m = mins(u); rows.push({u, i, from: hm(t), to: hm(t + m), at: t, min: m}); t += m; if (j < L.length - 1 && k.breakMin) { rows.push({brk: 1, from: hm(t), to: hm(t + k.breakMin), min: k.breakMin}); t += k.breakMin; } });
    return {day: d, rows, total: rows.reduce((n, r) => n + (r.brk ? 0 : r.min), 0)};
  });
}
const total = k => k.units.reduce((n, u) => n + mins(u), 0);
function balance(k) { const o = {'عرض': 0, 'تطبيق': 0, 'تقويم': 0}; k.units.forEach(u => u.blocks.forEach(b => o[B[b.type].m] += +b.min || 0)); return o; }

/* أفعال لا تُقاس في صياغة الأهداف */
const VAGUE = /^(أن )?(ي|ت)(عرف|فهم|درك|علم|تعلم|تعرف|ستوعب|لم|طلع|هتم|قدر|ؤمن|شعر|عي)(\s|$)/;
const empty = b => { const v = B[b.type].f.filter(f => !['s', 'n'].includes(f[1]) && f[0] !== 'answer' && f[0] !== 'tools' && f[0] !== 'goal').map(f => b[f[0]]); return v.every(x => !x || (Array.isArray(x) && !x.some(y => typeof y === 'string' ? y.trim() : Array.isArray(y) ? y.some(z => z.trim()) : (y.t || y.q || '').trim()))); };
/* فاحص الجودة: كل بند {ok, t, d, go, w}؛ go يدلّ على موضع الإصلاح */
function audit(k) {
  const R = [], add = (ok, w, t, d, go) => R.push({ok, w, t, d, go}), objs = k.objectives.filter(Boolean);
  add(k.goal.length > 20, 5, 'هدف عام واضح', 'اكتب جملة تصف ما يتغيّر في أداء المتدرب بعد البرنامج.', 'info');
  add(objs.length >= 3 && objs.length <= 8, 6, 'من 3 إلى 8 أهداف تفصيلية', `عدد الأهداف الحالي ${objs.length}.`, 'info');
  const vague = [...objs, ...k.units.flatMap(u => u.objectives)].filter(s => VAGUE.test(s.trim()));
  add(!vague.length, 10, 'أهداف قابلة للقياس', vague.length ? `استبدل الفعل بفعل يُلاحظ أداؤه (يطبّق، يصمّم، يميّز، يحلّل): «${vague[0]}»${vague.length > 1 ? ` و${vague.length - 1} غيره` : ''}` : '', 'info');
  add(!!k.audience, 4, 'الفئة المستهدفة محدّدة', 'حدّد من سيحضر، فهذا يضبط الأمثلة ومستوى اللغة.', 'info');
  add(k.units.length > 0, 8, 'توجد وحدات تدريبية', 'أضف وحدة واحدة على الأقل.', 'content');
  for (const u of k.units) {
    if (!u.objectives.length) add(false, 3, `أهداف «${u.title}»`, 'الوحدة بلا أهداف خاصة بها.', u.id);
    const act = u.blocks.some(b => ['activity', 'case'].includes(b.type));
    if (!act) add(false, 6, `تطبيق في «${u.title}»`, 'لا يوجد نشاط ولا دراسة حالة. التدريب بلا ممارسة محاضرة.', u.id);
    let run = 0, worst = 0; u.blocks.forEach(b => { run = B[b.type].m === 'عرض' ? run + (+b.min || 0) : 0; worst = Math.max(worst, run); });
    if (worst > 25) add(false, 4, `إيقاع «${u.title}»`, `${dur(worst)} من العرض المتواصل. اقطعه بسؤال أو نشاط قبل الدقيقة 25.`, u.id);
    const e = u.blocks.find(empty); if (e) add(false, 4, `عنصر فارغ في «${u.title}»`, `«${B[e.type].n}» بلا محتوى.`, e.id);
    const noAns = u.blocks.find(b => ['activity', 'case'].includes(b.type) && b.mode !== 'ice' && !b.answer); if (noAns) add(false, 2, `إجابة نموذجية في «${u.title}»`, `«${noAns.h || B[noAns.type].n}» بلا إجابة يستعين بها المدرب.`, noAns.id);
  }
  if (k.units.length) {
    add(k.units.every(u => u.blocks.some(b => ['activity', 'case'].includes(b.type))), 10, 'كل وحدة فيها تطبيق', '', 'content');
    const b = balance(k), T = total(k) || 1, pr = Math.round(100 * (b['تطبيق'] + b['تقويم']) / T);
    add(pr >= 40, 10, 'نصيب المتدرب من الوقت 40% فأكثر', `التطبيق والتقويم الآن ${pr}% من الوقت.`, 'content');
    for (const d of timetable(k)) if (d.total > 390 || d.total < 60) add(false, 4, `مدة ${dayName(d.day)}`, d.total > 390 ? `${dur(d.total)} من التدريب الصافي أطول من طاقة المتدربين.` : `${dur(d.total)} فقط. راجع أزمنة العناصر.`, 'content');
  }
  add(k.exam.length >= 5, 7, 'اختبار قبلي/بعدي من 5 أسئلة فأكثر', `عدد الأسئلة ${k.exam.length}. به تقيس ما أضافه البرنامج.`, 'exam');
  add(k.refs.filter(Boolean).length > 0, 5, 'مراجع موثّقة', 'أضف المصادر التي بُني عليها المحتوى.', 'refs');
  add(!!k.org || !!k.trainer, 3, 'الجهة أو المدرب', 'يظهران على الغلاف والشهادات.', 'info');
  const C = Design.tokens(k.design); add(Design.contrast(C.p, '#ffffff') >= 4.5, 5, 'اللون الأساسي مقروء على الأبيض', 'اختر درجة أغمق للون الأساسي.', 'design');
  const w = R.reduce((n, r) => n + r.w, 0), g = R.reduce((n, r) => n + (r.ok ? r.w : 0), 0);
  return {score: Math.round(100 * g / w), items: R.sort((a, b) => a.ok - b.ok || b.w - a.w)};
}

/* هيكل فارغ موجَّه: كل وحدة بتسلسل تمهيد ← معرفة ← تطبيق ← تقويم */
function skeleton(f) {
  const n = Math.max(1, Math.min(20, +f.units || 4)), days = Math.max(1, Math.min(10, +f.days || 1)), per = Math.max(40, Math.round((+f.hours || 4) * days * 60 / n));
  const units = Array.from({length: n}, (_, i) => {
    const mk = (type, share, o) => ({...blank(type), ...o, min: Math.max(5, Math.round(per * share / 5) * 5)});
    return {id: id(), day: Math.floor(i * days / n) + 1, title: f.titles?.[i] || 'عنوان ' + ord(i), summary: '', objectives: [], takeaways: [], blocks: [
      mk('activity', .1, {h: i ? 'سؤال افتتاحي' : 'تعارف وكسر جمود', mode: i ? 'open' : 'ice', lines: 0}), mk('text', .12, {h: 'المفهوم الأساسي'}), mk('diagram', .12, {h: 'النموذج'}), mk('steps', .14, {h: 'خطوات التطبيق'}), mk('activity', .24, {h: 'تطبيق جماعي', mode: 'group'}), mk('case', .2, {h: 'حالة للتحليل'}), mk('check', .08, {h: 'تحقّق من إتقانك'})]};
  });
  return normalize({title: f.title, audience: f.audience, level: f.level, field: f.field, org: f.org, trainer: f.trainer, design: f.design, brief: f.brief, units});
}
return {B, CALL, MODE, DIA, OPT, id, blank, clean, cleanUnit, normalize, mins, dur, hm, count, ord, dayName, timetable, total, balance, audit, skeleton, empty};
})();
