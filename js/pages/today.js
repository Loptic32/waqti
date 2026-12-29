/* صفحة اليوم، ويومي كله، وعبّي المجهول */
import {$, $$, esc, now, today, dayOf, DAY, clock, clockP, clockAP, span, spanN, spanS, kd, iso, fromIso, near, dayText, dm, ym, MON, hhmm, toMin, cnt, times, clamp, mins} from '../util.js';
import {S, save, snap, log, addE} from '../store.js';
import * as L from '../line.js'; import * as P from '../pray.js'; import * as M from '../money.js'; import * as X from '../exams.js';
import {I, badge, row, bar, hdr, hint, icon, col, sheet, toast, go, refresh, popLayer, opt, top, inner, stars, chipList, part, HC, ask} from '../ui.js';
import {PARTS} from '../data.js'; import {moonPct} from '../hijri.js';
import {editItem, addItem, secChips} from '../forms.js'; import {download} from '../backup.js';

const src = 'تقويم الصائغ';
export const info = e => e.k === 'pr' ? e.f ? e.f.n + ' ' + clock(e.f.s) : src : e.k === 'x' ? 'امتحان' : [e.at && e.k === 'w' ? e.at : span(e.e - e.s)].join('');
const nextRow = (e, s, i) => row(e, (dayOf(e.s) !== today() && e.k !== 'pr' ? near(dayOf(e.s)) + '، ' : '') + info(e), clock(e.s), (i ? 'style="border-top:1px solid var(--line)" ' : '') + (e.k === 'pr' ? 'data-go="#/pray"' : e.k === 'x' ? `data-go="#/exam/${e.ex}"` : `data-item="${esc(e.id)}" data-day="${dayOf(e.s)}"`), s);
export const pray = () => {
  const d = today(), st = P.state(d); if (st !== 'ok') return `<button class="card r" data-go="#/pray" style="padding:9px 13px;gap:11px;border-radius:18px">${badge('pray', 38)}<div class="fx"><b style="font-size:16.5px">${st === 'none' ? 'حمّل ملف المواقيت' : 'ملف المواقيت خلص، حمّل اليديد'}</b><div class="sub" style="font-size:14.5px">عشان تطلع لك مواقيت الصلاة</div></div>${I('left', 20, 'var(--sub)', 2.4)}</button>`;
  const p = P.at(d), n = now() - d * DAY, L4 = [['الفجر', p.fajr], ['الظهر', p.dhuhr], ['المغرب', p.maghrib], ['نص الليل', P.midnight(d)]], on = L4.findIndex(x => x[1] !== null && x[1] > n);
  return `<button class="card pr" data-go="#/pray" aria-label="مواقيت الصلاة">${L4.map((x, i) => `<div class="${i === on ? 'on' : ''}"><div>${x[0]}</div><b class="num">${x[1] === null ? '—' : clock(x[1])}</b></div>`).join('')}</button>`;
};
const tiles = () => {
  const d = iso(today()), un = L.sums(today() * DAY, now()).unk, dm_ = M.dama(d), F = L.sec('fun'), Z = [['money', kd(M.spent(d, d)), 'مصاريف اليوم', 'data-act="masarif"']];
  if (dm_ !== null) Z.push(['dama', mins(dm_).replace(/^(\d+) دقايق$/, '$1 دقايق'), 'داما', 'data-act="dama"']); else if (F) Z.push(['dama', spanS(L.sumOf('fun', today() * DAY, now())).replace(/^0 دقيقة$/, '0 دقيقة'), F.n, 'data-go="#/week"']);
  Z.push(['q', un ? spanS(un) : 'ولا دقيقة', un ? 'عبّي المجهول' : 'مجهول', 'data-go="#/fill"']);
  return `<div class="tiles">${Z.map(z => `<button class="card" ${z[3]}><div class="r" style="gap:6px">${I(z[0], 19, col(z[0]), 2.2)}<b class="num ell">${z[1]}</b></div><div class="sub ell">${esc(z[2])}</div></button>`).join('')}</div>`;
};
export const leftText = e => e.e === null ? 'من ' + (now() - e.s < 1 ? 'الحين' : spanN(now() - e.s)) : 'باقي ' + spanN(e.e - now());
const nowCard = e => e ? `<button class="r" style="gap:13px;width:100%" data-act="now">${badge(e.c, 50)}<div class="fx"><div class="r sb"><b class="ell" style="font-size:21px">${esc(L.label(e))}</b><b class="num" style="font-size:21px">${clock(e.s)}</b></div><div class="sub" style="font-size:15.5px;margin-bottom:6px">${leftText(e)}</div>${bar(e.e === null ? 100 : (now() - e.s) / (e.e - e.s) * 100)}</div></button>`
  : `<button class="r" style="gap:13px;width:100%" data-act="now">${badge('clock', 50)}<div class="fx"><b style="font-size:21px">شنو تسوي الحين؟</b><div class="sub" style="font-size:15.5px">اضغط وشغّل المؤقت</div></div>${I('left', 22, 'var(--sub)', 2.4)}</button>`;
const tag = (e) => `<button class="tag" id="tag" data-act="now"><div class="bx"><b class="ell">${e ? esc(L.label(e)) : 'شنو تسوي؟'}</b><span class="num">${e ? leftText(e) : 'اضغط وابدي'}</span></div><i></i></button>`;
const panes = () => `<div class="r" style="gap:8px">${PARTS.map(p => { const on = p[0] === part; return `<div style="flex:1;text-align:center"><div style="height:66px;border:4px solid ${on ? 'var(--acc)' : '#F4EBDC'};border-radius:5px;background:linear-gradient(90deg,transparent 47%,#F4EBDC 47%,#F4EBDC 53%,transparent 53%),url(art/a-${p[0]}.webp) 62% 32%/165%;box-shadow:0 2px 7px rgba(50,25,0,.35)"></div><div style="font-size:14px;font-weight:${on ? 700 : 500};margin-top:3px">${p[1]}</div></div>`; }).join('')}</div>`;

/* بطاقات صغيرة فوق: النسخة، ملخص الصبح، المؤقت المنسي، المجهول بالليل */
let doneMsg = 0; export const backupDone = () => { doneMsg = Date.now(); refresh(); setTimeout(refresh, 6100); };
export const needBackup = () => !!S.set.remind && ym(today()) > ym(S.bk ? fromIso(S.bk) : S.since) && (log.length || S.exams.length || S.goals.length);
const LONG = {sleep: 660, study: 240, work: 600, uni: 420}; export const timerMax = c => LONG[c] || 180;
function banners() {
  const o = [], n = now(), t = today(), m = n - t * DAY, k = iso(t), B = (ic, a, b, x, btn, bg = 'var(--acc)') => `<div class="card ban"><span class="bd" style="width:42px;height:42px;border-radius:13px;background:${bg}">${I(ic, 24, bg === 'var(--acc)' ? 'var(--aink)' : '#fff', 2.3)}</span><div class="fx"><b style="font-size:16.5px">${esc(a)}</b><div class="sub" style="font-size:14.5px">${esc(b)}</div></div><button class="pill" ${x}>${btn}</button></div>`;
  if (Date.now() - doneMsg < 6000) o.push(`<div class="card ban" style="padding:12px 14px;gap:12px;background:#0E7A55;color:#fff;border-color:#0E7A55">${I('ok', 28, '#fff', 3)}<div class="fx"><b style="font-size:17px">نزلت نسخة ${MON[+k.slice(5, 7) - 1]}</b><div style="font-size:15px">تحصلها بملفات تلفونك، بالتنزيلات</div></div></div>`);
  else if (needBackup()) o.push(B('down', 'شهر يديد، نزّل نسختك', S.bk ? 'آخر نسخة ' + dm(fromIso(S.bk)) : 'للحين ما نزّلت ولا نسخة', 'data-act="backup"', 'نزّل'));
  if (S.timer && n - S.timer.s >= timerMax(S.timer.c) && S.seen.timer !== S.timer.s + ':' + Math.floor((n - S.timer.s) / 60)) o.push(B('clock', `للحين ${L.label(S.timer)}؟`, 'المؤقت شغال من ' + spanN(n - S.timer.s), 'data-act="now"', 'جاوب'));
  if (M.lost().length) o.push(B('money', 'مصاريف مو موجودة', `${M.lost().length} سجلتها من هني وراحت من «مصاريفي»`, 'data-act="lost"', 'شوف', '#17805A'));
  if (S.set.morn && m >= 240 && m < 720 && S.seen.morn !== k) { const T = L.dayList(t).filter(e => e.k !== 'r' && e.k !== 'pr' && e.s > n), h = S.hw.filter(x => !x.done && x.due === k).length; o.push(B('day', 'صباح الخير', T.length ? `${cnt(T.length, 'موعد واحد', 'موعدين', 'مواعيد', 'موعد')}، أولها ${L.label(T[0])} ${clock(T[0].s)}` : h ? cnt(h, 'واجب واحد', 'واجبين', 'واجبات', 'واجب') + ' اليوم' : 'يومك فاضي للحين', 'data-act="morn"', 'يومي')); }
  if (S.set.night && m >= S.set.nightAt && S.seen.night !== k && L.sums(t * DAY, n).unk >= 15) o.push(B('q', 'عبّي الوقت المجهول', spanN(L.sums(t * DAY, n).unk) + ' ما ندري وين راحت', 'data-go="#/fill"', 'عبّي'));
  if (S.seen.week !== iso(L_week()) && L_week() * DAY > L.startOf() && log.length) o.push(B('cal', 'ملخص أسبوعك جاهز', 'شوف وين راح وقتك', 'data-act="week"', 'شوف'));
  return o.slice(0, 2);
}
const L_week = () => today() - (((today() + 4) % 7 + 1) % 7);

export function render(el) {
  const e = L.current(), k = S.look, n = k === 'c' ? 4 : 3, N = L.next(n), list = (a, s, first) => N.length ? a.map((x, i) => nextRow(x, s, i || first ? 1 : 0)).join('') : `<button class="row" data-act="add">${badge('cal', s)}<div class="fx"><b style="font-size:17.5px">ما عندك شي جاي</b><div class="sub" style="font-size:15px">قول: باجر بدرس من خمس لين سبع</div></div></button>`;
  const more = `<div class="r" style="gap:9px"><button class="card" data-go="#/day" style="flex:1;padding:12px;text-align:center;font-weight:700;border-radius:16px">يومي كله</button><button class="card" data-act="re" style="flex:1;padding:12px;text-align:center;font-weight:700;border-radius:16px">رتب يومي</button></div>`, Bn = banners();
  const body = k === 'a' ? `${pray()}<div class="card" style="padding:3px 15px">${list(N, 38)}</div>${tiles()}<hr>${more}`
    : k === 'b' ? `<div class="card" style="padding:15px 16px">${nowCard(e)}</div><div class="card" style="padding:5px 16px">${list(N, 40)}</div>${tiles()}<hr>${pray()}${more}`
    : `<div class="card" style="padding:11px 14px 3px;box-shadow:0 10px 26px rgba(40,18,0,.45)">${panes()}<div style="margin:9px 0 5px;border-top:1px solid var(--edge);padding-top:10px">${nowCard(e)}</div>${list(N.slice(0, 1), 36, 1)}</div><hr>${pray()}${N.length > 1 ? `<div class="card" style="padding:3px 14px">${list(N.slice(1), 36)}</div>` : ''}${tiles()}${more}`;
  el.innerHTML = `<div id="sky" style="position:relative">${hdr(1)}<div style="padding:4px 14px 0;display:grid;gap:8px">${Bn.join('')}</div>${k === 'a' ? tag(e) : k === 'b' && !Bn.length ? `<button data-go="#/day" style="position:absolute;left:22px;top:26.7%;top:calc(var(--mt,238px));color:#fff;text-shadow:0 1px 6px #000"><div style="font-size:17px;line-height:1.35;color:#C2BFDC">قمر الليلة<br><b style="color:#fff;font-size:21px" class="num">${moonPct(today())}%</b></div></button>` : ''}</div><div class="td" id="td">${body}</div>`; fit();
}
/* المشهد والبطاقات بنفس مكانهم بالتصميم على أي حجم تلفون: خط البحر يلتصق بأول بطاقة */
export function fit() {
  const el = $('#page'), td = $('#td', el), sky = $('#sky', el); if (!td) return; const vh = el.clientHeight, w = el.clientWidth, fh = Math.max(vh, w * 892 / 412), nav = $('#nav').offsetHeight, y = {a: 476, b: 426, c: 556}[S.look], hr = $('hr', td); hr.style.cssText = 'border:0;height:0;margin:-4px 0';
  const need = hr.offsetTop + nav + (S.look === 'a' ? 6 : 10), top0 = vh - fh * (892 - y) / 892, head = $('.hdr', sky).offsetHeight, bans = sky.children[1].offsetHeight, min = head + (bans > 6 ? bans + (S.look === 'a' ? 78 : 14) : S.look === 'a' ? 84 : 120), t = Math.max(min, Math.min(top0, vh - need));
  sky.style.height = t + 'px'; const up = S.look === 'b' ? 0 : Math.max(0, top0 - t); document.documentElement.style.setProperty('--up', Math.min(up, nav) + 'px'); const s = fh / 892; sky.style.setProperty('--mt', Math.max(head + 40, fh * .267) + 'px');
  const tg = $('#tag', sky); if (tg) { const fw = fh / 892 * 412, half = tg.offsetWidth / 2; tg.style.left = clamp(w / 2 + (77 - 206) / 412 * fw, half + 8, w - half - 8) + 'px'; tg.style.bottom = clamp(80 * s, 14, 90) + 'px'; }
}

/* ---------- الحين: المؤقت ---------- */
export function nowSheet() {
  const e = L.current();
  if (!e) return sheet('شنو تسوي الحين؟', `<div class="sub" style="margin-bottom:12px">يشتغل المؤقت، ولما تخلص قول «خلصت»</div>${secChips('', 'data-c')}`, b => b.onclick = x => { const c = x.target.closest('[data-c]'); if (c) { S.timer = {c: c.dataset.c, n: '', s: now()}; save(); popLayer(); toast(`${L.cat(c.dataset.c).n}، بديت ${clock(now())}`); } });
  const t = e.id === 'timer', long = t && now() - e.s >= timerMax(e.c);
  sheet(L.label(e), `<div class="r" style="gap:13px;margin:6px 0 14px">${badge(e.c, 52)}<div class="fx"><b style="font-size:20px">${leftText(e)}</b><div class="sub num" style="font-size:16px">${t ? 'بديت ' + clockP(e.s) : 'من ' + clock(e.s) + ' لين ' + clock(e.e)}</div></div></div>${long ? `<div class="sub" style="margin-bottom:10px">المؤقت شغال من زمان. متى خلصت؟</div>` : ''}<div class="g1"><button class="big" data-v="stop">${t ? 'خلصت الحين' : 'خلصت بدري'}</button>${t ? `<button class="alt" data-v="at">خلصت قبل</button>${long ? '<button class="alt" data-v="still">للحين شغال</button>' : ''}<button class="alt bad" data-v="del">امسح المؤقت</button>` : `<button class="alt" data-v="plus">زيد ربع ساعة</button><button class="alt" data-v="edit">عدّل</button>`}</div>`, b => b.onclick = x => {
    const v = x.target.closest('[data-v]')?.dataset.v; if (!v) return; const undo = snap(), n = now(); if (v === 'edit') return editItem(e, dayOf(e.s));
    if (v === 'at') return sheet('متى خلصت؟', `<input class="in" type="time" value="${hhmm(Math.min(n, e.s + 60))}" aria-label="متى خلصت"><button class="big" style="margin-top:12px">احفظ</button>`, q => $('.big', q).onclick = () => { let m = toMin($('input', q).value); if (m === null) return; let z = dayOf(e.s) * DAY + m; if (z <= e.s) z += DAY; if (z > n) return toast('هالوقت للحين ما وصل'); stopAt(z); popLayer(); toast('انحفظ ' + span(z - e.s), 'تراجع', undo); });
    if (v === 'stop') { if (t) { const q = stopAt(n); popLayer(); return toast(q ? 'انحفظ ' + span(q) : 'أقل من دقيقة، ما انحفظ', 'تراجع', undo); } if (n - e.s < 1) L.drop(e); else L.change(e, {e: n}); }
    if (v === 'plus') L.change(e, {e: e.e + 15}); if (v === 'still') { S.seen.timer = S.timer.s + ':' + Math.floor((n - S.timer.s) / 60); save(); } if (v === 'del') { S.timer = null; save(); } popLayer(); if (v !== 'still') toast('تم', 'تراجع', undo);
  });
}
export function stopAt(z) { const t = S.timer; if (!t) return 0; S.timer = null; const d = z - t.s; if (d >= 1) { for (const x of L.clash(t.s, z)) L.carve(x, t.s, z); addE({s: t.s, e: z, c: t.c, n: t.n || '', sub: t.sub, k: 'l'}); } save(); return d >= 1 ? d : 0; }

/* ---------- يومي كله ---------- */
export function dayPage(el, arg) {
  const t = today(), d = arg ? fromIso(arg) : t, n = now(), A = L.dayList(d), a = d * DAY, end = Math.min(a + DAY, n), G = d <= t ? L.gaps(a, end) : [], all = A.concat(G.map(([s, e]) => ({k: 'gap', s, e}))).sort((x, y) => x.s - y.s);
  const it = e => e.k === 'gap' ? `<button class="gap" data-gap="${e.s},${e.e}">${I('q', 20, 'var(--sub)', 2.2)}<span class="fx" style="font-weight:600">${spanN(e.e - e.s)} مجهولة</span><span class="sub num">${clock(e.s)} – ${clock(e.e)}</span></button>` : row(e, info(e) + (e.k === 'r' || e.k === 'pr' || e.k === 'x' ? '' : e.e <= n ? '' : e.s <= n ? '، الحين' : ''), clock(e.s), `style="border-top:1px solid var(--line)" ` + (e.k === 'pr' ? 'data-go="#/pray"' : e.k === 'x' ? `data-go="#/exam/${e.ex}"` : e.k === 'r' ? `data-item="${esc(e.of)}" data-day="${d}"` : e.k === 't' ? 'data-act="now"' : `data-item="${esc(e.id)}" data-day="${d}"`), 38);
  const H = S.hw.filter(x => x.due === iso(d));
  el.innerHTML = `${inner(stars())}<div class="pg">${top(near(d), d === t ? dayText(d) : d === t + 1 || d === t - 1 ? dayText(d) : '', 1)}<div class="card r sb" style="padding:6px"><button data-go="#/day/${iso(d - 1)}" aria-label="اليوم اللي قبله" style="padding:8px 12px">${I('back', 22, 'currentColor', 2.6)}</button><button data-go="#/day" style="font-weight:700;padding:8px">${dayText(d)}</button><button data-go="#/day/${iso(d + 1)}" aria-label="اليوم اللي بعده" style="padding:8px 12px">${I('left', 22, 'currentColor', 2.6)}</button></div>
  <div class="r" style="gap:9px"><button class="big" data-act="add" data-day="${d}" style="flex:1;font-size:17px;padding:12px">ضيف موعد</button>${d === t ? '<button class="alt card" data-act="re" style="flex:1;width:auto">رتب يومي</button>' : ''}</div>
  <div class="card" style="padding:4px 15px">${all.length ? all.map(it).join('') : `<div style="padding:16px 0;text-align:center;font-weight:600">يومك فاضي. ضيف موعد، أو قوله بالمايك.</div>`}</div>${H.length ? `<div class="card" style="padding:10px 16px"><b>واجبات هاليوم</b>${H.map(h => `<div class="r" style="gap:9px;padding:6px 0">${I(h.done ? 'ok' : 'hw', 20, 'var(--acc)')}<span>${esc(h.n)}</span></div>`).join('')}</div>` : ''}${hint(d >= t ? 'قول: بدرس من أربع لين خمس' : 'قول: أمس درست من خمس لين سبع')}</div>`;
}

/* ---------- رتب يومي: يعرض قبل ما يثبت ---------- */
export function reSheet(miss = null) {
  const old = L.passed(), pick = new Set(miss || []); if (old.length && miss === null) return sheet('شنو ما صار اليوم؟', `<div class="sub" style="margin-bottom:10px">اختار اللي فاتك، وأحطه بالباجي من يومك</div><div class="g1">${old.map(x => opt(L.label(x), 'كان ' + clock(x.s) + '، ' + span(x.e - x.s), 0, 1, `data-m="${x.id}"`)).join('')}</div><button class="big" style="margin-top:12px">كمّل</button>`, b => { b.onclick = e => { const o = e.target.closest('[data-m]'); if (o) { const on = !pick.has(o.dataset.m); on ? pick.add(o.dataset.m) : pick.delete(o.dataset.m); o.classList.toggle('on', on); o.setAttribute('aria-checked', on); $('.k', o).innerHTML = on ? I('ok', 15, 'var(--aink)', 3.4) : ''; } else if (e.target.closest('.big')) reSheet([...pick]); }; });
  const R = L.rearrange(now(), [...pick]);
  if (!R.length) return sheet('رتب يومي', '<p style="font-size:18px;font-weight:600;padding:8px 0 14px">يومك مرتب، ما في شي يحتاج يتغير.</p><button class="big" data-x>زين</button>');
  sheet('رتب يومي', `<div class="sub" style="margin-bottom:8px">الصلاة والمحاضرات والامتحانات تتم بمكانها. شوف قبل ما أثبته:</div><div>${R.map(o => `<div class="line">${badge(o.x.c, 40)}<div class="fx"><b class="ell" style="display:block">${esc(L.label(o.x))}</b><div class="sub num">كان ${clock(o.x.s)}</div></div><b class="num" style="font-size:18px;color:var(--acc)">${o.tom ? 'باجر ' : ''}${clock(o.s)}</b></div>`).join('')}</div><button class="big" style="margin-top:12px">ثبّته</button><button class="alt" data-x style="margin-top:9px">خله مثل ما هو</button>`, b => $('.big', b).onclick = () => { const u = snap(); for (const o of R) L.change(o.x, {s: o.s, e: o.e}); popLayer(); toast('ترتب يومك', 'تراجع', u); });
}

/* ---------- عبّي المجهول ---------- */
export function fillPage(el) {
  const t = today(), n = now(), G = []; for (const d of [t, t - 1]) for (const g of L.gaps(d * DAY, Math.min((d + 1) * DAY, n)).reverse()) G.push(g); G.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0])); const D = M.dama(iso(t)), all = G.reduce((s, g) => s + g[1] - g[0], 0);
  el.innerHTML = `${inner(stars())}<div class="pg">${top('عبّي الوقت المجهول', G.length ? spanN(all) + ' ما ندري وين راحت' : 'كل دقيقة معروفة', 1)}${G.length ? G.slice(0, 12).map(([s, e], i) => `<div class="card ask" ${i ? '' : 'id="g0"'}><b>من <span class="num">${clock(s)}</span> لين <span class="num">${clock(e)}</span>${dayOf(s) === t ? '' : '، أمس'}</b><div class="sub" style="margin:-8px 0 10px">${spanN(e - s)}. شنو كنت تسوي؟</div>${i < 3 && e - s >= 15 ? secChips('', `data-g="${s},${e}" data-c`) : `<button class="alt" data-gap="${s},${e}">عبّيها</button>`}${i < 3 && e - s > 60 ? `<button class="alt" data-gap="${s},${e}" style="margin-top:10px;font-size:16px;padding:8px">أكثر من شي</button>` : ''}</div>`).join('') : `<div class="card" style="padding:26px 16px;text-align:center">${I('ok', 44, 'var(--acc)', 2.6).replace('<svg', '<svg style="margin:0 auto 10px"')}<b style="font-size:20px">ما في وقت ضايع</b><div class="sub">كل يومك مكتوب</div></div>`}${D ? `<div class="card r" style="padding:12px 16px;gap:10px">${I('dama', 22, col('dama'), 2.2)}<span>لعبت داما اليوم ${mins(D)}</span></div>` : ''}${hint('قول: من ثلاث لين أربع كنت مع أهلي')}</div>`;
  S.seen.night = iso(t);
}
