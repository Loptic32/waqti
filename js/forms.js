/* النماذج: تعديل موعد، إضافة موعد، اختيار القسم */
import {$, $$, esc, now, today, dayOf, DAY, iso, fromIso, hhmm, toMin, span, clock, near, uid} from './util.js';
import {S, save, snap, addE, setE, getE} from './store.js';
import * as L from './line.js'; import {I, badge, sheet, toast, popLayer, go, col, solid, icon} from './ui.js';

export const secs = () => S.secs;
/* أزرار الأقسام بأيقوناتها */
export const secChips = (on, attr, extra = '') => `<div class="cx">${S.secs.map(x => `<button type="button" class="r${x.id === on ? ' on' : ''}" style="gap:7px" ${attr}="${esc(x.id)}">${I(x.ic, 19, col(x.id), 2.2)}${esc(x.n)}</button>`).join('')}${extra}</div>`;
export const pickIn = (root, sel, f) => root.addEventListener('click', e => { const b = e.target.closest(sel); if (!b || !root.contains(b)) return; for (const x of b.parentElement.children) x.classList.toggle('on', x === b); f && f(b); });

export function itemForm(x, title, onSave, del) {
  let c = x.c, su = x.sub || ''; const day = dayOf(x.s), subs = S.subs.length ? `<div id="fs" ${['study', 'uni', 'hw'].includes(c) ? '' : 'hidden'}><span class="lb">أي مادة؟</span><div class="cx">${S.subs.map(s => `<button type="button" class="${s.id === su ? 'on' : ''}" data-s="${s.id}">${esc(s.n)}</button>`).join('')}</div></div>` : '';
  sheet(title, `<span class="lb">شنو؟</span>${secChips(c, 'data-c')}${subs}<label class="lb" for="fn">اسمه (إذا تبي)</label><input id="fn" class="in" maxlength="60" value="${esc(x.n || '')}" placeholder="${esc(c ? L.cat(c).n : 'مثلاً موعد الأسنان')}">
  <div class="g2"><div><label class="lb" for="fa">من</label><input id="fa" class="in" type="time" value="${hhmm(x.s)}"></div><div><label class="lb" for="fb">لين</label><input id="fb" class="in" type="time" value="${hhmm(x.e)}"></div></div>
  <label class="lb" for="fd">اليوم</label><input id="fd" class="in" type="date" value="${iso(day)}">
  <label class="lb" for="fr">وقت الطريق قبله، بالدقايق</label><input id="fr" class="in" inputmode="numeric" maxlength="3" value="${L.roadOf(x) || ''}" placeholder="0، إذا بالبيت">
  <p class="bad" id="fe" hidden style="font-weight:600;margin-top:10px"></p><button class="big" style="margin-top:16px" id="fok">احفظ</button>${del ? '<button class="alt bad" id="fx" style="margin-top:9px">امسحه</button>' : ''}`, b => {
    pickIn(b, '[data-c]', e => { c = e.dataset.c; const s = $('#fs', b); if (s) s.hidden = !['study', 'uni', 'hw'].includes(c); }); pickIn(b, '[data-s]', e => { if (su === e.dataset.s) { su = ''; e.classList.remove('on'); } else su = e.dataset.s; });
    const err = m => { const p = $('#fe', b); p.textContent = m; p.hidden = false; p.scrollIntoView({block: 'nearest'}); };
    $('#fok', b).onclick = () => { const a = toMin($('#fa', b).value), z = toMin($('#fb', b).value), d = $('#fd', b).value; if (!c) return err('اختار شنو هالشي'); if (a === null || z === null || !d) return err('كمّل الوقت واليوم'); if (a === z) return err('البداية والنهاية نفس الشي'); const s = fromIso(d) * DAY + a, e = s + ((z - a + DAY) % DAY), r = parseInt($('#fr', b).value, 10); onSave({c, sub: ['study', 'uni', 'hw'].includes(c) && su || undefined, n: $('#fn', b).value.trim(), s, e, ...(Number.isFinite(r) ? {road: Math.min(r, 240)} : L.roadOf(x) ? {road: 0} : {})}, err); };
    if (del) $('#fx', b).onclick = del;
  });
}
/* يسأل إذا تعارض، من النموذج: بدل، مع بعض، غيّر الوقت */
export function resolve(ch, but, done) {
  const X = L.clash(ch.s, ch.e, but); if (!X.length) return done(ch, () => {}); const x = X[0], [a, b] = ch.e <= now() ? L.freeBefore(ch.s, ch.e) : L.freeAfter(ch.s, ch.e);
  sheet('يتعارض مع شي ثاني', `<p style="font-size:18px;font-weight:600;line-height:1.5;margin:4px 0 12px">مكتوب عندك ${esc(L.label(x))} من <span class="num">${clock(x.s)}</span> لين <span class="num">${clock(x.e)}</span>.</p><div class="g1"><button class="big" data-v="1">بدله</button><button class="alt" data-v="2">الثنتين مع بعض</button><button class="alt" data-v="3">غيّر الوقت: <span class="num">${clock(a)} – ${clock(b)}</span></button></div>`, q => q.onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v === '1') done(ch, () => X.forEach(y => L.carve(y, ch.s, ch.e))); if (v === '2') done({...ch, x: 1}, () => {}); if (v === '3') done({...ch, s: a, e: b}, () => {}); });
}
export function editItem(x, day) {
  const back = x.id; itemForm(x, 'عدّل', (ch, err) => resolve(ch, [x.id], (c, before) => { const u = snap(); before(); L.change(x, c); popLayer(); toast('تعدل', 'تراجع', u); }), () => { const u = snap(); L.drop(x); popLayer(); toast('انمسح', 'تراجع', u); });
}
export function openItem(id, day) { const x = L.between(day * DAY - DAY, (day + 2) * DAY, true).find(e => e.id === id); if (x) editItem(x, day); }
export function addItem(day = today(), pre = {}) {
  const n = now(), s = pre.s ?? (day === today() ? Math.ceil(n / 30) * 30 : day * DAY + 960); itemForm({c: '', n: '', s, e: pre.e ?? s + 60, ...pre}, 'موعد يديد', ch => resolve(ch, [], (c, before) => { const u = snap(); before(); addE({...c, k: c.e <= now() ? 'l' : 'p'}); popLayer(); toast('انضاف', 'تراجع', u); }));
}
/* تعبية وقت فاضي: قسم واحد أو أكثر من شي */
export function fillGap(s, e) {
  itemForm({c: '', n: '', s, e}, 'عبّي الوقت', ch => resolve(ch, [], (c, before) => { const u = snap(); before(); addE({...c, k: 'l'}); popLayer(); toast('انحفظ ' + span(c.e - c.s), 'تراجع', u); }));
}
