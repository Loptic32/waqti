/* أول فتحة: يختار أقسامه. ما في شي مكتوب من قبل */
import {$, esc, now} from '../util.js'; import {S, save} from '../store.js'; import {I, toast, go, theme} from '../ui.js'; import {PRE, C, CD} from '../data.js'; import {fromPre, secEdit} from './settings.js'; import {choose} from '../backup.js';
let on = null, mine = [];
export function render(el) {
  on ||= new Set(PRE.map((p, i) => p.on ? i : -1).filter(i => i >= 0));
  const chip = (i, p, v) => `<button class="r${v ? ' on' : ''}" style="gap:8px;padding:9px 15px;font-size:17px" data-i="${i}" aria-pressed="${v}">${I(p.ic, 21, S.look === 'b' ? CD[p.ic] : C[p.ic], 2.2)}${esc(p.n)}</button>`;
  el.innerHTML = `<div style="height:max(150px,calc(var(--vh) - 660px));padding:max(30px,calc(var(--sat) + 12px)) 22px 0;color:#0A2C47;text-shadow:0 0 12px #ffffff90"><b style="font-size:34px;line-height:1.2;display:block">وقتي</b><span style="font-size:18px;font-weight:500">وين تروح كل دقيقة</span></div><div class="td"><div class="card ask" style="padding:18px 16px"><b>على شنو يروح وقتك؟</b><div class="sub" style="margin:-6px 0 13px">اختار أقسامك. تقدر تغيرهم بأي وقت.</div><div class="cx">${PRE.map((p, i) => chip(i, p, on.has(i))).join('')}${mine.map((p, i) => chip('m' + i, p, true)).join('')}<button data-new style="padding:9px 15px;font-size:17px;border-style:dashed">+ غيرهم</button></div></div><button class="big" id="ok" ${on.size + mine.length ? '' : 'disabled'}>يلا نبدي</button><button class="card" data-up style="padding:12px;text-align:center;font-weight:700;border-radius:16px">عندي نسخة، رجّعها</button></div>`;
  el.onclick = e => {
    const c = e.target.closest('[data-i]'); if (c) { const k = c.dataset.i; if (k[0] === 'm') mine.splice(+k.slice(1), 1); else { const i = +k; if (on.has(i)) on.delete(i); else { on.add(i); if (PRE[i].g) PRE.forEach((p, j) => { if (j !== i && p.g === PRE[i].g) on.delete(j); }); } } const y = el.scrollTop; render(el); el.scrollTop = y; }
    if (e.target.closest('[data-new]')) secEdit(null, q => { mine.push(q); render(el); }); if (e.target.closest('[data-up]')) choose();
    if (e.target.closest('#ok')) { S.secs = PRE.filter((_, i) => on.has(i)).map(fromPre).concat(mine); S.ready = 1; S.from ||= now(); save(); go('#/'); }
  };
}
