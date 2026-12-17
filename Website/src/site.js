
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

function markNavigation() {
  const links = [...nav.querySelectorAll('a')];
  for (const anchor of links) {
    if (anchor.pathname === location.pathname ||
      (anchor.dataset.nav === 'work' && location.pathname.startsWith(anchor.pathname))) anchor.setAttribute('aria-current', 'page');
    else anchor.removeAttribute('aria-current');
  }
}
markNavigation();
addEventListener('hashchange', markNavigation);

const scrollSpy = document.querySelector('[data-scroll-spy]');
if (scrollSpy && 'IntersectionObserver' in window) {
  const targets = [...scrollSpy.querySelectorAll('[data-spy-link]')]
    .map(link => document.getElementById(decodeURIComponent(link.hash.slice(1))))
    .filter(Boolean);
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) =>
      a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (!visible) return;
    for (const link of scrollSpy.querySelectorAll('[data-spy-link]')) {
      if (link.hash === '#' + visible.target.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }, {rootMargin:'-140px 0px -65% 0px',threshold:0});
  targets.forEach(target => observer.observe(target));
}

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

const gallery = document.querySelector('[data-work-gallery]');
if (gallery) {
  const filters = [...gallery.querySelectorAll('[data-work-filter]')];
  const cards = [...gallery.querySelectorAll('[data-work-card]')];
  const count = gallery.querySelector('[data-work-count]');
  const empty = gallery.querySelector('[data-work-empty]');
  const categories = new Set(filters.map(button => button.dataset.workFilter));
  function setWorkFilter(key, writeUrl = false) {
    const active = categories.has(key) ? key : 'all';
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.workFilter === active));
    let visible = 0;
    for (const card of cards) {
      card.hidden = active !== 'all' && !card.dataset.categories.split(' ').includes(active);
      visible += Number(!card.hidden);
    }
    count.textContent = visible + (visible === 1 ? ' project shown' : ' projects shown');
    empty.hidden = visible !== 0;
    if (writeUrl) {
      const url = new URL(location.href);
      url.hash = active === 'all' ? '' : active;
      if (url.href !== location.href) history.pushState(null, '', url);
    }
  }
  function restoreWorkFilter() {
    setWorkFilter(location.hash.slice(1));
  }
  restoreWorkFilter();
  addEventListener('hashchange',restoreWorkFilter);
  addEventListener('popstate',restoreWorkFilter);
  filters.forEach(button => button.addEventListener('click',() => setWorkFilter(button.dataset.workFilter,true)));

  const workItems = JSON.parse(gallery.querySelector('[data-work-items]').textContent);
  const workById = new Map(workItems.map(item => [item.id,item]));
  const cardImages = new Map([...gallery.querySelectorAll('[data-work-open]')].map(button =>
    [button.dataset.workOpen,button.querySelector('img').currentSrc || button.querySelector('img').src]));
  const dialog = document.querySelector('[data-work-dialog]');
  if (dialog) {
    const image = dialog.querySelector('[data-dialog-image]');
    const title = dialog.querySelector('[data-dialog-title]');
    const status = dialog.querySelector('[data-dialog-status]');
    const question = dialog.querySelector('[data-dialog-question]');
    const outcome = dialog.querySelector('[data-dialog-outcome]');
    const note = dialog.querySelector('[data-dialog-note]');
    const tools = dialog.querySelector('[data-dialog-tools]');
    const caseLink = dialog.querySelector('[data-dialog-case]');
    const loadReport = dialog.querySelector('[data-load-report]');
    const embed = dialog.querySelector('[data-work-embed]');
    const fallback = dialog.querySelector('[data-embed-fallback]');
    const embedStatus = dialog.querySelector('[data-embed-status]');
    const brandLink = document.querySelector('.site-header .brand');
    let activeItem;

    function closeDialog() {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
    function openWork(id) {
      activeItem = workById.get(id);
      if (!activeItem) return;
      image.src = cardImages.get(id);
      image.alt = activeItem.thumbAlt;
      title.textContent = activeItem.title;
      status.textContent = {live:'Live report',preview:'Synthetic preview','case-study':'Case study'}[activeItem.status];
      question.textContent = activeItem.question;
      outcome.textContent = activeItem.outcome ?? '';
      outcome.hidden = !activeItem.outcome;
      note.textContent = activeItem.dataNote;
      tools.replaceChildren(...activeItem.tools.map(tool => {
        const item = document.createElement('li');
        item.textContent = tool;
        return item;
      }));
      caseLink.hidden = !activeItem.caseStudyUrl;
      if (activeItem.caseStudyUrl) caseLink.href = new URL(activeItem.caseStudyUrl,brandLink.href).href;
      loadReport.hidden = !activeItem.embedUrl;
      embed.hidden = !activeItem.embedUrl;
      embed.querySelector('iframe')?.remove();
      fallback.hidden = false;
      fallback.src = cardImages.get(id);
      fallback.alt = activeItem.thumbAlt;
      embedStatus.textContent = 'Interactive report not loaded.';
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open','');
    }
    gallery.addEventListener('click',event => {
      const button = event.target.closest('[data-work-open]');
      if (button) openWork(button.dataset.workOpen);
    });
    dialog.querySelector('[data-dialog-close]').addEventListener('click',closeDialog);
    dialog.addEventListener('click',event => { if (event.target === dialog) closeDialog(); });
    loadReport.addEventListener('click',() => {
      if (!activeItem?.embedUrl || embed.querySelector('iframe')) return;
      const frame = document.createElement('iframe');
      frame.src = activeItem.embedUrl;
      frame.title = activeItem.title + ' interactive report';
      frame.loading = 'lazy';
      frame.referrerPolicy = 'no-referrer';
      frame.allowFullscreen = true;
      frame.addEventListener('load',() => { fallback.hidden = true; embedStatus.textContent = 'Interactive report loaded.'; },{once:true});
      frame.addEventListener('error',() => { embedStatus.textContent = 'The report could not be loaded. The preview image remains available.'; },{once:true});
      embedStatus.textContent = 'Loading interactive report…';
      embed.append(frame);
    });
  }
}

for (const chart of document.querySelectorAll('[data-mini-chart-status]')) {
  const status = chart;
  const container = status.parentElement;
  const defaultMessage = status.textContent;
  for (const point of container.querySelectorAll('[data-mini-tooltip]')) {
    const show = () => { status.textContent = point.dataset.miniTooltip; };
    const reset = () => { status.textContent = defaultMessage; };
    point.addEventListener('pointerenter',show);
    point.addEventListener('pointerleave',reset);
    point.addEventListener('focus',show);
    point.addEventListener('blur',reset);
  }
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
  const formula = calculator.querySelector('[data-calculation-formula]');
  function calculate() {
    const valid = [...calculator.querySelectorAll('input')].every(input=>input.validity.valid);
    error.hidden = valid;
    for (const entry of Object.values(output)) entry.closest('p').hidden = !valid;
    formula.hidden = !valid;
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
    formula.textContent = `Runs/week (${cycles.value}) × hours/run (${hours.value}) × 52 × hourly cost (${currencyFormat.format(rate.valueAsNumber)}) × recoverable share (${recovery.value}%) = ${output.value.value} estimated annual labour value.` +
      (net.hidden ? '' : ` First-year value after implementation (${currencyFormat.format(implementation.valueAsNumber)}): ${output.net.value}.`);
  }
  calculator.addEventListener('submit',event=>event.preventDefault());
  calculator.addEventListener('input',calculate);
  calculator.addEventListener('change',calculate);
  calculate();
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
