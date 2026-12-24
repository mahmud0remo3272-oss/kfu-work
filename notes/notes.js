// Hashar notes: programme picker + search on the wall, current topic in a note's menu.
(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const walls = $('.wall');
  if (walls.length) {
    const all = document.getElementById('all'), input = document.getElementById('s'), sel = document.getElementById('d');
    const bricks = $('.k', all), none = all.querySelector('.none');
    const store = { get() { try { return localStorage.getItem('hashar-prog'); } catch { return null; } }, set(v) { try { localStorage.setItem('hashar-prog', v); } catch {} } };
    const norm = s => s.toLowerCase().replace(/\u00ad/g, '').replace(/ё/g, 'е');
    const known = id => walls.some(w => w.id === id);
    walls.forEach(w => $('.bond li', w).forEach((li, i) => li.style.setProperty('--i', Math.min(i, 24))));
    const show = (id, lay) => walls.forEach(w => { w.hidden = w.id !== id; w.classList.toggle('lay', !!lay && w.id === id); });
    // bricks that do not match leave the wall, so the bond closes up without holes
    const items = bricks.map(b => b.parentNode), list = items[0].parentNode;
    const filter = () => {
      const q = norm(input.value.trim());
      const hit = items.filter((li, i) => norm(bricks[i].textContent + ' ' + bricks[i].dataset.t).includes(q));
      list.replaceChildren(...hit);
      none.hidden = hit.length > 0;
    };
    const current = () => { const h = location.hash.slice(1), s = store.get(); return known(h) ? h : known(s) ? s : 'all'; };
    const route = moved => {
      const id = current();
      if (input.value) { input.value = ''; filter(); }
      show(id, moved);
      sel.value = id;
      store.set(id);
      $('.pick a').forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    };
    // replaceState + route: picking a programme must not scroll the page to the anchor
    const go = id => { history.pushState(null, '', '#' + id); route(true); };
    sel.addEventListener('change', () => go(sel.value));
    $('.pick a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(a.getAttribute('href').slice(1)); }));
    input.addEventListener('input', () => { filter(); show(input.value.trim() ? 'all' : current()); });
    addEventListener('popstate', () => route(true));
    route(false);
    // the hash only names the programme: undo the browser's jump to it, but keep the place on Back
    const nav = performance.getEntriesByType('navigation')[0];
    if (location.hash && nav?.type === 'navigate') addEventListener('load', () => setTimeout(() => scrollTo(0, 0)));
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
