/* تحديث البرنامج: النسخة اليديدة تنزل بروحها، ويطلع زر صغير تحت «حدّث». ما يتغير شي لين يضغطه */
import {$} from './util.js'; import {settled} from './store.js'; import {I} from './ui.js';
let reg = null, asked = false, last = 0;
const btn = () => $('#upd');
function show() { const b = btn(), on = !!(reg && reg.waiting && navigator.serviceWorker.controller); if (on && b.hidden) b.innerHTML = `${I('re', 19, 'currentColor', 2.4)}<span>حدّث</span>`; b.hidden = !on; }
const follow = w => w && w.addEventListener('statechange', show);
async function press() { if (asked) return; asked = true; btn().lastElementChild.textContent = 'لحظة…'; await settled(); if (reg.waiting) { reg.waiting.postMessage('update'); setTimeout(() => location.reload(), 6000); } else location.reload(); }
export function watch(g) {
  reg = g; last = Date.now(); follow(g.installing); g.addEventListener('updatefound', () => follow(g.installing)); btn().onclick = press; show();
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (asked) location.reload(); else show(); });
}
/* البرنامج يتم مفتوح بالتلفون أيام، فنشيّك كل ما يرجع له، مو أكثر من مرة كل 10 دقايق */
export function look() { if (reg && !document.hidden && Date.now() - last > 6e5) { last = Date.now(); reg.update().catch(() => {}); } }
