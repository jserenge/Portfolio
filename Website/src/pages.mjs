import {escapeHtml} from './markup.mjs';
import {renderHero, renderExpertise, renderArchitecture, renderTestimonials, renderConsultation} from './consultancy.mjs';
import {renderAppliedOverview, renderAppliedPage} from './applied-ml.mjs';
import {renderAiOverview, renderAiPage} from './ai.mjs';
import {renderChart} from './charts.mjs';
import {renderTabset} from './tabset.mjs';
import {renderProjectPreview} from './evidence.mjs';
import {
  renderDemoAction, renderCredibility, renderSolutions, renderProblems,
  renderFounderAndDifferences, renderEngagement, renderCalculator, renderFaqPreview
} from './commercial.mjs';
export {escapeHtml};

export function createPages(base, { contact, career, expertise, faq, projects, certifications, clientExperience, testimonials, formKey, appliedMl, commercial }) {
  const h = escapeHtml;
  const link = (path = '') => base + path.split('/').map(encodeURIComponent).join('/');
  const enquiry = link('lets-talk/');
  const catalogue = new Map(projects.map(project => [project.slug,project]));
  const {brand,archiveGroups} = commercial;
  const cv = link(contact.cv);
  const downloadCv = '<a class="text-link" href="' + cv + '" download>Download CV</a>';
  const repo = h(contact.github);
  const linkedIn = h(contact.linkedin);
  const label = (text) => '<span class="eyebrow">' + h(text) + '</span>';
  const badge = (text) => '<span class="badge">' + h(text) + '</span>';
  const angle = '<span aria-hidden="true">↗</span>';
  const action = (text, href, primary = false) => '<a class="button' + (primary ? ' primary' : '') + '" href="' + href + '">' + h(text) + angle + '</a>';
  const inline = (text, href) => '<a class="text-link" href="' + href + '">' + h(text) + ' ' + angle + '</a>';
  const sectionTitle = (tag, title) => label(tag) + '<h2>' + h(title) + '</h2>';
  const icon = (path) => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">' + path + '</svg>';
  const menuIcon = icon('<path d="M4 7h16M4 12h16M4 17h16"/>');
  const navigation = [
    ['work', 'Work', link('work/')],
    ['solutions', 'Solutions', [
      ['solutions', 'Solutions overview', link('solutions/')],
      ['expertise', 'Expertise & data lifecycle', link('method/')],
      ['ml', 'Applied machine learning', link('applied-ml/')],
      ['ai', 'AI solutions', link('ai/')]
    ]],
    ['about', 'About', [
      ['about-overview', 'About me', link() + '#about'],
      ['about', 'Career journey & CV', link('career/')],
      ['faq', 'FAQ', link('faq/')]
    ]]
  ];
  const nameParts = brand.name.split(' ');
  const surname = nameParts.pop();
  const wordmark = () => '<a class="brand" aria-label="' + h(brand.name) + ' | Data and AI, home" href="' + link() + '">' +
    '<span class="brand-copy"><strong>' + h(nameParts.join(' ')) + ' <span class="brand-surname">' + h(surname) +
    '</span></strong><span class="brand-focus"><span aria-hidden="true" class="brand-separator">|</span> Data and AI</span></span></a>';
  const discovery = href => '<a class="icon-button discovery-action" href="' + href + '" aria-label="Start a discovery conversation" data-tooltip="Start a discovery conversation">' +
    icon('<path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM7 9h10M7 13h7"/>') + '<span>Start a conversation</span></a>';
  function cta(solution, primary = false) {
    const interest = solution ? '&amp;solution=' + encodeURIComponent(solution) : '';
    return '<section class="cta blueprint' + (primary ? '' : ' discovery-compact') + '"><div class="shell cta-inner"><div>' +
      (primary ? sectionTitle('Project enquiry', 'Let’s talk about what you need.') + '<p>Tell me what you’re building, what’s slowing it down or what decision you need to make.</p>' : '<h2>Let’s discuss your project.</h2>') +
      '</div><div class="cta-actions">' + (primary ? action('Start a discovery conversation', enquiry + '?path=discovery' + interest, true) : discovery(enquiry + '?path=discovery' + interest)) +
      inline('Share a project brief',enquiry + '?path=brief' + interest) + '</div></div></section>';
  }
  function header(active) {
    const navLink = ([key, title, href]) => '<a data-nav="' + key + '" href="' + href + '"' +
      (active === key ? ' aria-current="page"' : '') + '>' + h(title) + '</a>';
    const links = navigation.map(([key, title, destination]) => Array.isArray(destination) ?
      '<details class="nav-group" data-nav-group' +
      (destination.some(([child]) => child === active) ? ' data-active' : '') + '><summary>' + h(title) +
      '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden="true"><path d="m2.5 4.5 3.5 3 3.5-3" stroke="currentColor" stroke-width="1.5"/></svg></summary>' +
      '<div class="nav-dropdown">' + destination.map(navLink).join('') + '</div></details>' :
      navLink([key, title, destination])).join('');
    return '<a class="skip" href="#main">Skip to content</a><header class="site-header"><div class="shell header-inner">' +
      wordmark() + '<div class="nav-panel" id="nav-panel"><div class="nav-panel-heading"><strong>Menu</strong>' +
      '<button type="button" class="icon-button menu-close" aria-label="Close navigation">' + icon('<path d="m6 6 12 12M18 6 6 18"/>') +
      '</button></div><nav id="primary-nav" aria-label="Main navigation">' + links +
      '<a class="button primary mobile-contact" href="' + enquiry + '">Let’s talk' + angle + '</a></nav></div><div class="header-actions">' +
      '<a class="button nav-cta" href="' + enquiry + '"' + (active === 'talk' ? ' aria-current="page"' : '') + '><i aria-hidden="true"></i> Let’s talk</a>' +
      '<button type="button" class="icon-button menu-toggle" aria-controls="nav-panel" aria-expanded="false" aria-label="Open navigation" hidden>' + menuIcon +
      '</button></div><div class="nav-scrim" data-menu-dismiss hidden></div></div><span class="page-progress" aria-hidden="true"></span></header>';
  }
  const footer = '<footer class="site-footer"><div class="shell footer-inner"><div>' + wordmark() + '<p><strong>' + h(brand.tagline) + '</strong><br>' +
    h(brand.description) + '<br>' + h(contact.location) + '</p></div><div class="footer-links">' +
    inline('GitHub', repo) + inline('LinkedIn', linkedIn) + downloadCv + '<a href="' + enquiry + '">Let’s talk</a><a href="' + link('faq/') + '">FAQ</a></div></div></footer>';
  const pageIntro = (eyebrow, title, description) => '<section class="page-intro"><div class="shell intro-grid"><div>' +
    label(eyebrow) + '<h1>' + h(title) + '</h1></div><p>' + h(description) + '</p></div></section>';

  function flow(steps, title = 'System schematic', id = '') {
    return '<figure class="schematic"><figcaption>' + label(title) + (id ? label(id) : '') + '</figcaption><ol class="flow" style="--steps:' +
      steps.length + '">' + steps.map((step, i) => '<li><span class="flow-node">' + label(String(i + 1).padStart(2, '0')) + '<span>' + h(step) + '</span></span></li>').join('') + '</ol></figure>';
  }
  function stagePanel(stage, index) {
    const facts = [['Tools', stage.tools], ['Typical deliverables', stage.deliverables], ['Business value', stage.value], ['Next handoff', stage.next]];
    return '<div>' + label('Stage ' + String(index + 1).padStart(2, '0')) + '<h3>' + h(stage.title) + '</h3><p>' + h(stage.purpose) +
      '</p><div class="stage-disciplines">' + stage.disciplines.map(id => inline(expertise.disciplines.find(item => item.id === id).name, link('method/') + '#' + id)).join('') +
      '</div></div><dl>' + facts.map(([term, description]) => '<div><dt>' + h(term) + '</dt><dd>' + h(description) + '</dd></div>').join('') + '</dl>';
  }

  const helpers = {link, label, action, inline, sectionTitle, discovery};
  const hero = renderHero(helpers, expertise, brand);
  const disciplines = renderExpertise(helpers, expertise);
  const appliedProjects = appliedMl.featured.map(slug => projects.find(project => project.slug === slug));
  const disciplineNames = {discover:'Discovery',engineer:'Data engineering',analyse:'Business intelligence',predict:'Machine learning',automate:'AI & automation',research:'Research'};
  const primaryDiscipline = project => project.catalogue.engagement === 'research' ? 'research' : project.filters[0];
  const featuredProjects = ['tender-radar','loan-portfolio-dashboard','production-credit-scoring',
    'student-course-recommendation','predictive-sales-forecasting','ai-customer-support'];
  const featuredSet = new Set(featuredProjects);
  const number = index => String(index + 1).padStart(2,'0');
  const preview = (project,scope) => renderProjectPreview(helpers,project,{flow,compact:true,interactiveEmbed:scope==='featured',
    chart:project.chart ? renderChart(appliedMl.charts[project.chart],project.slug+'-'+scope,{compact:true}) : ''});
  function featuredPanel(project) {
    return '<article class="featured-panel"><div class="featured-intro">' + label(disciplineNames[primaryDiscipline(project)]) +
      '<h3>' + h(project.title) + '</h3><p>' + h(project.summary) + '</p></div><div class="featured-media">' +
      preview(project,'featured') + '</div><div class="featured-panel-footer"><p class="tech">' +
      h(project.stack.slice(0,3).join(' / ')) + '</p>' + inline('Read case study',link('work/'+project.slug+'/')) + '</div></article>';
  }
  const selectedWork = '<div class="selected-work" id="featured-work" data-feature-explorer><div class="selected-heading"><h2>Selected work</h2>' +
    inline('Explore all ' + projects.length + ' projects',link('work/')) + '</div><div class="featured-explorer"><nav class="featured-index" aria-label="Select a featured project">' +
    featuredProjects.map((slug,index)=>{
      const project=catalogue.get(slug);
      return '<a class="featured-option" href="' + link('work/'+slug+'/') + '" data-feature-select="' + h(slug) + '"' +
        (index===0?' aria-current="true"':'') + '><span class="feature-number">' + number(index) + '</span><span><strong>' + h(project.title) +
        '</strong><small>' + h(disciplineNames[primaryDiscipline(project)]) + '</small></span><span class="feature-arrow" aria-hidden="true">↗</span></a>';
    }).join('') + '</nav><label class="featured-mobile-picker" hidden><span>Choose a featured project</span><select data-feature-picker aria-controls="featured-preview">' +
    featuredProjects.map((slug,index)=>'<option value="'+h(slug)+'">'+number(index)+' · '+h(catalogue.get(slug).title)+'</option>').join('') +
    '</select></label><div class="featured-display"><p class="sr-only" role="status" data-feature-status></p><div id="featured-preview" data-feature-panel>' + featuredPanel(catalogue.get(featuredProjects[0])) + '</div>' +
    featuredProjects.map(slug=>'<template data-feature-template="'+h(slug)+'">'+featuredPanel(catalogue.get(slug))+'</template>').join('') +
    '</div></div></div>';
  const appliedOverview = renderAppliedOverview(helpers, appliedProjects, selectedWork, featuredSet);
  const appliedPage = renderAppliedPage(helpers, appliedProjects, appliedMl);
  const lifecycle = '<section id="process" class="section"><div class="shell">' + sectionTitle('Data lifecycle', 'From raw ingestion to operational action.') +
    renderTabset('stage', 'Data lifecycle stages', expertise.lifecycle, stagePanel) +
    '<p class="lifecycle-feedback">Monitoring and observed business outcomes feed back into data quality checks, model evaluation and retraining.</p></div></section>';
  const ecosystem = renderArchitecture(helpers);
  const endorsements = renderTestimonials(helpers, testimonials);
  const methodHashes = ['expertise','process','forecast',...expertise.disciplines.map(item => item.id)];
  const legacyMethods = '<span hidden data-legacy-method="' + link('method/') + '" data-method-hashes="' + h(methodHashes.join(' ')) + '"></span>';
  const homepage = hero + legacyMethods + renderProblems(helpers,commercial.problems) +
    renderSolutions(helpers,commercial,catalogue) +
    appliedOverview + renderFounderAndDifferences(helpers,commercial,contact,catalogue) + endorsements +
    renderArchitecture(helpers, renderAiOverview(helpers)) + '<div class="homepage-lower">' +
    '<section class="lower-value-group" aria-label="Engagement and business value"><div class="shell lower-value-grid">' +
    renderEngagement(helpers,commercial) + renderCalculator(helpers) + '</div></section>' +
    '<section class="lower-confidence-group" aria-label="Questions and client experience"><div class="shell lower-confidence-grid">' +
    renderFaqPreview(helpers,faq) + renderCredibility(helpers,clientExperience) + '</div></section>' +
    '<div id="contact">' + cta(undefined,true) + '</div></div>';
  const methodPage = pageIntro('Expertise','How the work fits together.','Explore the five disciplines, the technical data lifecycle and the tools behind my projects.') + disciplines + lifecycle + ecosystem + cta();
  function projectRow(project,index) {
    const destination = link('work/' + project.slug + '/');
    const tags = project.catalogue;
    const categories = [...project.filters,...(tags.engagement==='research'?['research']:[])];
    return '<article class="project-index-row" data-project data-categories="' + h(categories.join(' ')) +
      '" data-industry="' + h(tags.industry) + '" data-problem="' + h(tags.problem.join(' ')) +
      '" data-solution="' + h(tags.solutions.join(' ')) + '" data-engagement="' + h(tags.engagement) + '">' +
      '<a class="project-index-link" href="' + destination + '"><span class="project-index-number">' + number(index) + '</span>' +
      '<h2>' + h(project.title) + '</h2><span class="project-index-discipline">' + h(disciplineNames[primaryDiscipline(project)]) +
      '</span><span class="project-index-meta">' + h(archiveGroups.stage[tags.engagement]) + ' · ' + h(archiveGroups.industry[tags.industry]) +
      '</span><span class="project-index-arrow" aria-hidden="true">↗</span></a>' +
      '<details class="gallery-preview-toggle" name="project-evidence"><summary aria-label="Preview ' + h(project.title) + '">Preview<span aria-hidden="true"></span></summary>' +
      '<div class="project-index-evidence"><p>' + h(project.summary) + '</p><p class="tech">' + h(project.stack.slice(0,3).join(' / ')) + '</p>' +
      '<template data-evidence-preview>' + preview(project,'gallery') + '</template><noscript><p>Open the case study to view this evidence.</p></noscript>' +
      renderDemoAction(helpers,project.demo) + '</div></details></article>';
  }
  const orderedProjects = [...featuredProjects.map(slug=>catalogue.get(slug)),...projects.filter(project=>!featuredSet.has(project.slug))];
  const archiveSelect = (name,title,options) => '<label>' + h(title) + '<select data-archive-filter="' + name +
    '"><option value="">All</option>' + Object.entries(options).map(([key,value]) => '<option value="' + h(key) + '">' + h(value) + '</option>').join('') + '</select></label>';
  const work = '<div class="work-intro">' + pageIntro('Selected work','Find work like yours.','Explore projects in reporting, data platforms, machine learning and automation. Each case describes the business problem, approach and available evidence.') + '</div>' +
    '<div class="filters gallery-filters" id="project-results"><div class="shell filter-inner"><div class="filter-buttons" role="group" aria-label="Filter projects by discipline"><button type="button" data-filter="all" aria-pressed="true">All projects</button>' +
    ['engineer','analyse','predict','automate','research'].map(id => '<button type="button" data-filter="' + id + '" aria-pressed="false">' + h(disciplineNames[id]) + '</button>').join('') +
    '<button type="button" data-filter="discover" aria-pressed="false" hidden>Discovery</button></div><div class="gallery-industry">' + archiveSelect('industry','Industry',archiveGroups.industry) + '</div>' +
    '<div hidden>' + archiveSelect('solution','Solution',Object.fromEntries([...commercial.solutions,...commercial.specialties].map(item=>[item.id,item.title]))) +
    archiveSelect('problem','Business problem',archiveGroups.problem) + archiveSelect('engagement','Type of work',archiveGroups.stage) + '</div>' +
    '<div class="gallery-filter-status"><p class="archive-count" role="status" data-project-count>' + projects.length +
    ' projects shown</p><button type="button" class="filter-reset" data-reset-filters hidden>Clear filters</button></div></div></div>' +
    '<section class="section project-index" aria-label="Project catalogue"><div class="shell"><p data-no-results hidden>Try clearing a filter to see more projects.</p>' +
    '<div data-project-section class="project-index-list">' + orderedProjects.map(projectRow).join('') + '</div></div></section>' + cta();
  function projectPage(project) {
    const evidence = project.links.map(({label: text, path, url}) => inline(text, path ? link(path) : h(url))).join('');
    const tags = project.stack.map(badge).join('');
    const visuals = (project.visuals ?? []).map(({path, alt, caption}) =>
      '<figure class="case-image"><img src="' + link(path) + '" loading="lazy" alt="' + h(alt) + '">' + (caption ? '<figcaption>' + h(caption) + '</figcaption>' : '') + '</figure>').join('');

    const testimonial = renderTestimonials(helpers,testimonials.filter(entry=>entry.related===project.slug),true);
    const chart = project.chart ? renderChart(appliedMl.charts[project.chart], project.chart + '-visual') : '';
    const preview = renderProjectPreview(helpers,project,{flow,chart,includeWorkflow:Boolean(project.caseStudy)});
    const categories = project.filters.map(id => inline(expertise.disciplines.find(item => item.id === id).name, link('work/') + '?discipline=' + id)).join('');
    const story = project.caseStudy;
    const stack = '<div class="case-stack">' +
      label('Technology stack and methods') + '<div class="tags">' + tags + '</div>' +
      (project.stackNote ? '<p class="stack-note">' + h(project.stackNote) + '</p>' : '') +
      '<div class="case-categories">' + label('Service categories') + '<div class="actions">' + categories + '</div></div></div>';
    const businessSummary = story ? '<dl class="case-business-summary">' +
      [['The challenge',project.problem], [project.catalogue.engagement === 'implementation-review' ? 'Scope in review' : 'What changed',story.change],
        ['Why it matters',project.application]].map(([title,body]) => '<div><dt>' + h(title) + '</dt><dd>' + h(body) + '</dd></div>').join('') + '</dl>' : stack;
    const introduction = '<section class="page-intro case-intro' + (story ? ' case-business-intro' : '') +
      '"><div class="shell"><a class="text-link" href="' + link('work/') + '">← Selected work</a><div class="intro-grid"><div>' +
      label(archiveGroups.stage[project.catalogue.engagement] + ' · ' + archiveGroups.industry[project.catalogue.industry]) +
      '<h1>' + h(project.title) + '</h1><p>' + h(story?.headline ?? project.summary) + '</p>' +
      (project.demo?.embed ? '' : renderDemoAction(helpers,project.demo)) + '</div>' + businessSummary + '</div></div></section>';
    if (story) {
      const steps = story.implementation.map(([title, body]) => '<li><h3>' + h(title) + '</h3><p>' + h(body) + '</p></li>').join('');
      const deliverablesTitle = project.catalogue.engagement === 'implementation-review' ? 'Scope described in the case brief' : 'What was delivered';
      return introduction +
        '<section class="section"><div class="shell commercial-split featured-case-detail"><div><h2>' + deliverablesTitle + '</h2><p>' + h(project.deliverables) +
        '</p><h3>The approach</h3><p>' + h(project.solution) + '</p><h3>Outcome evidence</h3><p>' + h(project.impact) + '</p></div>' +
        '<div class="feature-visual">' + preview + '</div></div></section>' +
        '<section class="section soft"><div class="shell questions case-implementation"><details><summary>How the solution works<span aria-hidden="true"></span></summary>' +
        '<div class="case-implementation-body">' + stack + '<div class="case-diagram blueprint">' + flow(project.steps,'Data and decision flow',project.id) +
        '</div><ol>' + steps + '</ol><h3>Data sources</h3><p>' + h(project.sources) +
        '</p><h3>Implementation notes</h3><p>' + h(project.method) + '</p><p>' + h(project.lesson) + '</p>' +
        (evidence ? '<div class="actions case-evidence">' + evidence + '</div>' : '') + '</div></details></div></section>' + testimonial + cta(project.catalogue.solutions[0]);
    }
    return introduction +
      '<section class="section soft"><div class="shell text-columns"><div>' + sectionTitle('01 / Business problem', 'The problem') + '<p>' + h(project.problem) +
      '</p></div><div>' + sectionTitle('02 / Solution', 'The approach') + '<p>' + h(project.solution) + '</p></div></div></section>' +
      '<section class="section"><div class="shell">' + sectionTitle('03 / Technical architecture', 'How the system works') +
      '<div class="case-diagram blueprint">' + flow(project.steps, 'Data and decision flow', project.id) + '</div><div class="text-columns case-detail"><div><h3>Data sources</h3><p>' +
      h(project.sources) + '</p></div><div><h3>Implementation methodology</h3><p>' + h(project.method) + '</p></div></div>' + preview + visuals +
      (evidence ? '<div class="actions case-evidence">' + evidence + '</div>' : '') + '</div></section>' +
      '<section class="section soft"><div class="shell">' + sectionTitle('04 / Deliverables and impact', 'What the work delivered') + '<div class="detail-grid">' +
      [['Deliverables', project.deliverables], ['Business application', project.application ?? project.solution], ['Deployment approach', project.deployment],
        ['Documented impact', project.impact], ['Lessons learned', project.lesson]].filter(([, body]) => body).map(([title, body]) =>
        '<div><h3>' + h(title) + '</h3><p>' + h(body) + '</p></div>').join('') + '</div></div></section>' + testimonial + cta();
  }

  const journey = pageIntro('04 / Career Journey · ' + brand.role, 'From statistical foundations to intelligent data platforms.', career.experienceSummary) +
    '<section class="section soft" aria-label="Career milestones"><div class="shell"><ol class="timeline">' +
    career.milestones.map((item) => '<li>' + label(item.period) + '<div><h2>' + h(item.title) + '</h2><p>' + h(item.description) + '</p></div></li>').join('') +
    '</ol></div></section><section class="section"><div class="shell split"><div>' + sectionTitle('Professional experience', 'Roles and education.') +
    downloadCv + '</div><div class="career-record">' + [...career.experience.slice().reverse(), career.education].map((item) =>
      '<article>' + (item.period ? label(item.period) : '') + '<h3>' + h(item.title) + '</h3>' + (item.organization ? '<strong>' + h(item.organization) + '</strong>' : '') +
      '<p>' + h(item.description) + '</p></article>').join('') + '</div></div></section>' +
    '<section class="section soft"><div class="shell split"><div>' + sectionTitle('Professional development', 'Credentials.') + '</div><ul class="credentials">' +
    certifications.map((item) => '<li><strong>' + h(item.name) + '</strong><span>' + h(item.issuer) + '</span></li>').join('') + '</ul></div></section>' + cta();

  const faqPage = '<div id="faq">' + pageIntro('Ask Me Anything', 'Good questions. Straight answers.', 'A guide to scope, timelines, budgets and how I work with teams.') +
    '<section class="section faq-section" aria-label="Frequently asked questions"><div class="shell faq-layout"><div class="questions">' + faq.map((entry, i) =>
      '<details' + (i === 0 ? ' open' : '') + '><summary>' + h(entry.question) + '<span aria-hidden="true"></span></summary><p>' + h(entry.answer) +
      '</p></details>').join('') + '</div><aside class="question-aside"><h2>Have a different question?</h2><p>Tell me what your team needs to do and what’s getting in the way.</p>' +
      action('Let’s talk', enquiry, true) + '</aside></div></section></div>';
  const consultation = renderConsultation(helpers, {contact, expertise, formKey, commercial});
  const oldContact = '<div data-legacy-contact data-faq-url="' + link('faq/') + '" data-talk-url="' + enquiry + '">' +
    pageIntro(brand.name, 'Let’s talk.', 'You can start a project enquiry or find answers to common questions.') +
    '<div class="shell actions error-actions">' + action('Let’s talk', enquiry, true) + action('Ask Me Anything', link('faq/')) + '</div></div>';

  const palette = [['Canvas','#F7F8F5'],['Surface','#EAF0F2'],['Primary type','#17252D'],['Secondary type','#52636D'],
    ['Electric Cyan','#00B6DB'],['Ember Orange','#FF6238'],['Muted Violet','#8064C6'],['Deep Teal','#0B7A8F'],['Border','#D5E0E3']];
  const system = pageIntro('Design system', brand.name + ' design system', 'The colours, typography and motion used across the portfolio.') +
    '<section class="section"><div class="shell"><h2>Colour palette</h2><ul class="palette">' +
    palette.map(([name, hex]) => '<li><span style="--swatch:' + hex + '"></span><strong>' + name + '</strong><code>' + hex + '</code></li>').join('') + '</ul></div></section>' +
    '<section class="section soft"><div class="shell text-columns"><div><h2>Typography</h2><p class="sample-display">Satoshi</p><p>Bold for display headings, Regular for body text, Medium for controls and technical detail, and Italic for emphasis.</p>' +
    label('Tabular figures support numerical comparisons') + '</div><div><h2>Motion</h2><p>Services orbit in front of and behind the original robot. The legend highlights disciplines, and a pause control and reduced-motion support offer a stationary view.</p><div class="actions">' +
    inline('View the original branded robot poster', link('media/analytics-engine-1024.webp')) + '</div></div></div></section>';

  return [
    { route: '', nav: 'home', title: brand.name + ' | ' + brand.role, description: brand.description + ' I build data platforms, business reporting, production machine learning and automation.', content: homepage, hero: true, appliedMl: true },
    { route: 'solutions/', nav: 'solutions', title: 'Solutions', description: 'Build a reliable data foundation, improve reporting, anticipate opportunities and put intelligence to work.', content: renderSolutions(helpers,commercial,catalogue,true) + cta() },
    { route: 'method/', nav: 'expertise', title: 'Expertise and Data Lifecycle', description: 'Discover, Engineer, Analyse, Predict and Automate across the technical data lifecycle.', content: methodPage },
    { route: 'work/', nav: 'work', title: 'Selected Work', description: 'Data engineering, business intelligence, data science, AI and automation case studies by Jeremiah Daniel Serenge.', content: work, appliedMl:true },
    ...projects.map((project) => ({ route: 'work/' + project.slug + '/', nav: 'work', title: project.title, description: project.summary, content: projectPage(project), project: true, appliedMl: Boolean(project.chart), noindex: project.catalogue.engagement === 'implementation-review' })),
    { route: 'applied-ml/', nav: 'ml', title: 'Applied Machine Learning & Enterprise Data Science', description: 'Case studies in segmentation, recommendations, forecasting, NLP and applied analytics, plus a production ML and MLOps architecture.', content: appliedPage + cta(), appliedMl: true },
    { route: 'ai/', nav: 'ai', title: 'AI, in the right order', description: 'A practical path from AI data readiness and a focused pilot to human oversight and monitoring.', content: renderAiPage(helpers,pageIntro) + cta() },
    { route: 'career/', nav: 'about', title: 'Career Journey', description: 'Jeremiah Daniel Serenge’s career in statistics, data engineering, production ML, business intelligence and intelligent data platforms.', content: journey },
    { route: 'faq/', nav: 'faq', title: 'Ask Me Anything', description: 'Frequently asked questions about analytics projects, scope, pricing and delivery.', content: faqPage },
    { route: 'lets-talk/', nav: 'talk', title: 'Let’s Talk', description: 'Talk to Jeremiah Daniel Serenge about your data, reporting, machine learning or automation project.', content: consultation },
    { route: 'contact/', title: 'Let’s Talk', description: 'Find the project enquiry form and answers to common questions.', content: oldContact, noindex: true },
    { route: 'design-system/', title: 'Design System', description: 'Colour, typography, image and motion standards for Jeremiah Daniel Serenge’s portfolio.', content: system },
    { route: '404.html', title: 'Page not found', description: 'Find your way back to the portfolio.', content: pageIntro('404 / Page not found', 'This page has moved.', 'Explore the home page or look for the case study in Selected Work.') + '<div class="shell actions error-actions">' + action('Home', link(), true) + action('Selected work', link('work/')) + '</div>', noindex: true }
  ].map((page) => ({
    ...page,
    body: header(page.nav) + '<main id="main"' + (page.hero ? ' class="home-page"' : '') + '>' + page.content + '</main>' + footer
  }));
}
