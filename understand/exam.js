/* تجربة فهم جمل الامتحان. فكرة بس، مو البرنامج. */
const Exam = (() => {
  const digits = s => s.replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632);
  const norm = s => digits(s).replace(/[\u064B-\u0652ـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[،,.؟!:]/g, ' ').replace(/\s+/g, ' ').trim();
  const N = {}; const add = (v, w) => w.split(' ').forEach(x => N[x] = v);
  add(1, 'واحد وحده واحده الاول الاولي اول'); add(2, 'اثنين ثنين ثنتين اثنان الثاني الثانيه'); add(3, 'ثلاثه ثلاث الثالث تلاته ثلاثة'); add(4, 'اربعه اربع الرابع'); add(5, 'خمسه خمس الخامس'); add(6, 'سته ست السادس'); add(7, 'سبعه سبع السابع'); add(8, 'ثمانيه ثمان ثمن الثامن ثمانيه'); add(9, 'تسعه تسع التاسع'); add(10, 'عشره عشر العاشر');
  add(11, 'احدعش حداعش احدي_عشر الحداعش'); add(12, 'اثنعش اثناعش ثنعش'); add(13, 'ثلاثطعش ثلطعش'); add(14, 'اربعطعش'); add(15, 'خمستعش خمسطعش'); add(16, 'ستعش سطعش'); add(17, 'سبعطعش'); add(18, 'ثمنطعش ثمانطعش'); add(19, 'تسعطعش'); add(20, 'عشرين'); add(30, 'ثلاثين');
  const num = w => /^\d+$/.test(w) ? +w : N[w] ?? null;
  const MON = ['يناير', 'فبراير', 'مارس', 'ابريل', 'مايو', 'يونيو', 'يوليو', 'اغسطس', 'سبتمبر', 'اكتوبر', 'نوفمبر', 'ديسمبر'];
  const DAYS = {الاحد: 0, الاثنين: 1, الثلاثاء: 2, الثلاثا: 2, الاربعاء: 3, الاربعا: 3, الخميس: 4, الجمعه: 5, السبت: 6};
  /* رقم من الكلمة i: يرجع [القيمة، كم كلمة] ويفهم «خمسة وعشرين» */
  const readN = (T, i) => { if (T[i] === undefined) return null; let a = num(T[i]); if (a === null) return null; const n = T[i + 1]; if (a < 10 && n && /^و(عشرين|ثلاثين)$/.test(n)) return [a + N[n.slice(1)], 2]; return [a, 1]; };
  const day0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const plus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  function create(text, now) {
    const T = norm(text).split(' '), k = T.findIndex(w => /^(ال|ب|ل)?(امتحان|اختبار|كويز|فاينل|ميدتيرم|مدتيرم|ميد)ي?$/.test(w));
    if (k < 0) return null;
    const o = {kind: 'exam', type: T[k].replace(/^(ال|ب|ل)(?=امتحان|اختبار|كويز|فاينل)/, ''), subject: '', date: null, time: null, ask: []}, used = new Set([k]), today = day0(now); let wd = null;
    for (let i = 0; i < T.length; i++) {
      const w = T[i], w2 = w.replace(/^(ب|و)/, '');
      if (w2 in DAYS && !(w === 'الاثنين' && false)) { wd = DAYS[w2]; used.add(i); if (T[i - 1] === 'يوم' || T[i - 1] === 'بيوم') used.add(i - 1); if (/^(الياي|الجاي|القادم|هذا)$/.test(T[i + 1] || '')) used.add(i + 1); }
      if (w === 'باجر' || w === 'بكره') { const two = T[i - 1] === 'عقب' || T[i - 1] === 'بعد'; o.date = plus(today, two ? 2 : 1); used.add(i); if (two) used.add(i - 1); }
      if (w === 'اليوم') { o.date = today; used.add(i); }
      if (/^(عقب|بعد)$/.test(w)) { const n = readN(T, i + 1); if (T[i + 1] === 'اسبوع') { o.date = plus(today, 7); used.add(i).add(i + 1); } else if (T[i + 1] === 'اسبوعين') { o.date = plus(today, 14); used.add(i).add(i + 1); } else if (T[i + 1] === 'يومين') { o.date = plus(today, 2); used.add(i).add(i + 1); } else if (n && /^(ايام|يوم)$/.test(T[i + 1 + n[1]] || '')) { o.date = plus(today, n[0]); for (let j = 0; j <= n[1] + 1; j++) used.add(i + j); } }
      const m = MON.indexOf(w.replace(/^ب/, '')); if (m >= 0) { let q = null; for (const L of [2, 1]) { const r = readN(T, i - L); if (r && r[1] === L) { q = r[0]; for (let j = 1; j <= L; j++) used.add(i - j); break; } } used.add(i); if (q) { let d = new Date(today.getFullYear(), m, q); if (d < today) d = new Date(today.getFullYear() + 1, m, q); if (d.getMonth() !== m) o.ask.push('التاريخ'); else o.date = d; } }
      const sl = w.match(/^(\d{1,2})\/(\d{1,2})$/); if (sl) { let d = new Date(today.getFullYear(), sl[2] - 1, +sl[1]); if (d < today) d = new Date(today.getFullYear() + 1, sl[2] - 1, +sl[1]); o.date = d; used.add(i); }
      if (/^(الساعه|ساعه|الساعة)$/.test(w)) { const c = (T[i + 1] || '').match(/^(\d{1,2})$/), n = readN(T, i + 1); if (n) { let h = n[0], mi = 0, j = i + 1 + n[1]; used.add(i); for (let q = i + 1; q < j; q++) used.add(q); if (c && /^\d{2}$/.test(T[j] || '')) { mi = +T[j]; used.add(j++); } if (T[j] === 'ونص') { mi = 30; used.add(j++); } else if (T[j] === 'وربع') { mi = 15; used.add(j++); } else if (T[j] === 'وثلث') { mi = 20; used.add(j++); } else if (T[j] === 'الا' && T[j + 1] === 'ربع') { h -= 1; mi = 45; used.add(j).add(j + 1); j += 2; }
          const p = (T[j] || '').replace(/^ب/, ''); let pm = null; if (/^(الصبح|صباحا|ص)$/.test(p)) { pm = false; used.add(j); } else if (/^(الظهر|العصر|المغرب|الليل|ليل|مساء|م)$/.test(p)) { pm = true; used.add(j); } if (pm === null) pm = h < 7 || h === 12; if (h === 12) h = pm ? 12 : 0; else if (pm) h += 12; o.time = `${h}:${String(mi).padStart(2, '0')}`; } }
    }
    if (wd !== null) { if (o.date) { if (o.date.getDay() !== wd) o.ask.push('اليوم ما يطابق التاريخ'); } else o.date = plus(today, ((wd - today.getDay() + 7) % 7) || 7); }
    const S = []; for (let i = k + 1; i < T.length; i++) { if (used.has(i)) { if (S.length) break; else continue; } if (/^(يوم|بيوم|بتاريخ|تاريخ|في|عندي|علي)$/.test(T[i])) { if (S.length) break; continue; } S.push(T[i]); }
    o.subject = S.map(w => num(w) !== null ? String(num(w)) : w).join(' ').replace(/^(حق|مال|ماده|بماده) /, '').replace(/^بال/, 'ال');
    if (!o.subject) o.ask.push('المادة'); if (!o.date) o.ask.push('اليوم'); if (!o.time) o.ask.push('الساعة'); o.date = o.date && iso(o.date); return o;
  }
  const UNIT = [[/^(اسبوع)$/, 10080], [/^(اسبوعين)$/, 20160], [/^(يوم)$/, 1440], [/^(يومين)$/, 2880], [/^(ساعه)$/, 60], [/^(ساعتين)$/, 120], [/^(دقيقه|دقايق|دقيقة)$/, 1]];
  function alerts(text) {
    const T = norm(text).split(' '); const t = T.join(' ');
    if (/(بدون|لا تدز|ما ابي|مابي|لا تنبهني|ولا) ?(لي |ولا )?(تنبيه|اشعار|شي|$)/.test(t)) return {count: 0, at: [], ask: []};
    let count = null; const at = [];
    for (let i = 0; i < T.length; i++) {
      const w = T[i].replace(/^(و?ب|و)(?=.{2})/, ''), pre = readN([w, ...T.slice(i + 1)], 0);
      if (/^(تنبيهين|اشعارين)$/.test(w)) { count = 2; continue; } if (/^(تنبيه|اشعار)$/.test(w) && !(i && num(T[i - 1]) !== null)) { count = 1; if (/^(واحد)$/.test(T[i + 1] || '')) i++; continue; }
      if (pre) { const u = T[i + pre[1]] || ''; if (/^(تنبيهات|اشعارات|تنبيه|اشعار|مرات)$/.test(u)) { count = pre[0]; i += pre[1]; continue; } if (/^(ايام|يوم)$/.test(u)) { at.push(pre[0] * 1440); i += pre[1]; continue; } if (/^(ساعات|ساعه)$/.test(u)) { at.push(pre[0] * 60); i += pre[1]; continue; } if (/^(اسابيع)$/.test(u)) { at.push(pre[0] * 10080); i += pre[1]; continue; } if (/^(دقايق|دقيقه)$/.test(u)) { at.push(pre[0]); i += pre[1]; continue; } }
      if (w === 'نص' && T[i + 1] === 'ساعه') { at.push(30); i++; continue; } if (w === 'ربع' && T[i + 1] === 'ساعه') { at.push(15); i++; continue; }
      const u = UNIT.find(x => x[0].test(w)); if (u && u[1] > 1 && T[i - 1] !== 'كل') { let v = u[1]; if (T[i + 1] === 'ونص' && v === 60) { v = 90; i++; } at.push(v); }
    }
    const ask = []; if (count === null && at.length) count = at.length; if (count === null) ask.push('كم'); if (count && !at.length) ask.push('متى'); else if (count && at.length !== count) ask.push('العدد ما يطابق'); return {count, at: at.sort((a, b) => b - a), ask};
  }
  const PART = /^(ال|ب|بال)?(شابتر|شابترات|شابترز|شباتر|جابتر|فصل|فصول|سكشن|سكاشن|سكشنات|وحده|وحدات|صفحه|صفحات|محاضره|محاضرات)$/, TWO = /^(ال)?(شابترين|جابترين|فصلين|سكشنين|وحدتين|صفحتين|محاضرتين)$/;
  function amount(text) {
    const T = norm(text).split(' '); let n = null, per = null; const g = T.findIndex(w => /^(لين|الي|لحد)$/.test(w)); if (g > 1) { const f = readN(T, g - 1), e = readN(T, PART.test(T[g + 1] || '') ? g + 2 : g + 1); if (f && e && e[0] >= f[0]) return {n: e[0] - f[0] + 1, per: null, ask: []}; }
    for (let i = 0; i < T.length; i++) { let v = null; if (TWO.test(T[i])) v = 2; else { const r = readN(T, i); if (r && PART.test(T[i + r[1]] || '')) { v = r[0]; i += r[1]; } } if (v !== null) { if (n === null) n = v; else per = v; } }
    return {n, per, ask: n === null ? ['كم'] : []};
  }
  function progress(text, st) {
    const T = norm(text).split(' '), t = T.join(' '), P = st.per || 1; const done = st.done.slice(); const all = done.length; let touched = false; const ask = [];
    const neg = /(^| )(ما خلصت|ماخلصت|ما درست)( |$)/.test(t); const set = (i, v) => { if (i > all && i < 100 && Math.floor(i / 10) <= all && i % 10 >= 1 && i % 10 <= all && Math.floor(i / 10) >= 1) { const a = [Math.floor(i / 10), i % 10].sort(); ask.push('قصدك شابتر ' + a[0] + ' و' + a[1]); return; } if (i < 1 || i > all) { ask.push('ما في ' + i); return; } done[i - 1] = neg ? 0 : Math.max(done[i - 1], v); touched = true; };
    const firstOpen = n => { for (let i = 0; i < all && n > 0; i++) if (done[i] < 1) { done[i] = 1; n--; touched = true; } if (n > 0) ask.push('أكثر من الباقي'); };
    const but = T.findIndex(w => w === 'الا'); if (but > 0 && /كل|كامل/.test(T.slice(0, but).join(' '))) { const r = PART.test(T[but + 1] || '') ? readN(T, but + 2) : null; if (r && r[0] <= all) { done.fill(1); done[r[0] - 1] = st.done[r[0] - 1] === 1 ? 0 : st.done[r[0] - 1]; touched = true; } else ask.push('شنو باقي'); }
    else if (/(^| )(بديت|باديت|بادي)( |$)/.test(t)) ask.push('شنو خلصت');
    else if (/(^| )(خلصته|خلصتها|خلصت|درست) ?(كله|كلها|كامل|كامله|كلهم|كل شي|كل الشابترات|الامتحان كامل|الامتحان كله)( |$)/.test(t) || /(^| )خلصته( |$)/.test(t)) { done.fill(neg ? 0 : 1); touched = true; }
    else {
      const left = T.findIndex(w => /^(باقي|باجي|بقي|ظل)$/.test(w));
      let i = 0; if (left >= 0) { const rest = T.slice(left + 1).filter(w => !/^(لي|علي|عندي|بس)$/.test(w)); let v = null; if (TWO.test(rest[0])) v = 2; else { const r = readN(rest, 0); if (r && PART.test(rest[r[1]] || '')) v = r[0]; else if (PART.test(rest[0] || '') && num(rest[1] || '') === null) v = 1; } if (v !== null && v <= all) { done.fill(1); for (let j = all - v; j < all; j++) done[j] = Math.min(st.done[j], 1) === 1 ? 0 : st.done[j]; touched = true; i = T.length; } }
      for (; i < T.length; i++) {
        const w = T[i];
        if (/^(اول)$/.test(w)) { const r = readN(T, i + 1); let v = TWO.test(T[i + 1] || '') ? 2 : r && PART.test(T[i + 1 + r[1]] || '') ? r[0] : PART.test(T[i + 1] || '') ? 1 : null; if (v !== null) { for (let j = 1; j <= v; j++) set(j, 1); i += r ? r[1] + 1 : 1; continue; } }
        const half = T[i - 1] === 'نص'; let secs = null;
        if (P > 1 && /^(سكشنين)$/.test(w) && /^(من|ب)$/.test(T[i + 1] || '')) secs = 2; else if (P > 1) { const r = readN(T, i); if (r && /^(سكاشن|سكشن)$/.test(T[i + r[1]] || '') && T[i + r[1] + 1] === 'من') { secs = r[0]; i += r[1]; } }
        if (secs !== null) { const q = T.findIndex((x, j) => j > i && PART.test(x)); const r = q > 0 ? readN(T, q + 1) : null; if (r) { set(r[0], Math.min(1, secs / P)); i = q + r[1]; } else ask.push('أي شابتر'); continue; }
        if (PART.test(w)) { let r = readN(T, i + 1); if (!r && /^(رقم)$/.test(T[i + 1] || '')) { i++; r = readN(T, i + 1); } if (r) { let last = r[0]; set(last, half ? .5 : 1); i += r[1]; for (;;) { const x = T[i + 1]; if (!x) break; if (/^(لين|الي|لي|لحد)$/.test(x)) { let g = i + 2; if (PART.test(T[g] || '')) g++; const e = readN(T, g); if (!e) break; for (let j = last + 1; j <= e[0]; j++) set(j, 1); last = e[0]; i = g + e[1] - 1; continue; } const y = x === 'و' ? T[i + 2] : x.startsWith('و') ? x.slice(1) : null, v = y && num(y); if (v) { set(v, 1); last = v; i += x === 'و' ? 2 : 1; continue; } break; } continue; } const b = readN(T, i - 1); if (!(b)) { firstOpen(1); } continue; }
        if (TWO.test(w)) { firstOpen(2); continue; }
        const r = readN(T, i); if (r && PART.test(T[i + r[1]] || '')) { firstOpen(r[0]); i += r[1]; }
      }
    }
    if (!touched && !ask.length) ask.push('شنو خلصت'); const pct = Math.round(done.reduce((a, b) => a + b, 0) / all * 1000) / 10; return {done, pct, left: Math.round((100 - pct) * 10) / 10, ask};
  }
  return {create, alerts, amount, progress};
})();
