/* النسخة الاحتياطية: ملف عادي واحد فيه كل شي */
import {iso, today, dayText, dayOf, clockP} from './util.js';
import {S, save, dump, check, restore, settled} from './store.js'; import {isIOS} from './config.js';
import {sheet, toast, popLayer} from './ui.js'; import {backupDone} from './pages/today.js'; import {$} from './util.js';
export async function download() {
  await settled(); const name = 'waqti-' + iso(today()) + '.json', was = S.bk; S.bk = iso(today()); const f = new File([JSON.stringify(dump())], name, {type: 'application/json'}); S.bk = was;
  if (!await give(f)) return false; S.bk = iso(today()); save(); backupDone(); return true;
}
/* ملف للتلفون: الآيفون ورقة المشاركة، والباجي تنزيل عادي. false: سكرها */
export async function give(f) {
  if (isIOS) try { if (navigator.canShare?.({files: [f]})) { await navigator.share({files: [f]}); return true; } } catch (e) { if (e.name === 'AbortError') return false; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4); return true;
}
export function choose() { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json,text/plain'; i.onchange = async () => { const f = i.files[0]; if (f) preview(await f.text().catch(() => '')); }; i.click(); }
export function preview(txt) {
  const b = check(txt); if (!b) return toast('هذا مو ملف نسخة من «وقتي»'); const s = b.state, L = [[b.log.length, 'موعد ووقت مكتوب'], [s.exams.length, 'امتحانات'], [s.hw.length, 'واجبات'], [s.goals.length + s.big.length, 'أهداف'], [s.subs.length, 'مواد'], [s.week.length, 'محاضرات بالجدول'], [s.secs.length, 'أقسام'], [b.pray ? Object.keys(b.pray.days).length : 0, 'أيام مواقيت الصلاة'], [s.pend.length, 'مصاريف ما انتقلت']].filter(x => x[0]);
  sheet('شنو داخل النسخة', `<div class="sub" style="margin-bottom:8px">${b.at ? `نسخة ${dayText(dayOf(b.at))}، ${clockP(b.at)}` : ''}</div>${L.map(x => `<div class="line"><b class="fx">${x[1]}</b><b class="num">${x[0]}</b></div>`).join('') || '<div class="line">النسخة فاضية</div>'}<p style="font-weight:600;margin:12px 0">إذا رجّعتها، تنشال معلوماتك اللي بالتلفون الحين وتنحط هذي بدالها.</p><button class="big" id="ok">رجّعها</button><button class="alt" data-x style="margin-top:9px">لا، خلني مثل ما أنا</button>`, el => { $('#ok', el).onclick = async () => { const old = check(JSON.stringify(dump())); await restore(b); popLayer(); toast('رجعت معلوماتك', 'تراجع', () => restore(old), 9000); }; });
}
