(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const menu = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#navigation');
  const closeMenu = () => { menu?.setAttribute('aria-expanded', 'false'); navigation?.classList.remove('menu-open'); };
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('menu-open', open);
  });
  navigation?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); }
  });
  document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
  if (!reduceMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion-enabled');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
    }, { threshold: 0.07, rootMargin: '0px 0px 30px 0px' });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }
  const progress = document.querySelector('.reading-progress');
  const parallax = [...document.querySelectorAll('[data-parallax]')];
  let frame = false, mouseX = 0, mouseY = 0;
  const updateMotion = () => {
    frame = false;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${maxScroll > 0 ? window.scrollY / maxScroll : 0})`;
    if (reduceMotion) return;
    parallax.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > window.innerHeight + 100) return;
      const depth = Number(el.dataset.parallax);
      const scroll = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight));
      el.style.setProperty('--px', `${mouseX * depth}px`);
      el.style.setProperty('--py', `${mouseY * depth - scroll * depth}px`);
    });
  };
  const queueMotion = () => { if (!frame) { frame = true; requestAnimationFrame(updateMotion); } };
  window.addEventListener('scroll', queueMotion, { passive: true });
  window.addEventListener('resize', queueMotion, { passive: true });
  if (window.matchMedia('(pointer:fine)').matches && !reduceMotion) {
    window.addEventListener('pointermove', event => { mouseX = event.clientX / innerWidth - .5; mouseY = event.clientY / innerHeight - .5; queueMotion(); }, { passive: true });
  }
  queueMotion();
  const expandButton = document.querySelector('#expand-education');
  const educationDetails = [...document.querySelectorAll('#education details')];
  const updateExpandButton = () => {
    if (!expandButton) return;
    const allOpen = educationDetails.every(el => el.open);
    expandButton.setAttribute('aria-expanded', String(allOpen));
    expandButton.innerHTML = `${allOpen ? 'Свернуть все' : 'Развернуть все'} <span aria-hidden="true">↗</span>`;
  };
  expandButton?.addEventListener('click', () => { const open = !educationDetails.every(el => el.open); educationDetails.forEach(el => { el.open = open; }); updateExpandButton(); });
  educationDetails.forEach(el => el.addEventListener('toggle', () => { updateExpandButton(); queueMotion(); }));
  const courseItems = [...document.querySelectorAll('.course-list li')];
  const courseFilters = [...document.querySelectorAll('[data-course-filter]')];
  const search = document.querySelector('#course-search');
  let category = 'all';
  const filterCourses = () => {
    const query = (search?.value || '').trim().toLocaleLowerCase('ru');
    let visible = 0;
    courseItems.forEach(el => {
      const show = (category === 'all' || el.dataset.category === category) && el.querySelector('.source-text').textContent.toLocaleLowerCase('ru').includes(query);
      el.hidden = !show; if (show) visible++;
    });
    const status = document.querySelector('#course-status');
    if (status) status.textContent = `Показано: ${visible} из ${courseItems.length}`;
    const empty = document.querySelector('#course-empty');
    if (empty) empty.hidden = visible > 0;
    queueMotion();
  };
  courseFilters.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.courseFilter;
    courseFilters.forEach(el => el.setAttribute('aria-pressed', String(el === button)));
    filterCourses();
  }));
  search?.addEventListener('input', filterCourses);
  const projectFilters = [...document.querySelectorAll('[data-project-filter]')];
  const setProjectFilter = value => {
    projectFilters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.projectFilter === value)));
    document.querySelector('#history-projects').hidden = value !== 'history';
    document.querySelector('#math-projects').hidden = value !== 'math';
    document.querySelector('#other-projects').hidden = value !== 'other';
    queueMotion();
  };
  projectFilters.forEach(button => button.addEventListener('click', () => setProjectFilter(button.dataset.projectFilter)));
  document.querySelector('[data-show-history]')?.addEventListener('click', () => { setProjectFilter('history'); projectFilters[0]?.focus(); });
  const dialog = document.querySelector('#event-dialog');
  document.querySelector('#event-details')?.addEventListener('click', () => dialog.showModal());
  dialog?.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
