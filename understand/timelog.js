/* تجربة فهم جمل الوقت: شي صار، شي بادي الحين، شي خلص، وشي بيصير. فكرة بس، مو البرنامج. */
const TimeLog = (() => {
  const norm = s => s.replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632).replace(/[\u064B-\u0652ـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[،,.؟!]/g, ' ').replace(/\s+/g, ' ').trim();
  const N = {}; const add = (v, w) => w.split(' ').forEach(x => N[x] = v);
  add(1, 'واحد وحده واحده'); add(2, 'اثنين ثنين ثنتين'); add(3, 'ثلاثه ثلاث'); add(4, 'اربعه اربع'); add(5, 'خمسه خمس'); add(6, 'سته ست'); add(7, 'سبعه سبع'); add(8, 'ثمانيه ثمان ثمن'); add(9, 'تسعه تسع'); add(10, 'عشره عشر'); add(11, 'احدعش حداعش هدعش'); add(12, 'اثنعش ثنعش اثناعش');
  add(20, 'عشرين'); add(30, 'ثلاثين'); add(40, 'اربعين'); add(50, 'خمسين'); add(15, 'خمستعش خمسطعش'); add(35, 'خمسه_وثلاثين');
  const num = w => w === undefined ? null : /^\d+$/.test(w) ? +w : N[w] ?? null;
  /* القسم: كلمات واضحة أول، وبعدها كلمات أضعف */
  const CAT = [['wife', /^(زوجتي|مرتي|حرمتي|المدام|ام_العيال)$/, 5], ['fam', /^(اهلي|الاهل|اهل|امي|ابوي|اخوي|اختي|اخواني|العايله|بيت_اهلي|يدتي|جدتي|يدي)$/, 5], ['swim', /^(سبحت|تسبحت|بسبح|بتسبح|اسبح|اتسبح|متسبح|سبوح|السبوح|سباحه|السباحه|شاور|الشاور|دوش|الدوش|تحممت|بتحمم|اتحمم|تروشت|بتروش|اتروش|اغتسلت|بغتسل|اغتسل)$/, 5],
    ['study', /^(درست|بدرس|ادرس|دراسه|الدراسه|راجعت|بذاكر|ذاكرت|مذاكره|راجع|براجع|اراجع|مراجعه|المراجعه)$/, 4], ['uni', /^(محاضره|المحاضره|محاضرات|الجامعه|جامعه|كلاس|الكلاس)$/, 4], ['hw', /^(واجب|الواجب|واجبات|الواجبات|بحل|حليت|احل)$/, 5],
    ['sleep', /^(نمت|بنام|انام|نوم|النوم|قيلوله|رقدت|برقد|نايم|راقد)$/, 5], ['eat', /^(تغديت|تعشيت|تريقت|كليت|بتغدي|بتعشي|بتريق|الغدا|غدا|العشا|عشا|الريوق|ريوق)$/, 3], ['pray', /^(صليت|بصلي|اصلي|صلاه|الصلاه|قريت_قران|قران|القران|دعاء)$/, 4],
    ['road', /^(سقت|بسوق|اسوق)$/, 6], ['fun', /^(لعبت|العب|بلعب)$/, 6], ['road', /^(الطريق|طريق|بالسياره|زحمه|الزحمه|مشوار)$/, 3], ['fun', /^(داما|الداما|فلم|فيلم|مسلسل|ربعي|الربع|الديوانيه|ديوانيه|كوره|الكوره|كره|الكره|سينما|السينما)$/, 4]];
  const NAME = {wife: 'زوجتي', fam: 'الأهل', swim: 'شاور', study: 'دراسة', uni: 'جامعة', hw: 'واجبات', sleep: 'نوم', eat: 'أكل', pray: 'صلاة', road: 'طريق', fun: 'ترفيه', rest: 'راحة', hawza: 'حوزة'};
  const strip = w => [w, w.replace(/^و(?=.{3})/, ''), w.replace(/^و?(ب|ل|ع|حق)(?=.{3})/, ''), w.replace(/^و?(بال|لل|عال)/, 'ال')];
  function category(T, own) {
    const sc = {}; let first = {};
    T.forEach((w, i) => { for (const f of strip(w)) { if (own && own[f]) { sc[own[f]] = Math.max(sc[own[f]] || 0, 7); first[own[f]] ??= i; } for (const [c, r, v] of CAT) if (r.test(f)) { sc[c] = Math.max(sc[c] || 0, v); first[c] ??= i; } } });
    let e = Object.entries(sc).sort((a, b) => b[1] - a[1] || first[a[0]] - first[b[0]]);
    /* «تعشيت مع أهلي»: اللي معاك أهم من الأكل. «درست مع أخوي»: الدراسة أهم */
    if ((sc.study || sc.uni || sc.hw || sc.swim) && !(e[0][1] > 5)) e = e.filter(x => !['wife', 'fam'].includes(x[0]) || !T.includes('مع')).concat(e.filter(x => ['wife', 'fam'].includes(x[0]) && T.includes('مع')));
    return {id: e[0]?.[0] || null, tie: e.length > 1 && e[0][1] === e[1][1] && ['wife', 'fam'].includes(e[0][0]) === ['wife', 'fam'].includes(e[1][0])};
  }
  /* مدة: يرجع [دقايق، كم كلمة] */
  function dur(T, i) {
    const w = (T[i] || '').replace(/^(و|ب)(?=ساع|نص|ربع|ثلث|دق)/, ''), n = num(w) ?? (/^[وب]/.test(w) ? num(w.slice(1)) : null); let m = null, k = 1;
    if (w === 'ساعه') m = 60; else if (w === 'ساعتين') m = 120; else if (w === 'نص' && /^ساعه$/.test(T[i + 1] || '')) return [30, 2]; else if (w === 'ربع' && /^ساعه$/.test(T[i + 1] || '')) return [15, 2]; else if (w === 'ثلث' && /^ساعه$/.test(T[i + 1] || '')) return [20, 2];
    else if (w === 'دقيقتين') return [2, 1]; else if (n !== null && /^(ساعات|ساعه)$/.test(T[i + 1] || '')) { m = n * 60; k = 2; }
    else if (n !== null) { let v = n, q = 1; const t = (T[i + 1] || '').match(/^و(عشرين|ثلاثين|اربعين|خمسين)$/); if (t && n < 10) { v += N[t[1]]; q = 2; } if (/^(دقيقه|دقايق|دقيقة)$/.test(T[i + q] || '')) return [v, q + 1]; return null; }
    if (m === null) return null; const x = T[i + k];
    if (x === 'ونص') return [m + 30, k + 1]; if (x === 'وربع') return [m + 15, k + 1]; if (x === 'وثلث') return [m + 20, k + 1]; if (x === 'الا' && T[i + k + 1] === 'ربع') return [m - 15, k + 2]; if (x === 'الا' && T[i + k + 1] === 'ثلث') return [m - 20, k + 2];
    const y = (x || '').startsWith('و') && num(x.slice(1)); if (y && /^(دقيقه|دقايق)$/.test(T[i + k + 1] || '')) return [m + y, k + 2]; return [m, k];
  }
  /* ساعة: يرجع [دقايق من نص الليل على 12، فترة، كم كلمة] */
  function clock(T, i) {
    let j = i; if (/^(الساعه|ساعه)$/.test(T[j] || '')) j++; const c = (T[j] || '').match(/^(\d{1,2}):(\d{2})$/); let h = c ? +c[1] : num(T[j]), mi = c ? +c[2] : 0; if (h === null || h < 1 || h > 12) return null; j++;
    if (T[j] === 'ونص') { mi = 30; j++; } else if (T[j] === 'وربع') { mi = 15; j++; } else if (T[j] === 'وثلث') { mi = 20; j++; } else if (T[j] === 'الا' && /^(ربع|ثلث)$/.test(T[j + 1] || '')) { mi = T[j + 1] === 'ربع' ? -15 : -20; j += 2; }
    let p = null; const w = (T[j] || '').replace(/^ب/, ''); if (/^(الصبح|الفجر|ص)$/.test(w)) { p = 'am'; j++; } else if (/^(الظهر|العصر|المغرب|م)$/.test(w)) { p = 'pm'; j++; } else if (/^(الليل|ليل)$/.test(w)) { p = 'night'; j++; }
    return [(h % 12) * 60 + mi, p, j - i];
  }
  const pick = (c, p, ref, after) => { // أقرب وقت معقول
    const v = [c, c + 720]; if (after === 'eve' && p === null) return v[1]; if (p === 'am') return v[0]; if (p === 'pm') return v[1]; if (p === 'night') return c < 300 ? v[0] + 1440 : v[1]; if (after) return v.find(x => x >= ref) ?? v[1]; const b = v.filter(x => x <= ref); return b.length ? b[b.length - 1] : v[0]; };
  /* «بديت من سبع»، «بديت قبل ساعة»، «بديت من ساعة»: متى بدا. ما قال = الحين */
  function began(T, nowM) {
    for (let i = 0; i < T.length; i++) { if (/^(قبل|من)$/.test(T[i])) { const d = dur(T, i + 1); if (d) return nowM - d[0]; } if (/^(من|الساعه)$/.test(T[i])) { const c = clock(T, i + (T[i] === 'من' ? 1 : 0)); if (c) { let x = c[1] === 'pm' ? c[0] + 720 : c[0]; if (!c[1]) while (x + 720 <= nowM) x += 720; while (x > nowM) x -= c[1] ? 1440 : 720; return x; } } } return nowM;
  }
  function parse(text, now, own, log = []) {
    const s = norm(text), T = s.split(' '), has = r => r.test(' ' + s + ' '), nowM = now.getHours() * 60 + now.getMinutes();
    let day = 0; if (has(/ (امس|البارح|البارحه) /)) day = -1; if (has(/ (اول امس|اول البارح) /)) day = -2; if (has(/ (باجر|بكره) /)) day = has(/ (عقب|بعد) (باجر|بكره) /) ? 2 : 1;
    const cat = category(T, own), out = {kind: 'log', cat: cat.id, day, from: null, to: null, min: null, ask: []};
    /* «بعد ربع ساعة راح أنام 3 ساعات»: يبدي بعد ربع ساعة. «نمت بعد ساعتين» صار، مو جاي */
    const w0 = T.findIndex((w, i) => /^(بعد|عقب)$/.test(w) && dur(T, i + 1)), ahead = day === 0 && w0 >= 0 && !T.some(w => /^(?!ال|بيت|بنت|وقت|و?احنا|عندنا|معانا).+([^ا]ت|نا)$/.test(w));
    const eve = ['wife', 'fam', 'fun'].includes(cat.id) && day > 0 ? 'eve' : true; const future = day > 0 || T.some(w => /^(باخذ|بسبح|بتسبح|بتحمم|بتروش|بغتسل|بدرس|بنام|بصلي|بقعد|بروح|بتغدي|بتعشي|بلعب|براجع|بذاكر|بحل|برقد|بتريق|ابي)$/.test(w)) || has(/ (راح|رح) (?!ال)[انت]\S{2}/) || ahead;
    if (has(/ (بادي|ببدي|بديت|ابدا|ببدا|شغل|بلش|ببلش|بلشت) /) && !has(/ من .+ (لين|الي|لحد) /) && !future) { out.kind = 'start'; out.from = nowM; if (has(/ (بديت|بلشت|بادي) /)) out.from = began(T, nowM); if (!out.cat) out.ask.push('شنو'); return out; }
    /* «صارلي ساعة أدرس وللحين مكمل»: للحين ما خلص. on = المؤقت يكمل من وقت ما بدا */
    const still = day === 0 && !future && has(/ (صارلي|صارلنا|صار لي|صار لنا|للحين|لي الحين|لحد الحين|لحد هالحين|مكمل|مكملين|مستمر|مستمرين|بعدني|بعدنا|قاعد|قاعده|قاعدين|جالس|جالسه|منسدح|منسدحه|مسترخي|مرتاح|مرتاحه|وانا|واحنا|وانه) /) && !has(/ (خلصت|وقفت|انتهيت|سكرت|كنت|كنا) /);
    let D = null, C = null, R = null; const g = T.findIndex(w => /^(لين|الي|لحد|لي)$/.test(w)), f = T.findIndex(w => w === 'من');
    if (g > 0) { const to = clock(T, g + 1), fr = f >= 0 && f < g ? clock(T, f + 1) : clock(T, g - 1) || clock(T, g - 2); if (fr && to) R = [fr, to]; else if (fr && /^(الحين|هالحين|توني)$/.test(T[g + 1] || '')) R = [fr, null]; }
    else if (f >= 0 && /^(وانا|واحنا|وانه)$/.test(T.slice(f + 1).find(w => /^وا(نا|حنا|نه)$/.test(w)) || '')) { const c = clock(T, f + 1); if (c) R = [c, null]; }
    if (!R) { for (let i = 0; i < T.length; i++) { if (/^(الساعه)$/.test(T[i])) { const c = clock(T, i); if (c && !C) { C = c; i += c[2] - 1; continue; } } const d = dur(T, i); if (d) { const p = T[i - 1]; if (/^(قبل|جم|كم)$/.test(p || '')) { out.ago = d[0]; } else if (ahead && i === w0 + 1) out.in = d[0]; else D = (D || 0) + d[0]; i += d[1] - 1; } } }
    if (R || C) out.clock = 1; else if (out.in) { out.clock = 1; out.from = nowM + out.in; }
    if (R) { const [a, b] = R; if (day > 0 || future) { const x = pick(a[0], a[1] || (b && b[1] === 'am' ? 'am' : null), day ? 420 : nowM, eve); let y = b[0]; while (y <= x) y += 720; out.from = x; out.to = y; } else { let y = b ? pick(b[0], b[1], day < 0 ? 1439 : nowM, false) : nowM; let x = a[1] ? pick(a[0], a[1], y, false) : a[0]; while (x + 720 < y) x += 720; if (x >= y) x -= 720; if (out.cat === 'sleep') { x = a[0] + 720 - 1440; if (a[0] < 360) x = a[0]; y = b ? b[0] : nowM; if (!a[1] && a[0] >= 360 && y - x > 960) { x = a[0]; } } out.from = x; out.to = y; } out.min = out.to - out.from; }
    else if (D && !future && day === 0) { const end = nowM - (out.ago || 0); if (C) { out.from = pick(C[0], C[1], nowM, false); out.to = out.from + D; } else { out.to = end; out.from = end - D; const pt = T.some(w => /^(الصبح|الفجر)$/.test(w)) ? [240, 720] : T.includes('الظهر') ? [690, 930] : T.includes('العصر') ? [870, 1080] : null; if (pt && (end < pt[0] || end > pt[1])) { out.from = out.to = null; out.ask.push('متى'); } } out.min = D; }
    else if (D) { out.min = D; if (out.in && !C) out.to = out.from + D; else if (C) { out.from = pick(C[0], C[1], day ? 420 : nowM, eve); out.to = out.from + D; } else out.ask.push('متى'); }
    else if (!future && has(/ (خلصت|وقفت|وقف|انتهيت|سكرت) /)) { out.kind = 'stop'; out.to = nowM; return out; }
    else if (C && future) { out.from = pick(C[0], C[1], day ? 420 : nowM, true); out.ask.push('كم'); } else out.ask.push('كم');
    if (still && out.kind === 'log') { out.on = 1; if (R && R[1] || out.ago) delete out.on; }
    if (future) out.kind = 'plan'; if (!out.cat) out.ask.push('شنو'); else if (cat.tie) out.ask.push('أي قسم');
    if (out.kind === 'log' && day === 0 && out.from !== null) for (const l of log) if (l.from < out.to && l.to > out.from && l.cat !== out.cat) { out.clash = l.cat; break; }
    return out;
  }
  /* «ساعتين مع زوجتي وساعة مع أهلي»: كل شي بروحه، والأخير ينتهي الحين */
  function parseAll(text, now, own, log) {
    const T = norm(text).split(' '), cut = [0]; let seen = false, last = 0;
    for (let i = 0; i < T.length; i++) { const d = dur(T, i); if (d) { if (seen && category(T.slice(cut[cut.length - 1], i), own).id) { let c = /^و/.test(T[i]) ? i : -1; for (let j = i - 1; c < 0 && j > last; j--) if (/^و.{3}/.test(T[j]) && category([T[j]], own).id) c = j; if (c > 0 && category(T.slice(c), own).id) cut.push(c); } seen = true; i += d[1] - 1; last = i; } }
    if (cut.length === 1) return [{...parse(text, now, own, log), src: T.join(' ')}]; /* src: كلام كل شي بروحه، حق التفصيل */
    const out = []; let t = new Date(now); for (let k = cut.length - 1; k >= 0; k--) { const src = T.slice(cut[k], cut[k + 1]).join(' '), r = {...parse(src, t, own, log), src}; out.unshift(r); if (r.min && r.from !== null) t = new Date(t.getTime() - r.min * 60000); } return out;
  }
  const hm = m => { if (m === null) return '؟'; m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60); return (h % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (h < 12 ? 'ص' : 'م'); };
  return {parse, parseAll, hm, NAME};
})();
