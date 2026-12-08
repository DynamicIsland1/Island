(() => {
  'use strict';
  document.documentElement.classList.add('js-enabled');
  const config = window.ISLAND_CONFIG || {};
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const menu = document.querySelector('#navigation');
  const toggle = document.querySelector('.menu-toggle');
  function closeMenu() { toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Открыть меню'); menu.classList.remove('open'); }
  toggle.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') !== 'true'; toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню'); menu.classList.toggle('open', open); });
  menu.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('click', event => { if (!event.target.closest('.nav')) closeMenu(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { closeMenu(); toggle.focus(); } });
  window.matchMedia('(min-width: 481px)').addEventListener('change', closeMenu);
  const header = document.querySelector('.header');
  window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 12), { passive: true });
  header.classList.toggle('scrolled', window.scrollY > 12);
  if ('IntersectionObserver' in window && !motion.matches) {
    document.documentElement.classList.add('motion-enabled');
    const observer = new IntersectionObserver(entries => { for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.remove('pending'); observer.unobserve(entry.target); } }, { threshold: .08 });
    document.querySelectorAll('.reveal').forEach(item => { if (item.getBoundingClientRect().top > innerHeight) item.classList.add('pending'); observer.observe(item); });
    motion.addEventListener('change', () => { if (motion.matches) { observer.disconnect(); document.querySelectorAll('.pending').forEach(item => item.classList.remove('pending')); } });
  }
  const lightbox = document.querySelector('.lightbox');
  const releaseDialog = document.querySelector('.release-dialog');
  let opener = null;
  function show(dialog, origin) { opener = origin; if (dialog.showModal) { dialog.showModal(); document.body.classList.add('modal-open'); } }
  function close(dialog) { dialog.close(); }
  [lightbox, releaseDialog].forEach(dialog => {
    dialog.addEventListener('close', () => { document.body.classList.remove('modal-open'); opener?.focus({ preventScroll: true }); });
    dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close(dialog); } });
  });
  document.querySelectorAll('.screenshot').forEach(button => button.addEventListener('click', () => {
    const source = button.querySelector('img');
    const image = lightbox.querySelector('img');
    image.src = button.dataset.image; image.alt = source.alt;
    document.querySelector('#image-caption').textContent = source.alt;
    show(lightbox, button);
  }));
  document.querySelector('.close-lightbox').addEventListener('click', () => close(lightbox));
  document.querySelectorAll('.close-release').forEach(button => button.addEventListener('click', () => close(releaseDialog)));
  let downloadUrl = null;
  try { const value = new URL(config.DOWNLOAD_URL); if (value.protocol === 'https:') downloadUrl = value.href; } catch { /* Unconfigured: show honest release state. */ }
  document.querySelectorAll('.download').forEach(button => {
    if (downloadUrl) { button.href = downloadUrl; button.removeAttribute('aria-haspopup'); }
    else { button.setAttribute('aria-haspopup', 'dialog'); button.addEventListener('click', event => { event.preventDefault(); closeMenu(); show(releaseDialog, button); }); }
  });
  if (!downloadUrl) {
    const top = document.querySelector('.nav .download'); top.lastChild.textContent = 'Скоро';
    document.querySelectorAll('.hero-actions .download, .download-panel .download').forEach(button => { button.lastChild.textContent = 'Скоро для Windows'; });
  } else {
    document.querySelector('.availability span').textContent = 'Доступно для скачивания';
    document.querySelector('.download-status').textContent = 'Установщик для Windows 10 / 11 x64. Для загрузки нужен интернет.';
  }
  const names = { classic: 'Классическая', graphite: 'Graphite', frost: 'Frost' };
  const themeImage = document.querySelector('#theme-image');
  // Decode each next image before committing it; a stale load cannot overwrite a newer click.
  let revision = 0;
  document.querySelectorAll('.theme-card').forEach(button => button.addEventListener('click', async () => {
    const current = ++revision; const theme = button.dataset.theme;
    document.querySelectorAll('.theme-card').forEach(card => { const selected = card === button; card.classList.toggle('selected', selected); card.setAttribute('aria-pressed', String(selected)); });
    const next = new Image(); next.src = `assets/theme-${theme}.png`;
    try { await next.decode(); } catch { return; }
    if (current !== revision) return;
    const update = () => { themeImage.src = next.src; themeImage.alt = `${names[theme]} — снимок тестовой сборки Island`; document.querySelector('#theme-title').textContent = names[theme]; themeImage.closest('button').dataset.image = `assets/theme-${theme}.png`; };
    if (!motion.matches && themeImage.animate) {
      const fade = themeImage.animate([{ opacity: 1 }, { opacity: .2 }], { duration: 90, fill: 'forwards' });
      try { await fade.finished; } catch { return; }
      if (current === revision) { update(); fade.cancel(); themeImage.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 170 }); } else fade.cancel();
    } else update();
  }));
})();


