// Hashar notes. Wall: programme picker, search, students' bricks, read marks, a random question. Note: read mark, print, current topic.
(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const mem = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
  const readSet = () => { try { return new Set(JSON.parse(mem.get('hashar-read')) || []); } catch { return new Set(); } };
  const walls = $('.wall');

  if (walls.length) {
    const all = document.getElementById('all'), input = document.getElementById('s'), sel = document.getElementById('d');
    const list = all.querySelector('.bond'), none = all.querySelector('.none'), free = list.querySelector('.free');
    let items = $('li:not(.free)', list);
    const norm = s => s.toLowerCase().replace(/\u00ad/g, '').replace(/ё/g, 'е');
    const known = id => walls.some(w => w.id === id);
    const number = () => walls.forEach(w => $('.bond li', w).forEach((li, i) => li.style.setProperty('--i', Math.min(i, 24))));
    number();
    const show = (id, lay) => walls.forEach(w => { w.hidden = w.id !== id; w.classList.toggle('lay', !!lay && w.id === id); });
    // bricks that do not match leave the wall, so the bond closes up without holes
    const filter = () => {
      const q = norm(input.value.trim());
      const hit = items.filter(li => norm(li.textContent + ' ' + li.firstElementChild.dataset.t).includes(q));
      list.replaceChildren(...hit, free);
      none.hidden = hit.length > 0;
    };
    const current = () => { const h = location.hash.slice(1), s = mem.get('hashar-prog'); return known(h) ? h : known(s) ? s : 'all'; };
    const route = moved => {
      const id = current();
      if (input.value) { input.value = ''; filter(); }
      show(id, moved);
      sel.value = id;
      mem.set('hashar-prog', id);
      $('.pick a').forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      if (quiz) ask();
    };

    // ---- read marks
    const marks = () => {
      const read = readSet();
      walls.forEach(w => {
        const bricks = $('.k[data-f]', w);
        let n = 0;
        bricks.forEach(k => {
          const on = read.has(k.dataset.f);
          n += on;
          k.classList.toggle('read', on);
          let vh = k.querySelector('.vh');
          if (on && !vh) { vh = document.createElement('span'); vh.className = 'vh'; vh.textContent = ', прочитано'; k.append(vh); }
          if (!on && vh) vh.remove();
        });
        const label = w.querySelector('.slab small');
        label.dataset.was ??= label.textContent;
        label.textContent = n ? `Прочитано ${n} из ${bricks.length}` : label.dataset.was;
      });
    };

    // ---- one random question from the chosen programme
    let quiz = null, last = '';
    const box = document.getElementById('ask'), part = s => box.querySelector(s);
    const ask = () => {
      const wall = document.getElementById(current());
      const pool = $('.k[data-f]', wall).flatMap(k => (quiz[k.dataset.f] || []).map(q => [k, q])).filter(([, q]) => q[0] !== last);
      if (!pool.length) return;
      const [k, [q, a]] = pool[Math.floor(Math.random() * pool.length)];
      last = q;
      const link = document.createElement('a');
      link.href = k.getAttribute('href');
      link.textContent = k.firstElementChild.textContent.replace(/\u00ad/g, '');
      part('.from').replaceChildren(link);
      part('.qq').innerHTML = q; // our own markup from quiz.json
      part('.aa').innerHTML = a;
      part('.aa').hidden = true;
      part('.show').hidden = false;
    };
    part('.show').addEventListener('click', () => { part('.aa').hidden = false; part('.show').hidden = true; part('.next').focus({ preventScroll: true }); });
    part('.next').addEventListener('click', () => quiz && ask());
    const loadQuiz = () => fetch('quiz.json?v=9').then(r => r.json()).then(j => { quiz = j; ask(); }).catch(() => { box.hidden = true; });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); loadQuiz(); } }, { rootMargin: '600px' });
      io.observe(box);
    } else loadQuiz();

    // ---- bricks laid by students (accepted by a curator). The wall works without them
    const guest = m => {
      const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('span');
      a.className = 'k guest ' + (document.querySelector(`.wall[data-p="${m.prog}"]`) ? m.prog : 'gen');
      a.href = m.url; a.target = '_blank'; a.rel = 'noopener nofollow ugc';
      a.title = m.title; a.dataset.t = m.title + ' ' + m.subj;
      s.textContent = m.subj;
      if (m.author) { const by = document.createElement('small'); by.textContent = m.author; s.append(by); }
      a.append(s); li.append(a);
      return li;
    };
    fetch('https://kfu-work-api.kfu-work-api.workers.dev/wall').then(r => r.json()).then(ms => {
      ms = ms.filter(m => /^https:\/\//i.test(m.url) && /^[a-z]+$/.test(m.prog));
      if (!ms.length) return;
      ms.forEach(m => {
        document.querySelector(`.wall[data-p="${m.prog}"] .free`)?.before(guest(m));
        items.push(guest(m));
      });
      filter(); number();
    }).catch(() => {});

    // picking a programme must not scroll the page to the anchor
    const go = id => { history.pushState(null, '', '#' + id); route(true); };
    sel.addEventListener('change', () => go(sel.value));
    $('.pick a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(a.getAttribute('href').slice(1)); }));
    input.addEventListener('input', () => { filter(); show(input.value.trim() ? 'all' : current()); });
    addEventListener('popstate', () => route(true));
    addEventListener('pageshow', marks); // also when the page comes back from the back/forward cache
    route(false);
    // the hash only names the programme: undo the browser's jump to it, but keep the place on Back
    const nav = performance.getEntriesByType('navigation')[0];
    if (location.hash && nav?.type === 'navigate') addEventListener('load', () => setTimeout(() => scrollTo(0, 0)));
    return;
  }

  // ---- a note
  const done = document.querySelector('.done'), print = document.querySelector('.print');
  if (done) {
    const paint = () => { const on = readSet().has(done.dataset.f); done.setAttribute('aria-pressed', on); done.textContent = on ? 'Прочитано ✓' : 'Отметить прочитанным'; };
    done.addEventListener('click', () => { const r = readSet(), f = done.dataset.f; r.has(f) ? r.delete(f) : r.add(f); mem.set('hashar-read', JSON.stringify([...r])); paint(); });
    print.addEventListener('click', () => { $('details').forEach(d => { d.open = true; }); window.print(); }); // answers go on paper too
    paint();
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
