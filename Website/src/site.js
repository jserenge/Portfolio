
const header = document.querySelector('.site-header');
const menu = document.querySelector('.menu-toggle');
const panel = document.querySelector('#nav-panel');
const nav = document.querySelector('#primary-nav');
const closeMenu = panel.querySelector('.menu-close');
const scrim = header.querySelector('[data-menu-dismiss]');
const mobile = matchMedia('(max-width: 960px)');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const hoverPointer = matchMedia('(hover: hover) and (pointer: fine)');
const navGroups = [...nav.querySelectorAll('[data-nav-group]')];
const background = [document.querySelector('main'),document.querySelector('.site-footer'),
  header.querySelector('.brand'),header.querySelector('.header-actions'),document.querySelector('.skip')];
header.classList.add('js-nav');
menu.hidden = false;

function closeNavGroups(except = null) {
  for (const group of navGroups) if (group !== except) group.open = false;
}
function toggleMenu(open, restoreFocus = true) {
  const wasOpen = panel.hasAttribute('data-open');
  open = open && mobile.matches;
  panel.toggleAttribute('data-open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  panel.inert = mobile.matches && !open;
  scrim.hidden = !open;
  document.body.toggleAttribute('data-menu-open',open);
  for(const element of background) if(element) element.inert=open;
  if(open){
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-modal','true');
    panel.setAttribute('aria-label','Website navigation');
    function focusClose() {
      if(!panel.hasAttribute('data-open') || panel.contains(document.activeElement))return;
      closeMenu.focus({preventScroll:true});
    }
    focusClose();
    requestAnimationFrame(focusClose);
    setTimeout(focusClose,260);
  }else{
    panel.removeAttribute('role');panel.removeAttribute('aria-modal');panel.removeAttribute('aria-label');
    closeNavGroups();
    if(wasOpen && restoreFocus && mobile.matches)menu.focus();
  }
}
menu.addEventListener('click',()=>toggleMenu(!panel.hasAttribute('data-open')));
closeMenu.addEventListener('click',()=>toggleMenu(false));
scrim.addEventListener('click',()=>toggleMenu(false));
for(const group of navGroups){
  const summary=group.querySelector('summary');
  let hoverTimer;
  summary.setAttribute('aria-expanded',String(group.open));
  summary.addEventListener('click',()=>requestAnimationFrame(()=>summary.setAttribute('aria-expanded',String(group.open))));
  group.addEventListener('toggle',()=>{
    summary.setAttribute('aria-expanded',String(group.open));
    if(group.open)closeNavGroups(group);
  });
  group.addEventListener('pointerenter',()=>{
    if(hoverPointer.matches&&!mobile.matches){clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>{group.open=true},120)}
  });
  group.addEventListener('pointerleave',()=>{
    clearTimeout(hoverTimer);
    if(hoverPointer.matches&&!mobile.matches&&!group.contains(document.activeElement))group.open=false;
  });
}
nav.addEventListener('click',event=>{
  const anchor=event.target.closest('a');
  if(!anchor)return;
  if(mobile.matches&&panel.hasAttribute('data-open'))toggleMenu(false,false);
  else closeNavGroups();
});
document.addEventListener('keydown',event=>{
  if(panel.hasAttribute('data-open')){
    if(event.key==='Escape'){event.preventDefault();toggleMenu(false);return}
    if(event.key==='Tab'){
      const available=[...panel.querySelectorAll('button,a[href],summary')].filter(el=>el.getClientRects().length&&!el.closest('[hidden]'));
      const first=available[0],last=available.at(-1);
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}
    }
  }else if(event.key==='Escape'){
    const open=navGroups.find(group=>group.open);
    if(open){open.open=false;open.querySelector('summary').focus()}
  }
});
document.addEventListener('pointerdown',event=>{
  if(!nav.contains(event.target)&&!panel.hasAttribute('data-open'))closeNavGroups();
});
mobile.addEventListener('change',()=>toggleMenu(false,false));
toggleMenu(false,false);

function markNavigation() {
  const links = [...nav.querySelectorAll('a')];
  const section = links.find(anchor=>anchor.hash && anchor.hash===location.hash && anchor.pathname===location.pathname);
  for (const anchor of links) {
    if(anchor===section)anchor.setAttribute('aria-current','location');
    else if(!section&&!anchor.hash&&(anchor.pathname===location.pathname||(anchor.dataset.nav==='work'&&location.pathname.startsWith(anchor.pathname))))anchor.setAttribute('aria-current','page');
    else anchor.removeAttribute('aria-current');
  }
  for(const group of navGroups)group.toggleAttribute('data-active',Boolean(group.querySelector('a[aria-current]')));
}
markNavigation();
addEventListener('hashchange',markNavigation);
let scrollFrame=0;
function updateScroll(){
  scrollFrame=0;
  header.toggleAttribute('data-condensed',scrollY>112);
  const range=document.documentElement.scrollHeight-innerHeight;
  header.style.setProperty('--page-progress',range>innerHeight?Math.min(1,Math.max(0,scrollY/range)):0);
}
addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll)},{passive:true});
addEventListener('resize',()=>{if(scrollY&&!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll)},{passive:true});
if(scrollY)scrollFrame=requestAnimationFrame(updateScroll);

// Native cross-document snapshots preserve link semantics, history and downloads.
function transitionType(event,activation){
  if(!event.viewTransition)return;
  if(reduceMotion.matches){event.viewTransition.skipTransition();return}
  const url=activation?.entry?.url??location.href;
  const from=activation?.from?.url??location.href;
  const casePath=value=>/\/work\/[^/]+\/?$/.test(new URL(value).pathname);
  if(casePath(url)||casePath(from))event.viewTransition.types?.add('project');
}
addEventListener('pageswap',event=>transitionType(event,event.activation));
addEventListener('pagereveal',event=>transitionType(event,window.navigation?.activation));

if(!reduceMotion.matches && window.IntersectionObserver){
  const initiallyOutside=new WeakSet();
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)initiallyOutside.add(entry.target);
      else {
        if(initiallyOutside.has(entry.target))entry.target.toggleAttribute('data-revealed',true);
        reveal.unobserve(entry.target);
      }
    }
  },{threshold:.16});
  for(const element of document.querySelectorAll('.solution-card,.featured-explorer'))reveal.observe(element);
}
if(hoverPointer.matches&&!reduceMotion.matches){
  let spotlightFrame=0,point,activeCard;
  document.addEventListener('pointermove',event=>{
    const card=event.target.closest('.project-index-row,.featured-option');
    if(!card)return;
    activeCard=card;point={x:event.clientX,y:event.clientY};
    if(!spotlightFrame)spotlightFrame=requestAnimationFrame(()=>{
      spotlightFrame=0;const box=activeCard.getBoundingClientRect();
      activeCard.style.setProperty('--spot-x',point.x-box.left+'px');
      activeCard.style.setProperty('--spot-y',point.y-box.top+'px');
    });
  },{passive:true});
}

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
  for (const button of filters) {
    button.setAttribute('aria-pressed', String(button === filter));
    if (button.dataset.filter === 'discover') button.hidden = button !== filter;
  }
  let visible = 0;
  for (const project of projects) {
    const wasHidden=project.hidden;
    const disciplineMatches = active === 'all' || project.dataset.categories.split(' ').includes(active);
    const archiveMatches = archiveControls.every(control => !control.value ||
      project.dataset[control.dataset.archiveFilter].split(' ').includes(control.value));
    const hidden=!(disciplineMatches && archiveMatches);
    if(project.hidden!==hidden)project.hidden=hidden;
    visible += Number(!project.hidden);
    if(wasHidden&&!project.hidden&&writeUrl&&!reduceMotion.matches)project.animate([{opacity:.55},{opacity:1}],{duration:180});
  }
  noResults.hidden = visible !== 0;
  for (const section of projectSections) section.hidden = !section.querySelector('[data-project]:not([hidden])');
  if(scrollY&&!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll);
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
  if(location.search||location.hash)restoreFilter();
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
  const panels = tabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));
  let measuredWidth = 0;
  function measurePanels() {
    const width=tabset.clientWidth;
    if(width===measuredWidth)return;
    measuredWidth=width;
    for(const panel of panels)panel.style.minHeight='';
    if(innerWidth<=800||!width)return;
    const fragment=document.createDocumentFragment();
    const probes=panels.map(panel=>{
      const probe=panel.cloneNode(true);probe.removeAttribute('id');probe.hidden=false;probe.setAttribute('aria-hidden','true');
      Object.assign(probe.style,{position:'absolute',inset:'0 auto auto 0',visibility:'hidden',pointerEvents:'none',width:width+'px',minHeight:'0'});
      fragment.append(probe);return probe;
    });
    tabset.append(fragment);
    const height=Math.max(...probes.map(probe=>probe.offsetHeight));
    probes.forEach(probe=>probe.remove());
    for(const panel of panels)panel.style.minHeight=height+'px';
  }
  if(window.ResizeObserver)new ResizeObserver(measurePanels).observe(tabset);
  document.fonts.ready.then(()=>{measuredWidth=0;measurePanels()});
  function activateTab(index, focus = false) {
    tabs.forEach((tab, position) => {
      const selected = index === position;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
    });
    const panel=document.getElementById(tabs[index].getAttribute('aria-controls'));
    if(!reduceMotion.matches)panel.animate([{opacity:.7,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:180});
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

for(const details of document.querySelectorAll('.gallery-preview-toggle')){
  details.addEventListener('toggle',()=>{
    if(!details.open)return;
    const template=details.querySelector('[data-evidence-preview]');
    if(template)template.replaceWith(template.content.cloneNode(true));
  });
}
function mountProjectEmbeds(root) {
 for(const embed of root.querySelectorAll('[data-project-embed]')){
  const toggle=embed.querySelector('[data-embed-toggle]');
  const fallback=embed.querySelector('[data-embed-fallback]');
  const status=embed.querySelector('[data-embed-status]');
  let media;
  toggle.addEventListener('click',()=>{
    if(media){media.remove();media=undefined;fallback.hidden=false;toggle.textContent='Load interactive preview';status.textContent='Preview restored.';return}
    media=document.createElement('div');media.className='evidence-media';
    const frame=document.createElement('iframe');
    frame.title=embed.dataset.title;frame.loading='lazy';frame.referrerPolicy='no-referrer';
    frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups');
    frame.allowFullscreen=true;frame.src=embed.dataset.url;
    media.append(frame);fallback.after(media);fallback.hidden=true;
    toggle.textContent='Return to preview';status.textContent='If the embedded application is unavailable, open the full report or return to the preview.';
    frame.addEventListener('error',()=>{media?.remove();media=undefined;fallback.hidden=false;toggle.textContent='Load interactive preview';status.textContent='The embedded application could not be loaded.'},{once:true});
  });
 }
}
mountProjectEmbeds(document);

const explorer=document.querySelector('[data-feature-explorer]');
if(explorer){
  const options=[...explorer.querySelectorAll('[data-feature-select]')];
  const templates=new Map([...explorer.querySelectorAll('[data-feature-template]')].map(template=>[template.dataset.featureTemplate,template]));
  const panel=explorer.querySelector('[data-feature-panel]');
  const status=explorer.querySelector('[data-feature-status]');
  const picker=explorer.querySelector('[data-feature-picker]');
  picker.parentElement.hidden=false;
  explorer.classList.add('feature-enhanced');
  picker.addEventListener('change',()=>selectProject(options.findIndex(option=>option.dataset.featureSelect===picker.value)));
  let active=0;
  function selectProject(index,focus=false){
    if(index!==active){
      const option=options[index];
      panel.replaceChildren(templates.get(option.dataset.featureSelect).content.cloneNode(true));
      mountProjectEmbeds(panel);
      options.forEach((item,position)=>{
        const selected=position===index;
        item.setAttribute('aria-pressed',String(selected));
        if(selected)item.setAttribute('aria-current','true');else item.removeAttribute('aria-current');
      });
      active=index;
      picker.value=option.dataset.featureSelect;
      status.textContent=option.querySelector('strong').textContent+' preview selected.';
      if(!reduceMotion.matches)panel.animate([{opacity:.65},{opacity:1}],{duration:180});
    }
    if(focus)options[index].focus({preventScroll:true});
  }
  options.forEach((option,index)=>{
    option.setAttribute('role','button');
    option.setAttribute('aria-pressed',String(index===active));
    option.setAttribute('aria-controls',panel.id);
    option.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();selectProject(index);
    });
    option.addEventListener('keydown',event=>{
      const direction={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[event.key];
      if(event.key===' '){event.preventDefault();selectProject(index);return}
      if(!direction&&event.key!=='Home'&&event.key!=='End')return;
      event.preventDefault();
      const next=event.key==='Home'?0:event.key==='End'?options.length-1:(index+direction+options.length)%options.length;
      selectProject(next,true);
    });
  });
}

document.addEventListener('click', event => {
  const selected=event.target.closest('[data-chart-toggle]');
  const chart=selected?.closest('[data-chart]');
  if(!chart)return;
  for(const toggle of chart.querySelectorAll('[data-chart-toggle]')){
    const active=toggle===selected;
    toggle.setAttribute('aria-pressed',String(active));
    document.getElementById(toggle.getAttribute('aria-controls')).hidden=!active;
  }
});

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
  let scheduled=false;
  function schedule() {
    if(scheduled||cleanup||loading||!active)return;
    scheduled=true;
    const ready=Promise.all([document.fonts.ready,orbit.querySelector('#robot')?.decode().catch(()=>{})]);
    ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      scheduled=false;
      if('requestIdleCallback' in window)requestIdleCallback(setup,{timeout:700});
      else requestAnimationFrame(setup);
    })));
  }
  addEventListener('pageshow',()=>{active=true;schedule()});
  if(document.readyState==='complete')schedule();
  else addEventListener('load',schedule,{once:true});
}
