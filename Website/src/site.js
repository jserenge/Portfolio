
const header = document.querySelector('.site-header');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');
const mobile = matchMedia('(max-width: 999px)');
header.classList.add('js-nav');
menu.hidden = false;

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.toggleAttribute('data-open', open);
}

menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (event) => {
  const anchor = event.target.closest('a');
  if (!anchor) return;
  if (mobile.matches && nav.hasAttribute('data-open')) menu.focus();
  toggleMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.hasAttribute('data-open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('pointerdown', (event) => {
  if (!header.contains(event.target) && nav.hasAttribute('data-open')) toggleMenu(false);
});
mobile.addEventListener('change', () => toggleMenu(false));

function markNavigation() {
  const links = [...nav.querySelectorAll('a')];
  const section = links.find((anchor) => anchor.hash && anchor.hash === location.hash && anchor.pathname === location.pathname);
  for (const anchor of links) {
    if (anchor === section) anchor.setAttribute('aria-current', 'location');
    else if (!section && !anchor.hash && (anchor.pathname === location.pathname ||
      (anchor.dataset.nav === 'work' && location.pathname.startsWith(anchor.pathname)))) anchor.setAttribute('aria-current', 'page');
    else if (!section && anchor.dataset.nav === 'faq' && anchor.pathname === location.pathname) anchor.setAttribute('aria-current', 'page');
    else anchor.removeAttribute('aria-current');
  }
}
markNavigation();
addEventListener('hashchange', markNavigation);

const theme = document.querySelector('.theme-toggle');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
let chosenTheme;
try { chosenTheme = localStorage.getItem('jayswork-theme'); } catch {}
function setTheme(name) {
  document.documentElement.dataset.theme = name;
  const next = name === 'dark' ? 'light' : 'dark';
  theme.setAttribute('aria-label', 'Switch to ' + next + ' theme');
  theme.title = 'Switch to ' + next + ' theme';
}
setTheme(document.documentElement.dataset.theme || 'light');
theme.hidden = false;
theme.addEventListener('click', () => {
  chosenTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(chosenTheme);
  try { localStorage.setItem('jayswork-theme', chosenTheme); } catch {}
});
systemTheme.addEventListener('change', (event) => {
  if (!chosenTheme) setTheme(event.matches ? 'dark' : 'light');
});

const filters = [...document.querySelectorAll('[data-filter]')];
const projects = [...document.querySelectorAll('[data-project]')];
const projectCount = document.querySelector('[data-project-count]');
function setFilter(key, writeUrl = false) {
  const filter = filters.find((button) => button.dataset.filter === key) ?? filters[0];
  if (!filter) return;
  const active = filter.dataset.filter;
  for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
  let visible = 0;
  for (const project of projects) {
    project.hidden = active !== 'all' && !project.dataset.categories.split(' ').includes(active);
    visible += Number(!project.hidden);
  }
  projectCount.textContent = visible + (visible === 1 ? ' project shown' : ' projects shown');
  if (writeUrl) {
    const url = new URL(location.href);
    if (active === 'all') url.searchParams.delete('discipline');
    else url.searchParams.set('discipline', active);
    if (url.href !== location.href) history.pushState(null, '', url);
  }
}
function restoreFilter() {
  setFilter(new URLSearchParams(location.search).get('discipline'));
}
if (filters.length) {
  restoreFilter();
  addEventListener('popstate', restoreFilter);
  for (const filter of filters) filter.addEventListener('click', () => setFilter(filter.dataset.filter, true));
}

const tabs = [...document.querySelectorAll('[role="tab"]')];
function activateTab(index, focus = false) {
  tabs.forEach((tab, position) => {
    const selected = index === position;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  });
  if (focus) tabs[index].focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateTab(index));
  tab.addEventListener('keydown', (event) => {
    const direction = {ArrowRight:1, ArrowLeft:-1, ArrowDown:1, ArrowUp:-1}[event.key];
    if (!direction && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 :
      (index + direction + tabs.length) % tabs.length;
    activateTab(next, true);
  });
});

const form = document.querySelector('[data-enquiry]');
if (form) {
  const result = form.querySelector('[data-result]');
  const status = form.querySelector('[data-form-status]');
  const draft = form.querySelector('[data-draft]');
  let message = '';
  form.querySelector('button[type="submit"]').disabled = false;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const fields = [['Name','name'],['Email','email'],['Company','company'],['Project type','type'],
      ['Expected timeline','timeline'],['Budget range','budget']];
    const subject = 'Portfolio enquiry: ' + data.get('type');
    message = fields.flatMap(([title, key]) => {
      const value = data.get(key)?.trim();
      return value ? [title + ': ' + value] : [];
    }).join('\r\n') + '\r\n\r\nProject description\r\n' + data.get('description').trim().replace(/\r?\n/g, '\r\n');
    draft.href = 'mailto:' + form.dataset.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
    result.hidden = false;
    status.textContent = 'Email draft prepared. If your email app didn’t open, copy the enquiry and paste it into a new message.';
    draft.click();
  });
  form.querySelector('[data-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message);
      status.textContent = 'Enquiry copied to your clipboard.';
    } catch {
      const text = document.createElement('textarea');
      text.value = message;
      text.readOnly = true;
      text.setAttribute('aria-label', 'Prepared enquiry');
      const previous = result.querySelector('textarea');
      if (previous) previous.replaceWith(text);
      else result.append(text);
      text.select();
      status.textContent = 'The prepared enquiry is selected. Use your device’s copy command.';
    }
  });
}

const poster = document.querySelector('[data-poster]');
if (poster) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cleanup;
  let loading;
  function syncPoster() {
    if (reduced.matches) {
      cleanup?.();
      cleanup = undefined;
    } else if (!cleanup && !loading) {
      loading = import('./robot.js')
        .then(({mountRobot}) => { if (!reduced.matches) cleanup = mountRobot(poster); })
        .catch(() => { /* The complete poster is already rendered as an image. */ })
        .finally(() => { loading = undefined; });
    }
  }
  reduced.addEventListener('change', syncPoster);
  addEventListener('pagehide', () => { cleanup?.(); cleanup = undefined; });
  addEventListener('pageshow', syncPoster);
  syncPoster();
}
