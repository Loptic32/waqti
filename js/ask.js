/* الأسئلة بالمايك: «كم درست هالأسبوع؟»، «متى آخر مرة رحت النادي؟»، «شنو عندي باجر؟». يجاوب من المكتوب بس، وما يحفظ شي */
import {esc, now, today, DAY, dayOf, weekOf, iso, ym, monStart, monNext, clock, near, times, days, norm, union, total, D7} from './util.js';
import {S, log} from './store.js'; import * as L from './line.js'; import {detail} from './detail.js'; import {I, icon, col} from './ui.js';
const has = (t, r) => new RegExp('(^| )و?(?:' + r + ')(?= |$)').test(t), hm = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
const ASK = /^(?:(?:ابي اعرف|قول لي|قولي|قوللي|يعني|طيب|زين) )?(كم|شكثر|متي|شنو عندي|شعندي|شنو علي|عندي شي)(?= |$)/, LAST = '(?:ال)?(?:اسبوع|جمعه)', AGO = '(?:اللي طاف|اللي فات|الماضي|اللي راح|اللي قبله)';
const TIME = new RegExp(`(^| )(?:كم|شكثر|متي|اخر|مره|مرات|ساعه|ساعات|دقيقه|دقايق|وقت|يوم|انا|يعني|من|ابي اعرف|قول لي|قولي|(?:ب|من )?(?:هال|ال)(?:اسبوع|شهر|سنه)(?: ${AGO})?|شهر ${AGO}|اول امس|اليوم|امس|البارح|البارحه|باجر|بكره|لين الحين|للحين|الحين)(?= |$)`, 'g');
/* الفترة: [من، لين، اسمها، قبلها بكم يوم نقارن] */
function period(n, c, day) {
  const t = today(), w = weekOf(t), k = ym(t), T = t * DAY, night = d => [(d - 1) * DAY + 1080, d * DAY + 720];
  /* «كم نمت أمس»: الليلة اللي توها خلصت، مو يوم أمس كامل */
  if (has(n, 'اول امس')) return c === 'sleep' ? [...night(t - 1), 'ليلة أول أمس'] : [T - 2 * DAY, T - DAY, 'أول أمس']; if (has(n, 'اليوم|امس|البارح|البارحه') && c === 'sleep') return [...night(t), 'الليلة اللي طافت'];
  if (has(n, 'اليوم')) return [T, T + DAY, 'اليوم']; if (has(n, 'امس|البارح|البارحه')) return [T - DAY, T, 'أمس'];
  if (day !== null) return [day * DAY, (day + 1) * DAY, near(day)];
  if (has(n, `${LAST} ${AGO}`)) return [(w - 7) * DAY, w * DAY, 'الأسبوع اللي طاف', 7]; if (has(n, `(?:ال)?شهر ${AGO}`)) return [monStart(monNext(k, -1)) * DAY, monStart(k) * DAY, 'الشهر اللي طاف'];
  if (has(n, '(?:ب|من )?(?:هال|ال)شهر')) return [monStart(k) * DAY, monStart(monNext(k)) * DAY, 'هالشهر']; if (has(n, '(?:ب|من )?(?:هال|ال)سنه')) return [monStart(k.slice(0, 4) + '-01') * DAY, T + DAY, 'هالسنة'];
  return [w * DAY, (w + 7) * DAY, 'من السبت لين الحين', 7];
}
/* شنو يسأل عنه: قسم، أو مادة، أو كلام مكتوب باسم الشي («الديوانية») */
function what(n, said, own, sub) {
  const q = n.replace(ASK, ' ').replace(TIME, ' ').replace(TIME, ' ').replace(/\s+/g, ' ').trim(); if (!q) return null; const c = TimeLog.parse(q, new Date(), own).cat, nm = sub ? '' : detail(q, said, c || '', c ? L.cat(c).n : '', []), w = norm(nm).replace(/^ال/, '');
  const hit = e => norm(L.label(e)).split(' ').some(x => x.replace(/^(?:ال|لل|بال)/, '') === w) || w.includes(' ') && norm(L.label(e)).includes(w), byName = w && log.some(hit) ? hit : null;
  if (byName) return {c, n: nm, f: byName}; return c && L.sec(c) ? {c, n: sub ? `${L.cat(c).n} ${sub.n}` : L.cat(c).n, f: e => e.c === c && (!sub || e.sub === sub.id)} : {c: null, n: nm || q};
}
const card = h => `<div class="card" style="padding:15px 16px">${h}</div>`, big = (a, b) => `<b class="num" style="font-size:44px;line-height:1.1;color:var(--acc);display:block">${a}</b><div class="sub" style="font-size:16.5px">${b}</div>`;
const cols = V => { const m = Math.max(...V, 1); return `<div style="display:flex;gap:8px;margin-top:14px" aria-hidden="true">${V.map((v, i) => `<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:128px;min-width:0"><b class="num" style="font-size:14.5px">${v ? hm(v) : ''}</b><i style="width:62%;max-width:34px;border-radius:4px 4px 0 0;height:${Math.max(3, Math.round(v / m * 84))}px;background:var(--acc);opacity:${i === V.length - 1 ? 1 : .5}"></i><span class="sub" style="font-size:14px;margin-top:3px">${D7[i]}</span></div>`).join('')}</div>`; };
export const isAsk = n => ASK.test(n);
/* o: {own، sub: المادة اللي ذكرها، day: يوم بالاسم أو null}. يرجع HTML، أو null إذا مو سؤال نعرفه */
export function answer(n, said, {own, sub, day = null}) {
  const a = ASK.exec(n)?.[1], t = now(); if (!a) return null;
  if (/عند|علي$/.test(a)) {
    if (/^شنو علي|عندي شي/.test(a) && !has(n, 'اليوم|باجر|بكره') && day === null) return null; const d = has(n, '(?:عقب|بعد) (?:باجر|بكره)') ? today() + 2 : has(n, 'باجر|بكره') ? today() + 1 : day ?? today(), hw = S.hw.filter(h => !h.done && h.due === iso(d)), A = L.dayList(d).filter(e => !L.auto(e) && e.k !== 'l' && e.e >= t);
    return card(`<b style="font-size:20px;display:block;margin-bottom:4px">${near(d)}</b>${A.map(e => `<div class="r" style="gap:11px;min-height:46px;border-top:1px solid var(--line)">${I(icon(e.c), 22, col(e.c), 2.2)}<b class="fx ell" style="font-size:17px">${esc(L.label(e))}</b><span class="num sub" style="font-size:16px">${clock(e.s)}</span></div>`).join('')}${hw.map(h => `<div class="r" style="gap:11px;min-height:46px;border-top:1px solid var(--line)">${I(icon('hw'), 22, col('hw'), 2.2)}<b class="fx ell" style="font-size:17px">${esc(h.n)}</b><span class="sub" style="font-size:16px">تسليم</span></div>`).join('')}${A.length || hw.length ? '' : '<div class="sub" style="font-size:16.5px">ما عندك شي مكتوب</div>'}`);
  }
  if (has(n, 'صرفت|صرفنا|دفعت|باقي|سعر|حق') || a === 'متي' && !has(n, 'اخر')) return null; const W = what(n, said, own, sub); if (!W) return null; const no = p => card(`<b style="font-size:20px;display:block;line-height:1.4">ما لقيت شي مكتوب</b><div class="sub" style="font-size:16.5px;margin-top:3px">${esc(W.n)}${p ? '، ' + p : ''}</div>`); if (!W.f) return no('');
  if (a === 'متي') {
    const e = log.filter(e => e.s <= t && W.f(e)).sort((x, y) => y.s - x.s)[0]; if (!e) return no(''); const g = today() - dayOf(e.s); return card(big(near(dayOf(e.s)), `${esc(L.label(e))}، من ${clock(e.s)} لين ${clock(e.e)}`) + (g > 1 ? `<div class="sub" style="font-size:16px;margin-top:10px;border-top:1px solid var(--line);padding-top:10px">قبل <b class="num" style="color:var(--ink)">${days(g)}</b></div>` : ''));
  }
  const [s, z, pn, back] = period(n, W.c, day), end = Math.min(z, t), get = (x, y) => y > x ? L.between(x, y, W.c !== 'road').filter(e => W.f(e)) : [], sum = (x, y) => total(union(get(x, y).map(e => [Math.max(e.s, x), Math.min(e.e, y)])));
  if (has(n, 'كم (?:مره|مرات)|شكثر مره')) { const k = get(s, end).filter(e => e.s >= s).length; return k ? card(big(times(k), `${esc(W.n)}، ${pn}`)) : no(pn); }
  const v = sum(s, end); if (!v) return no(pn); let o = big(hm(v), `ساعة ${esc(W.n)}، ${pn}`);
  if (back) { const V = []; for (let d = s; d < end; d += DAY) V.push(sum(d, Math.min(d + DAY, end))); o += cols(V); const p = s - back * DAY, was = p >= L.startOf() ? sum(p, end - back * DAY) : null; if (was !== null) o += `<div class="sub" style="font-size:16px;margin-top:12px;border-top:1px solid var(--line);padding-top:10px">${v === was ? 'نفس الأسبوع اللي قبله بالضبط' : `${v > was ? 'أكثر' : 'أقل'} من نفس الوقت الأسبوع اللي قبله بـ <b class="num" style="color:var(--ink)">${hm(Math.abs(v - was))}</b>`}</div>`; }
  return card(o);
}
