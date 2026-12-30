/* الغياب والمعدل. كل مادة تشيل بيانها: abs الغياب، e المحاضرة نفسها عشان ترجع، lim الحد، hr الساعات، gr الدرجات، let التقدير النهائي إذا نزل */
import {$, esc, now, today, DAY, iso, fromIso, dayText, near, clock, cnt, hoursT, latin, norm, uid} from '../util.js';
import {S, save, snap, addE} from '../store.js'; import * as L from '../line.js';
import {I, badge, bar, opt, hint, sheet, toast, go, popLayer, top, inner, stars} from '../ui.js'; import {numSheet} from '../forms.js'; import {jsonIn} from './subjects.js';

/* ---------- الغياب ---------- */
export const missText = s => { const n = s.abs.length, l = s.lim - n; return !s.lim ? (n ? 'اضغط وحط الحد' : 'ما غبت ولا مرة. اضغط وحط الحد') : !n ? 'ما غبت ولا مرة' : l > 1 ? `باقي لك ${l}` : l === 1 ? 'انتبه، باقي لك وحدة' : l ? 'تعديت الحد' : 'وصلت الحد'; };
const risky = s => !!s.lim && !!s.abs.length && s.lim - s.abs.length <= 1;
/* محاضرات آخر أسبوعين، الأحدث أول */
export const lectures = (id, a = (today() - 14) * DAY, b = now() + 1) => L.between(a, b, true).filter(e => /^w:/.test(e.id) && L.sub(e.sub) && (!id || e.sub === id)).reverse();
/* المحاضرة اللي غابها تنشال من يومه، لأنها ما صارت. يرجع null إذا مكتوبة من قبل */
export function absent(s, d, x) { const a = x ? x.s - d * DAY : null, k = iso(d); if (s.abs.some(q => q.d === k && (a === null || q.a === a))) return null; const u = snap(); if (x) L.drop(x); L.sub(s.id).abs.push({d: k, a, ...(x ? {w: x.id} : {}), ...(x?.k === 'l' ? {e: x} : {})}); save(); return u; }
function limit(s) { numSheet(`كم غياب مسموح بـ${s.n}؟`, v => { s.lim = v; save(); popLayer(); }, {k: 0, lo: 1, hi: 60}); }
function missSheet() {
  const A = lectures().filter(x => !L.sub(x.sub).abs.some(q => q.w === x.id)).slice(0, 8), ok = (s, d, x) => { const u = absent(s, d, x); popLayer(); toast(u ? `غياب ${s.n}، ${missText(L.sub(s.id))}` : 'مكتوبة من قبل', u ? 'تراجع' : '', u); };
  sheet('أي محاضرة غبت؟', `<div class="g1">${A.map((x, i) => opt(L.sub(x.sub).n, `${near(Math.floor(x.s / DAY))}، ${clock(x.s)}`, 0, 0, `data-i="${i}"`)).join('')}</div><button class="alt" data-v="day" style="margin-top:9px">يوم ثاني</button>`, b => b.onclick = e => {
    const i = e.target.closest('[data-i]'); if (i) { const x = A[+i.dataset.i]; return ok(L.sub(x.sub), Math.floor(x.s / DAY), x); } if (!e.target.closest('[data-v=day]')) return;
    let su = S.subs[0].id; sheet('متى غبت؟', `<span class="lb">المادة</span><div class="cx">${S.subs.map(s => `<button type="button" class="${s.id === su ? 'on' : ''}" data-s="${esc(s.id)}">${esc(s.n)}</button>`).join('')}</div><label class="lb" for="md">اليوم</label><input id="md" class="in" type="date" max="${iso(today())}" value="${iso(today())}"><button class="big" style="margin-top:14px">احفظ</button>`, q => q.onclick = e => {
      const s = e.target.closest('[data-s]'); if (s) { su = s.dataset.s; for (const z of s.parentElement.children) z.classList.toggle('on', z === s); } if (!e.target.closest('.big')) return; const v = $('#md', q).value; if (!v || v > iso(today())) return $('#md', q).focus(); const d = fromIso(v); ok(L.sub(su), d, lectures(su, d * DAY, (d + 1) * DAY).pop()); });
  });
}
let sel = '';
export function absPage(el) {
  const Z = S.subs, s = Z.find(x => x.id === sel) || Z.find(x => x.abs.length), dots = x => !x.lim ? '' : x.lim > 7 ? `<div style="margin:8px 0 5px">${bar(x.abs.length / x.lim * 100, risky(x) ? '#C8322A' : '')}</div>` : `<div class="${risky(x) ? 'bad' : ''}" style="display:flex;gap:6px;margin:7px 0 3px">${Array.from({length: x.lim}, (_, i) => { const c = risky(x) ? 'currentColor' : 'var(--acc)', on = i < x.abs.length; return `<i style="width:20px;height:20px;border-radius:50%;border:2px solid ${on ? c : 'var(--opt)'};background:${on ? c : 'transparent'}"></i>`; }).join('')}</div>`;
  el.innerHTML = `${inner(stars())}<div class="pg">${top('الغياب', 'من بداية الكورس', 1)}${Z.length ? `<div class="card" style="padding:5px 16px">${Z.map((x, i) => `<button class="line" data-s="${esc(x.id)}" style="${i ? '' : 'border-top:0'}">${badge('study', 42)}<div class="fx"><b class="ell" style="font-size:17px;display:block">${esc(x.n)}</b>${dots(x)}<span class="${risky(x) ? 'bad' : 'sub'}" style="font-size:15px">${missText(x)}</span></div><b class="num${risky(x) ? ' bad' : ''}" style="font-size:18px;white-space:nowrap">${x.lim ? `${x.abs.length} من ${x.lim}` : x.abs.length || ''}</b></button>`).join('')}</div>` : '<div class="card" style="padding:16px;font-weight:600">ضيف موادك أول، من صفحة «موادي».</div>'}
  ${s ? `<div class="card" style="padding:13px 16px"><div class="r sb"><b class="ell" style="font-size:18px">${esc(s.n)}، متى غبت؟</b><button class="pill" data-v="lim">${s.lim ? 'غيّر الحد' : 'حط الحد'}</button></div>${s.abs.length ? s.abs.map((q, i) => [q, i]).sort((x, y) => x[0].d < y[0].d ? 1 : -1).map(([q, i], k) => `<div class="r" style="gap:10px;min-height:46px;${k ? 'border-top:1px solid var(--line)' : ''}"><b class="fx" style="font-size:16.5px">${dayText(fromIso(q.d))}</b><span class="sub num">${q.a === null ? '' : clock(q.a)}</span><button data-x="${i}" class="bd" style="width:44px;height:44px;margin-inline-end:-10px" aria-label="امسح غياب ${dayText(fromIso(q.d))}">${I('x', 19, 'var(--sub)', 2.6)}</button></div>`).join('') : '<div class="sub" style="padding-top:8px">ما غبت ولا مرة</div>'}</div>` : ''}${Z.length ? `<button class="big" data-v="miss">غبت محاضرة</button>${hint('أو قول: غبت عن الكيمياء اليوم')}` : ''}</div>`;
  el.onclick = e => {
    const q = e.target.closest('[data-s]'), x = e.target.closest('[data-x]'), v = e.target.closest('[data-v]')?.dataset.v; if (q) { const z = L.sub(q.dataset.s); sel = z.id; z.lim ? absPage(el) : limit(z); }
    if (x) { const u = snap(), a = s.abs.splice(+x.dataset.x, 1)[0]; if (a.e) addE([a.e]); else if (a.w) delete S.skip[a.w]; save(); toast('انمسح الغياب', 'تراجع', u); } if (v === 'lim') limit(s); if (v === 'miss') missSheet();
  };
}

/* ---------- المعدل ---------- */
/* التقدير، من كم بالمية، نقاطه. W وI ما ينحسبون، وAF صفر */
export const SCALE = [['A', 93.5, 4], ['A-', 87.5, 3.67], ['B+', 83.5, 3.33], ['B', 80.5, 3], ['B-', 77.5, 2.67], ['C+', 73.5, 2.33], ['C', 70.5, 2], ['C-', 67.5, 1.67], ['D+', 63.5, 1.33], ['D', 59.5, 1], ['F', 0, 0]], EXTRA = {AF: 0, W: null, I: null}, LET = [...SCALE.map(x => x[0]), ...Object.keys(EXTRA)];
const r1 = v => Math.round(v * 10) / 10, sum = (A, k) => Math.round(A.reduce((n, x) => n + x[k], 0) * 100) / 100;
export function mark(s) { const m = sum(s.gr, 'm'), v = sum(s.gr, 's'); if (!m && !s.let) return null; const pct = m ? v / m * 100 : null, l = s.let || SCALE.find(x => pct >= x[1] - 1e-9)[0]; return {m, v, pct, l, p: l in EXTRA ? EXTRA[l] : SCALE.find(x => x[0] === l)[2], left: Math.max(0, Math.round((100 - m) * 100) / 100)}; }
export function gpa() { let h = 0, p = 0; for (const s of S.subs) { const q = mark(s); if (q && q.p !== null && s.hr) { h += s.hr; p += s.hr * q.p; } } return h ? {h, v: (p / h).toFixed(2)} : null; }
/* كم يحتاج من الباجي حق كل تقدير يمديه عليه */
export function need(s) { const q = mark(s); if (!q || s.let || !q.left) return []; const o = []; for (const [l, t] of SCALE) { const n = Math.ceil((t - q.v) * 10 - 1e-6) / 10; if (n > q.left) continue; o.push([l, Math.max(0, n)]); if (n <= 0 || o.length === 4) break; } return o; }
const letter = (l, z = 23) => `<b class="num" dir="ltr" style="font-size:${z}px;min-width:42px;text-align:center;color:var(--acc)">${l}</b>`;
export function gpaPage(el, id) {
  const s = id && L.sub(id); if (id) return s ? subGrades(el, s) : go('#/gpa'); const g = gpa(), Z = S.subs;
  el.innerHTML = `${inner(stars())}<div class="pg">${top('المعدل', 'هالكورس، من الدرجات اللي نازلة', 1)}${g ? `<div class="card" style="padding:13px 16px"><div class="r sb"><div><b class="num" style="font-size:44px;line-height:1.1;color:var(--acc);display:block">${g.v}</b><span class="sub" style="font-size:16px">معدل الكورس للحين</span></div><div style="text-align:center"><b class="num" style="font-size:24px">${g.h}</b><div class="sub">ساعة</div></div></div></div>` : ''}
  ${Z.length ? `<div class="card" style="padding:5px 16px">${Z.map((x, i) => { const q = mark(x); return `<button class="line" data-go="#/gpa/${esc(x.id)}" style="${i ? '' : 'border-top:0'}">${badge('study', 42)}<div class="fx"><b class="ell" style="display:block;font-size:17px;line-height:1.35">${esc(x.n)}</b><span class="${q && !x.hr ? 'bad' : 'sub'}" style="font-size:15px">${x.hr ? hoursT(x.hr) : 'حط ساعاتها عشان تنحسب'}</span></div>${q ? `<span class="sub num" style="font-size:17px">${q.pct === null ? '' : r1(q.pct)}</span>${letter(q.l)}` : '<span class="sub" style="font-size:15px">ما نزل شي</span>'}</button>`; }).join('')}</div>` : ''}
  <button class="big" data-v="add">ضيف درجات من صورة</button></div>`;
  el.onclick = e => { if (e.target.closest('[data-v=add]')) go('#/gpa-add'); };
}
function subGrades(el, s) {
  const q = mark(s), N = need(s), row = (a, b, v) => `<button class="line" data-v="${v}"><b class="fx">${a}</b><span class="sub">${b}</span>${I('left', 18, 'var(--sub)', 2.4)}</button>`;
  el.innerHTML = `${inner(stars())}<div class="pg">${top(s.n, [s.hr ? hoursT(s.hr) : '', q?.m ? `نزل ${q.m} من 100` : 'ما نزل شي للحين'].filter(Boolean).join('، '), 1)}${q ? `<div class="card" style="padding:13px 16px"><div class="r sb"><div>${q.pct === null ? '<b style="font-size:19px">التقدير النهائي</b>' : `<b class="num" style="font-size:44px;line-height:1.1;color:var(--acc);display:block">${r1(q.pct)}%</b><span class="sub" style="font-size:16px">درجتك للحين، ${q.v} من ${q.m}</span>`}</div>${letter(q.l, 44)}</div></div>` : ''}
  ${N.length ? `<div class="card" style="padding:13px 16px"><div class="r sb"><b style="font-size:18px">كم تحتاج بالفاينل؟</b><span class="sub">من ${q.left}</span></div>${N.map(([l, n], i) => `<div class="r" style="gap:12px;padding:9px 0;${i ? 'border-top:1px solid var(--line)' : ''}">${letter(l, 20)}<div class="fx">${bar(n / q.left * 100)}</div><b class="num" style="font-size:19px;min-width:44px;text-align:left">${n || 'ضمنته'}</b></div>`).join('')}<div class="sub" style="font-size:14.5px;margin-top:6px">محسوبة على إن الباجي كله فاينل</div></div>` : ''}
  <div class="card" style="padding:5px 16px">${s.gr.map((g, i) => `<button class="r sb" data-g="${i}" style="width:100%;min-height:48px;${i ? 'border-top:1px solid var(--line)' : ''}"><b class="ell" style="font-size:17px">${esc(g.n)}</b><span class="num sub" style="font-size:16px;white-space:nowrap">${g.s} من ${g.m}</span></button>`).join('')}<button class="alt" data-v="g" style="margin:8px 0">ضيف درجة</button></div>
  <div class="card" style="padding:4px 16px">${row('ساعات المادة', s.hr ? hoursT(s.hr) : 'حطها', 'hr')}${row('التقدير النهائي', s.let ? `<bdi dir="ltr">${s.let}</bdi>` : 'من الدرجات', 'let')}</div></div>`;
  el.onclick = e => {
    const g = e.target.closest('[data-g]'), v = e.target.closest('[data-v]')?.dataset.v; if (g) gradeSheet(s, s.gr[+g.dataset.g]); if (v === 'g') gradeSheet(s); if (v === 'hr') numSheet('كم ساعة المادة؟', n => { s.hr = n; save(); popLayer(); }, {k: 0, lo: 1, hi: 20});
    if (v === 'let') sheet('التقدير النهائي', `<div class="sub" style="margin-bottom:10px;line-height:1.5">إذا نزل تقديرك، اختاره. وW وI ما ينحسبون بالمعدل.</div><div class="cx">${['', ...LET].map(l => `<button type="button" data-l="${l}" class="${(s.let || '') === l ? 'on' : ''}">${l ? `<bdi dir="ltr">${l}</bdi>` : 'من الدرجات'}</button>`).join('')}</div>`, b => b.onclick = e => { const l = e.target.closest('[data-l]'); if (!l) return; if (l.dataset.l) s.let = l.dataset.l; else delete s.let; save(); popLayer(); });
  };
}
const dec = v => { const t = latin(v).trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(t) ? Math.round(+t * 100) / 100 : null; };
function gradeSheet(s, g) {
  sheet(g ? 'عدّل الدرجة' : 'درجة يديدة', `<label class="lb" for="gn">شنو؟</label><input id="gn" class="in" maxlength="40" value="${esc(g?.n || '')}" placeholder="مثلاً كويز 1"><div class="g2"><div><label class="lb" for="gs">درجتك</label><input id="gs" class="in num" inputmode="decimal" maxlength="6" value="${g?.s ?? ''}"></div><div><label class="lb" for="gm">من كم؟</label><input id="gm" class="in num" inputmode="decimal" maxlength="6" value="${g?.m ?? ''}"></div></div><p class="sub" style="margin-top:8px">«من كم» يعني من الـ100 مال المادة</p><p class="bad" hidden style="font-weight:600;margin-top:8px"></p><button class="big" style="margin-top:14px">احفظ</button>${g ? '<button class="alt bad" id="gx" style="margin-top:9px">امسحها</button>' : ''}`, b => {
    const err = t => { const p = $('.bad', b); p.textContent = t; p.hidden = false; };
    $('.big', b).onclick = () => { const v = dec($('#gs', b).value), m = dec($('#gm', b).value), n = $('#gn', b).value.trim() || 'درجة'; if (v === null || !m) return err('اكتب الدرجة ومن كم'); if (v > m) return err('الدرجة أكبر من الكاملة'); if (sum(s.gr.filter(x => x !== g), 'm') + m > 100) return err('مجموع المادة صار أكثر من 100'); if (g) Object.assign(g, {n, s: v, m}); else s.gr.push({n, s: v, m}); save(); popLayer(); };
    if (g) $('#gx', b).onclick = () => { const u = snap(); s.gr = s.gr.filter(x => x !== g); save(); popLayer(); toast('انمسحت', 'تراجع', u); };
  });
}
/* ---------- الدرجات من صورة: مثل السيلبس، الصورة تروح لتطبيق Claude منه هو ---------- */
const PROMPT = () => `اقرا صورة درجاتي اللي مرفقة، ورد علي بـ JSON بس، بدون أي كلام قبله أو بعده، بهالشكل:
{"subjects":[{"subject":"اسم المادة","hours":3,"letter":null,"grades":[{"title":"كويز 1","score":4,"max":5}]}]}
القواعد: score درجتي، وmax الدرجة الكاملة لهالشي من الـ100 مال المادة. hours ساعات المادة. letter التقدير النهائي إذا مكتوب (مثل A- أو W). اللي ما نزلت درجته لا تكتبه. إذا في شي مو واضح أو مو مكتوب، خله null ولا تخمن.${S.subs.length ? `\nأسماء موادي عندي: ${S.subs.map(s => s.n).join('، ')}. إذا المادة وحدة منهم، اكتبها بنفس الاسم.` : ''}`;
export function readGrades(txt) {
  const o = jsonIn(txt), num = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.round(v * 100) / 100 : typeof v === 'string' ? dec(v) : null, str = v => typeof v === 'string' ? v.trim().slice(0, 40) : ''; if (!o || !Array.isArray(o.subjects)) return null; let skip = 0;
  const R = o.subjects.map(x => { const G = []; let all = 0; for (const g of Array.isArray(x?.grades) ? x.grades : []) { const s = num(g?.score), m = num(g?.max); if (s === null || !m || s > m || all + m > 100) { skip++; continue; } all += m; G.push({n: str(g.title) || 'درجة', s, m}); } const h = num(x?.hours), l = str(x?.letter).toUpperCase().replace(/[−–]/g, '-'); return {n: str(x?.subject), hr: h >= 1 && h <= 20 ? Math.round(h) : 0, let: LET.includes(l) ? l : '', gr: G}; }).filter(x => x.n && (x.gr.length || x.let));
  return R.length || skip ? {L: R, skip} : null;
}
const findSub = n => S.subs.find(s => norm(s.n) === norm(n));
export function gradesAdd(el) {
  el.innerHTML = `${inner(stars())}<div class="pg">${top('درجات من صورة', 'ثلاث خطوات', 1)}<div class="card ask"><b>1. انسخ الطلب</b><button class="big" data-v="copy">انسخ الطلب</button></div><div class="card ask"><b>2. افتح تطبيق Claude</b><div class="sub" style="font-size:16.5px;line-height:1.5">الصق الطلب، وحط معاه صورة درجاتك، وارسل. الصورة تروح لـ Claude منك إنت، مو من «وقتي».</div></div><div class="card ask"><b>3. الصق الجواب هني</b><textarea id="ans" class="in" rows="4" aria-label="جواب Claude" style="resize:none;font-size:16px;font-weight:500"></textarea><button class="big" data-v="read" style="margin-top:10px">شوف الدرجات</button></div></div>`;
  el.onclick = async e => { const v = e.target.closest('[data-v]')?.dataset.v, t = $('#ans', el); if (v === 'copy') { try { await navigator.clipboard.writeText(PROMPT()); toast('انتسخ. افتح Claude والصقه'); } catch { t.value = PROMPT(); t.select(); toast('انسخه من المربع، وبعدين امسحه'); } } if (v === 'read') { const r = readGrades(t.value); if (!r?.L.length) return toast('ما قدرت أقرا الجواب. انسخه كله من Claude والصقه مرة ثانية.'); review(r); } };
}
function review(r) {
  const off = new Set(); sheet('هذي درجاتك، صح؟', `<div class="sub" style="margin-bottom:10px">شيل اللي مو صح، وبعدين ضيفهم.${r.skip ? ` ${cnt(r.skip, 'درجة وحدة', 'درجتين', 'درجات', 'درجة')} ما كانت واضحة، فما حطيتها.` : ''}</div><div class="g1">${r.L.map((x, i) => opt(x.n + (findSub(x.n) ? '' : '، مادة يديدة'), [x.gr.length ? `${cnt(x.gr.length, 'درجة وحدة', 'درجتين', 'درجات', 'درجة')}، ${sum(x.gr, 's')} من ${sum(x.gr, 'm')}` : '', x.let ? 'التقدير \u2066' + x.let + '\u2069' : ''].filter(Boolean).join('، '), 1, 1, `data-i="${i}"`)).join('')}</div><button class="big" style="margin-top:14px" id="add">ضيفهم</button>`, b => b.onclick = e => {
    const o = e.target.closest('[data-i]'); if (o) { const k = +o.dataset.i, on = off.has(k); on ? off.delete(k) : off.add(k); o.classList.toggle('on', on); o.setAttribute('aria-checked', on); $('.k', o).innerHTML = on ? I('ok', 15, 'var(--aink)', 3.4) : ''; return; } if (!e.target.closest('#add')) return;
    /* الصورة فيها كل اللي نزل، فدرجات المادة تتبدل فيها كلها */
    const u = snap(), A = r.L.filter((_, i) => !off.has(i)); for (const x of A) { let s = findSub(x.n); if (!s) S.subs.push(s = {id: uid(), n: x.n, abs: [], gr: []}); if (x.gr.length) s.gr = x.gr; if (x.hr) s.hr = x.hr; if (x.let) s.let = x.let; } save(); go('#/gpa'); toast(A.length ? 'انضافت الدرجات' : 'ما اخترت شي', A.length ? 'تراجع' : '', u);
  });
}
