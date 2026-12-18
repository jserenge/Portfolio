
import {escapeHtml as h} from './markup.mjs';
import {renderTabset} from './tabset.mjs';

const title = 'Applied Machine Learning & Enterprise Data Science';
const intro = 'Beyond understanding what happened, I build systems that anticipate what happens next, identify hidden patterns and recommend the actions businesses should take.';

function caseCards(helpers, projects) {
  return '<div class="ml-cases">' + projects.map((project) => {
    const url = helpers.link('work/' + project.slug + '/');
    return '<article class="ml-case"><span class="eyebrow">' + h(project.type) + '</span><h3><a href="' +
      url + '">' + h(project.title) + '</a></h3><p>' + h(project.summary) + '</p>' +
      helpers.inline('Read case study', url) + '</article>';
  }).join('') + '</div>';
}

function production(helpers, phases) {
  const stage = renderTabset('ml', 'Production machine learning lifecycle', phases, (step) =>
    '<div>' + helpers.label(step.group) + '<h3>' + h(step.title) + '</h3><p>' + h(step.description) +
    '</p></div><div class="ml-stage-output"><h4>Output</h4><p>' + h(step.output) + '</p></div>');
  return '<section class="section soft" id="mlops"><div class="shell"><div class="ml-section-intro">' +
    '<h2>Beyond the Notebook — Machine Learning in Production</h2>' +
    '<p>I have worked on enterprise models in Microsoft Fabric, including model development, monitoring and integration into production data pipelines. This architecture shows how to make that work reproducible and maintainable.</p></div>' +
    '<ol class="ml-phases" aria-label="Production architecture phases">' +
    ['Data & features','Train & register','Score & operate','Improve & activate'].map(item => '<li>' + h(item) + '</li>').join('') +
    '</ol>' + stage + '<p class="ml-feedback"><span aria-hidden="true">↺</span> <strong>Feedback loop</strong> Monitoring, drift and actual outcomes feed model evaluation and retraining. New versions are compared with the incumbent before release.</p>' +
    '<div class="inference-options"><article><h3>Scheduled batch inference</h3><p>Score a defined cohort on a schedule. A pipeline writes predictions to governed Lakehouse tables with a model version and scoring timestamp. Power BI, applications and business workflows can consume those tables.</p></article>' +
    '<article><h3>Real-time model serving</h3><p>Use an endpoint when the workflow needs a score during the interaction. Monitor latency and availability, record predictions and outcomes where appropriate, and control access to the service.</p></article></div></div></section>';
}

export function renderAppliedOverview(helpers, projects, selectedWork = '', selected = new Set()) {
  return '<section class="section ml-overview" id="applied-ml"><div class="shell">' + selectedWork +
    '<div class="ml-section-intro"><h2>' + h(title) + '</h2><p>' + h(intro) + '</p></div>' +
    caseCards(helpers, projects.slice(0,3).filter(project=>!selected.has(project.slug))) + '<div class="actions">' +
    helpers.action('Explore all seven case studies', helpers.link('applied-ml/'), true) +
    helpers.inline('See the production ML lifecycle', helpers.link('applied-ml/') + '#mlops') + '</div></div></section>';
}

export function renderAppliedPage(helpers, projects, model) {
  const capabilities = '<section class="section" id="ml-capabilities"><div class="shell">' +
    '<div class="ml-section-intro"><h2>Enterprise ML capabilities</h2><p>Available solutions to scope around your data, decision and operating constraints.</p></div>' +
    '<dl class="ml-capabilities">' + model.capabilities.map(({title,description}) => '<div><dt>' + h(title) +
      '</dt><dd>' + h(description) + '</dd></div>').join('') + '</dl></div></section>';
  return '<section class="page-intro ml-index-intro"><div class="shell"><div class="ml-section-intro"><h1>' +
    h(title) + '</h1><p>' + h(intro) + '</p></div><div class="actions">' + helpers.action('Explore the case studies', '#ml-work', true) +
    helpers.inline('See the production lifecycle', '#mlops') + '</div></div></section>' +
    '<section id="ml-work" class="section"><div class="shell"><div class="ml-section-intro">' +
    '<h2>Portfolio case studies</h2><p>Seven examples of applied analytics and machine learning. The charts use illustrative data to explain each approach.</p></div>' +
    caseCards(helpers, projects) + '</div></section>' + production(helpers, model.phases) + capabilities;
}
