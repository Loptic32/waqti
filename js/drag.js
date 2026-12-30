/* ترتيب بالسحب. hold: ضغطة مطولة على الشي نفسه، وبدونها من المقبض (handle). ok: ترتيب المعرّفات اليديد */
export function sortable(box, {item, handle, id, ok, hold = 0}) {
  const all = () => [...box.querySelectorAll(item)], scroller = () => { let p = box; while (p && !(p.scrollHeight > p.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement; return p; };
  const ids = () => all().map(id), move = (el, to, after) => {
    const R = new Map(all().map(x => [x, x === el ? null : x.getBoundingClientRect()])); /* الجيران يتحركون مو هو، عشان اللمس ما ينقطع */ const A = all(), i = A.indexOf(el), j = A.indexOf(to); if (after) A.slice(i + 1, j + 1).forEach(q => el.before(q)); else A.slice(j, i).reverse().forEach(q => el.after(q));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) for (const [x, r] of R) if (r) { const q = x.getBoundingClientRect(), a = r.left - q.left, b = r.top - q.top; if (a || b) x.animate([{transform: `translate(${a}px,${b}px)`}, {transform: 'none'}], 140); }
  };
  const stop = e => e.preventDefault();
  box.addEventListener('contextmenu', e => { if (hold && e.target.closest(item)) e.preventDefault(); });
  box.addEventListener('pointerdown', e => {
    const el = e.target.closest(item); if (!el || !box.contains(el) || e.button || !hold && !e.target.closest(handle)) return;
    let on = false, x = e.clientX, y = e.clientY, raf = 0; const x0 = x, y0 = y, r0 = el.getBoundingClientRect(), gx = x - r0.left, gy = y - r0.top, was = ids().join(), sc = scroller();
    /* مكان الشي بالصفحة بدون السحب، عشان يتم تحت الصبع حتى لو تغير ترتيبه */
    const place = () => { el.style.transform = 'none'; const r = el.getBoundingClientRect(); el.style.transform = `translate(${handle ? 0 : x - gx - r.left}px,${y - gy - r.top}px) scale(1.04)`; };
    const over = () => { const L = all().filter(q => q !== el), t = L.find(q => { const r = q.getBoundingClientRect(); return (handle || x >= r.left && x <= r.right) && y >= r.top && y <= r.bottom; }); if (t && !t.getAnimations().length) { const A = all(); move(el, t, A.indexOf(el) < A.indexOf(t)); } };
    const loop = () => { if (sc) { const r = sc.getBoundingClientRect(), v = y < r.top + 90 ? -7 : y > Math.min(r.bottom, innerHeight) - 130 ? 7 : 0; if (v) sc.scrollTop += v; } place(); over(); raf = requestAnimationFrame(loop); };
    const begin = () => { on = true; el.classList.add('drag'); try { el.setPointerCapture(e.pointerId); } catch {} navigator.vibrate?.(12); document.addEventListener('touchmove', stop, {passive: false}); loop(); };
    const tm = hold ? setTimeout(begin, hold) : (e.preventDefault(), begin(), 0);
    const mv = q => { if (q.pointerId !== e.pointerId) return; x = q.clientX; y = q.clientY; if (!on && Math.hypot(x - x0, y - y0) > 9) end(); };
    const end = q => {
      if (q && q.pointerId !== undefined && q.pointerId !== e.pointerId) return; clearTimeout(tm); cancelAnimationFrame(raf); for (const [k, f] of [['pointermove', mv], ['pointerup', end], ['pointercancel', end]]) document.removeEventListener(k, f); document.removeEventListener('touchmove', stop); if (!on) return;
      on = false; el.classList.remove('drag'); el.style.transform = ''; /* الضغطة اللي تطلع بعد السحب ما تنحسب */ const no = z => { z.stopPropagation(); z.preventDefault(); }; addEventListener('click', no, true); setTimeout(() => removeEventListener('click', no, true), 60);
      if (ids().join() !== was) ok(ids());
    };
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  });
  /* بالكيبورد: السهم فوق وتحت على المقبض */
  if (handle) box.addEventListener('keydown', e => { const h = e.target.closest(handle), d = {ArrowUp: -1, ArrowDown: 1}[e.key]; if (!h || !d) return; e.preventDefault(); const el = h.closest(item), A = all(), t = A[A.indexOf(el) + d]; if (t) { move(el, t, d > 0); ok(ids()); } });
}
