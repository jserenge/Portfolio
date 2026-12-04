
import {escapeHtml as h} from './markup.mjs';

const workPath = (helpers, slug) => helpers.link('work/' + slug + '/');

export function renderEvidence(helpers, evidence) {
  return '<figure class="project-shot"><img src="' + helpers.link(evidence.path) +
    '" width="960" height="540" loading="lazy" decoding="async" alt="' + h(evidence.alt) +
    '"><figcaption>' + h(evidence.caption) + '</figcaption></figure>';
}

export function renderCredibility(helpers, experience) {
  return '<aside class="credibility" aria-label="Previous client experience"><div class="shell credibility-inner">' +
    '<div>' + helpers.label('Through Dataposit') + '<a class="text-link" href="#clients">Previous client experience</a></div><ul>' +
    experience.organizations.map(name => '<li>' + h(name) + '</li>').join('') + '</ul></div></aside>';
}

export function renderSolutions(helpers, commercial, projects, full = false) {
  const {link,inline,action} = helpers;
  const cards = commercial.solutions.map(solution => {
    const caseLinks = solution.projects.map(slug => inline(projects.get(slug).title,workPath(helpers,slug))).join('');
    const contact = link('lets-talk/') + '?path=discovery&amp;solution=' + encodeURIComponent(solution.id);
    return '<article class="solution-card" id="' + h(solution.id) + '"><h' + (full ? '2' : '3') + '>' + h(solution.title) +
      '</h' + (full ? '2' : '3') + '><p class="solution-lead">' + h(solution.challenge) + '</p>' +
      '<p>' + h(solution.audience) + '</p><ul>' + solution.deliverables.map(item => '<li>' + h(item) + '</li>').join('') +
      '</ul>' + (full ? '<p>' + h(solution.value) + '</p><div class="solution-proof"><h3>Relevant work</h3>' + caseLinks +
        '</div><div class="actions">' + action('Discuss this solution',contact,true) + '</div>' :
        '<div class="actions">' + inline('Explore this solution',link('solutions/') + '#' + solution.id) + '</div>') + '</article>';
  }).join('');
  return '<section id="solutions" class="section services"><div class="shell">' +
    (full ? '<div class="commercial-heading"><h1>Solutions for your data problem.</h1><p>Start with the decision your team needs to make. Choose a focused reporting, data platform, modelling or automation project, with support agreed around the work.</p></div>' :
      '<div class="commercial-heading"><h2>What Lola Analytics delivers.</h2><p>Connect your systems, see the numbers that drive decisions and put them to work.</p></div>') +
    '<div class="solution-grid">' + cards + '</div></div></section>';
}

export function renderProblems(helpers, problems) {
  return '<section class="section soft" id="business-problems"><div class="shell commercial-split"><div>' +
    helpers.sectionTitle('Business problems', 'Where is your data getting in the way?') + '</div><dl class="problem-list">' +
    problems.map(([title,description]) => '<div><dt>' + h(title) + '</dt><dd>' + h(description) + '</dd></div>').join('') +
    '</dl></div></section>';
}

export function renderFeatured(helpers, slugs, projects, flow, groups) {
  return '<section class="section" id="featured-work"><div class="shell"><div class="commercial-heading"><h2>Work that shows what’s possible.</h2>' +
    '<p>Delivered work, prior-role experience and documented approaches across reporting, data platforms, machine learning and automation.</p></div>' +
    slugs.map(slug => {
      const project = projects.get(slug);
      const type = groups.stage[project.catalogue.engagement];
      return '<article class="feature-case"><div class="feature-copy">' + helpers.label(type) + '<h3><a href="' + workPath(helpers,slug) + '">' +
        h(project.title) + '</a></h3><p>' + h(project.summary) + '</p><p>' + h(project.application ?? project.deliverables) +
        '</p>' + helpers.inline('Read the case study',workPath(helpers,slug)) + '</div><div class="feature-visual">' +
        (project.preview ? renderEvidence(helpers,project.preview) : flow(project.steps,'How the work fits together')) + '</div></article>';
    }).join('') + '<div class="actions">' + helpers.action('Explore the full project archive',helpers.link('work/'),true) +
    '</div></div></section>';
}

export function renderFounderAndDifferences(helpers, commercial, contact, projects) {
  const {link,inline} = helpers;
  return '<section class="section soft" id="about"><div class="shell commercial-split"><div class="founder-story">' +
    '<h2>Why Lola Analytics?</h2><p class="founder-origin">' + h(commercial.brand.story) + '</p>' +
    '<p>I’m <strong>' + h(contact.name) + '</strong>, the founder and analytics solutions engineer behind Lola Analytics. I work directly with clients from the first discussion through delivery and handover.</p>' +
    '<div class="actions">' + inline('Career journey',link('career/')) + inline('Archived CV',link(contact.cv)) +
    '</div></div><div class="difference-list">' + commercial.differentiators.map(([title,copy,slug]) =>
      '<article><h3>' + h(title) + '</h3><p>' + h(copy) + '</p>' +
      inline(projects.get(slug).title,workPath(helpers,slug)) + '</article>').join('') + '</div></div></section>';
}

export function renderEngagement(helpers, stages) {
  return '<section class="section engagement-section" id="engagement"><div class="shell"><div class="commercial-heading">' +
    '<h2>From business question to handover.</h2></div><ol class="engagement commercial-engagement">' + stages.map(([name,copy]) =>
      '<li><h3>' + h(name) + '</h3><p>' + h(copy) + '</p></li>').join('') + '</ol><div class="actions">' +
    helpers.action('Start a discovery conversation',helpers.link('lets-talk/') + '?path=discovery',true) + '</div></div></section>';
}

export function renderCalculator(helpers) {
  const field = (name,title,min,max,step,value) => '<label><span>' + h(title) + '</span><input type="number" name="' + name +
    '" min="' + min + '" max="' + max + '" step="' + step + '"' + (value === null ? ' placeholder="Optional"' :
      ' value="' + value + '" required') + '></label>';
  return '<section class="section soft" id="value-calculator"><div class="shell commercial-split"><div class="calculator-intro">' +
    '<h2>What is manual reporting costing your team?</h2><p>Change the assumptions to estimate the staff time you could recover through automation. The example uses 52 weeks and values time at the hourly cost you enter.</p>' +
    '<p>Figures illustrate labour capacity. Cash savings depend on how your business uses the time recovered.</p>' +
    '<div class="actions">' + helpers.action('Discuss your numbers',helpers.link('lets-talk/') + '?path=discovery',true) + '</div></div>' +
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
    '<p data-estimate-error hidden>Enter values within the permitted ranges for an estimate.</p></div></form></div></section>';
}

export function renderFaqPreview(helpers, faq) {
  const questions = faq.filter(item => /existing infrastructure|much does|after project delivery/i.test(item.question));
  return '<section class="section" id="faq-preview"><div class="shell commercial-split"><div><h2>Questions before we start.</h2>' +
    '<p>How the work is scoped, what it can run on, and what happens at handover.</p><div class="actions">' +
    helpers.inline('View all frequently asked questions',helpers.link('faq/')) + '</div></div><div class="questions">' +
    questions.map(({question,answer})=>'<details><summary>'+h(question)+'<span aria-hidden="true"></span></summary><p>'+h(answer)+'</p></details>').join('') +
    '</div></div></section>';
}
