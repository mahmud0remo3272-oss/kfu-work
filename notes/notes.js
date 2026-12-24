// Hashar notes: programme picker + search on the index, current topic in the note's menu.
(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const walls = $('.wall');
  if (walls.length) {
    document.documentElement.classList.add('js');
    const input = document.getElementById('s'), pick = document.getElementById('d'), all = document.getElementById('all');
    const bricks = $('a.b', all), none = all.querySelector('.none');
    const store = { get() { try { return localStorage.getItem('hashar-prog'); } catch { return null; } }, set(v) { try { localStorage.setItem('hashar-prog', v); } catch {} } };
    const norm = s => s.toLowerCase().replace(/ё/g, 'е');
    const show = (id, lay) => {
      if (!walls.some(w => w.id === id)) id = 'all';
      walls.forEach(w => { w.hidden = w.id !== id; w.classList.toggle('lay', !!lay && w.id === id); });
      $('.pick a').forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      $('li', document.getElementById(id)).forEach((li, i) => li.style.setProperty('--i', Math.min(i, 24)));
    };
    const filter = () => {
      const q = norm(input.value.trim());
      if (q) show('all');
      let n = 0;
      bricks.forEach(b => { const ok = norm(b.textContent + ' ' + (b.dataset.t || '')).includes(q); b.parentNode.hidden = !ok; n += ok; });
      none.hidden = n > 0;
      if (!q) show(current);
    };
    let current = location.hash.slice(1) || store.get() || 'all';
    show(current);
    const choose = id => { current = pick.value = id; store.set(id); input.value = ''; filter(); show(id, true); };
    if (walls.some(w => w.id === current)) pick.value = current;
    pick.addEventListener('change', () => choose(pick.value));
    $('.pick a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); choose(a.getAttribute('href').slice(1)); }));
    input.addEventListener('input', filter);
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
