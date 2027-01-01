/* التأليف بمساعدة Claude، وقراءة الملفات القديمة. sample = دالة claude.use("sample") أو null. */
window.AI = (() => {
let sample = null, web = false;
const SHAPES = `أنواع العناصر المتاحة (type) وحقولها، وكلها تقبل min (دقائق) وnote (ملاحظة تنفيذ للمدرب):
{"type":"text","h":"عنوان","body":"فقرات يفصلها \\n"}
{"type":"points","h":"","items":["نقطة"]}
{"type":"cards","h":"","items":[{"t":"عنوان قصير","d":"شرح"}]}  من 2 إلى 6
{"type":"steps","h":"","items":[{"t":"الخطوة","d":"كيف"}]}
{"type":"diagram","h":"","kind":"cycle|pyramid|matrix|funnel|tree","items":[{"t":"كلمة أو كلمتان","d":"شرح قصير جدًا"}]}  من 3 إلى 5 عناصر، وmatrix أربعة بالضبط
{"type":"compare","h":"","a":"الطرف الأول","b":"الطرف الثاني","items":[{"t":"ما يخص الأول","d":"ما يقابله في الثاني"}]}
{"type":"table","h":"","rows":[["ترويسة","ترويسة"],["خلية","خلية"]]}  من 2 إلى 4 أعمدة
{"type":"callout","kind":"info|tip|warn|story|quote","h":"","body":"جملة أو جملتان"}
{"type":"activity","h":"","mode":"solo|pair|group|open|ice|role","goal":"","items":["خطوة تنفيذ"],"tools":"","lines":6,"answer":"إجابة نموذجية مفصّلة"}
{"type":"case","h":"","body":"قصة واقعية فيها أسماء وموقف وتوتر","items":["سؤال تحليل"],"lines":3,"answer":"إجابة نموذجية"}
{"type":"quiz","h":"","items":[{"q":"السؤال","o":["خيار","خيار","خيار","خيار"],"c":0}]}  c رقم الخيار الصحيح من الصفر، ونوّع موضعه
{"type":"scale","h":"","body":"تعليمات","items":["عبارة بصيغة المتكلم"]}
{"type":"check","h":"","items":["بند"]}`;
const RULES = `أنت مصمّم حقائب تدريبية خبير تكتب بالعربية الفصيحة السلسة. قواعدك:
- المحتوى عملي ومحدّد بالموضوع والفئة: أمثلة من بيئة المتدربين، ونصوص جاهزة للاستعمال، لا عموميات.
- تسلسل كل وحدة: تهيئة تستدعي خبرة المتدرب، ثم معرفة مركّزة، ثم تطبيق، ثم تأمّل أو تقويم.
- لا يزيد العرض المتواصل على 20 دقيقة بلا نشاط أو سؤال، ونصيب التطبيق والتقويم 45% من الوقت فأكثر.
- الأهداف أفعال مضارعة تُقاس (يطبّق، يصمّم، يميّز، يحلّل)، ولا تستعمل يعرف أو يفهم أو يدرك.
- لا تختلق إحصاءات ولا دراسات ولا اقتباسات منسوبة ولا آيات ولا أحاديث. إن احتاج الموضوع إلى نص ديني أو رقم موثّق فاكتب مكانه: [يُوثّق من المصدر].
- عناوين قصيرة جذّابة، وجمل قصيرة، وتشكيل عند اللبس فقط. استعمل **نص** لإبراز مصطلح مهم باعتدال.`;
const ERR = {not_granted: 'لم يُسمح للتطبيق باستخدام Claude. أعد فتح الصفحة واختر السماح.', rate_limited: 'بلغت حدّ الاستخدام الآن. انتظر قليلًا ثم أعد المحاولة.', session_expired: 'انتهت جلستك. سجّل الدخول من جديد.', invalid_json: 'وصل الرد ناقصًا. أعد المحاولة، أو اطلب محتوى أقصر.', refused: 'اعتذر Claude عن هذا الطلب. عدّل الصياغة.', prompt_too_large: 'النص طويل جدًا. قسّمه إلى أجزاء.', cancelled: 'أُوقف التوليد.', sampling_disabled: 'Claude غير متاح لهذا الحساب.'};
const msg = e => ERR[e?.code] || (e?.code ? 'تعذّر الاتصال بـ Claude. أعد المحاولة.' : e?.message || 'حدث خطأ غير متوقّع.');
const json = (p, o) => sample.json(p, {cache: false, ...o});
const ctx = k => `البرنامج: ${k.title}\nالمجال: ${k.field || '—'}\nالفئة: ${k.audience || '—'}\nالمستوى: ${k.level || '—'}\nالهدف العام: ${k.goal || '—'}${k.brief ? `\n\nموجز صاحب الحقيبة، وهو مقدَّم على كل قاعدة أسلوبية أخرى:\n${k.brief}` : ''}`;

async function pool(a, n, fn) { let i = 0; await Promise.all(Array.from({length: Math.min(n, a.length)}, async () => { while (i < a.length) { const j = i++; await fn(a[j], j); } })); }
async function unit(k, u, m, signal, parts) {
  const list = k.units.map((x, i) => `${i + 1}. ${x.title}: ${x.summary}`).join('\n');
  const r = await json(`${RULES}\n\n${ctx(k)}\nوحدات البرنامج كلها:\n${list}\n\nاكتب الآن المحتوى الكامل للوحدة «${u.title}» وحدها. ملخصها: ${u.summary}\nأهدافها: ${u.objectives.join('؛ ')}\nمجموع min لعناصرها يساوي ${m} دقيقة. ${parts ? `اعتمد صاحب الحقيبة بنود هذه الوحدة، فاكتب لكل بند عنصرًا واحدًا بالترتيب نفسه والزمن نفسه، واختر له النوع الأنسب:\n${parts.map((p, i) => `${i + 1}. ${p.t} (${Outline.KIND[p.k][0]}، ${p.m} دقيقة)`).join('\n')}\nنوّع العناصر، وفيها مخطّط واحد على الأقل،` : 'استعمل من 6 إلى 10 عناصر، ونوّعها، وفيها مخطّط واحد على الأقل،'} ونشاط واحد على الأقل بإجابة نموذجية وملاحظة للمدرب. لا تكرّر محتوى الوحدات الأخرى.\n\n${SHAPES}\n\nأعد JSON فقط بهذا الشكل: {"takeaways":["3 خلاصات قصيرة"],"blocks":[…]}`, {signal});
  const o = Kit.cleanUnit({...u, blocks: r?.blocks, takeaways: r?.takeaways}); if (!o.blocks.length) throw {code: 'invalid_json'}; return o;
}
/* التوليد على مرحلتين: خطة البرنامج، ثم كل وحدة على حدة */
async function generate(f, step, signal) {
  if (f.map) return fromMap(f, step, signal);
  const total = Math.round(f.days * f.hours * 60);
  step('plan', 'run', 'تصميم خطة البرنامج وأهدافه');
  const p = await json(`${RULES}\n\nصمّم خطة حقيبة تدريبية.\nالموضوع: ${f.title}\nالفئة: ${f.audience || 'حدّدها بما يناسب'}\nالمستوى: ${f.level || 'حدّده'}\nالأيام: ${f.days}، وساعات التدريب الصافية كل يوم: ${f.hours}\nعدد الوحدات: ${f.units}\n${f.extra ? `طلبات خاصة: ${f.extra}\n` : ''}${f.brief ? `\nموجز صاحب الحقيبة، وهو مقدَّم على كل قاعدة أسلوبية أخرى:\n${f.brief}\n` : ''}\nأعد JSON فقط: {"title":"اسم جذّاب للبرنامج لا يزيد على 5 كلمات","subtitle":"سطر تعريفي","field":"المجال","audience":"","level":"","goal":"الهدف العام في جملة","prereq":"ما يحتاجه المتدرب قبل الحضور","objectives":["5 أهداف تفصيلية"],"units":[{"day":1,"title":"عنوان قصير","summary":"سطر واحد","objectives":["هدفان أو ثلاثة"],"minutes":60}],"exam":[{"q":"","o":["","","",""],"c":0}]}\nمجموع minutes يساوي ${total}، وعدد أسئلة exam عشرة تغطي كل الوحدات، مع تنويع موضع الإجابة الصحيحة.`, {signal});
  const k = Kit.normalize({...p, trainer: f.trainer, org: f.org, design: f.design, brief: f.brief, units: p?.units}); if (!k.units.length) throw {code: 'invalid_json'};
  const M = (p.units || []).map(u => Math.max(20, +u.minutes || total / k.units.length));
  step('plan', 'ok'); k.units.forEach(u => step(u.id, 'wait', u.title)); let bad = 0, last;
  await pool(k.units.map((u, i) => i), 2, async i => { const u = k.units[i]; step(u.id, 'run'); try { k.units[i] = {...await unit(k, u, Math.round(M[i]), signal), id: u.id, day: u.day}; step(u.id, 'ok'); } catch (e) { if (e?.code === 'cancelled') throw e; bad++; last = e; step(u.id, 'bad'); k.units[i].blocks = Kit.skeleton({units: 1, hours: M[i] / 60, titles: [u.title]}).units[0].blocks; } });
  if (bad === k.units.length) throw last;
  return {kit: k, bad};
}
/* التأليف من خارطة اعتمدها صاحبها: الوحدات، ثم الاختبار القبلي والبعدي */
async function fromMap(f, step, signal) {
  const m = f.map, k = Kit.normalize(Outline.toKit(m, f)); let bad = 0, last;
  k.units.forEach(u => step(u.id, 'wait', u.title)); step('exam', 'wait', 'الاختبار القبلي والبعدي');
  await pool(k.units.map((u, i) => i), 2, async i => { const u = k.units[i], p = m.units[i]; step(u.id, 'run'); try { k.units[i] = {...await unit(k, u, p.min, signal, p.parts.length ? p.parts : null), id: u.id, day: u.day}; step(u.id, 'ok'); } catch (e) { if (e?.code === 'cancelled') throw e; bad++; last = e; step(u.id, 'bad'); } });
  if (bad === k.units.length) throw last;
  step('exam', 'run'); try { k.exam = await exam(k, 10, signal); step('exam', 'ok'); } catch (e) { if (e?.code === 'cancelled') throw e; step('exam', 'bad'); }
  return {kit: k, bad};
}
/* الخارطة: خطة البرنامج وبنود كل وحدة بأزمنتها. ask: طلب تعديل على خارطة سابقة */
const map = async (f, signal, prev, ask) => Outline.clean(await json(`${RULES}\n\nصمّم خارطة برنامج تدريبي يعتمدها صاحبها قبل كتابة المحتوى.\nالموضوع: ${f.title}\nالفئة: ${f.audience || 'حدّدها بما يناسب'}\nالمستوى: ${f.level}\nالأيام: ${f.days}، وساعات التدريب الصافية كل يوم: ${f.hours}\nعدد الوحدات: ${f.units}\nبنود كل وحدة: ${f.parts} تقريبًا\n${f.brief ? `\nما قاله صاحب البرنامج، وهو مقدَّم على كل قاعدة أسلوبية أخرى:\n${f.brief}\n` : ''}${prev ? `\nهذه الخارطة الحالية:\n${JSON.stringify({...prev, units: prev.units.map(({id, cards, min, ...u}) => ({...u, minutes: min}))})}\n\nعدّلها كما طُلب، وأبقِ ما لم يشمله الطلب بصياغته نفسها. الطلب مقدَّم على الأعداد المذكورة أعلاه: ${ask}\n` : ''}\nأعد JSON فقط: {"title":"اسم جذّاب للبرنامج لا يزيد على 5 كلمات","subtitle":"سطر تعريفي","field":"المجال","goal":"الهدف العام في جملة","prereq":"ما يحتاجه المتدرب قبل الحضور","objectives":["5 أهداف تفصيلية"],"units":[{"day":1,"title":"عنوان قصير","summary":"سطر واحد","objectives":["هدفان أو ثلاثة"],"minutes":60,"parts":[{"t":"عنوان محدّد يصف ما يجري، لا عنوان عام","k":"talk|act|disc|case|check","m":15}]}]}\nمعنى k: talk شرح، act نشاط، disc نقاش، case دراسة حالة، check تقويم. مجموع m في الوحدة يساوي minutes، ومجموع minutes في كل يوم ${Math.round(f.hours * 60)}.`, {signal}), f, !!prev);
/* بطاقات وحدة واحدة في الهيكلية */
const cards = async (f, m, u, n, signal) => {
  const d = Outline.DEPTH[f.depth] ?? 1, r = await json(`${RULES}\n\nتكتب هيكلية ملف من نوع «${f.file}» (${(Outline.FILE[f.file] || Outline.FILE['عرض تقديمي'])[4]}) لبرنامج «${m.title}».\nالفئة: ${f.audience || '—'}\nوحدات البرنامج: ${m.units.map(x => x.title).join('، ')}\n\nما قاله صاحب البرنامج، وهو مقدَّم على كل قاعدة أسلوبية أخرى:\n${f.brief || '—'}\n\nاكتب الآن ${n} من البطاقات بالضبط للوحدة «${u.title}» وحدها. ملخصها: ${u.summary}\nوزّعها على بنودها بالترتيب:\n${u.parts.map(p => `- ${p.t} (${Outline.KIND[p.k][0]}، ${p.m} دقيقة)`).join('\n')}\n\nفاتحة الوحدة مكتوبة من قبل فلا تكرّرها. لكل بطاقة عنوان يقول الفكرة نفسها لا اسمها${d ? '، ومن نقطتين إلى خمس نقاط محدّدة جاهزة للاستعمال' : ''}${f.pics === 'بلا صور' ? '' : `، ووصف صورة بأسلوب «${f.pics || 'يناسب الموضوع'}» يصف مشهدًا بعينه`}${d > 1 ? '، وما يقوله المدرب في جملتين أو ثلاث' : ''}.\n\nأعد JSON فقط: {"cards":[{"t":""${d ? ',"p":[""]' : ''}${f.pics === 'بلا صور' ? '' : ',"img":""'}${d > 1 ? ',"say":""' : ''}}]}`, {signal}), L = (Array.isArray(r) ? r : Array.isArray(r?.cards) ? r.cards : []).map(Outline.cleanCard).filter(c => c.t).slice(0, n);
  if (!L.length) throw {code: 'invalid_json'}; return L;
};
/* أسئلة تخصّ الموضوع، ورموزه، وسطر يعرّفه */
const tailor = async (f, signal) => {
  const names = Object.keys(ICONS).join(', '), r = await json(`أنت مستشار تدريب تجري مقابلة قبل تصميم حقيبة تدريبية.\nالموضوع: ${f.title}\nالفئة: ${f.audience || '—'}\nما قاله صاحب الحقيبة حتى الآن:\n${f.brief || '—'}\n\nاكتب 5 أسئلة ذكية تخصّ هذا الموضوع وهذه الفئة بالذات، يغيّر جواب كل منها محتوى الحقيبة فعلًا: أصعب موقف يواجهونه، والخطأ الشائع، وما يُترك خارج النطاق، والمفهوم الذي يُبنى عليه البرنامج، ومصدر الأمثلة. لا تسأل عن العدد أو المكان أو الأسلوب أو الأنشطة أو التصميم، فقد سُئلت. كل سؤال جملة قصيرة ومعه 4 إجابات محدّدة قصيرة متباينة، لا عامة.\nثم اختر 8 رموز من هذه القائمة تمثّل الموضوع: ${names}\nثم اكتب سطرًا تعريفيًا جذابًا للبرنامج لا يزيد على 7 كلمات.\n\nأعد JSON فقط: {"questions":[{"q":"","o":["","","",""]}],"icons":[""],"subtitle":""}`, {signal}), s = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
  return {qs: (Array.isArray(r?.questions) ? r.questions : []).map(q => ({q: s(q?.q, 200), o: (Array.isArray(q?.o) ? q.o : []).map(x => s(x, 140)).filter(Boolean).slice(0, 5)})).filter(q => q.q && q.o.length > 1).slice(0, 6), icons: [...new Set((Array.isArray(r?.icons) ? r.icons : []).filter(i => typeof i === 'string' && Object.hasOwn(ICONS, i)))].slice(0, 10), sub: s(r?.subtitle, 120)};
};
const rewrite = async (k, u, b, ask, signal) => { const {id, ...x} = b, r = await json(`${RULES}\n\n${ctx(k)}\nالوحدة: ${u.title}\n\nهذا عنصر من الحقيبة:\n${JSON.stringify(x)}\n\nالمطلوب: ${ask}\n\n${SHAPES}\n\nأعد العنصر بعد التعديل كائن JSON واحدًا فقط. أبقِ نوعه ما لم يتطلب الطلب تغييره.`, {signal}), c = Kit.clean(Array.isArray(r) ? r[0] : r?.blocks?.[0] || r); if (!c) throw {code: 'invalid_json'}; c.id = id; return c; };
const add = async (k, u, ask, signal) => { const r = await json(`${RULES}\n\n${ctx(k)}\nالوحدة: ${u.title} (${u.summary})\nعناصرها الحالية: ${u.blocks.map(b => `${Kit.B[b.type].n}: ${b.h}`).join('؛ ')}\n\nأضف إلى الوحدة: ${ask}\n\n${SHAPES}\n\nأعد JSON فقط: {"blocks":[…]}`, {signal}), L = (r?.blocks || (Array.isArray(r) ? r : [r])).map(Kit.clean).filter(Boolean); if (!L.length) throw {code: 'invalid_json'}; return L; };
const exam = async (k, n, signal) => { const r = await json(`${RULES}\n\n${ctx(k)}\nمحتوى الوحدات:\n${k.units.map(u => `${u.title}: ${u.objectives.join('؛ ')} | ${u.takeaways.join('؛ ')} | ${u.blocks.map(b => b.h).join('، ')}`).join('\n').slice(0, 9000)}\n\nاكتب ${n} سؤال اختيار من متعدد للاختبار القبلي والبعدي، تقيس التطبيق لا الحفظ، بأربعة خيارات معقولة متقاربة الطول. أعد JSON فقط: {"items":[{"q":"","o":["","","",""],"c":0}]}`, {signal}); return Kit.clean({type: 'quiz', items: r?.items || r}).items; };
const refs = async (k, signal) => { const r = await json(`ابحث في الويب عن مراجع حقيقية موثوقة بالعربية أو الإنجليزية (كتب أو جهات رسمية أو مقالات محكّمة) تسند برنامجًا تدريبيًا في: ${k.title}، ${k.units.map(u => u.title).join('، ')}. أعد JSON فقط: [{"t":"المؤلف أو الجهة، العنوان، السنة إن عُرفت","url":"https://…"}] من 5 إلى 8 مراجع ظهرت فعلًا في نتائج بحثك. لا تضف مرجعًا من ذاكرتك.`, {signal, webSearch: true}); return (Array.isArray(r) ? r : []).filter(x => x?.t && /^https?:\/\//.test(x.url)).map(x => `${x.t}. ${x.url}`.slice(0, 500)); };

/* ── قراءة ملف قديم ── */
async function readFile(f) {
  if (/\.docx$/i.test(f.name)) {
    const z = await JSZip.loadAsync(await f.arrayBuffer()), x = z.file('word/document.xml'); if (!x) throw Error('الملف ليس مستند Word صالحًا.');
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', d = new DOMParser().parseFromString(await x.async('string'), 'text/xml'), body = d.getElementsByTagNameNS(W, 'body')[0];
    const txt = p => [...p.getElementsByTagNameNS(W, '*')].map(e => e.localName === 't' ? e.textContent : e.localName === 'br' || e.localName === 'tab' ? ' ' : '').join('').replace(/\s+/g, ' ').trim(), out = [];
    const walk = n => { for (const e of n.children) { if (e.localName === 'p') { const t = txt(e), s = e.getElementsByTagNameNS(W, 'pStyle')[0]?.getAttributeNS(W, 'val') || '', m = s.match(/^(?:Heading|Title|[Hh]eading ?)?(\d)$/) || (/^Title/.test(s) ? [0, 1] : null); if (t) out.push((m ? '#'.repeat(Math.min(3, +m[1])) + ' ' : e.getElementsByTagNameNS(W, 'numPr')[0] ? '- ' : '') + t); }
      else if (e.localName === 'tbl') { const R = [...e.children].filter(r => r.localName === 'tr').map(r => [...r.children].filter(c => c.localName === 'tc').map(txt)); if (R.every(r => r.length === 1)) R.forEach(r => r[0] && out.push(r[0])); else R.forEach(r => out.push('| ' + r.join(' | ') + ' |')); }
      else if (e.localName === 'sdt' || e.localName === 'sdtContent') walk(e); } };
    walk(body); return out.join('\n');
  }
  if (/\.(txt|md)$/i.test(f.name) || f.type.startsWith('text/')) return f.text();
  throw Error('الصيغ المقبولة: Word (docx) أو نص (txt، md). حوّل ملف PDF إلى Word أولًا، أو الصق نصّه.');
}
const UNIT = /^(#{1}\s|(?:#+\s*)?(الوحدة|الوحده|الجلسة|الجلسه|المحور|الفصل|الباب|الموديول|اليوم)\s+\S)/, BUL = /^\s*([-•*●▪◦–]|[\d٠-٩]{1,2}\s*[.)\-–])\s+/;
/* تحويل بلا ذكاء: يعتمد على العناوين والتعداد والجداول */
function parse(text, f = {}) {
  const L = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean), K = {units: [], objectives: [], title: f.title || '', design: f.design}; let u = null, b = null, mode = '';
  const U = t => { u = {title: t.replace(/^#+\s*/, '').replace(/^(الوحدة|الوحده|الجلسة|الجلسه|المحور|الفصل|الباب|الموديول)\s+\S+\s*[:：\-–]\s*/, ''), blocks: [], objectives: [], takeaways: []}; K.units.push(u); b = null; mode = ''; };
  const N = (type, o) => { if (!u) U(K.title || 'المحتوى'); b = {...Kit.blank(type), ...o}; u.blocks.push(b); return b; };
  L.forEach((s, i) => {
    const next = L[i + 1] || '', bare = s.replace(/^#+\s*/, '').replace(/[:：]$/, ''), isB = BUL.test(s), head = /^##/.test(s) || (!isB && s.length < 60 && !/[.!،؛]$/.test(s) && (/[:：]$/.test(s) || next.length > s.length * 1.5 || BUL.test(next)));
    if (i === 0 && text[0] !== '\n' && s.length < 90 && !UNIT.test(s) && !isB) { K.title ||= bare; return; }
    if (UNIT.test(s) && s.length < 110) return U(s);
    if (s.startsWith('|')) { const r = s.split('|').slice(1, -1).map(x => x.trim()); if (/^[-:\s|]+$/.test(s)) return; if (b?.type === 'table') b.rows.push(r); else N('table', {h: mode === 'h' ? b?.h || '' : '', rows: [r]}); return; }
    if (head) { mode = 'h'; if (/أهداف|اهداف|الأهداف/.test(bare)) { mode = 'obj'; return; } if (/خلاصة|ملخص|الخلاصة/.test(bare)) { mode = 'sum'; return; } N(/نشاط|تمرين|ورشة|تطبيق عملي/.test(bare) ? 'activity' : /حالة/.test(bare) && /دراس/.test(bare) ? 'case' : 'text', {h: bare, body: '', items: [], lines: 5}); return; }
    const t = s.replace(BUL, '');
    if (isB && mode === 'obj') { (u ? u.objectives : K.objectives).push(t); return; } if (isB && mode === 'sum' && u) { u.takeaways.push(t); return; }
    if (isB) { if (b?.type === 'text' && !b.body) Object.assign(b, {type: 'points', items: []}); if (!b || !['points', 'activity', 'case'].includes(b.type)) N('points', {h: '', items: []}); b.items.push(t); return; }
    if (b && (b.type === 'text' || b.type === 'case')) b.body += (b.body ? '\n' : '') + s; else if (b?.type === 'activity' && !b.goal) b.goal = t; else N('text', {h: '', body: s});
    if (mode !== 'h') mode = '';
  });
  return Kit.normalize({...K, audience: f.audience, org: f.org, trainer: f.trainer});
}
/* تحويل بمساعدة Claude: يحافظ على المحتوى ويعيد تنظيمه في عناصر */
async function convert(text, f, step, signal) {
  const base = parse(text, f); let parts = [], cur = '';
  for (const l of text.split(/\n/)) { if (cur && (cur.length + l.length > 7500 || (UNIT.test(l.trim()) && cur.length > 2200))) { parts.push(cur); cur = ''; } cur += l + '\n'; } if (cur.trim()) parts.push(cur);
  step('meta', 'run', 'قراءة البرنامج وأهدافه');
  const m = await json(`هذه بداية حقيبة تدريبية قديمة:\n"""\n${text.slice(0, 7000)}\n"""\nاستخرج بياناتها. لا تختلق اسمًا أو جهة غير مذكورة. أعد JSON فقط: {"title":"","subtitle":"","field":"","audience":"","level":"","goal":"","org":"","trainer":"","prereq":"","objectives":["بصيغة فعل مضارع يُقاس"]}`, {signal}); step('meta', 'ok');
  parts.forEach((p, i) => step('p' + i, 'wait', `تحويل الجزء ${i + 1} من ${parts.length}`)); const R = []; let bad = 0;
  await pool(parts, 2, async (p, i) => { step('p' + i, 'run'); try { R[i] = (await json(`${RULES}\n\nحوّل هذا النص من حقيبة قديمة إلى عناصر مصمّمة. حافظ على المحتوى والمعلومات كلها ولا تحذف منها شيئًا ولا تضف معلومة جديدة. اختر لكل فكرة أنسب عنصر: الإجراءات خطوات، والتصنيفات بطاقات أو مخطّط، والمقارنات مقارنة، والتمارين نشاط. انقل الآيات والأحاديث والأرقام والمصادر بنصها حرفيًا.\n\nالنص:\n"""\n${p}\n"""\n\n${SHAPES}\n\nأعد JSON فقط: {"units":[{"day":1,"title":"","summary":"","objectives":[],"takeaways":[],"blocks":[…]}]}. إن كان النص تتمة لوحدة سابقة فاجعل عنوان الوحدة الأولى "تتمة".`, {signal}))?.units || []; step('p' + i, 'ok'); } catch (e) { if (e?.code === 'cancelled') throw e; bad++; R[i] = parse('\n' + p, {title: 'تتمة'}).units; step('p' + i, 'bad'); } });
  const units = []; for (const u of R.flat()) { if (/^تتمة/.test(u?.title || '') && units.length) units.at(-1).blocks.push(...(u.blocks || [])); else units.push({...u, blocks: [...(u?.blocks || [])]}); }
  return {kit: Kit.normalize({...m, title: m?.title || base.title, org: f.org || m?.org, trainer: f.trainer || m?.trainer, design: f.design, units: units.length ? units : base.units}), bad};
}
return {init: async s => { sample = s; web = !!(s && (await s.limits().catch(() => null))?.webSearch); }, get on() { return !!sample; }, get web() { return web; }, off() { sample = null; }, msg, generate, map, cards, pool, tailor, rewrite, add, exam, refs, convert, parse, readFile};
})();
