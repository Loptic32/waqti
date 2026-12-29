/* اختبارات الفهم القديمة، بالمتصفح، ولازم تتم كلها صح */
import {serve, chromium} from './lib.mjs';
const s = await serve(), b = await chromium.launch(), p = await b.newPage(); let bad = 0; const errs = []; p.on('pageerror', e => errs.push(e.message)); const no = m => { bad++; console.log('✗ ' + m); };
const get = async f => { await p.goto(s.url + '/waqti/tests/' + f + '.html'); await p.waitForFunction(() => document.getElementById('o').textContent, null, {timeout: 60000}); return p.textContent('#o'); };
let t = await get('test'), m = /prices (\d+): wrong (\d+)/.exec(t), q = /sentences (\d+): right (\d+), asks (\d+), wrong (\d+)/.exec(t); console.log(`أسعار ${m[1]}، غلط ${m[2]}. جمل ${q[1]}، صح ${q[2]}، يسأل ${q[3]}، غلط ${q[4]}`); if (+m[2] || +q[4]) no('المصاريف\n' + t.slice(0, 900));
for (const f of ['exam', 'exam-fresh', 'variants', 'timelog']) { t = await get(f); const R = [...t.matchAll(/(\d+) \/ (\d+)/g)]; console.log(f + ': ' + R.map(r => r[0]).join('، ')); if (!R.length || R.some(r => r[1] !== r[2])) no(f + '\n' + t.slice(0, 900)); }
if (!/تداخل: hw/.test(t)) no('التداخل'); t = await get('learn'); for (const x of ['5000 الديوانية', '25000 ترفيه', '20000 ترفيه', '12000 العيال', '5000 يسأل']) if (!t.includes(x)) no('يتعلم: ' + x);
if (errs.length) no(errs.join('\n')); await b.close(); s.close(); console.log(bad ? 'الفهم: فيه غلط' : 'الفهم: كله صح'); process.exit(bad ? 1 : 0);
