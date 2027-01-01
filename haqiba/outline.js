/* الخارطة: هيكل البرنامج قبل التأليف. منها تُبنى الحقيبة الكاملة، أو تُصدَّر وحدها هيكليةً إلى Gamma وWord. */
window.Outline = (() => {
const KIND = {talk: ['شرح', '#7fa8b0'], act: ['نشاط', '#ff7557'], disc: ['نقاش', '#f2c14e'], case: ['دراسة حالة', '#b59be0'], check: ['تقويم', '#7fcf9b']};
/* الملف المطلوب: أيقونته، ووصفه، واسم وحدته، والدقائق التي تقابلها */
const FILE = {
  'عرض تقديمي': ['present', 'شرائح تعرضها أمام المتدربين', ['شريحة', 'شريحتان', 'شرائح', 'شريحة'], 6, 'نقاط قليلة الكلمات تُقرأ من بعيد، وفكرة واحدة في الشريحة'],
  'حقيبة المتدرب': ['book', 'كتيّب يقرؤه المتدرب ويكتب فيه', ['صفحة', 'صفحتان', 'صفحات', 'صفحة'], 9, 'شرح يُقرأ بلا مدرب، ومساحات كتابة، وأوراق عمل'],
  'دليل المدرب': ['brief', 'خطة تنفيذ كل جلسة بأزمنتها', ['صفحة', 'صفحتان', 'صفحات', 'صفحة'], 9, 'ما يقوله المدرب ويفعله، والزمن، والأدوات، والإجابات المتوقعة'],
  'عرض البرنامج على جهة': ['target', 'ملف يقنع الإدارة باعتماد البرنامج', ['قسم', 'قسمان', 'أقسام', 'قسمًا'], 20, 'لغة تخاطب صاحب القرار: الحاجة، والأثر المتوقع، والمحاور، لا تفاصيل الأنشطة'],
};
const DEPTH = {'العناوين فقط': 0, 'عناوين ونقاط': 1, 'نقاط ونص المتحدث': 2};
const s = (v, n) => typeof v === 'string' ? v.replace(/\r/g, '').trim().slice(0, n) : '', arr = (v, n) => Array.isArray(v) ? v.slice(0, n) : [], list = (v, n, c) => arr(v, n).map(x => s(x, c)).filter(Boolean), sum = (a, f) => a.reduce((n, x) => n + f(x), 0), by5 = n => Math.round(n / 5) * 5;
const noun = f => (FILE[f.file] || FILE['عرض تقديمي'])[2], count = (n, f) => Kit.count(n, `${noun(f)[0]} واحدة`.replace('قسم واحدة', 'قسم واحد'), noun(f)[1], noun(f)[2], noun(f)[3]);
/* يوزّع total على القائمة بنسبة أوزانها، بخطوة ثابتة وحدّ أدنى، والمجموع مضبوط */
function share(w, total, step, min) {
  const n = w.length; if (!n) return []; const t = sum(w, x => x) || n, r = w.map(x => Math.max(min, Math.round((sum(w, y => y) ? x : 1) / t * total / step) * step)); let d = total - sum(r, x => x), g = 0;
  while (Math.abs(d) >= step && g++ < 999) { const i = d > 0 ? r.indexOf(Math.max(...r)) : r.reduce((b, x, j) => x > min && (b < 0 || x > r[b]) ? j : b, -1); if (i < 0) break; r[i] += d > 0 ? step : -step; d += d > 0 ? -step : step; } return r;
}
const suggest = f => { const m = f.days * f.hours * 60; return {units: Math.max(f.days, Math.min(20, Math.round(m / (m > 600 ? 90 : 65)) || 1)), slides: Math.max(8, Math.min(120, by5(m / (FILE[f.file]?.[3] || 6)) || 10))}; };
/* عناصر كل وحدة في الحقيبة الكاملة: لكل وحدة فاتحة وخلاصة، وللعرض أربع شرائح عامة */
const perUnit = f => Math.max(3, Math.min(12, Math.round((f.slides - 4) / f.units - 2)));
const cleanPart = p => ({t: s(p?.t, 160), k: Object.hasOwn(KIND, p?.k) ? p.k : 'talk', m: Math.max(0, Math.min(480, Math.round(+p?.m) || 0)), how: s(p?.how, 1600), out: s(p?.out, 400)});
const cleanUnit = u => ({id: Kit.id(), day: Math.max(1, Math.min(10, Math.round(+u?.day) || 1)), title: s(u?.title, 160), summary: s(u?.summary, 600), target: [...new Set(arr(u?.target, 8).map(Number).filter(n => n > 0 && n < 9))], thread: s(u?.thread, 600), proof: s(u?.proof, 600), why: s(u?.why, 600), objectives: list(u?.objectives, 6, 300), min: Math.max(0, Math.min(480, by5(+u?.minutes || +u?.min || 0))), parts: arr(u?.parts, 16).map(cleanPart).filter(p => p.t), cards: arr(u?.cards, 60).map(cleanCard).filter(c => c.t)});
const cleanCard = c => ({t: s(c?.t, 200), p: list(c?.p, 8, 400), img: s(c?.img, 300), say: s(c?.say, 1500)});
function balance(m, f) { const days = {}; m.units.forEach(u => (days[u.day] ||= []).push(u)); for (const L of Object.values(days)) { const r = share(L.map(u => u.min), f.hours * 60, 5, 10); L.forEach((u, i) => { u.min = r[i]; fit(u); }); } return m; }
const fit = u => { if (!u.parts.length) return; const r = share(u.parts.map(p => p.m), u.min, 5, 5); u.parts.forEach((p, i) => p.m = r[i]); };
function clean(x, f, free) {
  const m = {title: s(x?.title, 160) || f.title, subtitle: s(x?.subtitle, 200), field: s(x?.field, 120), goal: s(x?.goal, 600), prereq: s(x?.prereq, 600), objectives: list(x?.objectives, 10, 300), transfer: arr(x?.transfer, 8).map(t => ({w: s(t?.w, 80), d: s(t?.d, 500)})).filter(t => t.d), units: arr(x?.units, 20).map(cleanUnit).filter(u => u.title)};
  const n = m.units.length; if (!n) throw {code: 'invalid_json'};
  if (!free && new Set(m.units.map(u => u.day)).size !== Math.min(f.days, n) || m.units.some(u => u.day > (free ? 10 : f.days))) m.units.forEach((u, i) => u.day = Math.floor(i * Math.min(f.days, n) / n) + 1);
  m.units.sort((a, b) => a.day - b.day); if (!free) balance(m, f); else m.units.forEach(u => { u.min ||= sum(u.parts, p => p.m) || 60; fit(u); }); return m;
}
/* عدد بطاقات كل وحدة، وأولاها فاتحتها */
const alloc = (m, f) => share(m.units.map(u => u.min), Math.max(f.slides - 4, m.units.length * 2), 1, 2);
const HINT = {talk: ['الفكرة في جملة واحدة', 'لماذا تهمّ المتدرب', 'مثال من عمله'], act: ['المطلوب تنفيذه', 'الزمن وطريقة العمل', 'ما يُعرض بعد الانتهاء'], disc: ['سؤال مفتوح', 'ما الذي تستخرجه من الإجابات'], case: ['الموقف وأطرافه', 'أين وقعت المشكلة', 'أسئلة التحليل'], check: ['ما يُقاس', 'علامة الإتقان']};
const draft = (u, n) => Array.from({length: n}, (_, i) => { const p = u.parts[i % u.parts.length] || {t: u.title, k: 'talk'}, again = Math.floor(i / (u.parts.length || 1)); return {t: p.t + (again ? ' (تتمة)' : ''), p: HINT[p.k], img: '', say: ''}; });
/* خارطة بلا ذكاء: هيكل تربوي متدرّج يسمّيه صاحبه */
function template(f) {
  const P = [['تهيئة: سؤال من واقع المتدربين', 'disc', 10], ['المفهوم الأساسي', 'talk', 15], ['النموذج وخطواته', 'talk', 15], ['تطبيق في مجموعات', 'act', 25], ['حالة للتحليل', 'case', 20], ['ما الذي سأطبّقه غدًا؟', 'check', 10], ['تمرين فردي', 'act', 15], ['عرض النتائج ونقاشها', 'disc', 15], ['أخطاء شائعة', 'talk', 10], ['أداة جاهزة للاستعمال', 'talk', 10], ['لعب أدوار', 'act', 20], ['اختبار قصير', 'check', 10]], n = perUnit(f);
  return clean({title: f.title, goal: f.goal, objectives: [], units: Array.from({length: f.units}, (_, i) => ({day: Math.floor(i * f.days / f.units) + 1, title: 'محور ' + Kit.ord(i), minutes: 60, parts: P.slice(0, n).map(([t, k, m], j) => ({t: !j && !i ? 'تعارف وتوقّعات' : t, k, m}))}))}, f);
}
const TYPE = {talk: 'text', act: 'activity', disc: 'activity', case: 'case', check: 'check'};
const blocks = u => u.parts.map(p => ({...Kit.blank(TYPE[p.k]), h: p.t, min: p.m, ...(p.k === 'act' ? {mode: 'group'} : p.k === 'disc' ? {mode: 'open', lines: 0} : {})}));
const toKit = (m, f) => ({title: m.title, subtitle: m.subtitle, field: m.field, goal: m.goal, prereq: m.prereq, objectives: m.objectives, audience: f.audience, level: f.level, org: f.org, trainer: f.trainer, design: f.design, brief: f.brief, units: m.units.map(u => ({id: u.id, day: u.day, title: u.title, summary: u.summary, objectives: u.objectives, blocks: blocks(u)}))});
const stats = m => { const t = {}; let n = 0; m.units.forEach(u => u.parts.forEach(p => { t[p.k] = (t[p.k] || 0) + p.m; n += p.m; })); return {by: t, total: sum(m.units, u => u.min), active: n ? Math.round((n - (t.talk || 0)) / n * 100) : 0}; };

/* ── التصدير ── */
const days = m => [...new Set(m.units.map(u => u.day))];
function cards(m, f) {
  const d0 = DEPTH[f.depth] ?? 1, L = [{t: m.title, p: [m.subtitle, f.audience && `الفئة: ${f.audience}`, `المدة: ${Kit.dur(stats(m).total)}${days(m).length > 1 ? `، في ${Kit.count(days(m).length, 'يوم', 'يومين', 'أيام', 'يومًا')}` : ''}`].filter(Boolean), top: 1}, {t: 'ماذا ستفعل غدًا ولا تفعله اليوم؟', p: m.objectives.length ? m.objectives : [m.goal || 'الهدف العام للبرنامج']}, {t: 'خارطة البرنامج', p: m.units.map((u, i) => `${days(m).length > 1 ? Kit.dayName(u.day) + '، ' : ''}${Kit.ord(i)}: ${u.title} (${Kit.dur(u.min)})`)}];
  m.units.forEach((u, i) => { L.push({t: `${Kit.ord(i)}: ${u.title}`, p: [u.summary, u.proof ? `تخرج منها بهذا: ${u.proof}` : '', ...(u.proof ? [] : u.objectives)].filter(Boolean), u: i}); u.cards.forEach(c => L.push({...c, p: d0 ? c.p : [], say: d0 > 1 ? c.say : '', u: i})); });
  L.push(m.transfer?.length ? {t: 'ما يحدث بعد القاعة', p: m.transfer.map(t => t.w ? `${t.w}: ${t.d}` : t.d)} : {t: 'خطوتي التالية', p: ['أول ما سأطبّقه هذا الأسبوع', 'من يتابعني', 'متى أراجع الأثر']}); return L;
}
const one = t => t.replace(/\s*\n\s*/g, ' ');
const text = (m, f, img) => cards(m, f).map(c => [`# ${one(c.t)}`, c.p.map(x => (c.top ? '' : '- ') + one(x)).join('\n'), img && c.img && `الصورة المقترحة: ${one(c.img)}`, c.say && `ملاحظات المتحدث: ${one(c.say)}`].filter(Boolean).join('\n\n')).join('\n\n---\n\n') + '\n';
function guide(f) {
  return [`اكتب بالعربية، واجعل اتجاه الصفحة من اليمين إلى اليسار.`, `نوع الملف: ${f.file}. ${(FILE[f.file] || FILE['عرض تقديمي'])[4]}.`, `كل مقطع بين علامتي --- بطاقة مستقلة. لا تدمج البطاقات ولا تغيّر ترتيبها.`, f.audience && `الجمهور: ${f.audience}.`, f.voice && `النبرة: ${f.voice}.`, f.idea && `الفكرة التي تحكم الملف: «${f.idea.name}». اجعل التصميم كله من عالمها، دون إضافة نص جديد.`, f.pics && (f.pics === 'بلا صور' ? 'لا تستعمل صورًا. اعتمد على المساحات اللونية والرسوم البيانية.' : `أسلوب الصور: ${f.pics}. التزم به في كل البطاقات.`), f.pics !== 'بلا صور' && f.who?.length && `ما يظهر في الصور: ${f.who.join('، ')}.`, f.pics !== 'بلا صور' && 'لا تضع كتابة داخل الصور.', f.hue && `الألوان: ${f.hue.n}، الأساسي ${f.hue.c[0]}، والمساند ${f.hue.c[1]}، والمميّز ${f.hue.c[2]}.`, f.avoid?.length && `تجنّب من الألوان: ${f.avoid.join('، ')}.`, f.face && `الخط: ${f.face}.`, f.no && `ممنوع: ${f.no}.`, 'لا تضف آيات ولا أحاديث ولا إحصاءات ولا اقتباسات غير موجودة في النص.'].filter(Boolean).join('\n');
}
async function word(m, f) {
  const X = docx, ft = {ascii: 'Arial', hAnsi: 'Arial', cs: 'Arial', eastAsia: 'Arial'}, col = (f.hue?.c[0] || '#1f4b55').slice(1), R = (t, o = {}) => new X.TextRun({text: one(t), rightToLeft: true, font: ft, size: (o.s || 12) * 2, bold: !!o.b, color: o.c || '1b2528'});
  const P = (t, o = {}) => new X.Paragraph({bidirectional: true, alignment: X.AlignmentType.START, spacing: {before: (o.bf || 0) * 20, after: (o.af ?? 5) * 20, line: 320}, keepNext: !!o.kn, keepLines: true, ...(o.h ? {heading: o.h} : {}), ...(o.pb ? {pageBreakBefore: true} : {}), ...(o.li ? {numbering: {reference: 'li', level: 0}} : {}), children: [R(t, o)]});
  const no = {style: X.BorderStyle.NONE, size: 0, color: 'auto'}, ln = {style: X.BorderStyle.SINGLE, size: 4, color: 'd5dcde'}, W = [1500, 5600, 1900];
  const row = (L, hd) => new X.TableRow({cantSplit: true, tableHeader: hd, children: L.map((t, i) => new X.TableCell({width: {size: W[i], type: X.WidthType.DXA}, margins: {top: 90, bottom: 90, left: 130, right: 130}, borders: {top: no, left: no, right: no, bottom: ln}, ...(hd ? {shading: {type: X.ShadingType.CLEAR, color: 'auto', fill: col}} : {}), children: [P(t, {af: 0, b: hd, c: hd ? 'ffffff' : 0})]}))});
  const L = cards(m, f), H = X.HeadingLevel, K = [P(m.title, {s: 26, b: 1, c: col, h: H.TITLE, af: 4}), m.subtitle && P(m.subtitle, {s: 14, c: '5b6a6e', af: 14}), P(`${f.file}، ${count(L.length, f)}، ${Kit.dur(stats(m).total)}`, {s: 11, c: '5b6a6e', af: 14}), m.goal && P('الهدف العام', {s: 16, b: 1, c: col, h: H.HEADING_1, kn: 1}), m.goal && P(m.goal), m.objectives.length && P('الأهداف التفصيلية', {s: 16, b: 1, c: col, h: H.HEADING_1, bf: 10, kn: 1}), ...m.objectives.map(t => P(t, {li: 1})), P('توزيع الوحدات', {s: 16, b: 1, c: col, h: H.HEADING_1, bf: 12, af: 8, kn: 1}),
    new X.Table({visuallyRightToLeft: true, width: {size: 9000, type: X.WidthType.DXA}, columnWidths: W, layout: X.TableLayoutType.FIXED, rows: [row(['اليوم', 'الوحدة', 'المدة'], true), ...m.units.map(u => row([Kit.dayName(u.day), u.title, Kit.dur(u.min)]))]})];
  const d = f.diag, h1 = (t, pb) => P(t, {s: 18, b: 1, c: col, h: H.HEADING_1, bf: 14, af: 6, kn: 1, pb}), h3 = t => P(t, {s: 12.5, b: 1, c: col, bf: 8, af: 2, kn: 1});
  if (d) { K.push(h1('التشخيص', 1), h3('ما يحدث اليوم'), P(d.problem), h3('السبب: ' + Coach.CAUSE[d.cause][0]), ...d.why.split(/\n+/).map(t => P(t)), h3('ما سيفعلونه بعد البرنامج')); d.behaviors.forEach((b, i) => K.push(P(`${i + 1}. ${b.do}`, {b: 1, bf: 6, af: 2, kn: 1}), b.when && P('الموقف: ' + b.when, {li: 1, af: 2}), b.std && P('المعيار: ' + b.std, {li: 1, af: 2}), P('الوحدات: ' + (m.units.map((u, j) => u.target.includes(i + 1) && Kit.ord(j)).filter(Boolean).join('، ') || '—'), {li: 1})));
    if (d.myths.length) K.push(h3('ظنون لا بد من إسقاطها'), ...d.myths.flatMap(x => [P('«' + x.m.replace(/[«»]/g, '') + '»', {b: 1, af: 2, kn: 1}), P(x.t)])); if (d.limits.length) K.push(h3('ما لن يحلّه التدريب'), ...d.limits.map(t => P(t, {li: 1}))); K.push(h3('قياس الأثر'), d.before && P('قبل البرنامج: ' + d.before, {li: 1}), d.after && P('بعده بشهر: ' + d.after, {li: 1})); }
  if (f.idea) K.push(h1('الفكرة الجامعة: ' + f.idea.name), ...[f.idea.core, f.idea.day, f.idea.moment].filter(Boolean).map(t => P(t)), f.idea.risk && P('الخطر وما يمنعه: ' + f.idea.risk));
  if (m.units.some(u => u.parts.some(p => p.how))) m.units.forEach((u, i) => { K.push(h1(`خطة تنفيذ ${Kit.ord(i)}: ${u.title}`, 1), P(u.summary), u.proof && P('دليل الإتقان: ' + u.proof, {b: 1}), u.thread && P('موضعها من الفكرة: ' + u.thread), u.why && P('لماذا بهذا الترتيب: ' + u.why)); u.parts.forEach(p => K.push(h3(`${p.t} (${KIND[p.k][0]}، ${p.m} دقيقة)`), ...p.how.split(/\n+/).filter(Boolean).map(t => P(t)), p.out && P('ما يخرج به المتدرب: ' + p.out, {c: '38484c'}))); });
  L.forEach((c, i) => { const op = c.u != null && !L[i - 1].u && L[i - 1].u !== c.u || c.u != null && L[i - 1].u !== c.u; K.push(P(`${i + 1}. ${c.t}`, {s: op ? 18 : 13, b: 1, c: col, h: op ? H.HEADING_1 : H.HEADING_2, bf: op ? 0 : 12, pb: op || !i, kn: 1}), ...c.p.map(t => P(t, {li: 1, af: 3}))); if (c.img) K.push(P('الصورة: ' + c.img, {s: 11, c: '5b6a6e'})); if (c.say) K.push(P('ما يقوله المدرب: ' + c.say, {s: 11.5, c: '38484c'})); });
  K.push(P('تعليمات التصميم', {s: 18, b: 1, c: col, h: H.HEADING_1, pb: 1, kn: 1}), ...guide(f).split('\n').map(t => P(t, {li: 1})));
  return X.Packer.toBlob(new X.Document({numbering: {config: [{reference: 'li', levels: [{level: 0, format: X.LevelFormat.BULLET, text: '•', alignment: X.AlignmentType.START, style: {paragraph: {indent: {start: 440, hanging: 260}}}}]}]}, sections: [{properties: {page: {size: {width: 11906, height: 16838}, margin: {top: 1200, bottom: 1100, left: 1440, right: 1440}}}, children: K.filter(Boolean)}]}));
}
return {cleanUnit, fit, KIND, FILE, DEPTH, count, suggest, perUnit, clean, cleanCard, balance, alloc, draft, template, toKit, blocks, stats, days, cards, text, guide, word};
})();
