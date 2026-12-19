{
  // Quote forms post to our own AWS form handler (FORM_ENDPOINT in gen.py). Without one, visitors are told how to reach you.
  const loaded = Date.now();
  for (const f of document.querySelectorAll('form.quote')) {
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      const msg = f.querySelector('.msg'), btn = f.querySelector('button[type=submit]');
      const fallback = 'Your request could not be sent from here. Please call (469) 473-6655 or email info@deltafoodsupplies.com.';
      msg.hidden = false;
      if (!/^https:\/\//.test(f.getAttribute('action') || '')) { msg.textContent = fallback; return; }
      msg.textContent = 'Sending…'; btn.disabled = true;
      const body = new URLSearchParams(new FormData(f));
      body.set('_t', String(Date.now() - loaded));
      try {
        const r = await fetch(f.action, {method: 'POST', body, headers: {Accept: 'application/json'}});
        const data = await r.json().catch(() => ({}));
        if (r.status === 429) { msg.textContent = 'We are getting a lot of requests right now. Please try again later, or call (469) 473-6655.'; return; }
        if (r.status === 400 && data.error) { msg.textContent = data.error; return; }
        if (!r.ok) throw new Error(r.status);
        msg.textContent = 'Thank you! We will reply within one business day.';
        f.reset();
      } catch (err) {
        msg.textContent = fallback;
      } finally { btn.disabled = false; }
    });
  }
  const g = document.getElementById('guests'), sc = document.getElementById('scoop');
  if (g && sc) {
    const calc = () => {
      const n = Math.max(0, parseInt(g.value, 10) || 0);
      document.getElementById('buckets').textContent = Math.ceil(n * Number(sc.value) / 384);
      document.getElementById('boxes').textContent = Math.ceil(n * 2 / 50);
    };
    g.addEventListener('input', calc); sc.addEventListener('change', calc); calc();
  }
  for (const t of document.querySelectorAll('table.stack')) {
    const h = [...t.querySelectorAll('thead th')].map(x => x.textContent);
    for (const tr of t.querySelectorAll('tbody tr')) [...tr.cells].forEach((c, i) => c.dataset.l = h[i] || '');
  }
  // Phone menu
  const mb = document.querySelector('.menu'), mn = document.getElementById('mainnav');
  if (mb && mn) {
    const set = o => { mb.setAttribute('aria-expanded', String(o)); mn.classList.toggle('open', o); };
    mb.addEventListener('click', () => set(mb.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') set(false); });
    document.addEventListener('click', ev => { if (!ev.target.closest('header.nav')) set(false); });
  }
  // ---------- motion ----------
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = 'IntersectionObserver' in window;
  // Flavor switcher
  for (const sec of document.querySelectorAll('.flv')) {
    const btns = sec.querySelectorAll('.flv-b button'), panels = sec.querySelectorAll('.flv-p');
    btns.forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.f;
      btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      panels.forEach((p, j) => { p.hidden = j !== i; p.classList.toggle('on', j === i); });
      sec.style.background = panels[i].dataset.bg;
    }));
  }
  if (!calm && io) {
    // Scroll reveals: only for things below the fold when the page loads, so nothing visible ever blinks.
    const sel = '.tile,.why>div,.cook>div,.stats>div,.split>div,.flv .wrap,.cat a,details,.prod>div:last-child';
    const ro = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const t = en.target; t.classList.add('in'); ro.unobserve(t); setTimeout(() => { t.classList.remove('rv', 'in'); t.style.transitionDelay = ''; }, 1100); } }), {rootMargin: '0px 0px -8% 0px'});
    for (const el of document.querySelectorAll(sel)) {
      if (el.getBoundingClientRect().top < innerHeight) continue;
      const sib = [...el.parentElement.children].indexOf(el);
      el.style.transitionDelay = (sib % 4) * 90 + 'ms';
      el.classList.add('rv'); ro.observe(el);
    }
    // Counters
    const co = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, t0 = performance.now(), dur = 1200;
      co.unobserve(el);
      const step = now => {
        const k = Math.min(1, (now - t0) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), {threshold: .6});
    for (const el of document.querySelectorAll('[data-count]')) {
      if (el.getBoundingClientRect().top < innerHeight) continue;
      el.textContent = '0'; co.observe(el);
    }
  }
}
