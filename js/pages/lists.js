/* القوايم (الجمعية وغيرها)، والبحث بكل شي مكتوب */
import {$, esc, now, today, DAY, dayOf, iso, fromIso, ym, monStart, clock, near, dayText, times, days, span, uid, kdS, norm, union, total} from '../util.js';
import {S, save, snap, log} from '../store.js'; import * as L from '../line.js'; import * as M from '../money.js'; import * as X from '../exams.js';
import {I, badge, hint, sheet, toast, refresh, popLayer, top, inner, stars, chipList} from '../ui.js';

/* ---------- القوايم. S.lists: [{id، n، it: [{id، n، done: '' أو اليوم}]}] ---------- */
export const TODO = 'أشياء لازم أسويها'; let cur = '';
const same = (a, b) => norm(a).replace(/^ال/, '') === norm(b).replace(/^ال/, '');
/* يضيف للقائمة، وإذا ما كانت موجودة يسويها. والموجود اللي مو مخلص ما يتكرر */
export function put(name, items) {
  let l = S.lists.find(x => same(x.n, name)); if (!l) S.lists.push(l = {id: uid(), n: name, it: []});
  for (const n of items) { const o = l.it.find(x => same(x.n, n)); if (o) o.done = ''; else l.it.push({id: uid(), n, done: ''}); } cur = l.id; save(); return l;
}
const row = (x, i) => `<div class="line" style="${i ? '' : 'border-top:0'}"><button data-ck="${x.id}" role="checkbox" aria-checked="${!!x.done}" aria-label="${esc(x.n)}" class="bd" style="width:44px;height:44px;margin:-4px"><span class="bd" style="width:28px;height:28px;border-radius:9px;border:2px solid ${x.done ? 'var(--acc)' : 'var(--sub)'};background:${x.done ? 'var(--acc)' : 'transparent'}">${x.done ? I('ok', 18, 'var(--aink)', 3.2) : ''}</span></button><button class="fx" data-it="${x.id}" style="min-height:40px"><b style="font-size:17.5px;overflow-wrap:anywhere;${x.done ? 'opacity:.6;text-decoration:line-through' : ''}">${esc(x.n)}</b></button></div>`;
const left = l => l.it.filter(x => !x.done).length;
export function listsPage(el) {
  const Q = S.lists; if (!Q.some(l => l.id === cur)) cur = Q[0]?.id || '';
  el.innerHTML = `${inner(stars())}<div class="pg">${top('القوايم', '', 1)}${Q.map(l => `<div class="card" style="padding:12px 16px"><button class="r sb" data-l="${l.id}" style="width:100%;min-height:36px;gap:8px"><b class="ell" style="font-size:19px">${esc(l.n)}</b><span class="sub num" style="white-space:nowrap">${!l.it.length ? 'فاضية' : left(l) ? 'باقي ' + left(l) : 'خلصت كلها'}</span></button>${l.it.filter(x => !x.done).concat(l.it.filter(x => x.done)).map(row).join('')}</div>`).join('') || '<div class="card" style="padding:15px 16px"><b style="font-size:18px">ما عندك قوايم</b><div class="sub" style="line-height:1.5">اكتب شي تحت، أو سو قائمة يديدة</div></div>'}
  ${Q.length > 1 ? chipList(Q.map(l => [l.id, l.n]), cur, 'data-cur') : ''}<form class="r" style="gap:9px"><input class="in fx" id="li" maxlength="80" placeholder="ضيف شي" aria-label="ضيف شي" autocomplete="off" enterkeyhint="done"><button class="pill" style="min-height:50px">ضيف</button></form><button class="alt" data-v="new">قائمة يديدة</button>${hint('أو قول: ضيف حليب وبيض للجمعية')}</div>`;
  $('form', el).onsubmit = e => { e.preventDefault(); const v = $('#li', el).value.trim(); if (!v) return; put(Q.find(l => l.id === cur)?.n || TODO, [v]); $('#li', el)?.focus(); };
  el.onclick = e => {
    const g = k => e.target.closest(`[data-${k}]`)?.dataset[k], ck = g('ck'), it = g('it'), l = g('l'), c = g('cur');
    if (ck) { const x = Q.flatMap(z => z.it).find(z => z.id === ck); x.done = x.done ? '' : iso(today()); save(); }
    if (c) { const v = $('#li', el).value; cur = c; refresh(); $('#li', el).value = v; } if (it) editIt(it); if (l) editList(Q.find(z => z.id === l)); if (g('v') === 'new') editList();
  };
}
function editIt(id) {
  const l = S.lists.find(z => z.it.some(x => x.id === id)), x = l.it.find(z => z.id === id);
  sheet('عدّل', `<input class="in" id="xn" maxlength="80" value="${esc(x.n)}" aria-label="الاسم"><button class="big" id="xok" style="margin-top:14px">احفظ</button><button class="alt bad" id="xx" style="margin-top:9px">امسحه</button>`, b => {
    $('#xok', b).onclick = () => { const v = $('#xn', b).value.trim(); if (!v) return $('#xn', b).focus(); x.n = v; popLayer(); save(); };
    $('#xx', b).onclick = () => { const u = snap(); l.it = l.it.filter(z => z !== x); popLayer(); save(); toast('انمسح', 'تراجع', u); };
  });
}
function editList(l) {
  const d = l ? l.it.length - left(l) : 0;
  sheet(l ? 'عدّل القائمة' : 'قائمة يديدة', `<label class="lb" for="ln">اسمها</label><input class="in" id="ln" maxlength="30" value="${esc(l?.n || '')}" placeholder="مثلاً الجمعية"><button class="big" id="lok" style="margin-top:14px">احفظ</button>${d ? '<button class="alt" id="lc" style="margin-top:9px">امسح اللي خلص</button>' : ''}${l ? '<button class="alt bad" id="lx" style="margin-top:9px">امسح القائمة</button>' : ''}`, b => {
    $('#lok', b).onclick = () => { const v = $('#ln', b).value.trim(); if (!v) return $('#ln', b).focus(); if (S.lists.some(z => z !== l && same(z.n, v))) return toast('عندك قائمة بهالاسم'); popLayer(); if (l) { l.n = v; save(); } else put(v, []); };
    const del = (q, f, m) => { const z = $(q, b); if (z) z.onclick = () => { const u = snap(); f(); popLayer(); save(); toast(m, 'تراجع', u); }; };
    del('#lc', () => { l.it = l.it.filter(x => !x.done); }, 'انمسح اللي خلص'); del('#lx', () => { S.lists = S.lists.filter(z => z !== l); }, 'انمسحت القائمة');
  });
}
/* «ضيف حليب وبيض للجمعية»، «حط خبز بقائمة العزيمة»: {name، items}، أو {name} إذا يسأل عنها، أو null */
const LW = '(?:قائمه|قايمه|القائمه|القايمه|لسته|اللسته|ليسته|الليسته)', bare = w => w.replace(/^(?:لل|بال|ال)/, '').replace(/^[لب](?=(?:ال|قائمه|قايمه|لسته|ليسته))/, '').replace(/^ال/, '');
export function heard(raw) {
  const W = raw.replace(/[؟?!.]/g, ' ').replace(/[،,]/g, ' ، ').split(/\s+/).filter(Boolean), N = W.map(w => w === '،' ? w : norm(w)), verb = /^(?:ا?ضيف|ضيفي|ا?حط|حطي|ا?زيد|زيدي|اضف|ا?سجل|اكتب|ابي|ابغي|لي)$/, isL = w => new RegExp(`^(?:ل|ب)?${LW}$`).test(w);
  let i = 0; while (i < N.length && verb.test(N[i])) i++; const add = i > 0 && N.slice(0, i).some(w => !/^(?:ابي|ابغي|لي)$/.test(w)) && !N.some(w => /^(?:دينار|دنانير|فلس)$/.test(w)), names = S.lists.map(l => l.n).concat(['الجمعية']);
  /* مكان القائمة: أول الكلام أو آخره، وقبلها «لـ» أو «بـ» أو «على» أو كلمة «قائمة» */
  const at = (s, e) => { let k = s, w = 0, pre = 0; if (/^(?:حق|في|علي|ع|ب|ل|من)$/.test(N[k])) { pre = 1; k++; } if (k < e && isL(N[k])) { w = 1; k++; } if (k >= e) return w ? (S.lists.find(l => l.id === cur) || S.lists[0])?.n || TODO : null; const q = N.slice(k, e), nm = [bare(q[0]), ...q.slice(1)].join(' '), hit = names.find(n => norm(n).replace(/^ال/, '') === nm); if (hit) return w || pre || /^(?:لل|بال|[لب](?=\S{3}))/.test(q[0]) ? hit : null; return w && q.length <= 3 && !q.includes('،') ? W.slice(k, e).join(' ') : null; };
  if (!add) { const b = N.findIndex(isL), nm = names.find(n => new RegExp(`(^| )(?:ب|ل|من |في )?(?:ال|لل)?${norm(n).replace(/^ال/, '')}$`).test(N.join(' '))); return /^(?:شنو|شنهو|وش|افتح|وريني|شوف|كم)$/.test(N[0]) && (b > 0 || nm && S.lists.some(l => l.n === nm)) || N.length < 3 && /^(?:ال)?(?:قوايم|قوائم|قايمه|قائمه)$/.test(N[N.length - 1]) ? {name: nm || ''} : null; }
  let name = null, s = i, e = N.length; for (let k = i + 1; k < e && !name; k++) if (name = at(k, e)) e = k; for (let k = Math.min(N.length, i + 4); k > i && !name; k--) if (k < e && (name = at(i, k))) s = k; if (!name) return null;
  /* «حليب وبيض»: كل «و» بأول الكلمة شي ثاني، إلا الكلمات اللي الواو منها */
  const items = [[]]; for (let k = s; k < e; k++) { if (N[k] === '،') { items.push([]); continue; } const own = /^و(?:رق|رد|رده|ردي|صل|صفه|جبه|جبات|قود|اي|ايت|ايفاي|رقه|لاعه|ساده|سائد|زن|صله|احد|احده|يفر|اجب)/.test(N[k]) || N[k].length < 3; if (k > s && !own && /^و/.test(N[k])) items.push([W[k].slice(1)]); else items[items.length - 1].push(W[k]); }
  const out = items.map(x => x.join(' ').replace(/^و /, '').trim()).filter(x => x && x !== 'و').map(x => x.slice(0, 80)); return out.length ? {name, items: out} : null;
}

/* ---------- البحث: اللي سجلته، ومواعيدك، وامتحاناتك وواجباتك، ومصاريفك، وقوايمك ---------- */
let fq = '', fk = 'all'; const KIND = [['all', 'الكل'], ['time', 'المواعيد'], ['exam', 'الامتحانات'], ['money', 'المصاريف']], MAX = 60;
const words = s => norm(s).split(' ').filter(Boolean).map(w => w.replace(/^و?(?:ال|لل|بال)(?=\S{2})/, ''));
export function find(q, k = 'all') {
  const Q = words(q).filter(w => w.length > 1); if (!Q.length) return null; const hit = (...a) => { const w = words(a.join(' ')); return Q.every(x => w.some(y => y.startsWith(x))); }, o = [], n = now(), done = [];
  for (const e of log) { const c = L.cat(e.c); if (!hit(L.label(e), c.n, e.sub && L.sub(e.sub)?.n || '')) continue; if (e.k === 'l') done.push(e); if (k === 'all' || k === 'time') o.push({t: e.s, ic: e.c, n: L.label(e), s: `${dayText(dayOf(e.s))}، ${clock(e.s)}`, v: span(e.e - e.s), at: `data-item="${e.id}" data-day="${dayOf(e.s)}"`}); }
  if (k === 'all' || k === 'exam') { for (const x of S.exams) if (hit('امتحان', x.n, x.sub && L.sub(x.sub)?.n || '')) o.push({t: X.dueOf(x) ? fromIso(X.dueOf(x)) * DAY : 0, ic: 'exam', n: 'امتحان ' + x.n, s: X.whenText(x), v: '', at: `data-go="#/exam/${x.id}"`}); for (const h of S.hw) if (hit('واجب', h.n, h.sub && L.sub(h.sub)?.n || '')) o.push({t: h.due ? fromIso(h.due) * DAY : 0, ic: 'hw', n: h.n, s: X.hwWhen(h), v: h.done ? 'مخلص' : '', at: 'data-go="#/subs"'}); }
  if (k === 'all' || k === 'money') for (const i of M.book().items.concat(M.linked() ? S.pend : [])) if (hit(i.n || '', M.catName(i.c))) o.push({t: fromIso(i.d) * DAY, ic: 'money', n: i.n || M.catName(i.c), s: `${dayText(fromIso(i.d))}، مصاريف`, v: kdS(i.a) + ' د.ك'});
  if (k === 'all') for (const l of S.lists) for (const x of l.it) if (hit(x.n)) o.push({t: n, ic: 'hw', n: x.n, s: 'قائمة ' + l.n, v: x.done ? 'مخلص' : '', at: 'data-go="#/lists"'});
  o.sort((a, b) => b.t - a.t); const m = monStart(ym(today())) * DAY, H = done.filter(e => e.s >= m && e.s <= n), last = done.filter(e => e.s <= n).sort((a, b) => b.s - a.s)[0];
  return {o, sum: last && (k === 'all' || k === 'time') ? {k: H.length, m: total(union(H.map(e => [e.s, Math.min(e.e, n)]))), last: dayOf(last.s)} : null};
}
const hm = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
function results() {
  const r = find(fq, fk); if (!r) return `<div class="card" style="padding:15px 16px"><b style="font-size:18px">اكتب كلمة</b><div class="sub" style="line-height:1.5">مثلاً: النادي، ديوانية، فيزياء، قهوة</div></div>`; const g = r.sum && today() - r.sum.last;
  return `${r.sum ? `<div class="card r sb" style="padding:13px 16px;gap:10px"><div class="fx"><b style="font-size:19px">${r.sum.k ? times(r.sum.k) + ' هالشهر' : 'ولا مرة هالشهر'}</b><div class="sub" style="font-size:16px">آخر مرة: ${near(r.sum.last)}${g > 1 ? '، قبل ' + days(g) : ''}</div></div>${r.sum.m ? `<div style="text-align:left"><b class="num" style="font-size:26px;color:var(--acc)">${hm(r.sum.m)}</b><div class="sub" style="font-size:14px">ساعة</div></div>` : ''}</div>` : ''}${r.o.length ? `<div class="card" style="padding:5px 16px">${r.o.slice(0, MAX).map((x, i) => `<${x.at ? 'button' : 'div'} class="line" ${x.at || ''} style="${i ? '' : 'border-top:0'}">${badge(x.ic, 42)}<span class="fx"><b class="ell" style="display:block;font-size:17.5px">${esc(x.n)}</b><span class="sub num" style="font-size:15px">${esc(x.s)}</span></span><b class="num" style="font-size:16px;white-space:nowrap">${x.v}</b></${x.at ? 'button' : 'div'}>`).join('')}</div>${r.o.length > MAX ? `<div class="sub" style="text-align:center">هذي آخر ${MAX}، وباقي ${r.o.length - MAX}. اكتب كلمة زيادة عشان تلقاه</div>` : ''}` : `<div class="card" style="padding:15px 16px"><b style="font-size:18px">ما لقيت شي</b><div class="sub">جرب كلمة ثانية</div></div>`}`;
}
export function findPage(el) {
  el.innerHTML = `${inner(stars())}<div class="pg">${top('بحث', '', 1)}<input class="in" id="fq" type="search" value="${esc(fq)}" placeholder="شنو تدور؟" aria-label="شنو تدور؟" autocomplete="off" enterkeyhint="search" style="font-size:19px"><div id="fr" style="display:contents">${results()}</div><div id="fk">${chipList(KIND, fk, 'data-k')}</div></div>`;
  $('#fq', el).oninput = e => { fq = e.target.value; $('#fr', el).innerHTML = results(); };
  $('#fk', el).onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { fk = k; $('#fr', el).innerHTML = results(); $('#fk', el).innerHTML = chipList(KIND, fk, 'data-k'); } };
}
