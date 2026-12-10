
import {escapeHtml as h} from './markup.mjs';
import {renderSyntheticReport} from './reports.mjs';

const workPath = (helpers, slug) => helpers.link('work/' + slug + '/');

export function renderEvidence(helpers, evidence) {
  return '<figure class="project-shot"><img src="' + helpers.link(evidence.path) +
    '" width="960" height="540" loading="lazy" decoding="async" alt="' + h(evidence.alt) +
    '"><figcaption>' + h(evidence.caption) + '</figcaption></figure>';
}

export function renderSolutions(helpers, commercial, projects) {
  const {link,inline,action} = helpers;
  const cards = commercial.solutions.map(solution => {
    const caseLinks = solution.projects.map(slug => inline(projects.get(slug).title,workPath(helpers,slug))).join('');
    const contact = link('contact/') + '?path=discovery&amp;solution=' + encodeURIComponent(solution.id);
    return '<article class="solution-card" id="' + h(solution.id) + '"><h2' +
      (solution.id === 'machine-learning' ? ' id="customer"' : '') + '>' + h(solution.title) +
      '</h2><p class="solution-lead">' + h(solution.challenge) + '</p>' +
      '<p class="solution-build"><strong>What I build</strong> ' + h(solution.build) + '</p>' +
      '<p>' + h(solution.audience) + '</p><ul>' + solution.deliverables.map(item => '<li>' + h(item) + '</li>').join('') +
        '</ul><p>' + h(solution.value) + '</p><div class="solution-proof"><h3>Relevant work</h3>' + caseLinks +
        '</div><div class="actions">' + action('Discuss this solution',contact,true) + '</div></article>';
  }).join('');
  const support = '<div class="solution-support" id="support"><h2>Ongoing support</h2><p>Arrange monitoring, maintenance, documentation and training around the system your team uses.</p>' +
    inline('Discuss ongoing support',link('contact/') + '?path=discovery&amp;solution=support') + '</div>';
  return '<section id="solutions" class="section services"><div class="shell">' +
    '<div class="commercial-heading"><h1>What I deliver.</h1><p>Start with the outcome your team needs. The scope and choice of enterprise, open-source or hybrid tools depend on your data, team and budget.</p></div>' +
    '<nav class="actions solution-resources" aria-label="Explore technical solutions">' +
    inline('Applied ML',link('applied-ml/')) + inline('AI',link('ai/')) + inline('Method',link('method/')) + '</nav>' +
    '<div class="solution-grid">' + cards + '</div>' + support + '</div></section>';
}

export function renderSolutionsMatrix(helpers, commercial, projects) {
  const rows = commercial.solutions.map((solution, index) => {
    const [problem, consequence] = commercial.problems[index];
    const proof = projects.get(solution.projects[0]);
    const caseLink = helpers.link('work/' + proof.slug + '/');
    const solutionLink = helpers.link('solutions/') + '#' + solution.id;
    return '<details><summary><span>' + h(problem) + '</span><span>' + h(solution.build) + '</span><span>' +
      h(proof.title) + '</span><span class="matrix-toggle" aria-hidden="true"></span></summary>' +
      '<div class="matrix-detail"><p>' + h(consequence) + '</p><p>' + h(solution.challenge) + '</p><div class="actions">' +
      helpers.inline('Read case study',caseLink) + helpers.inline('Explore this solution',solutionLink) +
      (solution.id === 'automation' ? helpers.inline('Try the write-back demo','#write-back-demo') : '') + '</div></div></details>';
  }).join('');
  return '<section class="section soft" id="solutions"><div class="shell"><div class="commercial-heading"><h2 id="business-problems">What I deliver</h2>' +
    '<p>Find the problem you need to solve and open a row to see how I approach it.</p></div><div class="solutions-matrix">' +
    '<div class="matrix-head" aria-hidden="true"><span>Problem</span><span>What I build</span><span>Proof</span></div>' + rows + '</div></div></section>';
}

export function renderProjectVisual(helpers, project, flow, fallbackTitle) {
  if (project.preview) return renderEvidence(helpers, project.preview);
  const report = renderSyntheticReport(project.slug);
  if (report) return report;
  const story = project.caseStudy;
  return flow(story?.visualSteps ?? project.steps, story?.visualTitle ?? fallbackTitle);
}

export function renderDemoAction({link, inline}, demo) {
  if (!demo) return '';
  const destination = demo.path ? link(demo.path) : h(demo.url ?? demo.embed.url);
  const source = demo.kind === 'synthetic' ? 'Uses synthetic data.' : 'Demonstrates the original implementation.';
  return '<div class="demo-evidence">' + inline(demo.embed ? 'Open full report' : 'Launch interactive demo',destination) +
    '<p>' + h([source,demo.note].filter(Boolean).join(' ')) + '</p></div>';
}

export function renderReportEmbed(helpers, demo) {
  if (!demo?.embed) return '';
  return '<section class="report-embed" aria-label="Interactive report">' +
    '<iframe src="' + h(demo.embed.url) + '" title="' + h(demo.embed.title) +
    '" loading="lazy" referrerpolicy="no-referrer" allowfullscreen></iframe>' +
    renderDemoAction(helpers,demo) + '</section>';
}

export function renderFeatured(helpers, slugs, projects, flow, groups) {
  const renderCase = (slug, lead = false) => {
    const project = projects.get(slug);
    const type = groups.stage[project.catalogue.engagement];
    const destination = workPath(helpers, slug);
    return '<article class="' + (lead ? 'feature-case' : 'feature-support') + '"><div class="feature-copy">' +
      helpers.label(project.title + ' · ' + type) + '<h3><a href="' + destination + '">' +
      h(project.caseStudy?.headline ?? project.title) + '</a></h3><p>' + h(project.summary) + '</p>' +
      helpers.inline('Read case study',destination) + renderDemoAction(helpers,project.demo) + '</div><div class="feature-visual">' +
      renderProjectVisual(helpers,project,flow,'Project overview') + '</div></article>';
  };
  const [lead, ...supporting] = slugs;
  return '<section class="section" id="featured-work"><div class="shell"><div class="commercial-heading"><h2>Featured work</h2></div>' +
    renderCase(lead,true) + '<div class="feature-supporting">' + supporting.map(slug => renderCase(slug)).join('') +
    '</div><div class="actions">' + helpers.action('Explore the full project archive',helpers.link('work/'),true) + '</div></div></section>';
}

export function renderIndustryExamples(helpers, industries, projects) {
  const items = industries.map(({industry,title,description,project}) =>
    '<li><h3>' + helpers.inline(title,helpers.link('work/') + '?industry=' + encodeURIComponent(industry) + '#project-results') +
    '</h3><p>' + h(description) + '</p>' + helpers.inline(projects.get(project).title,workPath(helpers,project)) + '</li>').join('');
  return '<section class="industry-examples" aria-labelledby="work-industries"><div class="shell">' +
    '<h2 id="work-industries">Find examples by industry</h2><ul class="engagement">' + items + '</ul></div></section>';
}

export function renderFounderAndDifferences(helpers, commercial, contact, projects, experience, evidence) {
  const {link,inline} = helpers;
  return '<section class="section soft" id="about"><div class="shell commercial-split"><div class="founder-story">' +
    '<h2>Enterprise thinking. Direct accountability.</h2>' +
    '<p class="founder-origin">You work directly with me, <strong>' + h(contact.name) + '</strong>, from the first discussion through delivery and handover.</p>' +
    '<div class="actions">' + inline('About and experience',link('career/')) + '<a class="text-link" href="' + link(contact.cv) + '" download>Download CV</a>' +
    '</div></div><div class="difference-list">' + commercial.differentiators.map(([title,copy,slug]) =>
      '<article><h3>' + h(title) + '</h3><p>' + h(copy) + '</p>' +
      inline(projects.get(slug).title,workPath(helpers,slug)) + '</article>').join('') + '</div></div>' + experience + evidence + '</section>';
}

export function renderEngagement(helpers, {engagementModels, engagement}) {
  return '<section class="section engagement-section" id="engagement"><div class="shell"><div class="commercial-heading">' +
    '<h2>Ways to work with me.</h2></div><ul class="engagement engagement-models">' + engagementModels.map(([name,copy]) =>
    '<li><h3>' + h(name) + '</h3><p>' + h(copy) + '</p></li>').join('') + '</ul>' +
    '<h3 class="delivery-heading">From scope to handover</h3><ol class="engagement commercial-engagement">' + engagement.map(([name,copy]) =>
      '<li><h4>' + h(name) + '</h4><p>' + h(copy) + '</p></li>').join('') + '</ol><div class="actions">' +
    helpers.inline('Questions about scope and ownership',helpers.link('contact/') + '#faq') + '</div></div></section>';
}

export function renderCalculator(helpers) {
  const field = (name,title,min,max,step,value) => '<label><span>' + h(title) + '</span><input type="number" name="' + name +
    '" min="' + min + '" max="' + max + '" step="' + step + '"' + (value === null ? ' placeholder="Optional"' :
      ' value="' + value + '" required') + '></label>';
  return '<section class="section soft" id="value-calculator"><div class="shell commercial-split"><div class="calculator-intro">' +
    '<h2>What is manual reporting costing your team?</h2><p>Change the assumptions to estimate the staff time you could recover through automation. The example uses 52 weeks and values time at the hourly cost you enter.</p>' +
    '<p>Figures illustrate labour capacity. Cash savings depend on how your business uses the time recovered.</p>' +
    '<div class="actions">' + helpers.action('Discuss your numbers',helpers.link('contact/') + '?path=discovery',true) + '</div></div>' +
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
