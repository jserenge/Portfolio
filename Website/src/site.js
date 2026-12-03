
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
    else anchor.removeAttribute('aria-current');
  }
}
markNavigation();
addEventListener('hashchange', markNavigation);

const theme = document.querySelector('.theme-toggle');
function setTheme(name) {
  document.documentElement.dataset.theme = name;
  const next = name === 'dark' ? 'light' : 'dark';
  theme.setAttribute('aria-label', 'Switch to ' + next + ' theme');
  theme.title = 'Switch to ' + next + ' theme';
}
setTheme(document.documentElement.dataset.theme || 'light');
theme.hidden = false;
theme.addEventListener('click', () => {
  const chosenTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(chosenTheme);
  try { localStorage.setItem('jayswork-theme', chosenTheme); } catch {}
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
  const requested = new URLSearchParams(location.search).get('discipline');
  const aliases = {engineering:'engineer',bi:'analyse',science:'predict',forecast:'predict',ai:'automate',automation:'automate',consulting:'discover'};
  setFilter(aliases[requested] ?? requested);
}
if (filters.length) {
  restoreFilter();
  addEventListener('popstate', restoreFilter);
  for (const filter of filters) filter.addEventListener('click', () => setFilter(filter.dataset.filter, true));
}

for (const tabset of document.querySelectorAll('[data-tabset]')) {
  const tabs = [...tabset.querySelectorAll('[role="tab"]')];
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
}

for (const chart of document.querySelectorAll('[data-chart]')) {
  const toggles = [...chart.querySelectorAll('[data-chart-toggle]')];
  chart.addEventListener('click', (event) => {
    const selected = event.target.closest('[data-chart-toggle]');
    if (!selected) return;
    for (const toggle of toggles) {
      const active = toggle === selected;
      toggle.setAttribute('aria-pressed', String(active));
      document.getElementById(toggle.getAttribute('aria-controls')).hidden = !active;
    }
  });
}

const previousContact = document.querySelector('[data-legacy-contact]');
if (previousContact) location.replace(location.hash === '#faq' ? previousContact.dataset.faqUrl : previousContact.dataset.talkUrl);

const form = document.querySelector('[data-enquiry]');
if (form) {
  const result = form.querySelector('[data-result]');
  const status = form.querySelector('[data-form-status]');
  const draft = form.querySelector('[data-draft]');
  const emailAlternatives = form.querySelector('[data-email-alternatives]');
  const submit = form.querySelector('button[type="submit"]');
  let message = '';
  submit.disabled = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const data = new FormData(form);
    const fields = [['Name','name'],['Email','email'],['Organization','organization'],['Project type','type'],
      ['Existing systems','systems'],['Expected timeline','timeline'],['Budget range','budget']];
    const subject = 'Jayswork project enquiry: ' + data.get('type');
    message = fields.flatMap(([label, key]) => {
      const value = data.get(key)?.trim();
      return value ? [label + ': ' + value] : [];
    }).join('\r\n') + '\r\n\r\nBusiness problem\r\n' + data.get('message').trim().replace(/\r?\n/g, '\r\n');
    draft.href = 'mailto:' + form.dataset.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
    result.hidden = false;
    emailAlternatives.hidden = true;
    if (!data.get('access_key')) {
      status.textContent = 'Email draft prepared. Send it from your email app or copy the enquiry.';
      emailAlternatives.hidden = false;
      draft.click();
      return;
    }
    const originalText = submit.textContent;
    submit.disabled = true;
    submit.textContent = 'Sending…';
    status.textContent = 'Sending your enquiry…';
    data.set('subject', subject);
    data.set('from_name', 'Jayswork portfolio');
    try {
      const response = await fetch(form.action, {method:'POST', headers:{Accept:'application/json'}, body:data, signal:AbortSignal.timeout(15000)});
      const reply = await response.json();
      if (!response.ok || reply.success !== true) throw new Error('Submission was not accepted');
      status.textContent = 'Your enquiry was sent. Thank you for sharing your project.';
      form.reset();
    } catch {
      status.textContent = 'Delivery couldn’t be confirmed. You can open an email draft or copy your enquiry.';
      emailAlternatives.hidden = false;
    } finally {
      submit.innerHTML = '';
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden','true');
      arrow.textContent = '↗';
      submit.append(originalText.replace(/↗\s*$/,'').trim() + ' ', arrow);
      submit.disabled = false;
    }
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

const orbit = document.querySelector('[data-orbit]');
if (orbit && window.IntersectionObserver && window.ResizeObserver) {
  let active = true;
  let cleanup;
  let loading;
  function setup() {
    if (cleanup || loading) return;
    loading = import('./animation/hero-orbit.js')
      .then(({mountOrbit}) => { if (active) cleanup = mountOrbit(orbit); })
      .catch(() => { /* The robot, legend links and capability list remain available. */ })
      .finally(() => { loading = undefined; });
  }
  addEventListener('pagehide', () => { active = false; cleanup?.(); cleanup = undefined; });
  addEventListener('pageshow', () => { active = true; setup(); });
  setup();
}
