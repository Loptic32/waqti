/* المايك: مربع كتابة بنفس الضغطة، مايك الكيبورد يكتب، ولما يسكت ثانيتين نفهم ونحفظ.
   أي شك بالسعر أو اليوم أو الشابتر = سؤال بخيارات. ما ينحفظ تخمين أبداً. */
import {$, esc, now, today, dayOf, DAY, clock, clockP, clockAP, span, spanN, about, hrs, hoursT, kd, parseKd, iso, fromIso, near, dayText, dow, toMin, hhmm, uid, norm, DAYS, cnt, weekOf, days} from './util.js';
import {S, save, snap, addE, delE, getE} from './store.js';
import * as L from './line.js'; import * as P from './pray.js'; import * as M from './money.js'; import * as X from './exams.js';
import {I, micI, badge, opt, hdr, frame, sceneArt, pushLayer, popLayer, layers, go, toast, motion, col, refresh, sheet} from './ui.js';
import {PRE} from './data.js'; import {detail} from './detail.js'; import {secChips, editItem, openItem, resolve, itemForm, repText, numIn, numOf} from './forms.js'; import {setResult, DRAFT} from './pages/exam.js'; import {setDraft} from './pages/goals.js'; import {fromPre} from './pages/settings.js'; import {reSheet, stopAt, pickSheet, ringSheet, pause, resume, stopNow, pomSheet} from './pages/today.js'; import {openApp} from './pages/settings.js';
import {editOff, offText} from './pages/subjects.js'; import {absent, lectures, missText} from './pages/study.js'; import {isAsk, answer} from './ask.js'; import {heard, put} from './pages/lists.js';
/* global Hear, Understand, TimeLog, Exam */
const CANCEL = Symbol('cancel'), QUIET = 2000; let vb, box, run = 0, kill = null, said = '', idle = 0, ctx = null;
export const setCtx = f => { ctx = f; };

/* ---------- الطبقة ---------- */
const bg = () => { box.querySelector('.sc0').innerHTML = frame(); box.querySelector('.hd').innerHTML = hdr(); };
export function open(pre = '') {
  box = $('#voice'); vb = $('#vb'); stopFlow(); const fresh = box.hidden; box.hidden = false; bg(); typing(pre); if (fresh) pushLayer(close); const t = $('#say'); t.focus({preventScroll: true}); if (pre) t.setSelectionRange(pre.length, pre.length); motion();
}
function close() { stopFlow(); clearTimeout(idle); $('#say')?.blur(); box.hidden = true; box.classList.remove('typing'); vb.innerHTML = ''; motion(); }
export const shut = () => { if (box && !box.hidden) popLayer(); };
const stopFlow = () => { run++; if (kill) { const k = kill; kill = null; k(CANCEL); } };
function typing(pre) {
  box.classList.add('typing'); vb.innerHTML = `<div class="card fld"><b>قول شنو سويت أو صرفت</b><textarea id="say" rows="1" lang="ar" dir="rtl" enterkeyhint="done" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="قول شنو سويت أو صرفت"></textarea></div>`;
  const t = $('#say'), grow = () => { t.style.height = 'auto'; t.style.height = Math.min(170, t.scrollHeight + 5) + 'px'; }; t.value = pre; grow(); let comp = false, dirty = false;
  const wait = () => { clearTimeout(idle); if (dirty && !comp && t.value.trim()) idle = setTimeout(() => submit(t.value), QUIET); };
  t.oninput = () => { dirty = true; grow(); if (/\n/.test(t.value)) { t.value = t.value.replace(/\s*\n\s*/g, ' '); return submit(t.value); } clearTimeout(idle); if (dirty && t.value.trim()) idle = setTimeout(() => submit(t.value), QUIET); };
  t.oncompositionstart = () => { comp = true; }; t.oncompositionend = () => { comp = false; wait(); }; t.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); submit(t.value); } };
}
/* ---------- العرض ---------- */
const show = (html, on = null) => { vb.onclick = on; box.classList.remove('typing'); vb.innerHTML = (said ? `<div class="card said"><div class="l">${micI(20, 'var(--acc)')}قلت</div><p>${esc(said)}</p></div>` : '') + html; vb.scrollTop = vb.scrollHeight; };
const wait = f => new Promise((ok, no) => { kill = no; f(v => { kill = null; ok(v); }); });
/* سؤال فوق وخيارات تحت. o: [القيمة، الكلام، شرح] */
const pick = (q, o, {two = o.length > 3, extra = ''} = {}) => wait(ok => { show(`<div class="card ask"><b>${esc(q)}</b><div class="${two ? 'g2' : 'g1'}">${o.map((x, i) => opt(x[1], x[2], 0, 0, `data-o="${i}"`)).join('')}</div>${extra}</div>`); vb.onclick = e => { const b = e.target.closest('[data-o]'); if (b) ok(o[+b.dataset.o][0]); }; });
const pickSec = (q, more = '') => wait(ok => { show(`<div class="card ask"><b>${esc(q)}</b>${secChips('', 'data-c', more)}</div>`); vb.onclick = e => { const b = e.target.closest('[data-c]'); if (b) ok(b.dataset.c); }; });
const typed = (q, input, btn, read) => wait(ok => { show(`<div class="card ask"><b>${esc(q)}</b>${input}<p class="bad" hidden style="font-weight:600;margin-top:8px"></p><button class="big" style="margin-top:12px">${btn}</button></div>`); const f = () => { const v = read(vb); if (v === null || v === undefined || v === '' || Number.isNaN(v)) { const p = $('.bad', vb); p.textContent = 'كمّلها أول'; p.hidden = false; return; } ok(v); }; vb.onclick = e => { if (e.target.closest('.big')) f(); }; $('input', vb).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); f(); } }; });
const many = (q, o, on = []) => wait(ok => { const Z = new Set(on), hit = e => { const b = e.target.closest('[data-o]'); if (b) { const v = o[+b.dataset.o][0]; Z.has(v) ? Z.delete(v) : Z.add(v); const s = vb.scrollTop; paint(); vb.scrollTop = s; } if (e.target.closest('.big')) ok([...Z]); }, paint = () => show(`<div class="card ask"><b>${esc(q)}</b><div class="g2">${o.map((x, i) => opt(x[1], x[2], Z.has(x[0]), 1, `data-o="${i}"`)).join('')}</div></div><button class="big" ${Z.size ? '' : 'disabled'}>احفظ</button>`, hit); paint(); });
/* النتيجة: انحفظ، مع تراجع وعدّل */
function done({ic, t, s, undo, edit, b1, b2, extra = '', row}) {
  show(`<div class="card" style="padding:15px 16px">${[].concat(row || [{ic, t, s}]).map((r, i) => `<div class="r" style="gap:13px;${i ? 'margin-top:12px;padding-top:12px;border-top:1px solid var(--line)' : ''}">${badge(r.ic, 52)}<div class="fx"><b class="num" style="font-size:${r.big ? 23 : 21}px;line-height:1.3;display:block">${esc(r.t)}</b><div class="sub num" style="font-size:17px">${esc(r.s)}</div></div>${I('ok', 28, 'var(--acc)', 3)}</div>`).join('')}<div class="two"><button data-v="undo">تراجع</button>${b2 ? `<button class="go" data-v="b2">${b2[0]}</button>` : edit ? '<button data-v="edit">عدّل</button>' : '<button data-v="ok">تمام</button>'}</div></div>${extra}`);
  const c = vb.onclick; vb.onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v === 'undo') { undo(); popLayer(); toast('رجع مثل ما كان'); } if (v === 'ok') popLayer(); if (v === 'edit') edit(); if (v === 'b2') b2[1](); const u = e.target.closest('[data-u]'); if (u && b1) b1(u); };
}
const note = (t, s, btn, f) => { show(`<div class="card" style="padding:16px"><b style="font-size:20px;display:block;line-height:1.4">${esc(t)}</b><div class="sub" style="font-size:16.5px;line-height:1.5;margin-top:4px">${esc(s)}</div><div class="two"><button data-v="again">جرب مرة ثانية</button>${btn ? `<button class="go" data-v="go">${btn}</button>` : '<button data-v="x">سكّر</button>'}</div></div>`); vb.onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v === 'again') open(said); if (v === 'x') popLayer(); if (v === 'go') f(); }; };

const answered = h => { show(`${h}<div class="card" style="padding:14px 16px"><b style="font-size:17px">وتقدر تسأل:</b><div class="sub" style="font-size:16px;line-height:1.9">كم درست هالأسبوع؟<br>متى آخر مرة رحت النادي؟<br>كم مرة رحت الديوانية هالشهر؟<br>شنو عندي باجر؟<br>كم نمت أمس؟</div><div class="two"><button data-v="q">سؤال ثاني</button><button class="go" data-v="x">تمام</button></div></div>`); vb.scrollTop = 0; vb.onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v === 'q') open(); if (v === 'x') popLayer(); }; };

/* ---------- البداية ---------- */
export async function submit(raw) {
  clearTimeout(idle); raw = raw.replace(/\s+/g, ' ').trim(); if (!raw) return; stopFlow(); const me = run; said = raw; $('#say')?.blur(); const h_ = Hear(raw), t = claude(norm(h_)) || h_;
  try { await route(t, raw); } catch (e) { if (e === CANCEL || me !== run) return; console.error(e); note('ما ضبطت معاي', 'ما انحفظ شي. جرب تقولها بطريقة ثانية.'); }
}
/* «قاعد أشتغل على نور»، «برنامج قاعد أشتغل»، «مع كلاود»: كلها قسم كلاود، واسم البرنامج يتم. نبدل الجملة بـ«مع كلاود» عشان ينفهم وقتها مثل غيرها */
const WORK = '(ا|ن|بن?|م)?شتغل(?:ت|نا|ين|ه)?|شغال(?:ه|ين)?', APP = '(?:(?:ال)?(?:برنامج|برامج|برنامجي|برامجي|تطبيق|تطبيقي)(?: (?:ال)?(?:وقتي|مصاريفي?|نور|داما))?|(?:ال)?(?:وقتي|مصاريفي?|نور|داما))', CLD = '(?:ال)?(?:كلاود|كلود|كلاودي|claude|cloud)';
function claude(n) {
  const w = new RegExp(`(^| )(?:${WORK})(?= |$)`), a = new RegExp(`(^| )(?:(?:علي|ع|في|ب) )?(?:ب|ع|ل)?(${APP})(?= |$)`), c = new RegExp(`(^| )(?:(?:مع|علي|ع|في|ب) )?${CLD}(?= |$)`), on = w.test(n); if (!(on && (a.test(n) || c.test(n)) || new RegExp(`(^| )مع ${CLD}(?= |$)`).test(n))) return null;
  const nm = on && a.exec(n)?.[2].replace(/^(?:ال)?(?:برنامج|برامج|برنامجي|برامجي|تطبيق|تطبيقي)(?: |$)/, ''), v = w.exec(n)?.[0].trim() || '', k = `مع كلاود${nm ? ' ' + nm : ''}`; let s = S.secs.find(x => new RegExp(`^${CLD}$`).test(norm(x.n)) || x.id === 'claude'); if (!s) S.secs.push(s = fromPre(PRE.find(p => p.id === 'claude'))); s.w ||= []; if (!s.w.includes('كلاود')) s.w.push('كلاود'); save();
  const r = (on ? n.replace(a, ' ') : n).replace(c, ' '); return (on ? r.replace(w, ` ${/ت$|نا$/.test(v) ? 'قعدت' : /^ب/.test(v) || has(n, 'ابي|ابغي|راح|لازم') ? 'بقعد' : 'قاعد'} ${k} `) : r + ' ' + k).replace(/\s+/g, ' ').replace(/قاعد[ه]? قاعد/, 'قاعد').trim();
}
const has = (t, r) => new RegExp('(^| )و?(?:' + r + ')(?= |$)').test(t);
const PAST = 'درست|راجعت|ذاكرت|سبحت|تسبحت|تحممت|تروشت|اغتسلت|نمت|رقدت|قعدت|قعدنا|كنت|كنا|رحت|رحنا|طلعت|طلعنا|لعبت|لعبنا|صليت|تغديت|تغدينا|تعشيت|تعشينا|تريقت|كليت|حليت|سقت|شفت|شفنا|مشيت|ركضت|تمرنت|داومت|اشتغلت|قريت|سهرت|خلصت|مخلص|زرت|زرنا|سويت';
const EX = '(?:ال|ب|ل)?(?:امتحان|اختبار|كويز|فاينل|ميدتيرم|مدتيرم|ميد)ي?', PT = '(?:ال|ب|بال)?(?:شابتر|شابترات|شابترين|سكشن|سكاشن|سكشنين|فصل|فصول|فصلين|صفحه|صفحات)';
const NUM_ = '(?:\\d{1,2}(?::\\d\\d)?|واحد|وحده|واحده|اثنين|ثنتين|ثلاثه?|اربعه?|خمسه?|سته?|سبعه?|ثمانيه|ثمان|تسعه?|عشره?|حداعش|اثنعش|ثنعش)', CLOCKY = new RegExp(`(^| )(?:من (?:ال)?(?:ساعه )?|الساعه |لين (?:الساعه )?|لي )${NUM_}(?= |$)`), MONEY = new RegExp(`دينار|دنانير|فلس|كي ?نت|كاش|(^| )(?:و?(?:صرفت|دفعت|شريت|اشتريت|خذيت|اخذت|طلبت|عبيت|حطيت|كلفني|كلفنا|بمبلغ|بسعر)|ب ?${NUM_})(?= |$)`);
const HOL = '(?:ال|ب|بال|لل)?(?:عطله|عطل|اجازه|اجازات)';
async function route(t, raw) {
  const n = norm(t), T = TimeLog.parse(t, new Date(), own()), timed = T.min !== null || T.kind === 'start';
  if (S.timer && (/^(?:ابي |ابغي )?و?(?:وقف|وقفي|بوقف|اوقف|ايقاف|سكر) (?:ال)?(?:مؤقت|موقت|تايمر)(?: شوي| موقت| مؤقت)?$/.test(n) || /^(?:وقف|وقفي|بوقف|ايقاف|توقف) (?:شوي|مؤقت|موقت)$/.test(n))) { pause(); return popLayer(); }
  if (S.hold && /^(?:ابي |ابغي |الحين )?(?:و?كمل|كملي|بكمل|اكمل|رجعت|شغل|استانف)(?: (?:ال)?(?:مؤقت|موقت|تايمر)| الحين| اكمل)?$/.test(n)) { popLayer(); return resume(); }
  if (S.hold && !S.timer && T.kind === 'stop' && (!T.cat || T.cat === S.hold.c)) { popLayer(); return stopNow(); }
  const li = heard(said); if (li && !li.items) return go('#/lists');
  if (li) { const u = snap(), l = put(li.name, li.items); return done({ic: 'list', t: li.items.join('، '), s: `انضاف لقائمة ${l.n}`, undo: u, b2: ['القوايم', () => go('#/lists')]}); }
  if (isAsk(n)) {
    if (has(n, 'غبت|غبنا')) return go('#/abs'); let d = has(n, 'اليوم|امس|البارح|البارحه|باجر|بكره') ? null : oneDay(n)?.d ?? null; if (d !== null && has(n, PAST)) while (d > today()) d -= 7;
    const h = answer(n, said, {own: own(), sub: subIn(n)[0]?.[0], day: d}); if (h) return answered(h);
  }
  /* «بدرس بفترات»، «4 فترات 50 دقيقة وراحة 10» */
  if (has(n, 'بفترات|بومودورو|(?:\\d+|ثلاث|اربع|خمس|ست) فترات') && !has(n, PAST)) {
    const [w, r] = n.split(/(?:^| )و?راحه(?= |$)/), c = TimeLog.parse(w, new Date(), own()).cat || 'study', k = /(\d+|ثلاث|اربع|خمس|ست) فترات/.exec(n)?.[1];
    if (['study', 'hw', 'read', 'hawza'].includes(c)) { const v = [howLong(w), r && (howLong(r) || +/\d+/.exec(r)?.[0]), k && ({ثلاث: 3, اربع: 4, خمس: 5, ست: 6}[k] || k)], sub = subIn(n)[0]?.[0].id; popLayer(); return pomSheet(L.sec(c) ? c : 'study', {sub, v}); }
  }
  if (!/^#\/exam/.test(location.hash) && !has(n, EX)) { const m = howLong(n); if (has(n, '(?:ال|ب|لل)?(?:مؤقت|موقت|تايمر)') || m && has(n, 'نبهني|نبهيني') && !has(n, 'قبل')) return alarm(t, n, T, m); }
  if (has(n, HOL) && !has(n, PAST + '|صرفت|دفعت|شريت|خذيت|كم|شكثر|ساعه|ساعتين|ساعات|دقيقه|دقايق') && !has(n, EX)) return holiday(raw, n);
  if (has(n, 'غبت|غبنا|غايب|غايبه|ما حضرت|ما رحت (?:ال|لل)?(?:محاضره|محاضرات|كلاس)') && !has(n, 'كم|شكثر') && (has(n, '(?:ال|لل)?(?:محاضره|محاضرات|كلاس|ماده|جامعه)') || subIn(n).length)) return missed(n);
  const wd = weekdays(n), daily = has(n, 'باليوم|يوميا|كل يوم'); if ((wd.length || daily && has(n, 'ابي|هدفي|هدف|ناوي|لازم')) && !has(n, PAST + '|صرفت|دفعت|شريت') && !has(n, EX)) return every(t, n, wd.length ? wd : [0, 1, 2, 3, 4, 5, 6]);
  if (ctx && await ctx(t, n)) return;
  if (PRAYV.test(n) && whichPray(n) && !NOPRAY.test(n) && TimeLog.parseAll(t, new Date(), own(), []).length === 1) return prayed(t, n);
  if (has(n, 'رتب|رتبي|رتبلي|ترتيب') && has(n, 'يومي|اليوم|لي')) { go('#/day'); return reSheet(); }
  if (has(n, 'عبي|عبيلي|اعبي') && has(n, 'المجهول|مجهول|الوقت')) return go('#/fill');
  if (has(n, 'كم|شكثر|وين') && has(n, 'راح|درست|صرفت|صرفنا|باقي|نمت|قعدت') && !timed) return go(has(n, 'باقي') && S.exams.length ? '#/subs' : '#/week');
  if (has(n, 'هالشهر|بالشهر|شهريا|هدفي|هدف') && has(n, 'ابي|هدفي|هدف|ناوي|اقل|تحت') || /^(ابي )?انام قبل /.test(n)) return goal(n);
  if (has(n, 'واجب|الواجب|واجبات|تسليم|بروجكت') && has(n, 'عندي|علي|حط|سجل|ضيف|اسلم|تسليم|لازم') && !timed) return homework(t, n);
  if (has(n, EX) && !has(n, PT) && !has(n, 'درست|راجعت|ذاكرت|بدرس|براجع|بذاكر|ادرس|اراجع|مراجعه|مراجعة|بادي|بديت|قعدت|شغل')) return exam(t, raw);
  if (has(n, PT)) { if (await chapters(t, n, T)) return; }
  if (has(n, 'خلصت|سلمت|حليت|مخلص') && has(n, '(?:ال)?واجب(?:ات)?') && !timed) { if (await hwDone(n)) return; }
  if (has(n, '(?:ال)?موعد|ذكرني|ذكريني|عزيمه|حجز') && !has(n, PAST + '|صرفت|دفعت|شريت')) return appoint(t, raw, n);
  /* فعل صار ومعاه ساعة، وبدون أي كلام فلوس: وقت، مو سعر */
  if ((T.cat || has(n, PAST)) && CLOCKY.test(n) && !MONEY.test(n)) return time(t, n);
  /* «خذيت شاور» وقت، مو شي انشرى، إلا إذا قال فلوس */
  if (has(n, '(?:خذيت|اخذت|باخذ|اخذ|ماخذ) (?:لي )?(?:ال)?(?:شاور|دوش|سبوح)') && !/دينار|دنانير|فلس/.test(n)) return time(t, n);
  const u = Understand(t, M.book(), new Date()); if (u.kind === 'expense') return money(t, u);
  if (u.kind === 'income' && T.min === null && /دينار|دنانير|فلس|راتب|معاش/.test(n)) return note('هذا دخل، مو مصروف', 'الدخل تسجله من «مصاريفي»، بالإعدادات.', 'افتح مصاريفي', () => openApp('masarif'));
  return time(t, n);
}

/* ---------- المصروف ---------- */
const mIcon = id => { const n = M.catName(id); return /أكل|مطعم|مطاعم/.test(n) ? 'eat' : /قهوة|كافيه/.test(n) ? 'eat' : /بنزين|مواصل|سيار/.test(n) ? 'road' : /صح/.test(n) ? 'heart' : /ترفيه/.test(n) ? 'dama' : /فواتير/.test(n) ? 'phone' : 'money'; };
async function price(a, o) {
  const L_ = [...new Set(o)].filter(x => x > 0 && x < 1e9).slice(0, 5); const v = L_.length ? await pick('كم السعر؟', [...L_.map(x => [x, kd(x) + ' د.ك']), [-1, 'سعر ثاني']], {two: 1}) : -1;
  return v !== -1 ? v : typed('اكتب السعر', '<input class="in num" inputmode="decimal" placeholder="0.000" aria-label="السعر" style="font-size:26px;text-align:center">', 'احفظ', b => parseKd($('input', b).value) || null);
}
async function money(t, u) {
  const L_ = u.items, out = []; for (const i of L_) {
    let a = i.a, n = i.n || ''; const doubt = L_.length === 1 && a ? Hear.price(t, a) : null;
    if (doubt) a = await price(a, doubt); else if (i.ask === 'price') a = await price(a, i.options || (!a ? [] : /كل واحد|كل وحده|كل وحدة|الحبه|الحبة|للواحد/.test(t) ? [a, a * 2, a * 3] : a >= 1e5 ? [Math.round(a / 1000), a] : [a]));
    let c = i.c; if (!c) { const G = (i.guess || []).filter(g => M.book().cats.some(z => z.id === g)), C = M.book().cats; c = await pick(`${kd(a)} د.ك${n ? '، ' + n : ''}. أي فئة؟`, [...G, ...C.map(z => z.id).filter(z => !G.includes(z))].map(z => [z, M.catName(z)]), {two: 1}); }
    const d = i.d || iso(today() - (i.back || 0)); out.push({id: uid(), a, c, n, d, p: i.p || M.book().lastP, t: Date.now() + out.length});
  }
  const r = M.add(out), ids = r.list.map(x => x.id); paid(r.list, r.where, ids);
}
function paid(list, where, ids) {
  const w = where === 'masarif' ? 'بـ«مصاريفي»' : 'ينتقل لـ«مصاريفي» أول ما تفتحه';
  done({row: list.map(i => ({ic: mIcon(i.c), big: 1, t: kd(i.a) + ' د.ك', s: [M.catName(i.c), i.d !== iso(today()) ? near(fromIso(i.d)) : '', w].filter(Boolean).join('، ')})), undo: () => M.remove(ids), edit: () => editPaid(list, where)});
}
function editPaid(list, where, k = 0) {
  const i = list[k], C = M.book(); let c = i.c, p = i.p; sheet(list.length > 1 ? `عدّل المصروف ${k + 1}` : 'عدّل المصروف', `${list.length > 1 ? `<div class="cx">${list.map((x, j) => `<button class="num ${j === k ? 'on' : ''}" data-k="${j}">${kd(x.a)}</button>`).join('')}</div>` : ''}<label class="lb" for="ma">السعر</label><input id="ma" class="in num" inputmode="decimal" value="${(i.a / 1000).toFixed(3)}" style="font-size:24px;text-align:center"><span class="lb">الفئة</span><div class="cx">${C.cats.map(z => `<button class="${z.id === c ? 'on' : ''}" data-c="${esc(z.id)}">${esc(z.name)}</button>`).join('')}</div><span class="lb">الدفع</span><div class="cx">${C.methods.map(z => `<button class="${z.id === p ? 'on' : ''}" data-p="${esc(z.id)}">${esc(z.name)}</button>`).join('')}</div><label class="lb" for="mn">ملاحظة</label><input id="mn" class="in" maxlength="30" value="${esc(i.n)}"><label class="lb" for="md">اليوم</label><input id="md" class="in" type="date" value="${i.d}" max="${iso(today())}"><button class="big" id="mok" style="margin-top:16px">احفظ</button>`, b => {
    b.addEventListener('click', e => { const q = e.target.closest('[data-c]'), z = e.target.closest('[data-p]'), j = e.target.closest('[data-k]'); if (q) { c = q.dataset.c; for (const y of q.parentElement.children) y.classList.toggle('on', y === q); } if (z) { p = z.dataset.p; for (const y of z.parentElement.children) y.classList.toggle('on', y === z); } if (j) editPaid(list, where, +j.dataset.k); });
    $('#mok', b).onclick = () => { const a = parseKd($('#ma', b).value), d = $('#md', b).value; if (!a || !d) return toast('اكتب السعر واليوم'); const v = {...i, a, c, p, n: $('#mn', b).value.trim(), d}; M.remove(i.id); const r = M.add(v); list = list.map((x, j) => j === k ? v : x); popLayer(); paid(list, r.where, list.map(x => x.id)); };
  });
}

/* ---------- الوقت ---------- */
/* كلام الشخص: أسماء أقسامه، والكلمات اللي تعلمناها من تعديله */
export function own() { const o = {}; const put = (w, id) => { w = norm(w); if (w.length < 2) return; o[w] = id; if (!/^ال/.test(w)) o['ال' + w] = id; }; for (const s of S.secs) { if (!PRE.some(p => p.id === s.id && p.n === s.n) || s.id === 'work' || s.id === 'gym' || s.id === 'read' || s.id === 'hawza' || s.id === 'rest') { const w = norm(s.n); if (!w.includes(' ')) put(w, s.id); else w.split(' ').filter(x => x.length > 3).forEach(x => put(x, s.id)); } [...(s.w || []), ...(PRE.find(p => p.id === s.id && p.g !== 'pair')?.w || [])].forEach(w => put(w, s.id)); } for (const w in S.words) if (L.sec(S.words[w])) o[w] = S.words[w]; return o; }
const JUNK = new Set('توه توني قعدت قعدنا كنت كنا ساعه ساعتين ساعات نص ربع ثلث دقيقه دقايق مع من لين الي في على عند عندهم الساعه الحين اليوم امس باجر بكره الصبح الظهر العصر المغرب بالليل الليل ونص وربع وثلث الا انا حق هذا بس بعد عقب قبل يوم خلصت مخلص بادي ببدي بديت شغل وقت ابي سويت رحت طلعت'.split(' '));
export function learn(text, id) { const N = norm(text).split(' ').filter(w => w.length > 2 && !JUNK.has(w) && !/^\d/.test(w)); const num = w => /^(و|ب)?(واحد|وحده|اثنين|ثنتين|ثلاث|ثلاثه|اربع|اربعه|خمس|خمسه|ست|سته|سبع|سبعه|ثمان|ثمانيه|تسع|تسعه|عشر|عشره|حداعش|اثنعش|عشرين|ثلاثين|اربعين|خمسين)$/.test(w), C = N.filter(w => !num(w)); if (!C.length) return null; const w = C.sort((a, b) => b.length - a.length)[0].replace(/^(بال|لل)/, 'ال'); S.words[w] = id; save(); return w; }
const subIn = n => S.subs.map(s => { const w = norm(s.n), b = w.replace(/ ?\d+$/, '').replace(/^ال/, ''); return [s, (' ' + n + ' ').includes(' ' + w + ' ') ? 3 : b.length > 2 && new RegExp('(^| )(و|ب|ال|بال|لل|وال)*' + b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?= |$)').test(n) ? 2 : 0]; }).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
async function findSub(n, q = 'أي مادة؟') { const F = subIn(n), top = F.filter(x => x[1] === F[0]?.[1]); if (top.length > 1) return pick(q, top.map(x => [x[0].id, x[0].n])); return top[0]?.[0].id || ''; }
/* يوم مكتوب بالاسم أو التاريخ: «يوم الخميس»، «14 يناير» */
function dayWord(t, n) { if (has(n, 'اليوم|امس|البارح|البارحه|باجر|بكره')) return null; const r = Exam.create('امتحان شي ' + t, new Date()); if (!r || !r.date) return null; return {day: fromIso(r.date), bad: r.ask.includes('اليوم ما يطابق التاريخ'), date: /\d+\/\d+|يناير|فبراير|مارس|ابريل|مايو|يونيو|يوليو|اغسطس|سبتمبر|اكتوبر|نوفمبر|ديسمبر/.test(n)}; }
const nowSaid = n => has(n.replace(/(^| )(?:لين|الي|لحد|لي|من|بعد|قبل|عقب) (?:ال|هال)حين(?= |$)/g, ' '), 'الحين|هالحين|الان|هسه');
async function time(t, n) {
  if (/(^| )ما (درست|راجعت|نمت|كليت|سبحت|تسبحت|صليت|لعبت|تمرنت|سويت|رحت|قعدت)(?= |$)/.test(n)) return lost();
  const dw = dayWord(t, n), past = has(n, PAST); let base = null, txt = t;
  if (dw) { const T0 = today(); let fut = dw.day, bk = dw.date ? fromIso((+iso(dw.day).slice(0, 4) - 1) + iso(dw.day).slice(4)) : dw.day - 7; if (dw.date && dw.day === T0) bk = T0;
    if (past) base = !dw.date && dow(T0) === dow(dw.day) ? await pick('أي يوم؟', [[T0, 'اليوم'], [bk, DAYS[dow(bk)] + ' اللي طاف', dayText(bk)]]) : bk; else if (dw.date || has(n, 'الياي|الجاي|القادم|بسبح|بتسبح|بتحمم|بتروش|بغتسل|بدرس|بروح|بقعد|بلعب|براجع|ابي')) base = fut; else base = await pick('أي يوم؟', [[fut, DAYS[dow(fut)] + ' الجاي', dayText(fut)], [bk, DAYS[dow(bk)] + ' اللي طاف', dayText(bk)]]);
    txt = (base > T0 ? 'باجر ' : base < T0 ? 'امس ' : '') + t; }
  /* «… ومن هناك بروح …»: موعدين ورا بعض، كل واحد ينفهم بروحه */
  const H = /^(.*?\S)\s+(?:و?(?:بعدها|بعدين|عقبها)\s+)?(?:و?(بروح|اروح|أروح|رحت|طلعت)\s+)?و?من هناك\s+(.+)$/.exec(txt), DW = '(?:اليوم|امس|أمس|البارح|البارحة|البارحه|باجر|بكره|بكرة)', two = H && H[1].replace(new RegExp(`(^|\\s)(${DW}|بروح|اروح|أروح|رحت|و?بعدها|و?بعدين|و?عقبها)(?=\\s|$)`, 'g'), '').trim(), all = x => TimeLog.parseAll(x, new Date(), own(), []);
  const seq = two ? null : clauses(txt); if (seq) return chain(seq, base, DW);
  const R = two ? [...all(H[1]), ...all([new RegExp(DW).exec(H[1])?.[0], H[2], H[3]].filter(Boolean).join(' '))] : all(txt.replace(/(^|\s)و?من هناك(?=\s|$)/g, ' ').trim()), out = []; let ref = now();
  if (R.length === 1 && !R[0].cat && R[0].min === null && R[0].kind === 'log' && !past) return lost();
  for (let i = R.length - 1; i >= 0; i--) { const r = R[i], d = base ?? dayOf(ref) + r.day; out.unshift({...r, d, s: r.from === null ? null : d * DAY + r.from, e: r.to === null ? null : d * DAY + r.to}); if (r.min && r.from !== null) ref -= r.min; }
  /* «بأخذ شاور الحين نص ساعة»: يبدي المؤقت الحين، وينبهه لما تخلص المدة */
  if (R.length === 1 && base === null && R[0].day === 0 && !R[0].clock && !R[0].on && /^(plan|log)$/.test(R[0].kind) && nowSaid(n) && !past) return begin({...out[0], s: now()}, n, R[0].min || 0);
  if (R[0].kind === 'start' || R.length === 1 && R[0].on) return begin(out[0], n); if (R[0].kind === 'stop' && !(R.length > 1)) return finish(out[0], n);
  const ready = []; for (const r of out) { const e = await settle(r, n, t); if (e) ready.push(e); } if (ready.length) await keep(ready, t, n);
}
/* «قعدت مع زوجتي من 4 لين 5 بعدها رحت تسبحت»: كل شي بروحه. يرجع null إذا هو شي واحد */
const VERB = '(?:' + PAST + '|قريت|بدرس|براجع|بذاكر|بنام|بروح|بلعب|بتسبح|بسبح|بتغدى|بتغدي|بتعشى|بتعشي|بتريق|بقعد|بصلي|بتمرن|بطلع|بشوف|بمشي|بشتغل|بداوم|بقرا|بقرى)';
const CUT = /\s+و?(?:من )?(?:بعدها|بعدين|بعده|عقبها|عقبه|بعد جذي|عقب جذي|ثم)(?=\s)/, catOf = x => TimeLog.parse(x, new Date(), own()), full_ = x => { const n = norm(x).replace(/(^| )(?:رحت|بروح|اليوم|امس|باجر|و)(?= |$)/g, ' ').trim(), T = catOf(x); return !!n && (!!T.cat || T.min !== null || T.clock || has(norm(x), VERB) && n.split(' ').length > 1); };
function clauses(txt) {
  const A = txt.split(CUT).map(x => x.trim()).filter(Boolean), out = []; for (const x of A) { if (out.length && !full_(x)) out[out.length - 1] += ' ' + x; else out.push(x); }
  /* «… من 4 لين 5 وتسبحت»: بدون «بعدها»، إذا اللي قبلها له وقت والقسم غير */
  const more_ = []; for (const x of out) { const W = x.split(/\s+/); let a = 0; for (let i = 1; i < W.length; i++) { if (!/^و.{3}/.test(W[i]) || !has(norm(W[i]).slice(1), VERB)) continue; const L_ = W.slice(a, i).join(' '), R_ = W.slice(i).join(' ').slice(1), p = catOf(L_), q = catOf(R_); if (p.cat && q.cat && p.cat !== q.cat && (p.min !== null || p.clock)) { more_.push(L_); W[i] = W[i].slice(1); a = i; } } more_.push(W.slice(a).join(' ')); }
  return more_.length > 1 ? more_ : null;
}
/* شيين ورا بعض: يسأل عن الناقص بكل واحد باسمه، وبعدها يحفظهم مرة وحدة. اللي ما قال ساعته يبدي لما يخلص اللي قبله */
async function chain(seq, base, DW) {
  const day = new RegExp('(^|\\s)(' + DW + ')(?=\\s|$)').exec(seq[0])?.[2], out = [];
  for (const [i, x0] of seq.entries()) { const x = i && day && !new RegExp('(^|\\s)' + DW + '(?=\\s|$)').test(x0) ? day + ' ' + x0 : x0; for (const r of TimeLog.parseAll(x, new Date(), own(), [])) { const d = base ?? today() + r.day, fix = r.clock && r.from !== null; out.push({...r, on: 0, kind: r.kind === 'plan' ? 'plan' : 'log', d, x, s: fix ? d * DAY + r.from : null, e: fix && r.to !== null ? d * DAY + r.to : null}); } }
  const plan = out.some(r => r.kind === 'plan' || r.d > today()); if (plan) out.forEach(r => { r.kind = 'plan'; });
  for (const r of out) {
    const nm = c => detail(r.src, said, c || '', c ? L.cat(c).n : '') || (c ? (L.sec(c) || PRE.find(p => p.id === c) || L.cat(c)).n : 'هالشي'); if (!r.cat || r.ask.includes('أي قسم')) { const c = await secAsk(`«${nm('')}»، بأي قسم؟`); learn(r.x, c); r.cat = c; r.ask = []; }
    if (!r.min) { r.min = await durAsk(`${nm(r.cat)}: ${plan ? 'كم تاخذ' : 'كم قعدت'}؟`, r.cat); if (r.s !== null) r.e = r.s + r.min; }
  }
  let k = out.findIndex(r => r.s !== null); if (k < 0) { const sum = out.reduce((a, r) => a + r.min, 0); k = 0; out[0].s = plan ? nowSaid(norm(seq[0])) && out[0].d === today() ? now() : out[0].d * DAY + await hourAsk('الساعة كم تبدي؟') : out[0].d === today() ? now() - sum : out[0].d * DAY + await hourAsk('متى بديت؟'); }
  if (out[k].e === null) out[k].e = out[k].s + out[k].min;
  const res = [], put = async (i, s, e) => { const r = out[i]; r.s = s; r.e = e; r.min = e - s; const z = await settle(r, norm(r.x), r.x); if (z) res[i] = z; return z; };
  let q = await put(k, out[k].s, out[k].e); const a0 = q; for (let i = k + 1; i < out.length; i++) { const own_ = out[i].s !== null && out[i].s >= q.e, s = own_ ? out[i].s : q.e; let e = s + out[i].min; if (!plan && e > now() && now() - s >= 5) e = now(); q = await put(i, s, e); }
  q = a0; for (let i = k - 1; i >= 0; i--) q = await put(i, q.s - out[i].min, q.s);
  await keep(res, out.map(r => r.x).join(' '), '');
}
async function lost() { const v = await pick('ما فهمت عليك. شنو تقصد؟', [['t', 'شي سويته', 'وأختار القسم والوقت'], ['p', 'موعد جاي'], ['m', 'مصروف'], ['a', 'أقولها مرة ثانية']]); if (v === 'a') return open(said); if (v === 'm') { const a = await price(0, []), c = await pick('أي فئة؟', M.book().cats.map(z => [z.id, z.name]), {two: 1}), r = M.add({id: uid(), a, c, n: '', d: iso(today()), p: M.book().lastP, t: Date.now()}); return paid(r.list, r.where, r.list.map(x => x.id)); }
  const c = await secAsk(v === 't' ? 'شنو سويت؟' : 'شنو الموعد؟'); const r = {cat: c, kind: v === 't' ? 'log' : 'plan', d: today(), s: null, e: null, min: null, ask: []}; const e = await settle(r, '', ''); if (e) { learn(said, c); await keep([e], said, ''); } }
const secAsk = q => pickSec(q);
const lenOwn = (q, hi = 960) => typed(q, numIn(), 'تمام', b => numOf(b, 1, hi)); /* مدة يكتبها بنفسه */
const hourAsk = q => typed(q, `<input class="in" type="time" aria-label="${esc(q)}" style="font-size:24px">`, 'تمام', b => toMin($('input', b).value));
const durAsk = (q, c) => pick(q, c === 'sleep' ? [[420, '7 ساعات'], [480, '8 ساعات'], [360, '6 ساعات'], [540, '9 ساعات'], [60, 'ساعة'], [-1, 'غيرها']] : c === 'swim' ? [[10, '10 دقايق'], [15, 'ربع ساعة'], [20, 'ثلث ساعة'], [30, 'نص ساعة'], [45, '45 دقيقة'], [-1, 'غيرها']] : [[30, 'نص ساعة'], [60, 'ساعة'], [90, 'ساعة ونص'], [120, 'ساعتين'], [180, '3 ساعات'], [-1, 'غيرها']], {two: 1}).then(v => v > 0 ? v : lenOwn(q));
/* «لعب كرة»، «فيلم»: التفصيل من كلامه، بعد ما ينعرف القسم والمادة */
const more = (r, c, sub = '') => { const s = sub && L.sub(sub)?.n; return detail(r.src, said, c, L.cat(c).n, s ? [s, s.replace(/ ?\d+$/, ''), norm(s).replace(/ ?\d+$/, '').replace(/^ال/, '')] : []); };
/* القسم: من كلامه، أو قسم جاهز مو عنده («بدرس منطق» يعني حوزة مو جامعة)، أو يسأله */
async function secOf(r, n, what, t) {
  let c = r.cat; if ((!c || c === 'study') && n) c = PRE.find(p => !L.sec(p.id) && (p.w || []).some(w => has(n, '(?:و|ب)?' + norm(w).replace(/^ال/, '(?:ال)?'))))?.id || c;
  if (c && !L.sec(c)) { const p = PRE.find(z => z.id === c && (!z.w || z.g !== 'pair' || z.w.some(w => has(n, norm(w)))) ) || PRE.find(z => z.id === c); if (p) { const v = await pick(`ما عندك قسم «${p.n}». وين أحسبه؟`, [['+', `أضيف «${p.n}»`], ['o', 'بقسم ثاني']]); if (v === '+') { S.secs.push(fromPre(p)); save(); } else c = null; } else c = null; if (!c) { c = await secAsk(what); if (t) learn(t, c); } }
  else if (!c || r.ask?.includes('أي قسم')) { c = await secAsk(what); if (t) learn(t, c); }
  return c;
}
/* يكمل الناقص: القسم، المدة، الوقت */
async function settle(r, n, t) {
  let sub = ''; const plan = r.kind === 'plan' || r.d > today(), T = plan ? {what: 'شنو بتسوي؟', long: 'كم تاخذ؟', at: 'الساعة كم؟'} : {what: 'شنو كنت تسوي؟', long: 'كم قعدت؟', at: 'متى بديت؟'};
  const c = await secOf(r, n, T.what, t);
  if (['study', 'uni', 'hw'].includes(c) && n) sub = await findSub(n);
  let {s, e, min} = r; if (!min && s !== null && e === null) { min = await durAsk(T.long, c); e = s + min; } else if (!min) min = await durAsk(T.long, c);
  if (s === null) { if (r.d === today() && !plan && !r.ask.includes('متى')) { e = now(); s = e - min; } else { const v = r.d === today() && !plan ? await pick(T.at, [[-2, 'توه خلصت', `من ${clock(now() - min)}`], [-1, 'أحدد الساعة']]) : plan ? await slotAsk(T.at, r.d, min, c) : -1; if (v === -2) { e = now(); s = e - min; } else { s = v > 0 ? v : r.d * DAY + await hourAsk(T.at); e = s + min; } } }
  if (r.s !== null && r.e !== null && !plan && r.d === today() && c !== 'sleep' && s % DAY < 420 && e <= now() && has(n, 'من|لين|الي|لحد|حتي|الساعه') && !has(n, '(?:ال|ب|بال)?(?:فجر|صبح|ظهر|عصر|مغرب|عشا|ليل)|صباحا|مساء|امس|البارح|البارحه|الحين')) {
    const v = await pick('أي وقت تقصد؟', [[0, 'اليوم الصبح', `من ${clock(s)} لين ${clock(e)}`], [1, 'أمس بعد الظهر', `من ${clock(s)} لين ${clock(e)}`]]); if (v) { s -= DAY / 2; e -= DAY / 2; } }
  if (!plan && e > now() + 1) { const v = await pick(`الساعة ${clock(e)} للحين ما وصلت. شنو تقصد؟`, [['p', 'موعد جاي', `من ${clock(s)} لين ${clock(e)}`], ['y', 'أمس'], ['x', 'أحدد الساعة']]); if (v === 'y') { s -= DAY; e -= DAY; } if (v === 'x') { s = r.d * DAY + await hourAsk('متى بديت؟'); e = s + min; if (e > now()) { s -= DAY; e -= DAY; } } }
  let road; const Q = L.sec(c); if (plan && s > now() && Q?.away && !Q.road && Q.road !== null && !S.seen['road:' + c]) { const v = await pick(`كم ياخذ الطريق لـ${Q.n}؟`, [[10, '10 دقايق'], [20, '20 دقيقة'], [30, 'نص ساعة'], [45, '45 دقيقة'], [0, 'ما في طريق'], [-1, 'غيرها']], {two: 1}).then(v => v < 0 ? lenOwn('كم ياخذ الطريق؟', 240) : v); S.seen['road:' + c] = 1; Q.road = v; save(); }
  return {s, e, c, ...(sub ? {sub} : {}), n: more(r, c, sub), k: e <= now() ? 'l' : 'p'};
}
/* التداخل: يسأل شنو الصج، وبعدها يحفظ */
async function keep(list, t, n) {
  const u = kept || snap(), pre = []; kept = null; for (const x of list) {
    for (let g = 0; g < 4; g++) { const C = L.clash(x.s, x.e).filter(y => !pre.some(p => p[0].id === y.id)); if (!C.length || x.x) break; const one = C.length === 1, y = one ? C[0] : {s: Math.min(...C.map(q => q.s)), e: Math.max(...C.map(q => q.e)), n: [...new Set(C.map(L.label))].join(' و')}, nx = L.label(x), ny = one ? L.label(y) : y.n, fut = x.s >= now(), [a, b] = fut ? L.freeAfter(x.s, x.e) : L.freeBefore(x.s, x.e);
      const v = await wait(ok => { let cur = 0; const same = one && x.c === y.c && (x.sub || '') === (y.sub || '') && (x.n || '') === (y.n || ''), O = same ? [[1, `خله من ${clock(x.s)} لين ${clock(x.e)}`, 'بدل المكتوب'], [4, `اجمعهم: من ${clock(Math.min(x.s, y.s))} لين ${clock(Math.max(x.e, y.e))}`]] : [[1, one ? `${nx} بدل ${The(ny)}` : `${nx} بدلهم`], [2, one ? 'الثنتين مع بعض' : 'كلهم مع بعض'], fut ? [3, 'غيّر الوقت', `أول وقت فاضي ${dayOf(a) !== dayOf(x.s) ? near(dayOf(a)) + ' ' : ''}${clock(a)} – ${clock(b)}`] : [3, one ? `${The(ny)} صح` : 'المكتوب صح', `وأحط ${The(nx)} قبلها، ${dayOf(a) !== dayOf(x.s) ? near(dayOf(a)) + ' ' : ''}${clock(a)} – ${clock(b)}`]], hit = e => { const o = e.target.closest('[data-o]'); if (o) { cur = +o.dataset.o; paint(); } if (e.target.closest('.big')) ok(O[cur][0]); }, paint = () => show(`<div class="card ask"><b>مكتوب عندك ${esc(ny)} من <span class="num">${clock(y.s)}</span> لين <span class="num">${clock(y.e)}</span>. ${fut ? 'شنو تبي؟' : 'شنو الصج؟'}</b><div class="g1">${O.map((o, i) => opt(o[1], o[2], i === cur, 0, `data-o="${i}"`)).join('')}</div></div><button class="big">احفظ</button>`, hit); paint(); });
      if (v === 1) for (const q of C) pre.push([q, x.s, x.e]); if (v === 4) { x.s = Math.min(x.s, y.s); x.e = Math.max(x.e, y.e); pre.push([y, y.s, y.e]); } if (v === 2) x.x = 1; if (v === 3) { x.s = a; x.e = b; } }
  }
  /* «ومن هناك بروح…»: ما في ردة للبيت. إذا بدا فيها كلامه، يقصد الموعد اللي قبله */
  const there = has(n, 'من هناك'), after = there && list.length === 1 && /^(\S+ ){0,2}و?من هناك/.test(n); if (there && !after) list.slice(0, Math.max(1, list.length - 1)).forEach(x => { x.back = 0; });
  for (const [y, a, b] of pre) L.carve(y, a, b); const A = addE(list.map(x => { const r = L.roadOf(x); return r ? {...x, road: r} : x; })), w = weekOf(today()) * DAY, c = A[0].c, _ = after && [...L.tripsIn(A[0].s, A[0].e).values()].filter(o => o.x.e <= A[0].s).slice(-1).forEach(o => L.change(o.x, {back: 0})), wk = L.sumOf(c, w, now()), subs = ['study', 'uni', 'hw'].includes(c) && !A[0].sub && S.subs.length && A.length === 1;
  const s1 = e => (dayOf(e.s) !== today() && !(dayOf(e.e - 1) === today() && e.s < today() * DAY) ? near(dayOf(e.s)) + '، ' : '') + `من ${clock(e.s)} لين ${clock(e.e)}`, tp = A[0].s > now() && L.tripsIn(A[0].s, A[0].e).get(A[0].id), r = L.roadOf(A[0]);
  done({row: A.map(e => ({ic: e.c, t: `${L.label(e)}، ${span(e.e - e.s)}`, s: (L.kind(e) ? L.kind(e) + '، ' : '') + s1(e)})), undo: u, edit: () => editTime(A, t),
    extra: (subs ? `<div class="card ask" style="padding:12px 16px"><b style="font-size:17px;margin-bottom:9px">أي مادة؟</b><div class="cx">${S.subs.map(s => `<button data-u="${s.id}">${esc(s.n)}</button>`).join('')}</div></div>` : '') + (A[0].s > now() ? r ? (tp?.go ? `<div class="card r sb" style="padding:12px 16px;font-size:17px;gap:10px"><b class="ell">اطلع من ${tp.from ? esc(L.label(tp.from)) : 'البيت'}</b><b class="num">${clock(A[0].s - tp.go)}</b></div>` : '') + (A.length === 1 ? `<div class="card ask" style="padding:12px 16px"><b style="font-size:17px;margin-bottom:9px">وبعده؟</b><div class="cx"><button data-u="home" class="${A[0].back === 0 ? '' : 'on'}">أرجع البيت</button><button data-u="away" class="${A[0].back === 0 ? 'on' : ''}">أروح مكان ثاني</button></div></div>` : '') : '' : wk && c !== 'pray' ? `<div class="card r sb" style="padding:12px 16px;font-size:17px"><b>${esc(L.cat(c).n)} هالأسبوع</b><b class="num">${about(wk)}</b></div>` : ''),
    b1: b => { const e = getE(A[0].id); if (!e) return; L.change(e, /^(home|away)$/.test(b.dataset.u) ? {back: b.dataset.u === 'home' ? 1 : 0} : {sub: b.dataset.u}); for (const x of b.parentElement.children) x.classList.toggle('on', x === b); }});
}
const The = n => /^ال|^زوج|^موعد|^امتحان|^محاضرة/.test(n) || / /.test(n) ? n : 'ال' + n;
/* «عدّل»: ويتعلم الكلمة إذا غيّر القسم */
function editTime(A, t) {
  if (A.length > 1) return sheet('أي واحد؟', A.map((e, i) => `<button class="line" data-k="${i}">${badge(e.c, 40)}<div class="fx"><b>${esc(L.label(e))}، ${span(e.e - e.s)}</b><div class="sub num">من ${clock(e.s)} لين ${clock(e.e)}</div></div></button>`).join(''), b => b.addEventListener('click', q => { const k = q.target.closest('[data-k]'); if (k) editTime([A[+k.dataset.k]], ''); }));
  const e = getE(A[0].id); if (!e) return; const was = e.c; itemForm(e, 'عدّل', ch => resolve(ch, [e.id], (c, before) => { const u = snap(); before(); L.change(e, c); let w = null; if (c.c !== was && t) w = learn(t, c.c); popLayer(); const n = getE(e.id); done({ic: n.c, t: `${L.label(n)}، ${span(n.e - n.s)}`, s: `من ${clock(n.s)} لين ${clock(n.e)}`, undo: u, edit: () => editTime([n], ''), extra: w ? `<div class="card" style="padding:12px 16px;font-size:16px;font-weight:600">تعلمت: «${esc(w)}» يعني ${esc(L.cat(c.c).n)}</div>` : ''}); }), () => { const u = snap(); delE(e.id); popLayer(); shut(); toast('انمسح', 'تراجع', u); });
}
/* من متى بدا؟ إذا قال «قاعد أدرس» وما قال من متى */
const sinceAsk = async () => { const v = await pick('من متى بديت؟', [[0, 'توني بديت'], [10, '10 دقايق'], [15, 'ربع ساعة'], [30, 'نص ساعة'], [60, 'ساعة'], [90, 'ساعة ونص'], [120, 'ساعتين'], [-2, 'مدة ثانية'], [-1, 'أحدد الساعة']], {two: 1}); if (v === -2) return now() - await lenOwn('كم صارلك؟'); if (v >= 0) return now() - v; const s = today() * DAY + await hourAsk('متى بديت؟'); return s > now() ? s - DAY : s; };
/* المؤقت: من الحين، أو من وقت ما بدا وهو للحين مكمل. ring: ينبهه بعد كم دقيقة */
async function begin(r, n, ring = 0) {
  const c = await secOf(r, n, r.on ? 'شنو تسوي؟' : 'شنو بتبدي؟', ''), T = S.timer, sub = ['study', 'uni', 'hw'].includes(c) ? await findSub(n) : '', nm = more(r, c, sub); let u = snap();
  if (T && T.c === c && r.on && (r.s ?? null) === null && (!nm || nm === T.n)) { popLayer(); return toast(`المؤقت شغال، صارلك ${spanN(now() - T.s)}`); }
  let s = r.on && (r.s ?? null) === null ? await sinceAsk() : Math.min(r.s ?? now(), now());
  if (T) { const v = await pick(`المؤقت شغال على ${L.label(T)} من ${clock(T.s)}`, [[1, `وقّفه وابدا ${L.cat(c).n}`], [0, 'خله شغال']]); if (!v) return popLayer(); stopAt(Math.max(T.s, Math.min(s, now()))); }
  const X = s < now() - 1 ? L.clash(s, now()) : []; if (X.length) { const last = Math.max(...X.map(x => x.e)), nm = [...new Set(X.map(L.label))].join(' و'), v = await pick(`مكتوب عندك ${nm} بهالوقت. شنو الصج؟`, [[1, `${L.cat(c).n} بدل ${X.length > 1 ? 'اللي مكتوب' : The(nm)}`], ...(last < now() - 1 ? [[2, `المكتوب صح`, `وابدا ${L.cat(c).n} من ${clock(last)}`]] : [[3, 'المكتوب صح', `وابدا ${L.cat(c).n} من الحين`]])]); if (v === 1) X.forEach(x => L.carve(x, s, now())); else s = v === 2 ? last : now(); }
  const end = ring ? now() + ring : 0; S.hold = null; S.timer = {c, n: nm, sub: sub || undefined, s, ...(end ? {end} : {})}; save(); const card = x => `<div class="card" style="padding:12px 16px;font-size:16px;font-weight:600;text-align:center">${x}</div>`;
  done({ic: c, t: L.label(S.timer), s: now() - s < 1 ? 'بديت ' + clock(now()) + '، والمؤقت شغال' : `صارلك ${spanN(now() - s)}، من ${clock(s)}`, undo: u, extra: (end ? card(`أنبهك الساعة <span class="num">${clock(end)}</span>`) : `<div class="card ask" style="padding:12px 16px"><b style="font-size:17px;margin-bottom:9px">تبي أنبهك؟</b><div class="cx">${[[15, 'بعد ربع ساعة'], [30, 'نص ساعة'], [60, 'ساعة'], [120, 'ساعتين']].map(o => `<button data-u="${o[0]}">${o[1]}</button>`).join('')}<button data-u="x">غيرها</button></div></div>`) + card('لما تخلص قول: خلصت'),
    b1: async b => { if (!S.timer) return; if (b.dataset.u === 'x') { const m = await lenOwn('بعد كم أنبهك؟'); if (!S.timer) return; S.timer.end = now() + m; save(); popLayer(); return toast('أنبهك الساعة ' + clock(S.timer.end)); } S.timer.end = now() + +b.dataset.u; save(); for (const x of b.parentElement.children) x.classList.toggle('on', x === b); toast('أنبهك الساعة ' + clock(S.timer.end)); }});
}
/* «أبي أدرس ساعة»: أوقاته الفاضية اللي تكفي. إذا ما قال يوم، يدور بالأيام الجاية بعد */
async function slotAsk(q, d, min, c) {
  const road = L.sec(c)?.away ? L.sec(c).road || 0 : 0, A = []; for (let i = d; i < d + (d === today() ? 4 : 1) && A.length < 3; i++) A.push(...L.slots(i, min, {road, k: 3 - A.length}));
  return A.length ? pick('هذي أوقاتك الفاضية. متى يناسبك؟', [...A.map(x => [x.s, `${near(dayOf(x.s))} ${clock(x.s)} – ${clockP(x.e)}`, x.why]), [-1, 'أحدد الساعة']], {two: 0}) : -1;
}
/* المدة بس، بدون ما يهم بادي ولا بيبدي */
const howLong = n => TimeLog.parse('قعدت ' + n.replace(/(^| )(الحين|هالحين|بادي|ببدي|بديت|ابدا|ببدا|شغل|شغلي|بلش|ببلش|حط|حطلي|لي|بعد|عقب|و?نبهني|و?نبهيني|ال?مؤقت|ال?موقت|ال?تايمر)(?= |$)/g, ' ').replace(/(^| )(الحين|بعد|عقب)(?= |$)/g, ' '), new Date(), own()).min;
/* «مؤقت نص ساعة دراسة»، «نبهني بعد ساعة»، «بادي أدرس ساعة ونبهني» */
async function alarm(t, n, T, m) {
  const c = T.cat && L.sec(T.cat) ? T.cat : null; if (!m) { popLayer(); return S.timer ? ringSheet() : pickSheet(); }
  if (S.timer && (!c || c === S.timer.c)) { const u = snap(); S.timer.end = now() + m; save(); return done({ic: S.timer.c, t: `أنبهك الساعة ${clock(S.timer.end)}`, s: `${L.label(S.timer)}، صارلك ${spanN(now() - S.timer.s)}`, undo: u}); }
  return begin({cat: c || await secAsk('مؤقت حق شنو؟'), s: now(), src: n}, n, m);
}

/* ---------- الصلاة بالاسم: «بصلي العصر الحين»، «توني صليت العشاء» ----------
   العصر والعشاء هني اسم الصلاة مو وقت اليوم. كل وحدة بروحها 15، والثنتين مع بعض 20 */
const PRAYV = /(^| )(?:و|ب)?(?:بصلي|اصلي|نصلي|بنصلي|صليت|صلينا|مصلي|صلاه|الصلاه)(?= |$)/, NOPRAY = /(^| )(?:ما|بعد|عقب|قبل|لين|من|بعد ما|عقب ما|قبل لا) (?:ا?صلاه|بصلي|اصلي|صليت|صلينا)(?= |$)|(^| )(?:ذكرني|ذكريني|نبهني|نبهيني|كم|متي|شكثر)(?= |$)/;
const PN = {subh: '(?:ال)?(?:صبح|فجر)', dhuhr: '(?:ال)?ظهر', asr: '(?:ال)?عصر', maghrib: '(?:ال)?مغرب', isha: '(?:ال)?عشا(?:ء)?', dhuhrayn: '(?:ال)?ظهرين', ishaayn: '(?:ال)?عشا(?:ئ|ء|ي)?ين'}, PT_ = {subh: 'الصبح', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء', dhuhrayn: 'الظهرين', ishaayn: 'العشائين'}, PI = {subh: 0, dhuhr: 1, asr: 1, dhuhrayn: 1, maghrib: 2, isha: 2, ishaayn: 2};
/* الاسم لازم ورا «صلي» على طول، عشان «بصلي الساعة 3 العصر» يتم وقت */
function whichPray(n) { const m = /(?:صلي|صليت|صلينا|صلاه) (?:الحين |هالحين |صلاه |فرض )*(.+)$/.exec(n)?.[1]; if (!m) return null; const at = k => new RegExp('^' + PN[k] + '(?= |$)').test(m), two = (a, b) => new RegExp(`^${PN[a]} (?:و ?)${PN[b]}(?= |$)`).test(m); return two('dhuhr', 'asr') ? 'dhuhrayn' : two('maghrib', 'isha') ? 'ishaayn' : Object.keys(PN).find(at) || null; }
async function prayed(t, n) {
  const w = whichPray(n), i = PI[w], len0 = S.set.pl[/ين$/.test(PT_[w]) || !i ? i : 3], rest = n.replace(new RegExp(`(^| )و?(?:${Object.values(PN).join('|')})(?= |$)`, 'g'), ' ').replace(/(^| )(?:و?ال)?فضيله(?= |$)/g, ' ').replace(/\s+/g, ' ').trim();
  const T = TimeLog.parse(rest, new Date(), own()), past = has(n, 'صليت|صلينا|مصلي'), t0 = now(), d = today() + (T.day || 0), nowSaid = has(n, 'الحين|هالحين|توني|توه|قاعد|بادي|رايح|خلصت');
  let len = T.min || len0; const p = P.points(d)[i], f = P.fadila(d).find(x => x.i === i), good = (w === 'asr' || w === 'isha') && f ? f.s : p?.s ?? null; let s;
  /* «صليت العصر الساعة 3»: الساعة بروحها تنقرا من صيغة الموعد */
  const at = !T.clock ? null : T.from ?? TimeLog.parse('باجر بصلي ' + rest.replace(/(^| )(?:و?(?:صليت|صلينا|مصلي)|اليوم|امس|البارح|البارحه|توني|توه)(?= |$)/g, ' ').trim(), new Date(), own()).from;
  if (at !== null && at !== undefined) { let m = at; if (i && m < 720) m += 720; if (!i && m >= 720) m -= 720; s = d * DAY + m; }
  else if (past) { const near_ = d === today() && (nowSaid || T.min || good === null || t0 - good < 75 && t0 >= (p?.s ?? 0)); if (near_) s = p && t0 - p.s >= 5 ? Math.max(t0 - len, p.s) : t0 - len; else { const v = await pick('متى صليت؟', [...(d === today() ? [[-1, 'توني خلصت']] : []), ...(good !== null && good + len <= t0 ? [[good, f && good === f.s ? 'وقت الفضيلة' : 'على وقتها', clock(good)]] : []), [-2, 'أحدد الساعة']]); s = v === -1 ? t0 - len : v === -2 ? d * DAY + await hourAsk('متى صليت؟') : v; } }
  else if (d === today() && (nowSaid || good === null || p && t0 >= p.s && !(has(n, 'فضيله|الفضيله') && f && f.s > t0))) s = t0; else s = good ?? d * DAY + await hourAsk('الساعة كم؟');
  if (past && s + len > t0) { if (t0 - s >= 5) len = t0 - s; else s = t0 - len; }
  /* المؤقت شغال: قبل الصلاة ينحفظ. وإذا صلى وخلص، يكمل من بعدها. x: الثنتين مع بعض */
  const e = s + len, T0 = S.timer; let x = 0; if (T0 && s <= t0 && e > T0.s) { const u = snap(), v = await pick(`المؤقت شغال على ${L.label(T0)} من ${clock(T0.s)}`, past ? [[1, 'أشيل وقت الصلاة منه', 'والمؤقت يكمل بعدها'], [0, 'خله مثل ما هو']] : [[1, 'وقّفه وأصلي'], [0, 'خله شغال']]); if (v) { const q = T0.pom && {...T0.pom, o: L.pomAt(T0, Math.max(s, T0.s)).el}; stopAt(Math.max(s, T0.s)); if (past) { S.timer = {...T0, s: e, ...(q ? {pom: q, end: e + L.pomAll(q) - q.o} : {})}; save(); } kept = u; } else x = 1; }
  await keep([{s, e, c: 'pray', n: 'صلاة ' + PT_[w], pw: w, k: e <= t0 ? 'l' : 'p', ...(x ? {x} : {})}], '', n);
}
let kept = null;

/* ---------- يتكرر ---------- */
const WDS = {احد: 0, اثنين: 1, ثلاثا: 2, ثلاثاء: 2, اربعا: 3, اربعاء: 3, خميس: 4, جمعه: 5, سبت: 6}, WRE = '(?:و|ال|وال|و ?يوم ?ال?|يوم ?ال?)?(?:احد|اثنين|ثلاثاء|ثلاثا|اربعاء|اربعا|خميس|جمعه|سبت)', EVERY = new RegExp(`(^| )كل (?:اسبوع )?((?:${WRE})(?: (?:${WRE}))*)(?= |$)`);
/* «كل يوم»، «كل أحد وثلاثاء»: أرقام الأيام */
const weekdays = n => { if (has(n, 'كل يوم|يوميا')) return [0, 1, 2, 3, 4, 5, 6]; const m = EVERY.exec(n); return m ? [...new Set(m[2].split(' ').map(w => WDS[w.replace(/^و/, '').replace(/^يوم/, '').replace(/^ال/, '')]).filter(x => x !== undefined))].sort() : []; };
/* قال ساعة = موعد يتكرر. قال مدة بس = هدف كل يوم */
async function every(t, n, days) {
  const rest = n.replace(/(^| )(كل يوم|يوميا|باليوم)(?= |$)/g, ' ').replace(EVERY, ' ').replace(/\s+/g, ' ').trim(), T = TimeLog.parse('باجر ' + rest, new Date(), own()), dama = has(n, '(?:ال)?داما') && M.dama(iso(today())) !== null && !L.sec('dama');
  const goal_ = () => { setDraft({k: 'd', c: dama ? 'dama' : T.cat && L.sec(T.cat) ? T.cat : '', t: T.min || 15}); go('#/goal/day'); }; if (!T.clock && days.length === 7) { if (T.min) return goal_(); if (await pick('كل يوم بساعة محددة؟', [[1, 'إي، بساعة محددة', 'ينحط موعد كل يوم'], [0, 'لا، أي وقت باليوم', 'ينحط هدف كل يوم']]) === 0) return goal_(); }
  const d = today() + 1, e = await settle({...T, src: rest, kind: 'plan', d, s: T.from === null ? null : d * DAY + T.from, e: T.to === null ? null : d * DAY + T.to}, rest, rest); let a = e.s % DAY; const len = e.e - e.s, w = /(?:^| )عندي (.+?)(?= من | الساعه | لمده |$)/.exec(rest)?.[1] || '', nm = w && w.length < 26 && !/\d/.test(w) && w.replace(/^ال/, '') !== norm(L.cat(e.c).n).replace(/^ال/, '') ? pretty(w, said) : e.n;
  for (let i = 0; i < 4; i++) { const r = {id: uid(), c: e.c, sub: e.sub, n: nm, a, b: a + len, days, from: days.includes(dow(today())) && a <= now() % DAY ? today() + 1 : today()}, k = L.repClash(r); if (k && await pick(`${near(k.d)}، مكتوب عندك ${L.label(k.x)} من ${clock(k.x.s)} لين ${clock(k.x.e)}. شنو تبي؟`, [[1, 'خلهم مع بعض'], [0, 'بغيّر الساعة']]) === 0) { a = await hourAsk('الساعة كم؟'); continue; }
    const u = snap(); S.rep.push(r); save(); return done({ic: r.c, t: `${nm || L.cat(r.c).n}، ${repText(days)}`, s: `من ${clockAP(a)} لين ${clockAP(a + len)}`, undo: u, b2: ['شوف الشهر', () => go('#/month')]}); }
}
async function finish(r, n) {
  if (S.timer) { const T = S.timer, u = snap(), lb = L.label(T); if (r.cat && r.cat !== T.c && L.sec(r.cat)) { const v = await pick(`المؤقت شغال على ${lb}. شنو خلصت؟`, [[1, lb], [0, L.cat(r.cat).n]]); if (!v) return keepNew(r, n); } const d = stopAt(now()); if (!d) return note('أقل من دقيقة', 'ما انحفظ شي، والمؤقت وقف.'); const wk = L.sumOf(T.c, weekOf(today()) * DAY, now()); return done({ic: T.c, t: `${lb}، ${span(d)}`, s: `من ${clock(T.s)} لين ${clock(now())}`, undo: u, extra: `<div class="card r sb" style="padding:12px 16px;font-size:17px"><b>${esc(L.cat(T.c).n)} هالأسبوع</b><b class="num">${spanN(wk)}</b></div>`}); }
  return keepNew(r, n);
}
const keepNew = async (r, n) => { const e = await settle({...r, kind: 'log', d: today(), s: null, e: null, min: null, ask: []}, n, ''); if (e) await keep([e], said, n); };

/* ---------- موعد وتذكير ---------- */
const MIN = [[540, '9:00 الصبح'], [720, '12:00 الظهر'], [1020, '5:00 العصر'], [1200, '8:00 بالليل']];
const pretty = (s, raw) => { const W = raw.replace(/[،,.؟!]/g, ' ').split(/\s+/); return s.split(' ').map(w => W.find(x => norm(x) === w) || W.find(x => norm(x).replace(/^(ب|ل|و)/, '') === w)?.slice(1) || w).join(' '); };
async function dayAsk(q = 'أي يوم؟') { const t = today(), v = await pick(q, [[t, 'اليوم'], [t + 1, 'باجر'], ...[2, 3, 4, 5, 6].map(i => [t + i, DAYS[dow(t + i)], dayText(t + i).replace(/^\S+ /, '')]), [-1, 'يوم ثاني']], {two: 1}); return v !== -1 ? v : typed(q, `<input class="in" type="date" min="${iso(t)}" aria-label="${q}">`, 'تمام', b => $('input', b).value ? fromIso($('input', b).value) : null); }
const timeAsk = async (q, none) => { const v = await pick(q, [...MIN, [-1, 'ساعة ثانية'], ...(none ? [[-2, 'ما أدري للحين']] : [])], {two: 1}); return v === -2 ? null : v !== -1 ? v : hourAsk(q); };
/* اليوم ما يطابق التاريخ: يسأله أي واحد الصح */
async function dayFix(r, t) { if (!r.ask.includes('اليوم ما يطابق التاريخ')) return r.date ? fromIso(r.date) : null; const d = fromIso(r.date), w = Object.entries({الاحد: 0, الاثنين: 1, الثلاثا: 2, الثلاثاء: 2, الاربعا: 3, الاربعاء: 3, الخميس: 4, الجمعه: 5, السبت: 6}).find(x => has(norm(t), '(?:ب)?' + x[0]))?.[1], a = [d - 3, d - 2, d - 1, d + 1, d + 2, d + 3].find(x => dow(x) === w); return pick('اليوم والتاريخ ما يركبون على بعض. أي واحد؟', [[d, dayText(d)], ...(a !== undefined ? [[a, dayText(a)]] : [])]); }
async function appoint(t, raw, n) {
  const rem = has(n, 'ذكرني|ذكريني'), r = Exam.create(norm(t).replace(/(^| )(ال)?(موعد|ذكرني|ذكريني|عزيمه|حجز)(?= |$)/, '$1امتحان'), new Date()); let nm = r ? pretty(r.subject.replace(/^(اني|ان) /, ''), raw) : '';
  if (!nm) nm = await typed('شنو الموعد؟', '<input class="in" maxlength="40" aria-label="اسم الموعد">', 'تمام', b => $('input', b).value.trim()); if (!rem && !/^موعد|عزيم|حجز/.test(nm)) nm = (has(n, '(?:ال)?موعد') ? 'موعد ' : has(n, 'عزيمه') ? 'عزيمة ' : 'حجز ') + nm;
  const d = (r && await dayFix(r, t)) ?? await dayAsk(), m = r?.time ? toMin(r.time) : await timeAsk('الساعة كم؟'), len = rem ? 15 : await pick('كم ياخذ؟', [[30, 'نص ساعة'], [60, 'ساعة'], [120, 'ساعتين'], [180, '3 ساعات'], [-1, 'غيرها']], {two: 1}).then(v => v < 0 ? lenOwn('كم ياخذ؟') : v), s = d * DAY + m; let rd = 0; if (!rem) rd = await pick('الطريق له كم؟', [[0, 'ما في طريق'], [15, 'ربع ساعة'], [30, 'نص ساعة'], [45, '45 دقيقة'], [-1, 'غيرها']], {two: 1}).then(v => v < 0 ? lenOwn('الطريق له كم؟', 240) : v);
  await keep([{s, e: s + len, c: 'other', n: nm, k: s + len <= now() ? 'l' : 'p', fix: 1, ...(rd ? {road: rd} : {})}], '', n);
}

/* ---------- العطل: «عندي عطلة من الخميس لين الأحد». إذا اليوم مو واضح، يفتح له النموذج ---------- */
const MN = 'يناير|فبراير|مارس|ابريل|مايو|يونيو|يوليو|اغسطس|سبتمبر|اكتوبر|نوفمبر|ديسمبر', WKD = '(?:يوم )?(?:ال)?(?:احد|اثنين|ثلاثاء|ثلاثا|اربعاء|اربعا|خميس|جمعه|سبت)';
function oneDay(x) { x = x.trim(); if (!x) return null; const T0 = today(); if (has(x, '(?:عقب|بعد) (?:باجر|بكره)')) return {d: T0 + 2}; if (has(x, 'باجر|بكره')) return {d: T0 + 1}; if (has(x, 'اليوم')) return {d: T0}; const r = dayWord(x, x); return r && !r.bad ? {d: r.day, wk: !r.date} : null; }
function holiday(raw, n) {
  const at = n.search(new RegExp('(?:^| )' + HOL + '(?= |$)')), q = n.slice(at).trim().replace(/^\S+ ?/, ''), pre = n.slice(0, at), R = /^(.*?)(?:(?:^| )من )?((?:(?! من ).)*?) (?:لين|الي|لحد|حتي) (.+)$/.exec(' ' + q), mon = x => new RegExp('(' + MN + ')').exec(x)?.[1]; let a = null, b = null;
  if (R) { b = oneDay(R[3]); a = oneDay(R[2]) || (mon(R[3]) && !mon(R[2]) ? oneDay(R[2].replace(/^.*?(\S+)$/, '$1') + ' ' + mon(R[3])) : null); if (a && b) while (b.wk && b.d < a.d) b.d += 7; }
  else { a = oneDay(q) || oneDay(pre); const k = has(n, 'اسبوعين') ? 14 : has(n, 'اسبوع') ? 7 : has(n, 'يومين') ? 2 : +(/(\d+) (?:ايام|يوم)(?= |$)/.exec(n)?.[1] || 1); if (a) b = {d: a.d + Math.max(1, Math.min(120, k)) - 1}; }
  const nm = q.replace(new RegExp(`(^| )(من|لين|يوم|باجر|بكره|عقب|بعد|اليوم|اسبوع|اسبوعين|يومين|\\d|${WKD}(?= |$)).*$`), '').trim(), kind = /اجاز/.test(n) ? 'إجازة' : 'عطلة', name = nm ? (kind + ' ' + pretty(nm, raw)).slice(0, 30) : kind;
  if (!a || !b || b.d < a.d || b.d < today()) { go('#/subs'); return editOff(null, {n: nm ? name : '', a: a ? iso(a.d) : '', b: a && b && b.d >= a.d ? iso(b.d) : ''}); }
  const u = snap(), o = {id: uid(), n: name, a: iso(a.d), b: iso(b.d)}; S.off.push(o); save(); done({ic: 'day', t: o.n, s: offText(o) + '. المحاضرات ما تطلع فيها', undo: u, b2: ['عدّل', () => { go('#/subs'); editOff(S.off.find(z => z.id === o.id)); }]});
}

/* ---------- الغياب: «غبت عن الكيمياء اليوم» ---------- */
async function missed(n) {
  const t = today(), one = has(n, 'اول (?:امس|البارح|البارحه)') ? t - 2 : has(n, 'امس|البارح|البارحه') ? t - 1 : oneDay(n)?.d; let d = one, id = await findSub(n); while (d > t) d -= 7; const day = d === undefined ? null : lectures('', d * DAY, (d + 1) * DAY);
  if (!id) { const C = [...new Set((day || lectures()).map(x => x.sub))]; if (!C.length) { go('#/abs'); return toast('أي مادة؟ اضغط «غبت محاضرة»'); } id = day && C.length === 1 ? C[0] : await pick('أي مادة غبت؟', C.map(c => [c, L.sub(c).n])); }
  const x = day ? day.filter(z => z.sub === id).pop() : lectures(id)[0]; if (d === undefined) d = x ? dayOf(x.s) : t; const u = absent(L.sub(id), d, x), s = L.sub(id);
  done({ic: 'study', t: `غياب ${s.n}`, s: `${near(d)}، ${u ? missText(s) : 'مكتوب من قبل'}`, undo: u || (() => {}), b2: ['الغياب', () => go('#/abs')]});
}

/* ---------- الواجبات ---------- */
async function homework(t, n) { const r = Exam.create(norm(t).replace(/(^| )(ال)?(واجب|واجبات|بروجكت|تسليم)(?= |$)/, '$1امتحان'), new Date()), sub = await findSub(n), d = (r && await dayFix(r, t)) ?? await dayAsk('متى التسليم؟'), nm = 'واجب ' + (sub ? L.sub(sub).n : r?.subject ? pretty(r.subject, said) : ''), u = snap(), h = {id: uid(), n: nm.trim(), sub, due: iso(d), time: r?.time || null, done: '', at: []}; S.hw.push(h); save(); done({ic: 'hw', t: h.n, s: 'التسليم ' + X.hwWhen(h), undo: u, b2: ['التنبيهات', () => go(`#/hw/${h.id}/at`)]}); }
async function hwDone(n) { const O = S.hw.filter(h => !h.done); if (!O.length) return false; const sub = subIn(n)[0]?.[0].id, C = sub ? O.filter(h => h.sub === sub) : O, id = C.length === 1 && (sub || O.length === 1) ? C[0].id : await pick('أي واجب خلصت؟', [...(C.length ? C : O).slice(0, 6).map(h => [h.id, h.n, h.due ? near(fromIso(h.due)) : '']), [0, 'ولا واحد منهم']]); if (!id) return false; const u = snap(), h = S.hw.find(x => x.id === id); h.done = iso(today()); save(); done({ic: 'hw', t: h.n, s: 'خلصته' + (h.due && h.due >= h.done ? '، قبل موعده' : ''), undo: u}); return true; }

/* ---------- الامتحان ---------- */
async function exam(t, raw) {
  const r = Exam.create(t, new Date()); if (!r) return time(t, norm(t)); const ty = {كويز: 'كويز', فاينل: 'فاينل', ميدتيرم: 'ميدتيرم', مدتيرم: 'ميدتيرم', ميد: 'ميدتيرم'}[r.type.replace(/ي$/, '')] || 'امتحان'; let sub = r.subject ? subIn(r.subject)[0]?.[0].id || '' : '', nm = sub ? L.sub(sub).n : r.subject ? pretty(r.subject, raw) : '';
  if (sub) { const w = norm(nm).replace(/^ال/, ''), q = r.subject.replace(/^ال/, ''); if (q !== w && /\d$/.test(q) && q.replace(/ ?\d+$/, '') === w.replace(/ ?\d+$/, '')) { sub = ''; nm = pretty(r.subject, raw); } }
  if (!nm) { const v = S.subs.length ? await pick('امتحان شنو؟', [...S.subs.map(s => [s.id, s.n]), [0, 'مادة ثانية']]) : 0; if (v) { sub = v; nm = L.sub(v).n; } else nm = await typed('شنو المادة؟', '<input class="in" maxlength="40" aria-label="المادة">', 'تمام', b => $('input', b).value.trim()); }
  if (r.ask.includes('التاريخ')) r.date = null; const d = await dayFix(r, t) ?? await dayAsk('متى الامتحان؟'), tm = r.time || await timeAsk('الساعة كم؟', 1).then(m => m === null ? null : hhmm(m)), full = nm + (ty !== 'امتحان' && !nm.includes(ty) ? ' ' + ty : '');
  const same = S.exams.find(x => x.n === full && !X.over(x)); if (same) { const v = await pick(`عندك امتحان ${full} من قبل، ${X.whenText(same)}`, [[1, 'غيّر موعده لهذا'], [0, 'هذا امتحان ثاني']]); if (v) { const u = snap(); same.date = iso(d); if (tm) same.time = tm; save(); return done({ic: 'exam', t: 'امتحان ' + full, s: X.whenText(same), undo: u, b2: ['افتحه', () => go('#/exam/' + same.id)]}); } }
  const u = snap(); if (!sub) { const s = {id: uid(), n: nm, abs: [], gr: []}; S.subs.push(s); sub = s.id; } const x = {id: uid(), type: ty, n: full, sub, date: iso(d), time: tm, unit: 'ch', done: [], at: []}; S.exams.push(x); save(); done({ic: 'exam', t: 'امتحان ' + x.n, s: X.whenText(x), undo: u, b2: ['كمّل', () => go(`#/exam/${x.id}/at`)]});
}
async function which(n, q) { const U = X.upcoming(), on = /^#\/exam\/([^/]+)/.exec(location.hash)?.[1]; if (!U.length) return null; const F = subIn(n).map(x => x[0].id), C = U.filter(x => F.includes(x.sub)); if (C.length === 1) return C[0]; if (!C.length && on && X.find(on)) return X.find(on); if (!C.length && U.length === 1) return U[0]; return X.find(await pick(q, (C.length ? C : U).map(x => [x.id, x.n, X.whenText(x)]))); }
async function chapters(t, n, T) {
  if (T.min !== null && !has(n, 'خلصت|مخلص|باقي|باجي')) return false; const am = Exam.amount(t), say = has(n, 'خلصت|مخلص|توني|باقي|باجي|درست|بديت|وصلت|راجعت'), x = await which(n, 'أي امتحان؟');
  if (!x) { const v = await pick('ما عندك امتحان مكتوب. نضيف واحد؟', [[1, 'إي، ضيفه'], [0, 'لا']]); if (v) { const {editExam} = await import('./pages/exam.js'); popLayer(); editExam(); } else popLayer(); return true; }
  if (!say && am.n) { DRAFT['n' + x.id] = {u: has(n, '(?:ال)?(?:سكشن|سكاشن)') && !has(n, '(?:ال)?شابتر.*') ? 'sec' : /صفح/.test(n) ? 'page' : 'ch', n: am.n, same: am.per ? 0 : x.secs ? 0 : null, secs: am.per ? Array(am.n).fill(am.per) : []}; go(`#/exam/${x.id}/n`); return true; }
  if (!x.done.length) { toast('أول شي قول كم شابتر داخل بالامتحان'); go(`#/exam/${x.id}/n`); return true; }
  const was = X.pct(x), un = X.U[x.unit] || X.U.ch; let d = x.done.slice(); const P = i => x.secs ? x.secs[i] : 1; let r = null;
  if (x.secs && /سكشن|سكاشن/.test(n)) { for (let i = 0; i < d.length && !r; i++) { const q = Exam.progress(t, {done: d, per: P(i)}); if (!q.ask.length && q.done.some((v, j) => v !== d[j] && j === i)) r = q; } } r ||= Exam.progress(t, {done: d, per: 1}); d = r.done;
  if (r.ask.length) { const a = r.ask.join(' '), two = /قصدك شابتر (\d+) و(\d+)/.exec(a); if (two) { const v = await pick(`قصدك ${un[0]} ${two[1]} و${two[2]}؟`, [[1, 'إي، الثنين'], [0, 'لا']]); d = x.done.slice(); if (v) { d[two[1] - 1] = 1; d[two[2] - 1] = 1; } else d = null; }
    else d = null; if (!d) { const no = /ما في (\d+)/.exec(a), o = x.done.map((v, i) => [i, un[0] + ' ' + (i + 1), v >= 1 ? 'خالص من قبل' : '']); if (o.length > 24) { const v = await typed(`وصلت ${un[0]} رقم كم؟`, `<input class="in num" inputmode="numeric" maxlength="3" aria-label="رقم" style="font-size:24px;text-align:center">`, 'احفظ', b => { const k = parseInt($('input', b).value, 10); return k >= 0 && k <= o.length ? k : null; }); d = x.done.map((_, i) => i < v ? 1 : 0); } else { const v = await many(no ? `ما في ${un[0]} ${no[1]}، عندك ${X.units(o.length, x.unit)}. شنو خلصت؟` : 'شنو خلصت؟ اختارهم', o, x.done.map((q, i) => q >= 1 ? i : -1).filter(i => i >= 0)); d = x.done.map((q, i) => v.includes(i) ? 1 : q >= 1 ? 0 : q); } } }
  const old = x.done; x.done = d; let ex = null; if (T.min !== null && T.cat && !T.ask.length && T.from !== null && L.sec(T.cat)) { const s = today() * DAY + T.day * DAY + T.from, e = s + T.min; if (e <= now() + 1 && !L.clash(s, e).length) ex = addE({s, e, c: T.cat, sub: x.sub, n: '', k: 'l'})[0]; } save();
  setResult({id: x.id, was, said, undo: () => { x.done = old; if (ex) delE(ex.id); save(); }}); go('#/exam/' + x.id); if (ex) toast('وانحسبت ' + span(ex.e - ex.s) + ' دراسة'); return true;
}
/* كلام داخل صفحات الامتحان: التنبيهات والكمية */
export async function examCtx(id, step, t, n) {
  const x = X.find(id) || S.hw.find(h => h.id === id); if (!x) return false; const pg = `#/${X.find(id) ? 'exam' : 'hw'}/${id}/at`;
  if (step === 'at' || has(n, '(?:ال)?(?:تنبيه|تنبيهات|تنبيهين|اشعار|اشعارات|اشعارين)|نبهني|ذكرني') && !has(n, EX)) { const r = Exam.alerts(t); if (step !== 'at' && r.count === null && !r.at.length) return false; if (r.count === null && !r.at.length) { toast('ما فهمت. اختارهم من هني'); go(pg); return true; } DRAFT[id] = {n: r.count ?? r.at.length, at: r.count === 0 ? [] : r.at}; if (r.ask.length) toast(r.ask[0] === 'متى' ? 'اختار متى' : 'العدد ما يطابق، كمّل الاختيار'); go(pg); return true; }
  if (step === 'n') { const r = Exam.amount(t), m = r.n ?? +(/\d+/.exec(n) || [0])[0]; if (!m) { toast('ما فهمت العدد. حطه من هني'); go(`#/exam/${id}/n`); return true; } DRAFT['n' + id] = {u: /صفح/.test(n) ? 'page' : /سكشن|سكاشن/.test(n) && !/شابتر/.test(n) ? 'sec' : 'ch', n: m, same: r.per ? 0 : null, secs: r.per ? Array(m).fill(r.per) : []}; go(`#/exam/${id}/n`); return true; }
  return false;
}
export async function alertsAny(t, n) { if (!has(n, '(?:ال)?(?:تنبيه|تنبيهات|تنبيهين|اشعار|اشعارات|اشعارين)|نبهني')) return false; const r = Exam.alerts(t); if (r.count === null && !r.at.length) return false;
  if (has(n, '(?:ال|ل|لل)?واجب(?:ات)?')) { if (has(n, 'عندي|علي') || !/تنبيه|اشعار|قبل/.test(n)) return false; const O = S.hw.filter(h => !h.done && h.due), sb = subIn(n)[0]?.[0].id, C = O.filter(h => h.sub === sb), W = C.length ? C : O; if (!W.length) return false; const h = W.length === 1 ? W[0].id : await pick('تنبيهات أي واجب؟', W.slice(0, 8).map(h => [h.id, h.n, X.hwWhen(h)])); return examCtx(h, 'at', t, n); }
  if (!X.upcoming().length) return false; const x = await which(n, 'تنبيهات أي امتحان؟'); return x ? examCtx(x.id, 'at', t, n) : false; }

/* ---------- الهدف ---------- */
/* رقم من الكلام: نستعمل قارئ الأسعار المجرب نفسه */
const number = s => { const r = Understand('صرفت ' + s + ' دينار على غدا', {cats: [{id: 'other', name: 'x'}], methods: [{id: 'c', name: 'c'}], lastP: 'c', items: []}, new Date()); return r.items?.length === 1 ? r.items[0].a / 1000 : null; };
function goal(n) {
  const W = n.split(' '), before = r => { const i = W.findIndex(w => r.test(w)); if (i < 0) return null; for (let k = Math.max(0, i - 3); k < i; k++) { const v = number(W.slice(k, i).join(' ')); if (v && Number.isInteger(v)) return v; } return null; }, D = {k: null, c: '', t: null, big: ''}, tl = TimeLog.parse(n.replace(/(^| )(ابي|هدفي|هالشهر|بالشهر)(?= |$)/g, ' '), new Date(), own()), c = tl.cat && L.sec(tl.cat) ? tl.cat : '';
  if (/انام قبل/.test(n)) { const h = /قبل (?:الساعه )?(\S+)/.exec(n)?.[1], v = {12: 24, 1: 25, 10: 22, 11: 23, 9: 21}[number(h || '')] || {حداعش: 23, احدعش: 23, عشر: 22, اثنعش: 24, ثنعش: 24, وحده: 25}[h] || 23; Object.assign(D, {k: 'n', c: 'sleep', h: v > 24 ? 1 : v, t: before(/^(ليله|ليالي)$/) || 20}); }
  else if (/دينار|دنانير|مصاريف|اصرف|صرف/.test(n)) { const v = before(/^(دينار|دنانير)$/) || number(W.filter(w => /\d/.test(w) || number(w)).join(' ')); D.k = 'm'; D.t = v ? Math.round(v) : null; const m = M.book().cats.find(z => z.id !== 'other' && norm(z.name).split(' ').some(w => w.length > 3 && W.some(q => q.replace(/^(ال|و|ب|لل)/, '') === w.replace(/^(ال|و)/, '')))); if (m) D.mc = m.id; }
  else if (/ساع/.test(n)) Object.assign(D, {k: 'h', c, t: /ساعتين/.test(n) ? 2 : before(/^(ساعه|ساعات)$/)}); else if (/مره|مرات|مرتين/.test(n)) Object.assign(D, {k: 't', c, t: /مرتين/.test(n) ? 2 : before(/^(مره|مرات)$/)}); else Object.assign(D, {k: c ? 'h' : null, c});
  setDraft(D); go('#/goal'); if (D.k && !D.t) toast('كم؟ حط العدد'); else if ((D.k === 'h' || D.k === 't') && !D.c) toast('اختار حق شنو');
}
