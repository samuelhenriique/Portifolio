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

  /* ---------- Copiar e-mail ---------- */
  const toast = $('#toast');
  let toastTimer;
  $$('.copy-email').forEach((btn) => btn.addEventListener('click', async () => {
    const email = btn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      // Se o rodapé estiver visível, a mensagem aparece acima dele
      const footerTop = $('.footer').getBoundingClientRect().top;
      toast.style.bottom = `${Math.max(28, innerHeight - footerTop + 20)}px`;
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
      badge.title = `${n} ${n === 1 ? 'estrela' : 'estrelas'} no GitHub`;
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
