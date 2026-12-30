/* الشهر كامل: كل يوم ونقاط أقسامه، والامتحانات، واليوم اللي تختاره تحته */
import {$, esc, now, today, DAY, dow, iso, fromIso, ym, monStart, monNext, MON, D7, clock, clockAP, dayText, near, span} from '../util.js';
import {S} from '../store.js'; import * as L from '../line.js'; import * as X from '../exams.js';
import {I, badge, col, inner, stars, refresh, pair} from '../ui.js'; import {hijri, HM} from '../hijri.js'; import {info} from './today.js';

/* الأسبوع ولا الشهر: نفس المفتاح بالصفحتين */
export const seg = m => `<div class="card seg"><button class="${m ? '' : 'on'}" data-go="#/week">الأسبوع</button><button class="${m ? 'on' : ''}" data-go="#/month">الشهر</button></div>`;
let sel = 0;
const SKIP = new Set(['sleep', 'road', 'pray', 'exam']);
/* أكثر ثلاث أقسام بهاليوم */
function dots(d) {
  const by = {}; for (const e of L.between(d * DAY, (d + 1) * DAY, true)) if (!SKIP.has(e.c)) by[e.c] = (by[e.c] || 0) + Math.min(e.e, (d + 1) * DAY) - Math.max(e.s, d * DAY);
  return Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
}
export function render(el, arg) {
  const k = arg || ym(today()), a = monStart(k), n = monStart(monNext(k)) - a, off = (dow(a) + 1) % 7, t = today(); if (!sel || ym(sel) !== k) sel = k === ym(t) ? t : a;
  const h1 = hijri(a), h2 = hijri(a + n - 1), hj = h1.m === h2.m ? `${HM[h1.m]} ${h1.y}` : `${HM[h1.m]}${h1.y === h2.y ? '' : ' ' + h1.y} – ${HM[h2.m]} ${h2.y}`;
  const cell = i => { const d = a + i, ex = S.exams.some(x => x.date === iso(d)), hw = S.hw.some(x => x.due === iso(d) && !x.done), of = L.offOn(d), D = dots(d); return `<button class="dy${d === sel ? ' on' : ''}${d === t ? ' td' : ''}${ex ? ' ex' : ''}" data-d="${d}" aria-label="${dayText(d)}${ex ? '، امتحان' : ''}${hw ? '، واجب' : ''}${of ? '، عطلة' : ''}" aria-pressed="${d === sel}"><b class="num">${i + 1}</b><span>${D.map(c => `<i style="background:${d === sel ? 'currentColor' : col(c)}"></i>`).join('')}</span>${ex ? '<em>امتحان</em>' : hw ? '<em class="w">واجب</em>' : of ? '<em class="o">عطلة</em>' : ''}</button>`; };
  const A = L.dayList(sel).filter(e => !L.auto(e) && e.k !== 't'), E = S.exams.filter(x => x.date === iso(sel) && !x.time), H = S.hw.filter(x => x.due === iso(sel)), ln = (ic, a, b, c, x) => `<button class="row" style="border-top:1px solid var(--line)" ${x}>${badge(ic, 38)}<span class="fx"><b class="ell" style="font-size:17px;display:block;line-height:1.3">${esc(a)}</b>${b ? `<span class="sub ell" style="font-size:14.5px;display:block">${esc(b)}</span>` : ''}</span>${c ? `<b class="num" style="font-size:17px">${c}</b>` : ''}</button>`;
  const O = L.offOn(sel), L_ = [...(O ? [ln('day', O.n, 'عطلة، ما فيه محاضرات', '', 'data-go="#/subs"')] : []), ...E.map(x => ln('exam', 'امتحان ' + x.n, '', '', `data-go="#/exam/${x.id}"`)), ...H.map(x => ln('hw', x.n, x.done ? 'خلصته' : 'التسليم', '', 'data-go="#/subs"')), ...A.map(e => ln(e.c, L.label(e), e.k === 'x' ? '' : info(e), clockAP(e.s), e.k === 'x' ? `data-go="#/exam/${e.ex}"` : `data-item="${esc(e.id)}" data-day="${sel}"`))];
  el.innerHTML = `${inner(stars())}<div class="pg"><div class="r sb" style="padding:max(26px,calc(var(--sat) + 8px)) 6px 0"><div><b style="font-size:27px;line-height:1.25;display:block">${MON[+k.slice(5) - 1]} <span class="num">${k.slice(0, 4)}</span></b><div class="sub" style="font-size:16px">${hj}</div></div><div class="r"><button data-go="#/month/${monNext(k, -1)}" aria-label="الشهر اللي قبله" style="padding:9px 6px">${I('back', 24, 'currentColor', 2.6)}</button><button data-go="#/month/${monNext(k)}" aria-label="الشهر اللي بعده" style="padding:9px 6px">${I('left', 24, 'currentColor', 2.6)}</button></div></div>${seg(1)}
  <div class="card mth"><div class="wd7">${D7.map(d => `<span>${d}</span>`).join('')}</div><div class="dys">${'<span></span>'.repeat(off)}${Array.from({length: n}, (_, i) => cell(i)).join('')}</div></div>
  <div class="card" style="padding:4px 15px"><div class="r sb" style="min-height:46px"><b style="font-size:17px">${dayText(sel)}</b><button data-go="#/day/${iso(sel)}" style="color:var(--acc);font-weight:700;min-height:44px">افتح اليوم</button></div>${L_.length ? L_.join('') : `<div class="sub" style="padding:2px 0 12px">ما في شي مكتوب</div>`}</div><button class="alt card" data-act="add" data-day="${sel}">ضيف موعد</button>${pair([['months', 'cal', 'شهر بشهر', 'آخر 6 شهور'], ['year', 'star', 'ملخص السنة', iso(t).slice(0, 4)]])}</div>`;
  el.onclick = e => { const d = e.target.closest('[data-d]'); if (d) { sel = +d.dataset.d; refresh(); } };
}
