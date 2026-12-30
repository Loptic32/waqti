/* النماذج: تعديل موعد، إضافة موعد، اختيار القسم */
import {$, $$, esc, now, today, dayOf, DAY, iso, fromIso, hhmm, toMin, span, clock, near, uid, dow, D7, latin} from './util.js';
import {S, save, snap, addE, setE, getE} from './store.js';
import * as L from './line.js'; import {I, badge, sheet, toast, popLayer, go, col, solid, icon} from './ui.js';

export const secs = () => S.secs;
/* أزرار الأقسام بأيقوناتها */
export const secChips = (on, attr, extra = '') => `<div class="cx">${S.secs.map(x => `<button type="button" class="r${x.id === on ? ' on' : ''}" style="gap:7px${x.id === 'misc' ? ';border-style:dashed' : ''}" ${attr}="${esc(x.id)}">${I(x.ic, 19, col(x.id), 2.2)}${esc(x.n)}</button>`).join('')}${extra}</div>`;
export const pickIn = (root, sel, f) => root.addEventListener('click', e => { const b = e.target.closest(sel); if (!b || !root.contains(b)) return; for (const x of b.parentElement.children) x.classList.toggle('on', x === b); f && f(b); });

/* رقم أو مدة على كيفه، ترجع بالدقايق. k: كم وحدة تنعرض (0 يعني رقم بس) */
const UN = [[1, 'دقيقة'], [60, 'ساعة'], [DAY, 'يوم'], [7 * DAY, 'أسبوع']];
export const numIn = (k = 2) => `<input class="in num" data-num inputmode="decimal" maxlength="5" autocomplete="off" aria-label="الرقم" placeholder="اكتب الرقم" style="font-size:24px;text-align:center">${k ? `<div class="card seg" style="padding:4px;border-radius:14px;margin-top:9px">${UN.slice(0, k).map((u, i) => `<button type="button" data-un="${u[0]}" class="${i ? '' : 'on'}" aria-pressed="${!i}">${u[1]}</button>`).join('')}</div>` : ''}`;
export const numOf = (b, lo, hi) => { const m = Math.round(parseFloat(latin($('[data-num]', b).value)) * +($('[data-un].on', b)?.dataset.un || 1)); return m >= lo && m <= hi ? m : null; };
document.addEventListener('click', e => { const u = e.target.closest?.('[data-un]'); if (u) for (const z of u.parentElement.children) { z.classList.toggle('on', z === u); z.setAttribute('aria-pressed', z === u); } });
export const numSheet = (q, f, {k = 2, lo = 1, hi = DAY} = {}) => sheet(q, `${numIn(k)}<p class="bad" hidden style="font-weight:600;margin-top:10px">اكتب رقم من ${k ? `${span(lo)} لين ${hi % DAY ? span(hi) : hi / DAY === 1 ? 'يوم' : hi / DAY + ' يوم'}` : `${lo} لين ${hi}`}</p><button class="big" style="margin-top:14px">تمام</button>`, b => { const i = $('[data-num]', b), ok = () => { const v = numOf(b, lo, hi); if (v === null) { $('.bad', b).hidden = false; return i.focus(); } f(v); }; $('.big', b).onclick = ok; i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }; i.focus({preventScroll: true}); });

/* مرة، كل يوم، أو أيام يختارها */
const REP = [['1', 'مرة'], ['d', 'كل يوم'], ['w', 'أيام أختارها']], WD = [6, 0, 1, 2, 3, 4, 5];
/* rp: يعرض التكرار. الأيام: [] يعني مرة وحدة */
export function itemForm(x, title, onSave, del, rp = 0) {
  let c = x.c, su = x.sub || '', D = new Set(x.days || []), md = !D.size ? '1' : D.size === 7 ? 'd' : 'w'; const day = dayOf(x.s), subs = S.subs.length ? `<div id="fs" ${['study', 'uni', 'hw'].includes(c) ? '' : 'hidden'}><span class="lb">أي مادة؟</span><div class="cx">${S.subs.map(s => `<button type="button" class="${s.id === su ? 'on' : ''}" data-s="${s.id}">${esc(s.n)}</button>`).join('')}</div></div>` : '';
  sheet(title, `<span class="lb">شنو؟</span>${secChips(c, 'data-c')}${subs}<label class="lb" for="fn">اسمه (إذا تبي)</label><input id="fn" class="in" maxlength="60" value="${esc(x.n || '')}" placeholder="${esc(c ? L.cat(c).n : 'مثلاً موعد الأسنان')}">
  <div class="g2"><div><label class="lb" for="fa">من</label><input id="fa" class="in" type="time" value="${hhmm(x.s)}"></div><div><label class="lb" for="fb">لين</label><input id="fb" class="in" type="time" value="${hhmm(x.e)}"></div></div>
  ${rp ? `<span class="lb">يتكرر؟</span><div class="card seg" id="fm" style="padding:4px;border-radius:14px">${REP.map(r => `<button type="button" data-r="${r[0]}" class="${md === r[0] ? 'on' : ''}">${r[1]}</button>`).join('')}</div><div id="fw" class="wk7" ${md === 'w' ? '' : 'hidden'}>${WD.map((d, i) => `<button type="button" data-d="${d}" class="${D.has(d) ? 'on' : ''}" aria-pressed="${D.has(d)}">${D7[i]}</button>`).join('')}</div>` : ''}<div id="fy" ${md === '1' ? '' : 'hidden'}><label class="lb" for="fd">اليوم</label><input id="fd" class="in" type="date" value="${iso(day)}"></div>
  <label class="lb" for="fr">الطريق كم دقيقة؟ (روحة بس)</label><input id="fr" class="in" inputmode="numeric" maxlength="3" value="${L.roadOf(x) || ''}" placeholder="0، إذا بالبيت"><div id="fg" hidden><span class="lb">وبعده؟</span><div class="card seg" style="padding:4px;border-radius:14px"><button type="button" data-h="1">أرجع البيت</button><button type="button" data-h="0">أروح مكان ثاني</button></div><p class="sub" id="fh" style="margin-top:7px">ما تنحسب ردة للبيت. والطريق للمكان الثاني حطه بموعده.</p></div>
  <p class="bad" id="fe" hidden style="font-weight:600;margin-top:10px"></p><button class="big" style="margin-top:16px" id="fok">احفظ</button>${del ? '<button class="alt bad" id="fx" style="margin-top:9px">امسحه</button>' : ''}`, b => {
    pickIn(b, '[data-c]', e => { c = e.dataset.c; const s = $('#fs', b); if (s) s.hidden = !['study', 'uni', 'hw'].includes(c); }); pickIn(b, '[data-s]', e => { if (su === e.dataset.s) { su = ''; e.classList.remove('on'); } else su = e.dataset.s; });
    if (rp) b.addEventListener('click', e => { const r = e.target.closest('[data-r]'), d = e.target.closest('[data-d]'); if (r) { md = r.dataset.r; if (md === 'w' && (!D.size || D.size === 7)) D = new Set([dow(fromIso($('#fd', b).value || iso(day)))]); for (const z of r.parentElement.children) z.classList.toggle('on', z === r); $('#fw', b).hidden = md !== 'w'; $('#fy', b).hidden = md !== '1'; for (const z of $('#fw', b).children) { const y = D.has(+z.dataset.d); z.classList.toggle('on', y); z.setAttribute('aria-pressed', y); } } if (d) { const k = +d.dataset.d; D.has(k) ? D.delete(k) : D.add(k); d.classList.toggle('on', D.has(k)); d.setAttribute('aria-pressed', D.has(k)); } });
    /* الردة تطلع إذا في طريق بس */
    let home = x.back === 0 ? 0 : 1; const far = () => { const r = $('#fr', b).value.trim(); return r ? parseInt(r, 10) > 0 : L.sec(c)?.away && L.sec(c).road > 0 && x.road === undefined; }, trip = () => { $('#fg', b).hidden = !far(); $('#fh', b).hidden = !!home; for (const z of b.querySelectorAll('[data-h]')) { z.classList.toggle('on', +z.dataset.h === home); z.setAttribute('aria-pressed', +z.dataset.h === home); } }; $('#fr', b).oninput = trip; b.addEventListener('click', e => { const h = e.target.closest('[data-h]'); if (h) home = +h.dataset.h; if (h || e.target.closest('[data-c]')) trip(); }); trip();
    const err = m => { const p = $('#fe', b); p.textContent = m; p.hidden = false; p.scrollIntoView({block: 'nearest'}); };
    $('#fok', b).onclick = () => { const a = toMin($('#fa', b).value), z = toMin($('#fb', b).value), d = $('#fd', b).value; if (!c) return err('اختار شنو هالشي'); if (a === null || z === null || !d) return err('كمّل الوقت واليوم'); if (a === z) return err('البداية والنهاية نفس الشي'); if (md === 'w' && !D.size) return err('اختار يوم واحد على الأقل'); const s = fromIso(d) * DAY + a, e = s + ((z - a + DAY) % DAY), r = parseInt($('#fr', b).value, 10); onSave({c, sub: ['study', 'uni', 'hw'].includes(c) && su || undefined, n: $('#fn', b).value.trim(), s, e, ...(Number.isFinite(r) ? {road: Math.min(r, 240)} : L.roadOf(x) ? {road: 0} : {}), ...(home ? x.back === 0 ? {back: 1} : {} : {back: 0})}, err, md === '1' ? [] : md === 'd' ? [0, 1, 2, 3, 4, 5, 6] : [...D].sort()); };
    if (del) $('#fx', b).onclick = del;
  });
}
/* يسأل إذا تعارض، من النموذج: بدل، مع بعض، غيّر الوقت */
export function resolve(ch, but, done) {
  const X = L.clash(ch.s, ch.e, but); if (!X.length) return done(ch, () => {}); const x = X[0], [a, b] = ch.e <= now() ? L.freeBefore(ch.s, ch.e) : L.freeAfter(ch.s, ch.e);
  sheet('يتعارض مع شي ثاني', `<p style="font-size:18px;font-weight:600;line-height:1.5;margin:4px 0 12px">مكتوب عندك ${esc(L.label(x))} من <span class="num">${clock(x.s)}</span> لين <span class="num">${clock(x.e)}</span>.</p><div class="g1"><button class="big" data-v="1">بدله</button><button class="alt" data-v="2">الثنتين مع بعض</button><button class="alt" data-v="3">غيّر الوقت: <span class="num">${clock(a)} – ${clock(b)}</span></button></div>`, q => q.onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v === '1') done(ch, () => X.forEach(y => L.carve(y, ch.s, ch.e))); if (v === '2') done({...ch, x: 1}, () => {}); if (v === '3') done({...ch, s: a, e: b}, () => {}); });
}
/* ---------- التكرار ---------- */
/* يحفظ موعد يتكرر. ch.s وch.e أي يوم، ناخذ منهم الساعة بس. old: التكرار اللي قاعد يتعدل */
export function saveRep(ch, days, done, old) {
  const a = ((ch.s % DAY) + DAY) % DAY, b = a + ch.e - ch.s, r = {id: old?.id || uid(), c: ch.c, sub: ch.sub, n: ch.n || '', a, b, days, ...(ch.road !== undefined ? {road: ch.road} : {}), ...(ch.back === 0 ? {back: 0} : {}), from: old ? old.from : days.includes(dow(today())) && a <= now() % DAY ? today() + 1 : today()};
  const put = () => { const u = snap(); if (old) S.rep[S.rep.indexOf(L.rep(old.id))] = r; else S.rep.push(r); save(); done(r, u); }, k = L.repClash(r, old?.id); if (!k) return put();
  sheet('يتعارض مع شي ثاني', `<p style="font-size:18px;font-weight:600;line-height:1.5;margin:4px 0 12px">${near(k.d)}، مكتوب عندك ${esc(L.label(k.x))} من <span class="num">${clock(k.x.s)}</span> لين <span class="num">${clock(k.x.e)}</span>.</p><div class="g1"><button class="big" data-v="1">خلهم مع بعض</button><button class="alt" data-x>لا، بغيّر الوقت</button></div>`, q => q.addEventListener('click', e => { if (e.target.closest('[data-v]')) put(); }));
}
/* «كل يوم»، «كل أحد وثلاثاء» */
export const repText = d => d.length === 7 ? 'كل يوم' : 'كل ' + WD.filter(x => d.includes(x)).map(x => D7[WD.indexOf(x)]).join(' و');
export function editItem(x, day) {
  if (x.rep && L.rep(x.rep)) { const r = L.rep(x.rep); return sheet(L.label(x), `<div class="sub" style="margin-bottom:12px">${repText(r.days)}، من <span class="num">${clock(x.s)}</span> لين <span class="num">${clock(x.e)}</span></div><div class="g1"><button class="big" data-v="one">عدّل ${near(dayOf(x.s))} بس</button><button class="alt" data-v="all">عدّل كل المرات</button><button class="alt" data-v="skip">${near(dayOf(x.s))} ما في</button><button class="alt bad" data-v="end">وقّف التكرار</button></div>`, b => b.addEventListener('click', e => { const v = e.target.closest('[data-v]')?.dataset.v, u = snap(); if (v === 'one') editOne(x); if (v === 'all') itemForm({...x, days: r.days}, 'عدّل كل المرات', (ch, _, days) => { if (!days.length) { L.stopRep(r.id, today()); addE({...ch, k: ch.e <= now() ? 'l' : 'p'}); popLayer(); return toast('صار مرة وحدة', 'تراجع', u); } saveRep(ch, days, z => { popLayer(); toast('تعدل، ' + repText(z.days), 'تراجع', u); }, r); }, null, 1); if (v === 'skip') { L.drop(x); popLayer(); toast('انشال من هاليوم بس', 'تراجع', u); } if (v === 'end') { L.stopRep(r.id, r.days.includes(dow(today())) && r.from <= today() && r.a <= now() % DAY ? today() + 1 : today()); popLayer(); toast('وقف التكرار', 'تراجع', u); } })); }
  editOne(x);
}
function editOne(x) {
  const can = x.k === 'p'; itemForm(x, 'عدّل', (ch, err, days) => { if (days.length) return saveRep(ch, days, (r, u) => { L.drop(x); popLayer(); toast('صار ' + repText(days), 'تراجع', u); }); resolve(ch, [x.id], (c, before) => { const u = snap(); before(); L.change(x, c); popLayer(); toast('تعدل', 'تراجع', u); }); }, () => { const u = snap(); L.drop(x); popLayer(); toast('انمسح', 'تراجع', u); }, can ? 1 : 0);
}
export function openItem(id, day) { const x = L.between(day * DAY - DAY, (day + 2) * DAY, true).find(e => e.id === id); if (x) editItem(x, day); }
export function addItem(day = today(), pre = {}) {
  const n = now(), s = pre.s ?? (day === today() ? Math.ceil(n / 30) * 30 : day * DAY + 960); itemForm({c: '', n: '', s, e: pre.e ?? s + 60, ...pre}, 'موعد يديد', (ch, _, days) => days.length ? saveRep(ch, days, (r, u) => { popLayer(); toast('انضاف، ' + repText(days), 'تراجع', u); }) : resolve(ch, [], (c, before) => { const u = snap(); before(); addE({...c, k: c.e <= now() ? 'l' : 'p'}); popLayer(); toast('انضاف', 'تراجع', u); }), null, 1);
}
/* تعبية وقت فاضي: قسم واحد أو أكثر من شي */
export function fillGap(s, e) {
  itemForm({c: '', n: '', s, e}, 'عبّي الوقت', ch => resolve(ch, [], (c, before) => { const u = snap(); before(); addE({...c, k: 'l'}); popLayer(); toast('انحفظ ' + span(c.e - c.s), 'تراجع', u); }));
}
