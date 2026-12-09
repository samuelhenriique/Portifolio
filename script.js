(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Tema ---------- */
  const root = document.documentElement;
  $('#theme-toggle')?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
  });

  /* ---------- Idioma (português é o padrão) ---------- */
  // O português é lido da própria página; o inglês vem de i18n.js
  const EN = window.I18N_EN || {};
  const PT = {};
  $$('[data-i18n]').forEach((el) => { PT[el.dataset.i18n] ??= el.innerHTML; });
  $$('[data-i18n-attr]').forEach((el) => el.dataset.i18nAttr.split(';').forEach((pair) => {
    const [attr, key] = pair.split(':');
    PT[key] ??= el.getAttribute(attr);
  }));

  const setLang = (lang) => {
    const dict = lang === 'en' ? { ...PT, ...EN } : PT;
    root.lang = lang === 'en' ? 'en' : 'pt-BR';
    $$('[data-i18n]').forEach((el) => { el.innerHTML = dict[el.dataset.i18n]; });
    $$('[data-i18n-attr]').forEach((el) => el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':');
      el.setAttribute(attr, dict[key]);
    }));
    $$('.stars').forEach((badge) => badge.title = starsTitle(Number(badge.dataset.count)));
  };
  const lang = () => (root.lang === 'en' ? 'en' : 'pt');
  const starsTitle = (n) => lang() === 'en'
    ? `${n} ${n === 1 ? 'star' : 'stars'} on GitHub`
    : `${n} ${n === 1 ? 'estrela' : 'estrelas'} no GitHub`;

  if (localStorage.getItem('lang') === 'en') setLang('en');
  $('#lang-toggle')?.addEventListener('click', () => {
    const next = lang() === 'en' ? 'pt' : 'en';
    setLang(next);
    localStorage.setItem('lang', next);
  });

  /* ---------- Borda do cabeçalho ao rolar ---------- */
  const header = $('#header');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Link ativo na navegação ---------- */
  const sections = $$('main section[id]');
  const navLinks = $$('.nav a');
  const updateActive = () => {
    const line = scrollY + innerHeight * 0.35;
    let id = null;
    sections.forEach((s) => { if (s.offsetTop <= line) id = s.id; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) id = sections.at(-1).id;
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
  };
  addEventListener('scroll', updateActive, { passive: true });
  updateActive();

  /* ---------- Entrada suave ao rolar ---------- */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      observer.unobserve(e.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
  $$('.fade').forEach((el, i) => {
    if (el.closest('.intro')) el.style.transitionDelay = `${i * 0.08}s`;
    observer.observe(el);
  });

  /* ---------- Cargos anteriores (começam recolhidos) ---------- */
  $$('.job-toggle').forEach((btn) => btn.addEventListener('click', () => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('open', open);
    panel.inert = !open;
  }));

  /* ---------- Copiar e-mail ---------- */
  const toast = $('#toast');
  let toastTimer;
  $$('.copy-email').forEach((btn) => btn.addEventListener('click', async () => {
    const email = btn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      // A mensagem aparece logo acima da linha que fecha a seção do botão clicado
      // (na apresentação, a linha antes de "Sobre"; no contato, a linha do rodapé)
      const lineTop = btn.closest('section').getBoundingClientRect().bottom;
      toast.style.bottom = `${Math.max(28, innerHeight - lineTop + 20)}px`;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    } catch {
      location.href = `mailto:${email}`;
    }
  }));

  /* ---------- Estrelas do GitHub nos projetos ---------- */
  // Uma única chamada à API pública; guardada na sessão para não repetir a cada visita
  const showStars = (stars) => {
    $$('.card[data-repo]').forEach((card) => {
      const n = stars[card.dataset.repo];
      if (!n || $('.stars', card)) return;
      const badge = document.createElement('span');
      badge.className = 'stars';
      badge.dataset.count = n;
      badge.title = starsTitle(n);
      badge.innerHTML = `<i class="bi bi-star-fill" aria-hidden="true"></i> ${n}`;
      $('.card-top', card).insertBefore(badge, $('.arrow', card));
    });
  };
  const cached = sessionStorage.getItem('gh-stars');
  if (cached) {
    showStars(JSON.parse(cached));
  } else {
    fetch('https://api.github.com/users/samuelhenriique/repos?per_page=100')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((repos) => {
        const stars = Object.fromEntries(repos.map((r) => [r.name, r.stargazers_count]));
        sessionStorage.setItem('gh-stars', JSON.stringify(stars));
        showStars(stars);
      })
      .catch(() => {}); // sem rede ou limite da API: os cards só ficam sem o número
  }

  /* ---------- Ano no rodapé ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
