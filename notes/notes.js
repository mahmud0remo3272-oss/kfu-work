// Hashar notes: the mahalla (home), one house at a time, search; current topic in a note's menu.
(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const yards = $('.yard');
  if (yards.length) {
    const home = document.getElementById('home'), all = document.getElementById('all'), input = document.getElementById('s');
    const find = document.querySelector('.find'), tiles = $('.t', all), none = all.querySelector('.none');
    const store = { get() { try { return localStorage.getItem('hashar-prog'); } catch { return null; } }, set(v) { try { localStorage.setItem('hashar-prog', v); } catch {} } };
    const norm = s => s.toLowerCase().replace(/ё/g, 'е');
    const mine = () => $('.house').forEach(h => h.classList.toggle('mine', h.getAttribute('href') === '#' + store.get()));
    yards.forEach(y => $('.mj li', y).forEach((li, i) => li.style.setProperty('--i', Math.min(i, 20))));
    const show = (id, lay) => {
      home.hidden = !!id;
      find.hidden = !!id && id !== 'all';
      yards.forEach(y => { y.hidden = y.id !== id; y.classList.toggle('lay', !!lay && y.id === id); });
    };
    const filter = () => {
      const q = norm(input.value.trim());
      let n = 0;
      tiles.forEach(t => { const ok = norm(t.textContent + ' ' + t.dataset.t).includes(q); t.parentNode.hidden = !ok; n += ok; });
      none.hidden = n > 0;
    };
    const current = () => { const id = location.hash.slice(1); return yards.some(y => y.id === id) ? id : ''; };
    const route = moved => {
      const id = current();
      input.value = ''; filter(); show(id, moved);
      if (/^p\d/.test(id)) store.set(id);
      mine();
      if (moved) { scrollTo(0, 0); if (id) document.querySelector('#' + id + ' h2').focus({ preventScroll: true }); }
    };
    input.addEventListener('input', () => { filter(); show(input.value.trim() ? 'all' : current()); });
    addEventListener('hashchange', () => route(true));
    route(false);
    if (current()) scrollTo(0, 0);
    return;
  }
  const links = $('.toc a'), strip = document.querySelector('.toc div');
  if (!links.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => {
      const on = a.getAttribute('href') === '#' + e.target.id;
      on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
      if (on) strip.scrollTo({ left: a.offsetLeft - 16 });
    });
  }), { rootMargin: '-25% 0px -65% 0px' });
  $('main section').forEach(s => io.observe(s));
})();
