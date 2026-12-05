(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;

  /* ---------- Dados da stack ---------- */
  const icon = (name, variant = 'original') =>
    `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${name}/${name}-${variant}.svg`;

  const stack = [
    {
      title: 'Back-end', icon: 'bi-hdd-stack',
      items: [
        ['PHP', icon('php')], ['Laravel', icon('laravel')], ['Node.js', icon('nodejs')],
        ['Python', icon('python')], ['FastAPI', icon('fastapi')], ['Java', icon('java')],
      ],
    },
    {
      title: 'Front-end', icon: 'bi-window',
      items: [
        ['React', icon('react')], ['TypeScript', icon('typescript')],
        ['Tailwind', icon('tailwindcss')], ['JavaScript', icon('javascript')], ['HTML', icon('html5')], ['CSS', icon('css3')],
      ],
    },
    {
      title: 'Dados & ferramentas', icon: 'bi-database',
      items: [
        ['PostgreSQL', icon('postgresql')], ['SQL Server', icon('microsoftsqlserver')], ['MySQL', icon('mysql')],
        ['Git', icon('git')], ['GitHub', icon('github'), true], ['Postman', icon('postman')],
      ],
    },
  ];

  const chip = ([name, src, invert], cls) =>
    `<span class="${cls}"><img src="${src}" alt="" loading="lazy" width="20" height="20"${invert ? ' class="invert-dark"' : ''} />${name}</span>`;

  const groups = $('#stack-groups');
  if (groups) {
    groups.innerHTML = stack.map((g, i) => `
      <div class="stack-group reveal" style="--d:${i * 0.08}s">
        <h3><i class="bi ${g.icon}"></i>${g.title}</h3>
        <div class="stack-items">${g.items.map((it) => chip(it, 'stack-item')).join('')}</div>
      </div>`).join('');
  }

  const track = $('#marquee-track');
  if (track) {
    const all = stack.flatMap((g) => g.items).map((it) => chip(it, 'marquee-item')).join('');
    track.innerHTML = all + all; // duplicado para o loop infinito
  }

  /* ---------- Tema ---------- */
  const root = document.documentElement;
  $('#theme-toggle')?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => { root.dataset.theme = next; localStorage.setItem('theme', next); };
    if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
    else apply();
  });

  /* ---------- Menu mobile ---------- */
  const header = $('#header');
  const menuBtn = $('#menu-toggle');
  const setMenu = (open) => {
    header.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn?.addEventListener('click', () => setMenu(!header.classList.contains('menu-open')));
  $$('.nav-link').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

  /* ---------- Scroll: header, barra de progresso ---------- */
  const progress = $('.scroll-progress');
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('scrolled', y > 20);
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Indicador da navegação (seção ativa) ---------- */
  const navList = $('#nav-list');
  const indicator = $('.nav-indicator');
  const links = $$('.nav-link');
  const moveIndicator = (link) => {
    if (!indicator) return;
    if (!link) { indicator.style.opacity = 0; return; }
    indicator.style.opacity = 1;
    indicator.style.width = `${link.offsetWidth}px`;
    indicator.style.transform = `translateX(${link.offsetLeft}px)`;
  };
  const setActive = (id) => {
    let current = null;
    links.forEach((l) => {
      const on = l.getAttribute('href') === `#${id}`;
      l.classList.toggle('active', on);
      if (on) current = l;
    });
    moveIndicator(current);
  };
  const sections = $$('main section[id]');
  let activeId = null;
  const updateActive = () => {
    const line = scrollY + innerHeight * 0.4;
    let id = null;
    sections.forEach((s) => { if (s.offsetTop <= line) id = s.id; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) id = sections.at(-1).id;
    if (id === 'home') id = null;
    if (id !== activeId) { activeId = id; setActive(id); }
  };
  addEventListener('scroll', updateActive, { passive: true });
  updateActive();
  addEventListener('resize', () => moveIndicator($('.nav-link.active')));

  /* ---------- Reveal ao rolar (com escalonamento) ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      revealObserver.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  // Atraso em cascata para elementos irmãos
  $$('.reveal').forEach((el) => {
    if (!el.style.getPropertyValue('--d')) {
      const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
      el.style.setProperty('--d', `${Math.min(siblings.indexOf(el), 6) * 0.08}s`);
    }
    revealObserver.observe(el);
  });

  /* ---------- Palavra rotativa no hero ---------- */
  const rotator = $('#rotator');
  if (rotator && !reduceMotion) {
    const words = ['reais', 'de negócio', 'do dia a dia', 'de verdade'];
    let i = 0;
    setInterval(() => {
      const current = $('.rotator-word', rotator);
      i = (i + 1) % words.length;
      const next = document.createElement('span');
      next.className = 'rotator-word pre';
      next.textContent = words[i];
      rotator.appendChild(next);
      next.getBoundingClientRect(); // força o layout antes da transição
      current.classList.add('out');
      next.classList.remove('pre');
      setTimeout(() => current.remove(), 650);
    }, 2400);
  }

  /* ---------- Brilho que segue o cursor ---------- */
  const glow = $('.cursor-glow');
  if (glow && finePointer && !reduceMotion) {
    let tx = innerWidth / 2, ty = innerHeight / 3, x = tx, y = ty;
    addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      document.body.classList.add('has-pointer');
    }, { passive: true });
    const loop = () => {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      glow.style.transform = `translate3d(${x - 260}px, ${y - 260}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------- Spotlight nos cards de projeto ---------- */
  $$('.project').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', `${e.clientX - r.left}px`);
      card.style.setProperty('--y', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Botões magnéticos ---------- */
  if (finePointer && !reduceMotion) {
    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.18;
        const dy = (e.clientY - r.top - r.height / 2) * 0.3;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- Filtro de projetos ---------- */
  const filters = $$('.filter');
  const filterIndicator = $('.filter-indicator');
  const projects = $$('.project');
  const placeFilterIndicator = (btn) => {
    filterIndicator.style.width = `${btn.offsetWidth}px`;
    filterIndicator.style.transform = `translateX(${btn.offsetLeft - 5}px)`;
  };
  filters.forEach((btn) => btn.addEventListener('click', () => {
    filters.forEach((b) => { b.classList.toggle('active', b === btn); b.setAttribute('aria-selected', String(b === btn)); });
    placeFilterIndicator(btn);
    const f = btn.dataset.filter;

    const apply = () => projects.forEach((p) => {
      const show = f === 'all' || p.dataset.cat === f;
      p.classList.toggle('hide', !show);
      if (show) p.classList.add('in');
    });
    if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
    else apply();
  }));
  const placeActiveFilter = () => { const a = $('.filter.active'); if (a) placeFilterIndicator(a); };
  addEventListener('resize', placeActiveFilter);
  document.fonts?.ready.then(() => { placeActiveFilter(); moveIndicator($('.nav-link.active')); });
  placeActiveFilter();

  /* ---------- Terminal "digitando" ---------- */
  const term = $('.visual-terminal code');
  if (term) {
    const lines = term.innerHTML.split('\n');
    term.innerHTML = lines.map((l) => `<span class="t-line">${l}</span>`).join('') + '<span class="caret"></span>';
    const spans = $$('.t-line', term);
    const termObserver = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      spans.forEach((s, i) => setTimeout(() => s.classList.add('on'), reduceMotion ? 0 : 350 + i * 450));
      termObserver.disconnect();
    }, { threshold: 0.4 });
    termObserver.observe(term);
  }

  /* ---------- Calendário do "Café de Sexta" ---------- */
  const cal = $$('.cal span');
  if (cal.length && !reduceMotion) {
    let c = 0;
    setInterval(() => { cal.forEach((s, i) => s.classList.toggle('on', i === c)); c = (c + 1) % cal.length; }, 1200);
  }

  /* ---------- Copiar e-mail ---------- */
  const toast = $('#toast');
  let toastTimer;
  $$('.copy-email').forEach((btn) => btn.addEventListener('click', async () => {
    const email = btn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      // Se o rodapé estiver visível, a mensagem aparece acima dele
      const footerTop = document.querySelector('.footer').getBoundingClientRect().top;
      toast.style.bottom = `${Math.max(28, innerHeight - footerTop + 20)}px`;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    } catch {
      location.href = `mailto:${email}`;
    }
  }));

  /* ---------- Ano no rodapé ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
