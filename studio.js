(() => {
  const get = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const menu = get('.menu'), nav = get('#navigation');
  function setMenu(open) {
    nav.classList.toggle('visible', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', event => {
    const open = !nav.classList.contains('visible');
    setMenu(open);
    if (open && event.detail === 0) nav.querySelector('a').focus();
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('visible')) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });

  const filters = all('[data-filter]'), projects = all('.project');
  function show(category) {
    filters.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === category)));
    get('#samples').classList.toggle('filtered', category !== 'all');
    let count = 0;
    for (const item of projects) {
      item.hidden = category !== 'all' && !item.dataset.category.split(' ').includes(category);
      if (!item.hidden) count++;
    }
    get('#results').textContent = count + (count === 1 ? ' project' : ' projects') + ' shown';
  }
  filters.forEach(btn => btn.addEventListener('click', () => show(btn.dataset.filter)));
  get('.filters').hidden = false;

  // Keep links from individual demos and shared project URLs working with filters.
  function followHash() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    if (target.matches('details')) target.open = true;
    if (target.id === 'work' || target.id === 'top') show('all');
    if (target.matches('.project') && target.hidden) {
      show('all');
      target.scrollIntoView({block: 'start'});
    }
  }
  all('a[href="#top"],a[href="#work"]').forEach(link =>
    link.addEventListener('click', () => show('all'))
  );
  followHash();
  window.addEventListener('hashchange', followHash);

  const links = all('nav a');
  const sections = links.map(a => get(a.hash));
  let pending = false;
  function updateNav() {
    let index = 0;
    sections.forEach((section,i) => {
      if (section.getBoundingClientRect().top < window.innerHeight * .3) index = i;
    });
    links.forEach((link,i) => {
      if (i === index) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    pending = false;
  }
  function onScroll() {
    if (!pending) requestAnimationFrame(updateNav);
    pending = true;
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll);
  updateNav();

  const dialog = get('#enquiry');
  if (typeof dialog.showModal === 'function') {
    const message = get('#message'), general = message.href;
    all('[data-contact]').forEach(link => {
      link.setAttribute('aria-haspopup','dialog');
      link.addEventListener('click',event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const item = link.closest('.project');
        const name = item?.querySelector('h2').textContent.trim();
        get('#brief').textContent = item
          ? 'Interested in a website like ' + name + '? Tell us what you’d like to customise and ask for a quote.'
          : 'Tell us about your business, the features you need and your ideal launch date.';
        message.href = item ? link.href : general;
        dialog.showModal();
      });
    });
    get('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click',event => {if (event.target === dialog) dialog.close()});
  }
})();
