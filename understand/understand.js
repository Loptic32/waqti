/* تجربة: يفهم جملة مصروف بالكويتي ويطلع السعر والفئة والملاحظة. إذا مو متأكد يسأل وما يخمن. */
const Understand = (() => {
  const digits = s => s.replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 1776);
  const norm = s => s.replace(/[\u064B-\u0652\u0670ـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ئه$/, 'يه').toLowerCase();

  /* ---------- الأرقام ---------- */
  const W = {};
  const add = (v, words) => words.split(' ').forEach(w => W[w] = v);
  add(1, 'واحد وحده'); add(2, 'اثنين ثنين اثنان ثنتين اثنتين'); add(3, 'ثلاث ثلاثه تلاته'); add(4, 'اربع اربعه'); add(5, 'خمس خمسه');
  add(6, 'ست سته'); add(7, 'سبع سبعه'); add(8, 'ثمان ثماني ثمانيه ثمنيه'); add(9, 'تسع تسعه'); add(10, 'عشر عشره');
  add(11, 'احدعش حدعش احدعشر احداعش'); add(12, 'اثنعش ثنعش اطنعش اثناعش اثنعشر اثناعشر'); add(13, 'ثلاثطعش ثلتطعش ثلطعش ثلاثتعش'); add(14, 'اربعطعش اربعتعش');
  add(15, 'خمسطعش خمستعش'); add(16, 'سطعش ستطعش ستعش'); add(17, 'سبعطعش سبعتعش'); add(18, 'ثمنطعش ثمانطعش ثمنتعش'); add(19, 'تسعطعش تسعتعش');
  'عشرين عشرون ثلاثين ثلاثون اربعين اربعون خمسين خمسون ستين ستون سبعين سبعون ثمانين ثمانون تسعين تسعون'.split(' ').forEach((w, i) => W[w] = 20 + 10 * (i >> 1));
  add(100, 'ميه مايه مئه ميت'); add(200, 'ميتين مئتين مايتين ميتان مئتان');
  [['ثلاث', 3], ['ثلث', 3], ['اربع', 4], ['خمس', 5], ['ست', 6], ['سبع', 7], ['ثمان', 8], ['ثمن', 8], ['تسع', 9]].forEach(([p, v]) => ['ميه', 'مايه', 'مئه'].forEach(h => W[p + h] = v * 100));
  add(1000, 'الف الاف'); add(2000, 'الفين');
  const KD = new Set(['دينار', 'دنانير', 'دينارا', 'دنانيير', 'kd', 'دك']), KD2 = new Set(['دينارين', 'ديناران']), FL = new Set(['فلس', 'فلسا', 'فلوس']);
  const FR = {'نص': 500, 'ربع': 250};
  const TIME = /^(ساعه|ساعات|ساعتين|دقيقه|دقايق|دقائق|يوم|ايام|شهر|شهور|اسبوع|اسابيع|سنه|سنين|العصر|الصبح|الظهر|المغرب|بالليل|الليل|الفجر|مرات|اشخاص|انفار)$/;

  function tokens(text) {
    let s = digits(text).replace(/[\d.,٫،]+/g, x => /^\d{1,3}([.,٫،]\d{3})+[.,٫،]\d+$/.test(x) ? x.replace(/[.,٫،](?=.*[.,٫،])/g, '') : x).replace(/(\d)[٫,،](\d)/g, '$1.$2').replace(/د\s*\.\s*ك\.?/g, ' دينار ').replace(/كي[\s-]?نت|كينت|k-?net/gi, ' كينت ').replace(/[،,؛:؟?!«»"()\-]/g, ' ').replace(/\.(?!\d)/g, ' ');
    s = s.replace(/(\d)([^\d.\s])/g, '$1 $2').replace(/([^\d.\s])(\d)/g, '$1 $2').replace(/(دينار(?:ين)?)و(ربع|نص|نصف)/g, '$1 و$2');
    const out = [];
    for (const o of s.split(/\s+/).filter(Boolean)) {
      let n = norm(o); if (n === 'نصف' || n === 'النص') n = 'نص'; if (n === 'ونصف') n = 'ونص'; if (n === 'بنصف') n = 'بنص';
      const t = {o, n, and: false, by: false, k: null, v: 0};
      const read = w => {
        if (/^\d+(\.\d+)?$/.test(w)) return ['num', +w, /\./.test(w)];
        if (w in FR) return ['fr', FR[w]]; if (KD.has(w)) return ['kd', 1]; if (KD2.has(w)) return ['kd2', 2]; if (FL.has(w)) return ['fl', 1];
        if (w in W) return ['num', W[w], false]; return null;
      };
      let r = read(n);
      if (!r && n[0] === 'و' && n.length > 1) { r = read(n.slice(1)); if (r) t.and = true; else if (n[1] === 'ب') { r = read(n.slice(2)); if (r) t.and = t.by = true; } }
      if (!r && n[0] === 'ب' && n.length > 1) { r = read(n.slice(1)); if (r) t.by = true; }
      if (r) { [t.k, t.v] = r; t.dec = r[2]; }
      const p = out[out.length - 1];
      if (r && p && !p.k && /^(و|ب|بـ|وب)$/.test(p.n)) { if (p.n !== 'ب') t.and = true; if (p.n !== 'و') t.by = true; t.o = p.o + ' ' + t.o; out.pop(); }
      out.push(t);
    }
    return out;
  }

  /* رقم مركب: مية وخمسة وعشرين، ثلاثة عشر، ثلاث مية */
  function number(T, i) {
    if (T[i]?.k !== 'num') return null;
    if (T[i].dec) return {v: T[i].v, dec: true, end: i + 1};
    let v = T[i].v, last = v, j = i + 1;
    while (T[j]?.k === 'num' && !T[j].dec) {
      const x = T[j].v;
      if (!T[j].and && !T[j].by) {
        if (x === 10 && last >= 3 && last <= 9 && T[j].n.startsWith('عشر')) { v += 10; last = 10; }
        else if (x === 100 && last >= 3 && last <= 9) { v += last * 99; last = last * 100; }
        else if (x === 1000 && v < 1000) { v *= 1000; last = 1000; }
        else break;
      } else if (T[j].and && !T[j].by) {
        if (last < 10 && x >= 20 && x < 100 && x % 10 === 0) { v += x; last = 10; }
        else if (last >= 100 && last % 100 === 0 && x < last && (last < 1000 || x < 1000)) { v += x; last = x; }
        else break;
      } else break;
      j++;
    }
    return {v, end: j};
  }

  /* المبالغ اللي بالجملة */
  function amounts(T) {
    const res = [];
    for (let i = 0; i < T.length;) {
      const t = T[i]; let f = 0, j = i, strong = false, ask = false, ok = false;
      const tail = kd => { // بعد الدينار: ونص، إلا ربع، و750 فلس
        if (T[j]?.k === 'fr' && T[j].and && !TIME.test(T[j + 1]?.n || '')) { f += T[j].v; j++; strong = true; return; }
        if (/^(الا|غير)$/.test(T[j]?.n || '') && T[j + 1]?.k === 'fr') { f -= T[j + 1].v; j += 2; strong = true; return; }
        if (T[j]?.k === 'num' && T[j].and && !T[j].by) {
          const m = number(T, j);
          if (m && !m.dec && !/^kd/.test(T[m.end]?.k || '')) {
            const fl = T[m.end]?.k === 'fl';
            if (m.v < 1000 && (fl || (m.v >= 50 && (kd || m.v >= 100)))) { f += m.v; j = m.end + (fl ? 1 : 0); strong = true; }
          }
        }
      };
      if (t.k === 'num') {
        const m = number(T, i), next = T[m.end], prev = T[i - 1]?.n || '';
        const notMoney = TIME.test(next?.n || '') || /^(الساعه|ساعه|لين|الي|قبل|بعد|يوم|تاريخ)$/.test(prev) || (prev === 'من' && T[m.end]?.n === 'لين');
        j = m.end;
        if (next?.k === 'kd') { f = m.v * 1000; j++; strong = ok = true; tail(true); }
        else if (next?.k === 'fl') { f = m.v; j++; strong = ok = true; }
        else if (m.dec) { f = m.v * 1000; strong = ok = true; }
        else if (!notMoney) {
          f = m.v * 1000; ok = true; const b = f; tail(false);
          if (!strong && m.v >= 100 || (strong && m.v >= 100 && f !== b)) ask = true;
          if (f !== b && m.v < 100) strong = true;
        }
      } else if (t.k === 'kd' || t.k === 'kd2') { f = t.v * 1000; j++; if (T[j]?.k === 'num' && !T[j].and && !T[j].by && T[j].v === t.v) j++; strong = ok = true; tail(true); }
      else if (t.k === 'fr' && !TIME.test(T[i + 1]?.n || '')) { if (T[i + 1]?.k === 'kd') { f = t.v; j += 2; strong = ok = true; } else if (t.by) { f = t.v; j++; ok = true; } }
      if (ok) { res.push({f: Math.round(f), from: i, to: j, strong, by: t.by, and: t.and, ask, raw: T.slice(i, j).map(x => x.o).join(' ')}); i = j; } else i++;
    }
    if (res.some(a => a.strong)) return res.filter(a => a.strong || a.by || (a.and && /^(علي|حق)$/.test(T[a.to]?.n || '')));
    if (res.some(a => a.by)) return res.filter(a => a.by);
    return res;
  }

  /* ---------- الفئات ---------- */
  const DICT = { // وزن 3: مكان أو فاتورة معروفة، 2: الشي نفسه، 1: كلمة عامة
    c0: {3: 'kfc mcdonalds talabat مطعم مطاعم ماكدونالدز ماك كنتاكي برجركنج هارديز صبواي سبواي بيتزاهت دومينوز طلبات ديليفرو جاهز شيك', 2: 'اكل غدا غداي غداء عشا عشاي عشاء ريوق فطور افطار سحور برجر بيتزا شاورما فلافل سندويش ساندويش سندويج مجبوس برياني كباب مشاوي سوشي ايسكريم كيك كيكه حلو حلويات كنافه كوكيز دونات عصير باستا ستيك وجبه وجبات سناك', 1: 'دجاج بقشيش'},
    c1: {3: 'starbucks caribou ستاربكس كاريبو كوستا كافيه كوفي مقهي كوفيشوب', 2: 'قهوه قهوتين كابتشينو كابوتشينو لاتيه اسبريسو امريكانو موكا فلات شاي كرك ماتشا', 1: ''},
    c2: {3: 'carrefour lulu جمعيه بقاله كارفور لولو سلطان هايبر سوبرماركت سيتي', 2: 'خضره خضار فواكه حليب خبز بيض جبن لبنه لبن روب رز شكر سكر طحين زيت لحم سمك روبيان ماي مياه علج علك جبس بيبسي صابون كلينكس معجون', 1: 'دجاج ليمون نعناع دهن'},
    c3: {3: 'بنزين وقود محطه كراج تاكسي تكسي اوبر باركنج مواقف موقف', 2: 'سياره السياره سيارتي تاير تواير بنشر غسيل تصليح باص بطاريه', 1: 'مرور مخالفه مخالفات تجديد'},
    c4: {3: 'فاتوره فواتير كهربا كهرباء انترنت', 2: 'رصيد زين اوريدو نت واي ايجار تعبئه', 1: 'تلفون شحن'},
    c5: {3: 'zara ikea nike amazon shein زارا ايكيا نايكي اديداس امازون شيان نون ترنديول سنتربوينت اكسترا يوريكا', 2: 'قميص قمصان بنطلون دشداشه دشاديش غتره نعال جوتي جواتي فستان عبايه ملابس ثياب عطر عطور بخور عود هديه هدايا ورد لابتوب ايفون سامسونج شاحن سماعه سماعات اثاث كتاب كتب دفتر دفاتر قلم اقلام قرطاسيه ساعه شنطه', 1: 'تسوق مول مواعين'},
    c6: {3: 'مستشفي مستوصف عياده صيدليه', 2: 'دكتور دختر طبيب دوا دواء ادويه تحاليل تحليل اشعه اسنان نظاره نظارات نظر فيتامين علاج', 1: 'فحص'},
    c7: {3: 'netflix سينما سينمات نتفلكس شاهد بلايستيشن ستيم اكسبوكس', 2: 'ملعب لعبه العاب تذاكر شاليه ملاهي بولينج رحله مباراه', 1: ''},
    other: {3: '', 2: 'صدقه تبرع زكاه خمس_ حلاقه حلاق', 1: ''}
  };
  const LEX = {}; for (const c in DICT) for (const w in DICT[c]) for (const x of DICT[c][w].split(' ').filter(Boolean)) (LEX[x] ??= []).push([c, +w]);
  const DEFN = {c0: 'اكل ومطاعم', c1: 'قهوه', c2: 'بقاله', c3: 'بنزين ومواصلات', c4: 'فواتير', c5: 'تسوق', c6: 'صحه', c7: 'ترفيه', other: 'اخري'};
  const forms = n => { const s = new Set([n]); for (const p of ['و', 'ب', 'ل', 'وب', 'ول', 'ع']) if (n.startsWith(p) && n.length - p.length >= 2) s.add(n.slice(p.length)); for (const x of [...s]) { if (x.startsWith('ال') && x.length >= 4) s.add(x.slice(2)); if (x.startsWith('لل') && x.length > 4) s.add(x.slice(2)); if (x.startsWith('ل') && n.startsWith('لل')) s.add(x.slice(1)); } return [...s]; };
  const STOP = new Set('مع من علي حق في الي عن هذا هذي اليوم امس'.split(' '));

  function category(tk, S) {
    const score = {}, first = {}, hist = {};
    for (const it of S.items || []) for (const w of tokens(it.n || '')) if (!w.k && w.n.length > 2 && !STOP.has(w.n)) ((hist[forms(w.n).pop()] ??= {})[it.c] ??= 0, hist[forms(w.n).pop()][it.c]++);
    const own = {}; for (const c of S.cats) for (const w of norm(c.name).split(/\s+/)) for (const f of [w, w.replace(/^و/, '')]) if (f.length > 2 && c.id !== 'other') own[f] = c.id;
    const hit = (c, w, i) => { if (!S.cats.some(x => x.id === c)) return; score[c] = (score[c] || 0) + w; first[c] ??= i; };
    tk.forEach((t, i) => {
      if (t.k) return; const fs = forms(NOUN[t.n] ? norm(NOUN[t.n]) : t.n);
      const o = fs.find(f => own[f]); if (o) hit(own[o], 4, i);
      const h = hist[fs[fs.length - 1]]; if (h) { const e = Object.entries(h).sort((a, b) => b[1] - a[1]), n = e.reduce((s, x) => s + x[1], 0); if (e[0][1] / n >= .8) hit(e[0][0], 3.5, i); }
      const l = fs.find(f => LEX[f]); if (l) for (const [c, w] of LEX[l]) if (!(o && own[o] === c)) hit(c, w, i);
    });
    const r = Object.entries(score).sort((a, b) => b[1] - a[1] || first[a[0]] - first[b[0]]);
    if (!r.length || r[0][1] <= 1 || (r[1] && r[0][1] - r[1][1] <= 1)) return {id: null, guess: r.map(x => x[0])}; // كلمتين من فئتين: يسأل
    return {id: r[0][0]};
  }

  /* ---------- الملاحظة ---------- */
  const DROP = new Set(('صرفت وصرفت دفعت ودفعت ودفعتها دفعتها شريت وشريت اشتريت واشتريت خذيت وخذيت اخذت طلبت عبيت وعبيت حطيت وحطيت رحت سجل سجلي ضيف مصروف كلفني كلفنا كلفتني كلف طلعت طلع بمبلغ مبلغ بسعر سعره سعرها قيمته اليوم الحين توني شوي هالمبلغ انا وكان الحساب وحسابي يعني طيب عطيت تسوقت كان كانت'
    ).split(' '));
  const NOUN = {'تعشيت': 'عشا', 'تغديت': 'غدا', 'تريقت': 'ريوق', 'حلقت': 'حلاقة', 'غسلت': 'غسيل', 'غداي': 'غدا', 'عشاي': 'عشا', 'تبرعت': 'تبرع', 'تصدقت': 'صدقة', 'تعشينا': 'عشا', 'تغدينا': 'غدا', 'تريقنا': 'ريوق', 'وتعشيت': 'عشا', 'وتغديت': 'غدا', 'غداء': 'غدا', 'عشاء': 'عشا'};
  const PREP = /^(علي|من|حق|في|ب|بـ|و|ل|الي|عن|مع|علشان|عشان)$/;
  function note(tk, catName) {
    const cw = new Set(norm(catName || '').split(/\s+/).flatMap(w => [w, w.replace(/^و/, '')]));
    let x = tk.filter(t => !t.used && !DROP.has(t.n) && !/^(ا+م+|م+|ا+ه+)$/.test(t.n)).map(t => NOUN[t.n] ? {o: NOUN[t.n], n: norm(NOUN[t.n])} : t);
    x = x.filter(t => !forms(t.n).some(f => f.length > 2 && cw.has(f)));
    x = x.filter((t, i) => !(PREP.test(t.n) && (i === x.length - 1 || PREP.test(x[i + 1].n) && t.n !== 'مع')));
    while (x.length && PREP.test(x[0].n) && x[0].n !== 'مع') x.shift();
    if (x.length && !x[0].k && !/^(ورد|وجبه|وجبات|وقود|واي|ويا)$/.test(x[0].n) && /^و.{3,}/.test(x[0].n)) x[0] = {...x[0], o: x[0].o.slice(1)};
    if (x.length && /^بال.{3,}/.test(x[0].n)) x[0] = {...x[0], o: x[0].o.slice(1)};
    let s = x.map(t => t.o).join(' ');
    if (s.length > 30) s = x.filter(t => !/^(من|علي|في|حق)$/.test(t.n)).map(t => t.o).join(' ');
    while (s.length > 30) s = s.slice(0, s.lastIndexOf(' '));
    return s;
  }

  /* ---------- الجملة كاملة ---------- */
  const DAYS = {'الاحد': 0, 'الاثنين': 1, 'الثلاثاء': 2, 'الثلاثا': 2, 'الاربعاء': 3, 'الاربعا': 3, 'الخميس': 4, 'الجمعه': 5, 'السبت': 6};
  return function (text, S, now = new Date()) {
    const T = tokens(text), all = ' ' + T.map(t => t.n).join(' ') + ' ', has = r => r.test(all);
    const past = has(/ و?(صرفت|دفعت|شريت|اشتريت|خذيت|طلبت|عبيت|حطيت|عطيت|كلفني|كلفنا) /);
    if (has(/ (كم|شكثر|جم|وين) /)) return {kind: 'question'};
    if (has(/ و?(وصلني|استلمت|عطاني|عطتني|عطوني|حولي|حوللي|استرجعت|رجعولي|رجعت|راتب|راتبي|معاش|معاشي|بعت|ربحت|سلفني) /)) return {kind: 'income'};
    if (has(/ (ذكرني|انقل|الياي|اليايه|ناوي) /) || (!past && has(/ (باجر|بكره|ابي|بشتري|بدفع|لازم) /))) return {kind: 'later'};
    let back = 0, p = null; const use = (...i) => i.forEach(k => T[k].used = true);
    T.forEach((t, i) => {
      const a = T[i - 1]?.n || '', b = T[i + 1]?.n || '';
      if (/^(امس|البارح|البارحه|امبارح)$/.test(t.n)) { const two = /^(اول|قبل)$/.test(a); back = two ? 2 : 1; use(i); if (two) use(i - 1); if (/^(بالليل|الصبح|العصر|الظهر|المغرب)$/.test(b)) use(i + 1); }
      else if (t.n === 'يوم' && b in DAYS) { back = (now.getDay() - DAYS[b] + 7) % 7; use(i, i + 1); }
      else if (t.n === 'يومين' && a === 'قبل') { back = 2; use(i - 1, i); }
      else if (t.n === 'ايام' && T[i - 1]?.k === 'num' && T[i - 2]?.n === 'قبل') { back = T[i - 1].v; use(i - 2, i - 1, i); }
      else if (t.n === 'شوي' && a === 'من') use(i - 1, i);
      else if (t.n === 'الساعه' && T[i + 1]?.k) { use(i, i + 1); if (T[i + 2]?.k === 'fr') use(i + 2); }
      const m = t.n === 'كينت' || t.n === 'بالكينت' ? /كي ?نت/ : /^(ب?كاش|نقد|نقدي)$/.test(t.n) ? /كاش|نقد/ : null;
      if (m) { const f = S.methods.find(x => m.test(norm(x.name))); if (f) { p = f.id; use(i); } }
    });
    const A = amounts(T);
    const known = T.some(t => !t.k && forms(t.n).some(f => LEX[f]));
    if (!A.length) return past ? {kind: 'expense', items: [{a: 0, ask: 'price'}]} : {kind: 'none'};
    if (!past && !known && !A.some(a => a.strong)) return {kind: 'none'};
    if (A.length > 1) {
      const touching = A.some((a, i) => i && T.slice(A[i - 1].to, a.from).every(t => t.used || DROP.has(t.n) || /^(ا+م+|لا|او)$/.test(t.n)));
      if (touching || has(/ (لا|قصدي|اقصد|مو|او|بدل|بدال|منها|منهم|الباجي|الباقي) /) || has(/ و?(رجعلي|رجع|رجعوا|صار|صارت|نزل) /)) {
        const c = category(T.filter(t => !t.used), S);
        return {kind: 'expense', items: [{a: A[A.length - 1].f, c: c.id, n: '', back, p: p || S.lastP, ask: 'price', options: [...new Set(A.map(a => a.f))]}]};
      }
    }
    const each = has(/ (كل واحد|كل وحده|الحبه|للواحد) /);
    const filler = t => t.used || t.k || DROP.has(t.n) || PREP.test(t.n);
    const lead = T.slice(0, A[0].from).some(t => !filler(t));
    const cut = [0];
    for (let i = 1; i < A.length; i++) {
      let c = A[i].from;
      if (lead) for (let k = A[i - 1].to; k < A[i].from; k++) if (/^و/.test(T[k].n) && !/^(ورد|وجبه|وجبات|وقود|واي|ويا)$/.test(T[k].n)) { c = k; break; }
      cut.push(c);
    }
    cut.push(T.length);
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back), pad = n => String(n).padStart(2, '0');
    const items = A.map((a, i) => {
      const seg = T.slice(cut[i], cut[i + 1]).filter(t => !(T.indexOf(t) >= a.from && T.indexOf(t) < a.to));
      const c = category(seg.filter(t => !t.used), S), cn = c.id && S.cats.find(x => x.id === c.id).name;
      return {a: a.f, c: c.id, n: note(seg, cn), d: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, p: p || S.lastP, back,
        guess: c.guess || [], ask: a.ask || each || a.f <= 0 ? 'price' : c.id ? null : 'cat', raw: a.raw};
    });
    return {kind: 'expense', items};
  };
})();
