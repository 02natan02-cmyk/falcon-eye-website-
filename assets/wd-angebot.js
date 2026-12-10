/* Falcon Eye – Abschnitt #angebot auf der Webdesign-Seite: „Ihre Website in 7 Tagen“.
   Drei Vorteils-Karten spielen ihre Mini-Animation, „Kostenlosen Entwurf anfragen“ springt weich zum Formular.
   (Aus wd-bf.js übernommen, Black Friday mit Code, Countdown und Plätzen entfernt am 10.12.2026.) */
(() => {
  const sec = document.getElementById('angebot');
  if (!sec) return;
  const $$ = (s, r = sec) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IO = 'IntersectionObserver' in window;

  /* ---------- Vorteils-Karten: jede spielt ihre Mini-Animation (Tippen/Hover spielt sie nochmal) ---------- */
  const cards = $$('.wbf-card');
  if (cards.length && !reduce && IO) {
    sec.classList.add('wbf-arm-c');
    const play = c => { c.classList.remove('is-play'); void c.offsetWidth; c.classList.add('is-play'); };
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      setTimeout(() => play(e.target), cards.indexOf(e.target) * 160);
    }), { threshold: .45 });
    cards.forEach(c => {
      io.observe(c);
      c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && c.classList.contains('is-play')) play(c); });
      c.addEventListener('click', () => { if (c.classList.contains('is-play')) play(c); });
    });
  }

  /* ---------- Sprung zum Formular ---------- */
  $$('[data-wbf-claim]').forEach(a => a.addEventListener('click', e => {
    const tgt = document.getElementById('entwurf');
    if (!tgt) return;
    e.preventDefault();
    const top = document.querySelector('.top');
    const y = tgt.getBoundingClientRect().top + scrollY - ((top ? top.offsetHeight : 66) + 10);
    const L = window.FE && window.FE.lenis;
    if (L) L.scrollTo(y, { duration: reduce ? 0 : 1.2 }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(() => { const n = tgt.querySelector('input:not([type=hidden]):not([type=checkbox]),textarea'); if (n) n.focus({ preventScroll: true }); }, reduce ? 80 : 1350);
  }));
})();
