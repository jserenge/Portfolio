
const header = document.querySelector('.site-header');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');
const mobile = matchMedia('(max-width: 1180px)');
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
const workMore = document.querySelector('[data-work-more]');
let manuallyExpanded = false;
let filtering = false;
function updateProjectCount() {
  const visible = projects.filter(project => !project.hidden && (workMore.open || !workMore.contains(project))).length;
  noResults.hidden = visible !== 0;
  projectCount.textContent = visible + (visible === 1 ? ' project shown' : ' projects shown');
  workMore.querySelector('summary').textContent = workMore.open ? 'Show fewer projects' : 'Show all projects';
}
function setFilter(key, writeUrl = false) {
  const filter = filters.find(button => button.dataset.filter === key) ?? filters[0];
  if (!filter) return;
  const active = filter.dataset.filter;
  for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
  const wasFiltering = filtering;
  filtering = active !== 'all' || archiveControls.some(control => control.value);
  for (const project of projects) {
    const disciplineMatches = active === 'all' || project.dataset.categories.split(' ').includes(active);
    const archiveMatches = archiveControls.every(control => !control.value ||
      project.dataset[control.dataset.archiveFilter].split(' ').includes(control.value));
    project.hidden = !(disciplineMatches && archiveMatches);
  }
  const hasMoreMatches = projects.some(project => workMore.contains(project) && !project.hidden);
  workMore.hidden = !hasMoreMatches;
  if (filtering) workMore.open = hasMoreMatches;
  else if (wasFiltering) workMore.open = manuallyExpanded;
  updateProjectCount();
  if (writeUrl) {
    const url = new URL(location.href);
    const values = [['discipline',active === 'all' ? '' : active], ...archiveControls.map(control=>[control.dataset.archiveFilter,control.value])];
    for (const [name,value] of values) {
      if (value) url.searchParams.set(name,value);
      else url.searchParams.delete(name);
    }
    if (url.href !== location.href) history.pushState(null, '', url);
  }
}
function restoreFilter() {
  const params = new URLSearchParams(location.search);
  const requested = params.get('discipline');
  const aliases = {engineering:'engineer',bi:'analyse',science:'predict',forecast:'predict',ai:'automate',automation:'automate',consulting:'discover'};
  for (const control of archiveControls) {
    const value = params.get(control.dataset.archiveFilter) ?? '';
    control.value = [...control.options].some(option=>option.value===value) ? value : '';
  }
  setFilter(aliases[requested] ?? requested);
}
if (filters.length) {
  workMore.addEventListener('toggle', () => {
    if (!filtering) manuallyExpanded = workMore.open;
    updateProjectCount();
  });
  restoreFilter();
  addEventListener('popstate', restoreFilter);
  for (const filter of filters) filter.addEventListener('click', () => setFilter(filter.dataset.filter, true));
  for (const control of archiveControls) control.addEventListener('change', () => {
    setFilter(filters.find(button=>button.getAttribute('aria-pressed')==='true').dataset.filter, true);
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

const previousContact = document.querySelector('[data-contact-redirect]');
if (previousContact) {
  const target = new URL(previousContact.dataset.contactRedirect, location.href);
  target.search = location.search;
  if (!target.hash) target.hash = location.hash;
  location.replace(target);
}

const writeBack = document.querySelector('[data-write-back]');
if (writeBack) {
  const stepLabels = [...writeBack.querySelectorAll('.write-back-steps li')];
  const counts = [...writeBack.querySelectorAll('[data-deal-count]')];
  const bars = [...writeBack.querySelectorAll('[data-deal-bar]')];
  const starting = counts.map(count => Number(count.textContent));
  const deal = writeBack.querySelector('[data-deal-stage]');
  const saved = writeBack.querySelector('[data-write-back-state]');
  const status = writeBack.querySelector('[data-demo-status]');
  const next = writeBack.querySelector('[data-demo-next]');
  const reset = writeBack.querySelector('[data-demo-reset]');
  const prompts = [
    status.textContent,
    'This sample deal has been at Proposal for 21 days. Move it to Negotiation.',
    'The Fabric write-back is simulated. The deal changed in the app. Refresh Power BI to see the new counts.',
    'The report now shows one fewer deal in Proposal and one more in Negotiation.'
  ];
  const labels = ['Review stuck deal','Move to Negotiation','Refresh report','Report updated'];
  let phase = 0;
  function update() {
    stepLabels.forEach((label,index) => {
      if (index === Math.min(phase, 2)) label.setAttribute('aria-current','step');
      else label.removeAttribute('aria-current');
    });
    const moved = phase >= 2;
    deal.textContent = moved ? 'Negotiation, just now' : '21 days at Proposal';
    saved.textContent = moved ? 'Simulated Fabric write-back saved.' : 'Waiting for a change.';
    const changes = phase === 3 ? [0,0,-1,1] : [0,0,0,0];
    counts.forEach((count,index) => {
      const total = starting[index] + changes[index];
      count.textContent = total;
      bars[index].style.width = Math.round(total / 18 * 100) + '%';
    });
    status.textContent = prompts[phase];
    next.textContent = labels[phase];
    next.disabled = phase === 3;
  }
  next.addEventListener('click', () => {
    phase++;
    update();
    if (next.disabled) reset.focus();
  });
  reset.addEventListener('click', () => {
    phase = 0;
    update();
    next.focus();
  });
  writeBack.querySelector('[data-demo-actions]').hidden = false;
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

const legacySections = document.querySelector('[data-moved-sections]');
if (legacySections) {
  const moved = JSON.parse(legacySections.dataset.movedSections);
  function redirectLegacySection() {
    const anchor = location.hash.slice(1);
    if (Object.hasOwn(moved,anchor)) location.replace(moved[anchor]);
  }
  redirectLegacySection();
  addEventListener('hashchange',redirectLegacySection);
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
