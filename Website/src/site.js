
const header = document.querySelector('.site-header');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');
const mobile = matchMedia('(max-width: 1180px)');
const navGroups = [...nav.querySelectorAll('[data-nav-group]')];
header.classList.add('js-nav');
menu.hidden = false;

function closeNavGroups(except = null) {
  for (const group of navGroups) {
    if (group !== except) group.open = false;
  }
}

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.toggleAttribute('data-open', open);
  if (!open) closeNavGroups();
}

menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
for (const group of navGroups) {
  group.addEventListener('toggle', () => {
    if (group.open) closeNavGroups(group);
  });
}
nav.addEventListener('click', (event) => {
  const anchor = event.target.closest('a');
  if (!anchor) return;
  if (mobile.matches && nav.hasAttribute('data-open')) menu.focus();
  toggleMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const openGroup = navGroups.find(group => group.open);
  if (openGroup) {
    openGroup.open = false;
    openGroup.querySelector('summary').focus();
  } else if (nav.hasAttribute('data-open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('pointerdown', (event) => {
  if (!nav.contains(event.target)) {
    closeNavGroups();
    if (!header.contains(event.target) && nav.hasAttribute('data-open')) toggleMenu(false);
  }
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
  for (const group of navGroups) group.toggleAttribute('data-active', Boolean(group.querySelector('a[aria-current]')));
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
const archiveControls = [...document.querySelectorAll('[data-archive-filter]')];
const projects = [...document.querySelectorAll('[data-project]')];
const projectCount = document.querySelector('[data-project-count]');
const noResults = document.querySelector('[data-no-results]');
const resetFilters = document.querySelector('[data-reset-filters]');
const projectSections = [...document.querySelectorAll('[data-project-section]')];
const filterAliases = {engineering:'engineer','data-engineering':'engineer',bi:'analyse',analytics:'analyse',
  science:'predict',ml:'predict',forecast:'predict',ai:'automate',automation:'automate','automation-ai':'automate',consulting:'discover'};
function setFilter(key, writeUrl = false) {
  const filter = filters.find(button => button.dataset.filter === key) ?? filters[0];
  if (!filter) return;
  const active = filter.dataset.filter;
  for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
  let visible = 0;
  for (const project of projects) {
    const disciplineMatches = active === 'all' || project.dataset.categories.split(' ').includes(active);
    const archiveMatches = archiveControls.every(control => !control.value ||
      project.dataset[control.dataset.archiveFilter].split(' ').includes(control.value));
    project.hidden = !(disciplineMatches && archiveMatches);
    visible += Number(!project.hidden);
  }
  noResults.hidden = visible !== 0;
  for (const section of projectSections) section.hidden = !section.querySelector('[data-project]:not([hidden])');
  const legacyActive = archiveControls.filter(control => control.closest('[hidden]') && control.value);
  projectCount.textContent = (visible === projects.length ? visible : visible + ' of ' + projects.length) +
    (visible === projects.length && visible === 1 ? ' project shown' : ' projects shown') +
    (legacyActive.length ? ' · Additional filters from your link' : '');
  if (resetFilters) resetFilters.hidden = active === 'all' && archiveControls.every(control=>!control.value);
  if (writeUrl) {
    const url = new URL(location.href);
    const values = [['discipline',active === 'all' ? '' : active], ...archiveControls.map(control=>[control.dataset.archiveFilter,control.value])];
    for (const [name,value] of values) {
      if (value) url.searchParams.set(name,value);
      else url.searchParams.delete(name);
    }
    const hash = url.hash.slice(1);
    if (filters.some(button=>button.dataset.filter===hash) || Object.hasOwn(filterAliases,hash)) url.hash = '';
    if (url.href !== location.href) history.pushState(null, '', url);
  }
}
function restoreFilter() {
  const params = new URLSearchParams(location.search);
  const requested = params.get('discipline') ?? location.hash.slice(1);
  for (const control of archiveControls) {
    const value = params.get(control.dataset.archiveFilter) ?? '';
    control.value = [...control.options].some(option=>option.value===value) ? value : '';
  }
  setFilter(filterAliases[requested] ?? requested);
}
if (filters.length) {
  restoreFilter();
  addEventListener('popstate', restoreFilter);
  addEventListener('hashchange', restoreFilter);
  for (const filter of filters) filter.addEventListener('click', () => setFilter(filter.dataset.filter, true));
  for (const control of archiveControls) control.addEventListener('change', () => {
    setFilter(filters.find(button=>button.getAttribute('aria-pressed')==='true').dataset.filter, true);
  });
  resetFilters?.addEventListener('click', () => {
    for (const control of archiveControls) control.value = '';
    setFilter('all',true);
    filters[0].focus();
  });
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
if (previousContact) {
  const destination = location.hash === '#faq' ? previousContact.dataset.faqUrl : previousContact.dataset.talkUrl + location.search;
  location.replace(destination);
}

const calculator = document.querySelector('[data-calculator]');
if (calculator) {
  const output = Object.fromEntries([...calculator.querySelectorAll('output')].map(item=>[item.dataset.result,item]));
  const net = calculator.querySelector('[data-net]');
  const error = calculator.querySelector('[data-estimate-error]');
  function calculate() {
    const valid = [...calculator.querySelectorAll('input')].every(input=>input.validity.valid);
    error.hidden = valid;
    for (const entry of Object.values(output)) entry.closest('p').hidden = !valid;
    if (!valid) return;
    const {currency,cycles,hours,rate,recovery,implementation} = calculator.elements;
    const currentHours = cycles.valueAsNumber * hours.valueAsNumber * 52;
    const savedHours = currentHours * recovery.valueAsNumber / 100;
    const currencyFormat = new Intl.NumberFormat('en-KE',{style:'currency',currency:currency.value,maximumFractionDigits:0});
    const timeFormat = new Intl.NumberFormat('en-KE',{maximumFractionDigits:1});
    output.current.value = currencyFormat.format(currentHours * rate.valueAsNumber);
    output.hours.value = timeFormat.format(savedHours) + (savedHours === 1 ? ' hour' : ' hours');
    output.value.value = currencyFormat.format(savedHours * rate.valueAsNumber);
    net.hidden = implementation.value === '';
    if (!net.hidden) output.net.value = currencyFormat.format(savedHours * rate.valueAsNumber - implementation.valueAsNumber);
  }
  calculator.addEventListener('submit',event=>event.preventDefault());
  calculator.addEventListener('input',calculate);
  calculator.addEventListener('change',calculate);
  calculate();
}

const legacyMethod = document.querySelector('[data-legacy-method]');
if (legacyMethod) {
  function redirectLegacyMethod() {
    const anchor = location.hash.slice(1);
    if (legacyMethod.dataset.methodHashes.split(' ').includes(anchor)) location.replace(legacyMethod.dataset.legacyMethod + '#' + anchor);
  }
  redirectLegacyMethod();
  addEventListener('hashchange',redirectLegacyMethod);
}
const form = document.querySelector('[data-enquiry]');
if (form) {
  const result = form.querySelector('[data-result]');
  const status = form.querySelector('[data-form-status]');
  const draft = form.querySelector('[data-draft]');
  const emailAlternatives = form.querySelector('[data-email-alternatives]');
  const submit = form.querySelector('button[type="submit"]');
  let message = '';
  const paths = [...form.querySelectorAll('[name=enquiry_path]')];
  const pathGuidance = form.querySelector('[data-path-guidance]');
  const solution = form.elements.solution;
  function updatePath() {
    const brief = paths.some(option=>option.checked && option.value==='brief');
    for (const field of form.querySelectorAll('[data-brief-field]')) {
      field.hidden = !brief;
      const control = field.querySelector('input,select');
      control.disabled = !brief;
      if (control.hasAttribute('data-brief-required')) control.required = brief;
    }
    pathGuidance.textContent = brief ? 'Add the systems, timeframe and scope you already know.' : 'Share the business problem and how I can reach you.';
  }
  const params = new URLSearchParams(location.search);
  const pathOption = paths.find(option=>option.value===params.get('path'));
  if (pathOption) pathOption.checked = true;
  if ([...solution.options].some(option=>option.value===params.get('solution'))) solution.value = params.get('solution');
  for (const option of paths) option.addEventListener('change',updatePath);
  updatePath();
  submit.disabled = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const data = new FormData(form);
    const enquiry = data.get('enquiry_path') === 'brief' ? 'Project brief' : 'Discovery conversation';
    data.set('enquiry_path',enquiry);
    if (solution.value) data.set('solution',solution.selectedOptions[0].textContent);
    const fields = [['Enquiry','enquiry_path'],['Solution','solution'],['Name','name'],['Email','email'],['Organization','organization'],['Project type','type'],
      ['Existing systems','systems'],['Expected timeline','timeline'],['Budget range','budget']];
    const scope = data.get('type') || data.get('solution');
    const subject = form.dataset.brandName + ' | ' + enquiry + (scope ? ' — ' + scope : '');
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
    data.set('from_name', form.dataset.brandName);
    try {
      const response = await fetch(form.action, {method:'POST', headers:{Accept:'application/json'}, body:data, signal:AbortSignal.timeout(15000)});
      const reply = await response.json();
      if (!response.ok || reply.success !== true) throw new Error('Submission was not accepted');
      status.textContent = 'Your enquiry was sent. Thank you for sharing your project.';
      form.reset();
      paths.find(option=>option.value === (enquiry === 'Project brief' ? 'brief' : 'discovery')).checked = true;
      updatePath();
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
