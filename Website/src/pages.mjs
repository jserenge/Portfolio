import {escapeHtml} from './markup.mjs';
import {renderHero, renderExpertise, renderArchitecture, renderClientExperience, renderTestimonials, renderConsultation} from './consultancy.mjs';
import {renderAppliedOverview, renderAppliedPage} from './applied-ml.mjs';
import {renderAiOverview, renderAiPage} from './ai.mjs';
import {renderChart} from './charts.mjs';
import {renderTabset} from './tabset.mjs';
import {renderSyntheticReport} from './reports.mjs';
import {
  renderEvidence, renderProjectVisual, renderDemoAction, renderReportEmbed, renderCredibility, renderSolutions, renderProblems,
  renderFeatured, renderIndustryExamples, renderFounderAndDifferences, renderEngagement, renderCalculator, renderFaqPreview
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
  const themeIcon = icon('<circle cx="12" cy="12" r="3.75"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2.1 2.1m9.8 9.8L19 19M5 19l2.1-2.1m9.8-9.8L19 5"/>');
  const menuIcon = icon('<path d="M4 7h16M4 12h16M4 17h16"/>');
  const navigation = [
    ['work', 'Work', link('work/')],
    ['solutions', 'Solutions', link('solutions/')],
    ['ai', 'AI', link('ai/')],
    ['about', 'About', link('about/')]
  ];
  const logo = '<a class="brand" aria-label="' + h(brand.name) + ' home" href="' + link() + '">' +
    '<span class="brand-copy"><strong>' + h(brand.name) + '</strong><span>' + h(brand.role) + '</span></span></a>';
  function cta(solution) {
    const interest = solution ? '&amp;solution=' + encodeURIComponent(solution) : '';
    return '<section class="cta blueprint"><div class="shell cta-inner"><div>' + sectionTitle('Project enquiry', 'Let’s talk about what you need.') +
      '<p>Tell me what you’re building, what’s slowing it down or what decision you need to make.</p></div>' + action('Start a discovery conversation', enquiry + '?path=discovery' + interest, true) +
      inline('Share a project brief',enquiry + '?path=brief' + interest) + '</div></section>';
  }
  function header(active) {
    const links = navigation.map(([key, title, href]) => '<a data-nav="' + key + '" href="' + href + '"' + (active === key ? ' aria-current="page"' : '') + '>' + title + '</a>').join('');
    return '<a class="skip" href="#main">Skip to content</a><header class="site-header"><div class="shell header-inner">' +
      logo + '<nav id="primary-nav" aria-label="Main navigation">' + links + '</nav><div class="header-actions">' +
      '<button type="button" class="icon-button theme-toggle" aria-label="Switch to dark theme" hidden>' + themeIcon + '</button>' +
      '<a class="button nav-cta" href="' + enquiry + '"' + (active === 'talk' ? ' aria-current="page"' : '') + '><i aria-hidden="true"></i> Let’s talk</a>' +
      '<button type="button" class="icon-button menu-toggle" aria-controls="primary-nav" aria-expanded="false" aria-label="Open navigation" hidden>' + menuIcon + '</button></div></div></header>';
  }
  const footer = '<footer class="site-footer"><div class="shell footer-inner"><div>' + logo + '<p><strong>' + h(brand.tagline) + '</strong><br>' +
    h(brand.description) + '<br>' + h(contact.location) + '</p></div><div class="footer-links">' +
    inline('GitHub', repo) + inline('LinkedIn', linkedIn) + '</div></div></footer>';
  const pageIntro = (eyebrow, title, description, id = '') => '<section class="page-intro"' + (id ? ' id="' + h(id) + '"' : '') + '><div class="shell intro-grid"><div>' +
    label(eyebrow) + '<h1>' + h(title) + '</h1></div><p>' + h(description) + '</p></div></section>';

  function flow(steps, title = 'System schematic', id = '') {
    return '<figure class="schematic"><figcaption>' + label(title) + (id ? label(id) : '') + '</figcaption><ol class="flow" style="--steps:' +
      steps.length + '">' + steps.map((step, i) => '<li><span class="flow-node">' + label(String(i + 1).padStart(2, '0')) + '<span>' + h(step) + '</span></span></li>').join('') + '</ol></figure>';
  }
  function stagePanel(stage, index) {
    const facts = [['Tools', stage.tools], ['Typical deliverables', stage.deliverables], ['Business value', stage.value], ['Next handoff', stage.next]];
    return '<div>' + label('Stage ' + String(index + 1).padStart(2, '0')) + '<h3>' + h(stage.title) + '</h3><p>' + h(stage.purpose) +
      '</p><div class="stage-disciplines">' + stage.disciplines.map(id => inline(expertise.disciplines.find(item => item.id === id).name, link('solutions/') + '#' + id)).join('') +
      '</div></div><dl>' + facts.map(([term, description]) => '<div><dt>' + h(term) + '</dt><dd>' + h(description) + '</dd></div>').join('') + '</dl>';
  }

  const helpers = {link, label, action, inline, sectionTitle};
  const hero = renderHero(helpers, expertise, brand);
  const disciplines = renderExpertise(helpers, expertise);
  const appliedProjects = projects.filter(project => project.chart);
  const appliedOverview = renderAppliedOverview(helpers, appliedProjects);
  const appliedPage = renderAppliedPage(helpers, appliedProjects, appliedMl);
  const solutionsIndex = '<nav class="section-nav" aria-label="On this page" data-scroll-spy>' +
    [['Solutions','solutions'],['Expertise','expertise'],['Discover','discover'],['Engineer','engineer'],['Analyse','analyse'],['Predict','predict'],['Automate','automate'],['Process','process'],['Technology','technology-options']]
      .map(([name,id]) => '<a href="#' + id + '" data-spy-link>' + name + '</a>').join('') + '</nav>';
  const lifecycle = '<section id="process" class="section"><div class="shell">' + sectionTitle('Data lifecycle', 'From raw ingestion to operational action.') +
    renderTabset('stage', 'Data lifecycle stages', expertise.lifecycle, stagePanel) +
    '<p class="lifecycle-feedback">Monitoring and observed business outcomes feed back into data quality checks, model evaluation and retraining.</p></div></section>';
  const ecosystem = renderArchitecture(helpers);
  const clients = renderClientExperience(helpers, clientExperience);
  const endorsements = renderTestimonials(helpers, testimonials);
  const homepage = hero + renderCredibility(helpers,clientExperience) + renderProblems(helpers,commercial.problems) +
    renderSolutions(helpers,commercial,catalogue) + renderFeatured(helpers,commercial.featured,catalogue,flow,archiveGroups) +
    renderFounderAndDifferences(helpers,commercial,contact,catalogue) + appliedOverview + ecosystem + clients + renderAiOverview(helpers) +
    renderEngagement(helpers,commercial) + endorsements + renderCalculator(helpers) + renderFaqPreview(helpers,faq) + '<div id="contact">' + cta() + '</div>';
  function projectRow(project) {
    const destination = link('work/' + project.slug + '/');
    const tags = project.catalogue;
    return '<article class="project-row" data-project data-categories="' + h(project.filters.join(' ')) +
      '" data-industry="' + h(tags.industry) + '" data-problem="' + h(tags.problem.join(' ')) +
      '" data-solution="' + h(tags.solutions.join(' ')) + '" data-engagement="' + h(tags.engagement) +
      '"><div class="project-copy"><div class="row-meta">' + label(archiveGroups.stage[tags.engagement]) + label(archiveGroups.industry[tags.industry]) +
      '</div><h2><a href="' + destination + '">' + h(project.title) + '</a></h2><p>' + h(project.summary) +
      '</p><div class="project-bottom"><p class="tech">' + h(project.stack.join(' / ')) + '</p>' + inline('Read case study',destination) +
      renderDemoAction(helpers,project.demo) +
      '</div></div><div class="project-visual blueprint">' + renderProjectVisual(helpers,project,flow,'Project overview') + '</div></article>';
  }
  const archiveSelect = (name,title,options) => '<label>' + h(title) + '<select data-archive-filter="' + name +
    '"><option value="">All</option>' + Object.entries(options).map(([key,value]) => '<option value="' + h(key) + '">' + h(value) + '</option>').join('') + '</select></label>';
  const work = pageIntro('Selected Work','Find work like yours.','Browse reporting, data platforms, applied analytics and workflow projects. Each case states what was delivered, demonstrated or recovered from the archive.') +
    renderIndustryExamples(helpers,commercial.industryExamples,catalogue) +
    '<div class="filters" id="project-results"><div class="shell filter-inner"><div class="filter-buttons" role="group" aria-label="Filter projects by discipline"><button type="button" data-filter="all" aria-pressed="true">All disciplines</button>' +
    expertise.disciplines.map(item => '<button type="button" data-filter="' + h(item.id) + '" aria-pressed="false">' + h(item.name) + '</button>').join('') +
    '</div><div class="archive-filters">' + archiveSelect('solution','Solution',Object.fromEntries([...commercial.solutions,...commercial.specialties].map(item=>[item.id,item.title]))) +
    archiveSelect('industry','Industry',archiveGroups.industry) + archiveSelect('problem','Business problem',archiveGroups.problem) +
    archiveSelect('engagement','Type of work',archiveGroups.stage) + '</div><p class="archive-count" role="status" data-project-count>' + projects.length +
    ' projects shown</p></div></div><section class="section soft" aria-label="Project catalogue"><div class="shell project-list">' +
    '<p data-no-results hidden>Try clearing a filter to see more projects.</p>' + projects.map(projectRow).join('') + '</div></section>' +
    appliedPage + clients + endorsements + cta();
  function projectPage(project) {
    const evidence = project.links.map(({label: text, path, url}) => inline(text, path ? link(path) : h(url))).join('');
    const tags = project.stack.map(badge).join('');
    const visuals = (project.visuals ?? []).map(({path, alt, caption}) =>
      '<figure class="case-image"><img src="' + link(path) + '" loading="lazy" alt="' + h(alt) + '">' + (caption ? '<figcaption>' + h(caption) + '</figcaption>' : '') + '</figure>').join('');
    const preview = project.preview ? renderEvidence(helpers,project.preview) : renderSyntheticReport(project.slug);
    const embeddedReport = renderReportEmbed(helpers,project.demo);
    const testimonial = renderTestimonials(helpers,testimonials.filter(entry=>entry.related===project.slug),true);
    const chart = project.chart ? renderChart(appliedMl.charts[project.chart], project.chart + '-visual') : '';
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
      (embeddedReport ? '' : renderDemoAction(helpers,project.demo)) + '</div>' + businessSummary + '</div></div></section>';
    if (story) {
      const steps = story.implementation.map(([title, body]) => '<li><h3>' + h(title) + '</h3><p>' + h(body) + '</p></li>').join('');
      const deliverablesTitle = project.catalogue.engagement === 'implementation-review' ? 'Scope described in the case brief' : 'What was delivered';
      return introduction +
        '<section class="section"><div class="shell commercial-split featured-case-detail"><div><h2>' + deliverablesTitle + '</h2><p>' + h(project.deliverables) +
        '</p><h3>The approach</h3><p>' + h(project.solution) + '</p><h3>Outcome evidence</h3><p>' + h(project.impact) + '</p></div>' +
        '<div class="feature-visual">' + (embeddedReport || preview || renderProjectVisual(helpers,project,flow,'Project evidence')) + '</div></div></section>' +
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
      h(project.sources) + '</p></div><div><h3>Implementation methodology</h3><p>' + h(project.method) + '</p></div></div>' + (embeddedReport || preview) + chart + visuals +
      (evidence ? '<div class="actions case-evidence">' + evidence + '</div>' : '') + '</div></section>' +
      '<section class="section soft"><div class="shell">' + sectionTitle('04 / Deliverables and impact', 'What the work delivered') + '<div class="detail-grid">' +
      [['Deliverables', project.deliverables], ['Business application', project.application ?? project.solution], ['Deployment approach', project.deployment],
        ['Documented impact', project.impact], ['Lessons learned', project.lesson]].filter(([, body]) => body).map(([title, body]) =>
        '<div><h3>' + h(title) + '</h3><p>' + h(body) + '</p></div>').join('') + '</div></div></section>' + testimonial + cta();
  }

  const journey = pageIntro('04 / Career Journey · ' + brand.role, 'From statistical foundations to intelligent data platforms.', career.experienceSummary, 'career') +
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
  const aboutPage = renderFounderAndDifferences(helpers,commercial,contact,catalogue) + journey + faqPage;
  const movedPage = (title, destination, linkText) => pageIntro('This section moved', title, 'The information now lives in the main portfolio sections.') +
    '<section class="section"><div class="shell actions">' + action(linkText,destination,true) + '</div></section>';
  const consultation = renderConsultation(helpers, {contact, expertise, formKey, commercial});
  const oldContact = '<div data-legacy-contact data-faq-url="' + link('about/') + '#faq" data-talk-url="' + enquiry + '">' +
    pageIntro(brand.name, 'Let’s talk.', 'You can start a project enquiry or find answers to common questions.') +
    '<div class="shell actions error-actions">' + action('Let’s talk', enquiry, true) + action('Ask Me Anything', link('about/') + '#faq') + '</div></div>';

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
    { route: 'solutions/', nav: 'solutions', title: 'Solutions', description: 'Build a reliable data foundation, improve reporting, anticipate opportunities and put intelligence to work.', content: solutionsIndex + renderSolutions(helpers,commercial,catalogue,true) + disciplines + lifecycle + ecosystem + cta() },
    { route: 'about/', nav: 'about', title: 'About', description: 'Meet Jeremiah Serenge, read about his career and find answers to common questions.', content: aboutPage },
    { route: 'method/', nav: 'solutions', title: 'Expertise moved to Solutions', description: 'Explore expertise, the data lifecycle and technology options on the Solutions page.', content: movedPage('Expertise and the data lifecycle',link('solutions/') + '#expertise','Explore Solutions'), noindex: true },
    { route: 'work/', nav: 'work', title: 'Selected Work', description: 'Data engineering, business intelligence, data science, AI and automation case studies by Jeremiah Daniel Serenge.', content: work },
    ...projects.map((project) => ({ route: 'work/' + project.slug + '/', nav: 'work', title: project.title, description: project.summary, content: projectPage(project), project: true, appliedMl: Boolean(project.chart), noindex: project.catalogue.engagement === 'implementation-review' })),
    { route: 'applied-ml/', nav: 'work', title: 'Applied ML moved to Work', description: 'Applied machine learning case studies are now part of Work.', content: movedPage('Applied ML work',link('work/') + '#ml','Explore Work'), noindex: true },
    { route: 'ai/', nav: 'ai', title: 'AI, in the right order', description: 'A practical path from AI data readiness and a focused pilot to human oversight and monitoring.', content: renderAiPage(helpers,pageIntro) + cta() },
    { route: 'career/', nav: 'about', title: 'Career Journey moved to About', description: 'Jeremiah Serenge’s career history now lives on the About page.', content: movedPage('Career journey',link('about/') + '#career','Explore About'), noindex: true },
    { route: 'faq/', nav: 'about', title: 'FAQ moved to About', description: 'Frequently asked questions now live on the About page.', content: movedPage('Frequently asked questions',link('about/') + '#faq','Explore About'), noindex: true },
    { route: 'lets-talk/', nav: 'talk', title: 'Let’s Talk', description: 'Talk to Jeremiah Daniel Serenge about your data, reporting, machine learning or automation project.', content: consultation },
    { route: 'contact/', title: 'Let’s Talk', description: 'Find the project enquiry form and answers to common questions.', content: oldContact, noindex: true },
    { route: 'design-system/', title: 'Design System', description: 'Colour, typography, image and motion standards for Jeremiah Daniel Serenge’s portfolio.', content: system },
    { route: '404.html', title: 'Page not found', description: 'Find your way back to the portfolio.', content: pageIntro('404 / Page not found', 'This page has moved.', 'Explore the home page or look for the case study in Selected Work.') + '<div class="shell actions error-actions">' + action('Home', link(), true) + action('Selected work', link('work/')) + '</div>', noindex: true }
  ].map((page) => ({
    ...page,
    body: header(page.nav) + '<main id="main">' + page.content + '</main>' + footer
  }));
}
