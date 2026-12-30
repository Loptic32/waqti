/* نومك، تذكير النوم، الصلاة أول الوقت، حد القسم، أيام ورا بعض، شهر بشهر، ملخص السنة */
import {$, esc, now, today, DAY, dayOf, dow, iso, ym, monStart, D7, MON, clock, hm, span, days, times, cnt} from '../util.js';
import {S, save, snap} from '../store.js'; import * as L from '../line.js'; import * as G from '../goals.js'; import * as H from '../habits.js'; import * as P from '../pray.js';
import {I, badge, bar, hint, sheet, toast, popLayer, refresh, top, inner, stars, chipList, col, tog, icon} from '../ui.js';
import {numSheet, secChips} from '../forms.js'; import {chipSet, chipTap} from './settings.js'; import {give} from '../backup.js';

const card = (h, s = '') => `<div class="card" style="padding:13px 16px;${s}">${h}</div>`, big = (a, b) => `<div><b class="num" style="font-size:44px;line-height:1.1;color:var(--acc);display:block">${a}</b><span class="sub" style="font-size:16px">${b}</span></div>`;
const page = (el, a, b, h) => { el.innerHTML = `${inner(stars())}<div class="pg">${top(a, b, 1)}${h}</div>`; }, none = (a, b, x = '') => card(`<b style="font-size:18px">${a}</b><div class="sub" style="line-height:1.5">${b}</div>${x}`);
const last7 = () => Array.from({length: 7}, (_, i) => today() - 6 + i), dn = d => D7[(dow(d) + 1) % 7], The = n => /^ال|^زوج/.test(n) ? n : 'ال' + n, week = n => cnt(n, 'أسبوع', 'أسبوعين', 'أسابيع');
/* رقم مكتوب بالشرح، يتغير بالضغط */
const edit = (k, a) => `<button data-k="${k}" data-m="x" style="color:var(--acc);font-weight:700;min-height:44px;font-size:15.5px">${a}</button>`;

/* ---------- نومك ---------- */
export const sleepAvg = () => { const N = last7().map(H.night).filter(Boolean); return N.length ? Math.round(N.reduce((s, x) => s + x.m, 0) / N.length) : 0; };
export function sleepPage(el) {
  const D = last7(), N = D.map(H.night), A = N.map((x, i) => x && [x.s - D[i] * DAY, x.e - D[i] * DAY, x.m]), Z = A.filter(Boolean), avg = k => Math.round(Z.reduce((s, x) => s + x[k], 0) / Z.length);
  if (!Z.length) page(el, 'نومك', 'آخر 7 أيام', none('ما في نوم مكتوب', 'قول: نمت من 12 لين 7') + hint('قول: نمت من 12 لين 7')); else {
    const lo = Math.min(...Z.map(x => x[0])) - 15, z = Math.max(...Z.map(x => x[1])) + 15 - lo, y = v => v / z * 250;
    page(el, 'نومك', 'آخر 7 أيام', `${card(`<div class="r sb">${big(hm(avg(2)), 'ساعة بالليلة، بالمتوسط')}<div style="text-align:left;font-size:16px;line-height:1.7"><span class="sub">تنام</span> <b class="num">${clock(avg(0))}</b><br><span class="sub">توعى</span> <b class="num">${clock(avg(1))}</b></div></div>`)}${card(`<div style="display:flex;gap:7px">${A.map((b, i) => `<div style="flex:1;text-align:center;min-width:0"><div style="height:250px;position:relative;background:color-mix(in srgb,var(--trk) 40%,transparent);border-radius:9px">${b ? `<i style="position:absolute;inset-inline:5px;top:${y(b[0] - lo)}px;height:${y(b[1] - b[0])}px;border-radius:7px;background:${b[2] < S.set.low ? '#D0702A' : col('sleep')}"></i>` : ''}</div><b class="num" style="font-size:15px;display:block;margin-top:5px">${b ? hm(b[2]) : '—'}</b><span class="sub" style="font-size:14px">${dn(D[i])}</span></div>`).join('')}</div><div class="sub" style="font-size:15px;margin-top:9px">أول العمود متى نمت، وآخره متى وعيت. <b style="color:${S.look === 'b' ? '#F0A060' : '#B85A18'}">البرتقالي</b> أقل من ${span(S.set.low)}</div>${edit('low', 'غيّر الرقم')}`)}<button class="card r" data-go="#/bed" style="padding:12px 16px;gap:12px">${badge('clock', 40)}<b class="fx" style="font-size:17px">ذكرني أنام</b>${I('left', 19, 'var(--sub)', 2.4)}</button>`);
  }
  el.onclick = chipTap;
}

/* ---------- تذكير النوم ---------- */
export function bedPage(el) {
  /* قبل 4 الفجر، «الليلة» للحين هي هالليلة */
  const d = dayOf(now() - 240) + 1, z = H.bed(d), row = (a, b, i, s = '') => `<div class="r sb" style="padding:10px 0;gap:10px;${i ? 'border-top:1px solid var(--line)' : ''}"><span class="sub" style="font-size:16px">${a}</span><b class="num ell" style="font-size:18px;${s}">${b}</b></div>`;
  page(el, 'تذكير النوم', '', `${card(`<div class="r sb"><b style="font-size:18px">ذكرني أنام</b>${tog(S.set.bed, 'data-v="bed" aria-label="ذكرني أنام"')}</div>`)}<div class="card" style="padding:0 16px">${['bedH', 'bedR', 'bedB'].map(chipSet).join('')}</div>${card(`<b style="font-size:18px">الليلة</b>${z ? `${row('أول شي باجر', `${esc(L.label(z.f))} ${clock(z.f.s)}`, 0)}${row('لازم توعى', clock(z.wake), 1)}${row(`عشان تنام ${span(S.set.bedH)}، نام`, clock(z.sleep), 1)}${z.late ? '<div class="sub" style="padding:10px 0 2px;border-top:1px solid var(--line)">أول شيك باجر متأخر، نام على راحتك. ما راح أذكرك</div>' : S.set.bed ? row('أذكرك', clock(z.at), 1, 'color:var(--acc)') : ''}` : '<div class="sub" style="padding:6px 0 2px;line-height:1.5">ما عندك شي باجر، نام على راحتك. ما راح أذكرك</div>'}`)}`);
  el.onclick = e => { if (e.target.closest('[data-v=bed]')) { S.set.bed = S.set.bed ? 0 : 1; save(); } else chipTap(e); };
}

/* ---------- الصلاة أول الوقت ---------- */
const score = D => { const A = D.flatMap(H.firsts).filter(x => x !== null); return [A.filter(x => x === 1).length, A.length]; };
export const firstNow = () => score(last7());
export function firstPage(el) {
  const D = last7(), [k, n] = score(D), sub = 'آخر 7 أيام'; if (!n) { page(el, 'الصلاة أول الوقت', sub, none('ما عندي مواقيت هالأيام', 'لازم ملف التقويم عشان أعرف أول الوقت', '<button class="big" data-go="#/pray" style="margin-top:12px">مواقيت الصلاة</button>')); return; }
  const [p, pn] = score(D.map(d => d - 7)), dot = v => v === null ? '<span></span>' : `<span class="bd" role="img" aria-label="${['ما انكتبت', 'أول الوقت', 'بعد أول الوقت'][v]}" style="box-sizing:border-box;width:32px;height:32px;border-radius:50%;margin:auto;${v === 1 ? 'background:#17805A' : v ? `border:3px solid ${S.look === 'b' ? '#4CC79A' : '#17805A'}` : 'border:2px dashed var(--sub);opacity:.6'}">${v === 1 ? I('ok', 18, '#fff', 3.2) : ''}</span>`;
  page(el, 'الصلاة أول الوقت', sub, `${card(`<div class="r sb">${big(k, `من ${n} صلاة أول الوقت`)}${pn ? `<div style="text-align:left;font-size:16px;line-height:1.6"><span class="sub">الأسبوع اللي طاف</span><br><b class="num" style="font-size:20px">${p}</b></div>` : ''}</div>`)}${card(`<div style="display:grid;grid-template-columns:52px repeat(3,1fr);gap:9px 4px;align-items:center;text-align:center"><span></span>${['الصبح', 'الظهرين', 'العشائين'].map(x => `<b style="font-size:15.5px">${x}</b>`).join('')}${D.map(d => { const F = H.firsts(d); return `<span class="sub" style="font-size:14.5px;text-align:right">${dn(d)}</span>${[0, 1, 2].map(i => dot(F[i] ?? null)).join('')}`; }).join('')}</div><div class="sub" style="font-size:15px;margin-top:13px;text-align:center">مليان: أول الوقت. فاضي: بعده. متقطع: ما انكتب</div><div class="sub" style="font-size:15px;text-align:center">أول الوقت: خلال ${span(S.set.first)} ${edit('first', 'غيّرها')}</div>`)}${hint('قول: صليت الظهرين')}`);
  el.onclick = chipTap;
}

/* ---------- حد للقسم ---------- */
let F = {c: '', t: 120, w: 0}; const T_ = [30, 60, 120, 180], per = w => w ? 'بالأسبوع' : 'باليوم';
export function limPage(el) {
  const Q = H.limits(), own = !T_.includes(F.t);
  page(el, 'حد للقسم', '', `${Q.map((l, i) => { const u = H.used(l), p = u / l.t * 100, over = u >= l.t; return `<button class="card" data-l="${i}" style="padding:13px 16px;width:100%"><span class="r sb"><b style="font-size:18px">${esc(L.cat(l.c).n)}</b><span class="sub" style="font-size:15px">${span(l.t)} ${per(l.w)}</span></span>${bar(p, over ? '#C8322A' : p >= 75 ? '#D0702A' : '', 'height:14px;margin:12px 0 8px')}<span class="r sb" style="font-size:16px"><b class="${over ? 'bad' : ''}">${over ? 'وصلت الحد' : `راح <span class="num">${hm(u)}</span>`}</b><span class="sub">${over ? u > l.t ? 'زايد ' + span(u - l.t) : '' : 'باقي ' + span(l.t - u)}</span></span></button>`; }).join('')}
  ${card(`<b style="font-size:18px;display:block;margin-bottom:10px">حد يديد</b>${secChips(F.c, 'data-c')}<div class="cx" style="margin:14px 0 10px">${T_.map(m => `<button data-t="${m}" class="${F.t === m ? 'on' : ''}">${span(m)}</button>`).join('')}<button data-t="x" class="${own ? 'on' : ''}">${own ? span(F.t) : 'غيرها'}</button></div>${chipList([['0', 'باليوم'], ['1', 'بالأسبوع']], String(F.w), 'data-w')}<button class="big" data-v="ok" style="margin-top:14px" ${F.c ? '' : 'disabled'}>حط الحد</button>`)}
  ${card(`<div class="r" style="gap:12px">${I('bell', 24, 'var(--acc)', 2.3)}<div class="fx"><b style="font-size:17px">ينبهك مرتين</b><div class="sub" style="font-size:15.5px;line-height:1.5">قبل الحد بـ${span(S.set.limB)}، ولما توصله. بس إذا المؤقت شغال، وما يوقف شي بروحه.</div>${edit('limB', 'غيّر الرقم')}</div></div>`)}`);
  el.onclick = e => {
    const g = k => e.target.closest(`[data-${k}]`)?.dataset[k], c = g('c'), t = g('t'), w = g('w'), i = g('l');
    if (i) return limEdit(Q[i]); if (t === 'x') return numSheet('كم الحد؟', m => { F.t = m; popLayer(); refresh(); }, {hi: 7 * DAY}); if (c || t || w) { if (c) F.c = c; if (t) F.t = +t; if (w) F.w = +w; return refresh(); }
    if (g('v') === 'ok') { S.lim = S.lim.filter(l => l.c !== F.c || !!l.w !== !!F.w).concat({...F}); F = {c: '', t: 120, w: 0}; save(); return toast('انحط الحد'); } chipTap(e);
  };
}
function limEdit(l) {
  sheet(`حد ${esc(L.cat(l.c).n)}`, `<div class="sub" style="margin-bottom:12px">${span(l.t)} ${per(l.w)}</div><button class="big" id="le">غيّر المدة</button><button class="alt bad" id="lx" style="margin-top:9px">امسح الحد</button>`, b => {
    $('#le', b).onclick = () => numSheet('كم الحد؟', m => { l.t = m; save(); popLayer(); }, {hi: 7 * DAY});
    $('#lx', b).onclick = () => { const u = snap(); S.lim = S.lim.filter(x => x !== l); save(); popLayer(); toast('انمسح الحد', 'تراجع', u); };
  });
}

/* ---------- أيام ورا بعض ---------- */
export function runPage(el) {
  const A = H.runGoals(), W = A.length ? L.between(H.reach() * DAY, now(), true) : [];
  page(el, 'أيام ورا بعض', A.length ? 'آخر 4 أسابيع، وآخر مربع اليوم' : '', A.length ? A.map(g => { const r = H.runs(g, W), u = r.week ? week : days, one = cnt(r.n, 'يوم', 'يوم', 'أيام'); return card(`<div class="r" style="gap:12px">${badge(G.icon(g), 46)}<div class="fx"><b style="font-size:18px;display:block">${esc(G.name(g))}${r.week ? '' : ' كل يوم'}</b><span class="sub" style="font-size:15.5px">${r.week ? `${g.k === 'h' ? span(Math.round(r.need / 30) * 30) : g.k === 'n' ? cnt(r.need, 'ليلة', 'ليلتين', 'ليالي') : times(r.need)} بالأسبوع. ` : ''}أطول مرة: ${r.best ? u(r.best) : 'للحين ولا مرة'}</span></div><div style="text-align:center"><b class="num" style="font-size:33px;line-height:1;color:${col(g.c)}">${r.n}</b><div class="sub" style="font-size:14px">${r.week ? cnt(r.n, 'أسبوع', 'أسبوع', 'أسابيع').replace(/^\d+ /, '') : one.replace(/^\d+ /, '')}</div></div></div><div role="img" aria-label="${r.sq.filter(Boolean).length} من آخر 28 يوم" style="display:grid;grid-template-columns:repeat(14,1fr);gap:5px;margin-top:11px">${r.sq.map(x => `<i style="aspect-ratio:1;border-radius:6px;background:${x ? col(g.c) : 'var(--trk)'}"></i>`).join('')}</div>`); }).join('') + card('<div class="sub" style="font-size:16px;line-height:1.6">تنحسب من أهدافك بروحها. ويوم العطلة ما يقطعها.</div>') : none('ما عندك أهداف', 'حط هدف، وأحسب لك كم يوم ورا بعض التزمت فيه', '<button class="big" data-go="#/goal/day" style="margin-top:12px">ضيف هدف يومي</button>'));
}

/* ---------- شهر بشهر ---------- */
let mc = ''; const mon = k => MON[+k.slice(5) - 1], h_ = m => Math.round(m / 60), sign = d => d > 0 ? '+' + d : d < 0 ? '−' + -d : '0';
export function monthsPage(el) {
  const Z = H.months(), sub = 'آخر 6 شهور', C = Z.rank.filter(c => h_(Z.by.reduce((s, b) => s + (b[c] || 0), 0))); if (!C.length) return page(el, 'شهر بشهر', sub, none('ما في شي مكتوب للحين', 'أول ما تسجل وقتك، تطلع لك هني'));
  if (!C.includes(mc)) mc = C.includes('study') ? 'study' : C[0]; const V = Z.by.map(b => h_(b[mc] || 0)), mx = Math.max(...V, 1), cur = Z.by[5], was = mon(Z.K[4]), D = [...new Set(Object.keys(cur).concat(Object.keys(Z.prev)))].filter(c => c !== 'road').map(c => [c, h_(cur[c] || 0) - h_(Z.prev[c] || 0)]).filter(x => x[1]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 5), has = Object.keys(Z.prev).length, n = today() - monStart(Z.K[5]) + 1;
  page(el, 'شهر بشهر', sub, `${chipList(C.slice(0, 12).map(c => [c, L.cat(c).n]), mc, 'data-m1')}${card(`<div class="r sb">${big(V[5], `ساعة ${esc(L.cat(mc).n)} ب${mon(Z.K[5])}`)}${has ? `<div style="text-align:left"><b class="num" dir="ltr" style="font-size:24px">${sign(V[5] - h_(Z.prev[mc] || 0))}</b><div class="sub" style="font-size:15px">عن ${was}</div></div>` : ''}</div><div style="display:flex;gap:7px;align-items:flex-end;margin-top:12px">${V.map((v, i) => `<div style="flex:1;text-align:center;min-width:0"><b class="num" style="font-size:15px">${v}</b><i style="display:block;height:${6 + v / mx * 150}px;border-radius:5px 5px 0 0;background:${i === 5 ? 'var(--acc)' : 'color-mix(in srgb,var(--acc) 42%,var(--trk))'};margin:3px auto 5px;max-width:34px"></i><span class="sub" style="font-size:14px">${mon(Z.K[i])}</span></div>`).join('')}</div>`)}${has && D.length ? card(`<b style="font-size:18px">شنو تغير عن ${was}؟</b>${D.map((x, i) => `<div class="r" style="gap:12px;padding:8px 0;${i ? 'border-top:1px solid var(--line)' : ''}">${badge(x[0], 36)}<b class="fx ell" style="font-size:16.5px">${esc(L.cat(x[0]).n)}</b><span class="r" style="gap:5px"><b class="num" dir="ltr" style="font-size:18px">${sign(x[1])}</b><span class="sub">ساعة</span></span></div>`).join('')}<div class="sub" style="font-size:15px;padding-top:6px">الفرق عن أول ${days(n)} من ${was}</div>`) : ''}`);
  el.onclick = e => { const c = e.target.closest('[data-m1]')?.dataset.m1; if (c) { mc = c; refresh(); } };
}

/* ---------- ملخص السنة ---------- */
const facts = Y => [[Y.best && mon(Y.best), 'أكثر شهر درست فيه'], [Y.run > 1 && days(Y.run), 'أطول دراسة ورا بعض'], [Y.sleep && hm(Y.sleep), 'نومك بالمتوسط'], [Y.times, `مرة: ${Y.often && L.cat(Y.often).n}`], [Y.exams, 'امتحان خلصته'], [Y.of && `${Y.ok} من ${Y.of}`, 'هدف حققته']].filter(x => x[0]);
export function yearPage(el, y0) {
  const ty = +iso(today()).slice(0, 4), y = Math.min(ty, +y0 || ty), Y = H.year(y), R = Y.rank.filter(c => h_(Y.by[c])).slice(0, 6), sub = `من 1 يناير لين ${y === ty ? 'اليوم' : '31 ديسمبر'}`, first = +iso(dayOf(L.startOf())).slice(0, 4), nav = first < ty ? `<div class="r sb">${y > first ? `<button class="alt" data-go="#/year/${y - 1}" style="width:auto;padding:9px 18px">${y - 1}</button>` : '<span></span>'}${y < ty ? `<button class="alt" data-go="#/year/${y + 1}" style="width:auto;padding:9px 18px">${y + 1}</button>` : ''}</div>` : '';
  page(el, 'سنتك ' + y, sub, R.length ? `<div class="card" style="padding:7px 15px">${R.map((c, i) => `<div class="r" style="gap:11px;padding:7px 0;${i ? 'border-top:1px solid var(--line)' : ''}">${badge(c, 38)}<b class="ell" style="font-size:16.5px;width:62px">${esc(L.cat(c).n)}</b><div class="fx">${bar(Y.by[c] / Y.by[R[0]] * 100, col(c))}</div><b class="num" style="font-size:16.5px;width:74px;white-space:nowrap;text-align:left">${h_(Y.by[c]).toLocaleString('en')} س</b></div>`).join('')}</div>${facts(Y).length ? card(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:15px 12px">${facts(Y).map(x => `<div style="min-width:0"><b class="num" style="font-size:25px;color:var(--acc);line-height:1.25;display:block">${x[0]}</b><span class="sub" style="font-size:15px">${esc(x[1])}</span></div>`).join('')}</div>`) : ''}<button class="big" data-v="img">نزّلها صورة</button>${nav}` : none('ما في شي مكتوب بهالسنة', 'أول ما تسجل وقتك، يطلع لك ملخصها هني') + nav);
  el.onclick = async e => { if (!e.target.closest('[data-v=img]')) return; const f = await picture(y, sub, Y, R).catch(() => null); if (!f) return toast('ما قدرت أسوي الصورة'); if (await give(f)) toast('نزلت الصورة'); };
}
/* الصورة تنرسم هني بالتلفون، وما تطلع منه إلا إذا هو دزها */
async function picture(y, sub, Y, R) {
  await document.fonts.ready; const K = facts(Y), rows = Math.ceil(K.length / 2), W = 1080, Ht = 330 + R.length * 118 + (rows ? 60 + rows * 170 : 0) + 60, c = document.createElement('canvas'), x = c.getContext('2d'), st = getComputedStyle(document.documentElement), v = k => st.getPropertyValue('--' + k).trim(), fam = getComputedStyle(document.body).fontFamily; c.width = W; c.height = Ht;
  const box = (a, b, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); }, txt = (s, a, b, z, f, w = 700, al = 'right', mx) => { x.font = `${w} ${z}px ${fam}`; x.fillStyle = f; x.textAlign = al; x.direction = 'rtl'; x.fillText(s, a, b, mx); }, ink = v('ink'), sb = v('sub'), acc = v('acc'), clr = k => { const q = col(k); return q.startsWith('#') ? q : acc; };
  x.fillStyle = S.look === 'b' ? '#07070F' : S.look === 'c' ? '#EFE3CE' : '#DCEAF3'; x.fillRect(0, 0, W, Ht); const cd = S.look === 'b' ? '#15132B' : '#FCFDFE';
  txt('سنتك ' + y, W - 70, 145, 84, ink); txt(sub, W - 70, 212, 38, sb, 500); box(50, 260, W - 100, R.length * 118 + 30, 44, cd);
  R.forEach((k, i) => { const t = 275 + i * 118, w = 420; box(W - 116, t + 42, 34, 34, 12, clr(k)); txt(L.cat(k).n, W - 140, t + 73, 40, ink, 700, 'right', 230); box(300, t + 48, w, 22, 11, S.look === 'b' ? '#2B2944' : '#CFE0EA'); const f = Math.max(22, w * Y.by[k] / Y.by[R[0]]); box(300 + w - f, t + 48, f, 22, 11, clr(k)); txt(h_(Y.by[k]).toLocaleString('en') + ' س', 90, t + 73, 40, ink, 700, 'left'); });
  if (rows) { const t0 = 260 + R.length * 118 + 60; box(50, t0, W - 100, rows * 170 + 30, 44, cd); K.forEach((q, i) => { const a = i % 2 ? W / 2 - 30 : W - 100, t = t0 + 90 + (i >> 1) * 170; txt(String(q[0]), a, t, 60, acc, 700, 'right', 400); txt(q[1], a, t + 56, 34, sb, 500, 'right', 400); }); }
  const b = await new Promise(ok => c.toBlob(ok, 'image/png')); return b && new File([b], `waqti-${y}.png`, {type: 'image/png'});
}
