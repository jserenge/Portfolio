
import {escapeHtml as h} from './markup.mjs';

const workPath = (helpers, slug) => helpers.link('work/' + slug + '/');

export function renderCredibility(helpers, experience) {
  return '<aside id="clients" class="credibility" aria-label="Previous client experience"><div class="credibility-inner">' +
    '<div>' + helpers.label('Through Dataposit') + '<strong>Previous client experience</strong></div><div class="credibility-detail"><ul>' +
    experience.organizations.map(name => {
      const logo = experience.logos?.[name];
      if (!logo) return '<li>' + h(name) + '</li>';
      return '<li class="client-logo" style="--client-logo-width:' + logo.displayWidth + 'px;--client-logo-mobile-width:' + (logo.mobileWidth ?? logo.displayWidth) + 'px"><img src="' +
        helpers.link('media/clients/' + logo.file) + '" width="' + logo.width + '" height="' + logo.height +
        '" alt="' + h(logo.alt ?? name) + '" loading="lazy" decoding="async">' +
        (logo.caption ? '<span>' + h(logo.caption) + '</span>' : '') + '</li>';
    }).join('') + '</ul><p>' + h(experience.summary) +
    '</p></div></div></aside>';
}

export function renderSolutions(helpers, commercial, projects, full = false) {
  const {link,inline,discovery} = helpers;
  const cards = commercial.solutions.map(solution => {
    const caseLinks = solution.projects.map(slug => inline(projects.get(slug).title,workPath(helpers,slug))).join('');
    const contact = link('lets-talk/') + '?path=discovery&amp;solution=' + encodeURIComponent(solution.id);
    return '<article class="solution-card" id="' + h(solution.id) + '"><h' + (full ? '2' : '3') +
      (solution.id === 'machine-learning' ? ' id="customer"' : '') + '>' + h(solution.title) +
      '</h' + (full ? '2' : '3') + '><p class="solution-lead">' + h(solution.challenge) + '</p>' +
      '<p class="solution-build"><strong>What I build</strong> ' + h(solution.build) + '</p>' +
      (full ? '<p>' + h(solution.audience) + '</p><ul>' + solution.deliverables.map(item => '<li>' + h(item) + '</li>').join('') +
        '</ul><p>' + h(solution.value) + '</p><div class="solution-proof"><h3>Relevant work</h3>' + caseLinks +
        '</div><div class="actions">' + discovery(contact) + '</div>' :
        '<div class="actions">' + inline('Explore this solution',link('solutions/') + '#' + solution.id) + '</div>') + '</article>';
  }).join('');
  const support = full ?
    '<div class="solution-support" id="support"><h2>Ongoing support</h2><p>Arrange monitoring, maintenance, documentation and training around the system your team uses.</p>' +
    discovery(link('lets-talk/') + '?path=discovery&amp;solution=support') + '</div>' :
    '<p class="solution-support" id="support">Ongoing monitoring, maintenance and training can be agreed with any project.</p>';
  return '<section id="solutions" class="section services"><div class="shell">' +
    (full ? '<div class="commercial-heading"><h1>What I deliver.</h1><p>Start with the outcome your team needs. The scope and choice of enterprise, open-source or hybrid tools depend on your data, team and budget.</p></div>' :
      '<div class="commercial-heading"><h2>What I deliver.</h2></div>') +
    '<div class="solution-grid">' + cards + '</div>' + support + '</div></section>';
}

export function renderProblems(helpers, problems) {
  return '<section class="section soft" id="business-problems"><div class="shell commercial-split"><div>' +
    helpers.sectionTitle('Business problems', 'Where is your data getting in the way?') + '</div><dl class="problem-list">' +
    problems.map(([title,description], index) => {
      const destinations = ['platforms','reporting','machine-learning','about'];
      const labels = ['Unified data','Automated reporting','Predictive analytics','Ownership'];
      return '<div><dt>' + h(title) + '</dt><dd>' + h(description) + '<div class="problem-action">' +
        helpers.inline(labels[index], '#' + destinations[index]) + '</div></dd></div>';
    }).join('') +
    '</dl></div></section>';
}

export function renderDemoAction({link, inline}, demo) {
  if (!demo) return '';
  const destination = demo.path ? link(demo.path) : h(demo.url ?? demo.embed.url);
  const source = demo.kind === 'synthetic' ? 'Uses synthetic data.' : 'Demonstrates the original implementation.';
  return '<div class="demo-evidence">' + inline(demo.embed ? 'Open full report' : 'Launch interactive demo',destination) +
    '<p>' + h([source,demo.note].filter(Boolean).join(' ')) + '</p></div>';
}

export function renderFounderAndDifferences(helpers, commercial, contact, projects) {
  const {link,inline} = helpers;
  return '<section class="section" id="about"><div class="shell about-layout"><div class="founder-story commercial-split">' +
    '<h2>Enterprise thinking. Direct accountability.</h2><div>' +
    '<p class="founder-origin">You work directly with me, <strong>' + h(commercial.brand.name) + '</strong>, from the first discussion through delivery and handover.</p>' +
    '<div class="actions">' + inline('Career journey',link('career/')) + '<a class="text-link" href="' + link(contact.cv) + '" download>Download CV</a>' +
    '</div></div></div><div class="difference-list">' + commercial.differentiators.map(([title,copy,slug]) =>
      '<article><h3>' + h(title) + '</h3><p>' + h(copy) + '</p>' +
      '<div class="difference-evidence"><span>Related example</span>' + inline(projects.get(slug).title,workPath(helpers,slug)) + '</div></article>').join('') + '</div></div></section>';
}

export function renderEngagement(helpers, {engagementModels, engagement}) {
  return '<section class="engagement-section" id="engagement"><h2>Ways to work with me.</h2><ul class="engagement engagement-models">' + engagementModels.map(([name,copy]) =>
    '<li><h3>' + h(name) + '</h3><p>' + h(copy) + '</p></li>').join('') + '</ul>' +
    '<h3 class="delivery-heading">From scope to handover</h3><ol class="engagement commercial-engagement">' + engagement.map(([name,copy]) =>
      '<li><h4>' + h(name) + '</h4><p>' + h(copy) + '</p></li>').join('') + '</ol><div class="actions">' +
    helpers.inline('Questions about scope and ownership',helpers.link('faq/')) + '</div></section>';
}

export function renderCalculator(helpers) {
  const field = (name,title,min,max,step,value) => '<label><span>' + h(title) + '</span><input type="number" name="' + name +
    '" min="' + min + '" max="' + max + '" step="' + step + '"' + (value === null ? ' placeholder="Optional"' :
      ' value="' + value + '" required') + '></label>';
  return '<section id="value-calculator"><div class="calculator-intro">' +
    '<h2>What is manual reporting costing your team?</h2><p>Change the assumptions to estimate the staff time you could recover through automation. The example uses 52 weeks and values time at the hourly cost you enter.</p>' +
    '</div>' +
    '<form class="calculator" data-calculator><div class="calculator-fields"><label><span>Currency</span><select name="currency">' +
    ['KES','USD','EUR','GBP','ZAR'].map(code => '<option>' + code + '</option>').join('') + '</select></label>' +
    field('cycles','Report runs per week',0,1000,1,5) + field('hours','Staff hours per run',0,1000,.25,2) +
    field('rate','Labour cost per hour',0,1000000,.01,1000) + field('recovery','Recoverable time (%)',0,100,1,60) +
    field('implementation','One-time implementation cost',0,1000000000,.01,null) + '</div>' +
    '<div class="calculator-results" role="status" aria-live="polite">' +
    '<p><span>Current annual labour cost</span><output data-result="current">KES 520,000</output></p>' +
    '<p><span>Annual staff time recovered</span><output data-result="hours">312 hours</output></p>' +
    '<p><span>Estimated annual labour value</span><output data-result="value">KES 312,000</output></p>' +
    '<p data-net hidden><span>First-year value less implementation</span><output data-result="net"></output></p>' +
    '<p data-estimate-error hidden>Enter values within the permitted ranges for an estimate.</p></div></form>' +
    '<div class="calculator-note"><p>Figures illustrate labour capacity. Cash savings depend on how your business uses the time recovered.</p>' +
    helpers.discovery(helpers.link('lets-talk/') + '?path=discovery') + '</div></section>';
}

export function renderFaqPreview(helpers, faq) {
  const questions = faq.filter(item => /existing infrastructure|much does|who owns/i.test(item.question));
  return '<section id="faq-preview" class="lower-faq"><div class="lower-faq-intro"><h2>Questions before we start.</h2>' +
    '<p>How the work is scoped, what it can run on, and what happens at handover.</p><div class="actions">' +
    helpers.inline('View all frequently asked questions',helpers.link('faq/')) + '</div></div><div class="questions">' +
    questions.map(({question,answer})=>'<details><summary>'+h(question)+'<span aria-hidden="true"></span></summary><p>'+h(answer)+'</p></details>').join('') +
    '</div></section>';
}
