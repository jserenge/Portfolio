
export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

export function createPages(base, { contact, career, expertise, faq, projects, certifications }) {
  const h = escapeHtml;
  const link = (path = '') => base + path.split('/').map(encodeURIComponent).join('/');
  const enquiry = link('contact/') + '#contact';
  const cv = link(contact.cv);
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
    ['home', 'Home', link()],
    ['about', 'About', link() + '#about'],
    ['expertise', 'Expertise', link() + '#expertise'],
    ['work', 'Selected Work', link('work/')],
    ['career', 'Career Journey', link('career/')],
    ['faq', 'Ask Me Anything', link('contact/') + '#faq'],
    ['contact', 'Contact', enquiry]
  ];
  const logo = '<a class="brand" href="' + link() + '"><i aria-hidden="true"></i><span>JEREMIAH</span><small>/ SYS.01</small></a>';
  const cta = () => '<section class="cta blueprint"><div class="shell cta-inner"><div>' + sectionTitle('Project enquiry', 'Have data. Need direction?') +
    '<p>Tell me what you’re building, what’s slowing it down or what decision you need to make.</p></div>' + action("Let's talk", enquiry, true) + '</div></section>';
  function header(active) {
    const links = navigation.map(([key, title, href]) => '<a data-nav="' + key + '" href="' + href + '"' + (active === key ? ' aria-current="page"' : '') + '>' + title + '</a>').join('');
    return '<a class="skip" href="#main">Skip to content</a><header class="site-header"><div class="shell header-inner">' +
      logo + '<nav id="primary-nav" aria-label="Main navigation">' + links + '</nav><div class="header-actions">' +
      '<button type="button" class="icon-button theme-toggle" aria-label="Switch to dark theme" hidden>' + themeIcon + '</button>' +
      '<a class="button nav-cta" href="' + enquiry + '"><i aria-hidden="true"></i> Let’s talk</a>' +
      '<button type="button" class="icon-button menu-toggle" aria-controls="primary-nav" aria-expanded="false" aria-label="Open navigation" hidden>' + menuIcon + '</button></div></div></header>';
  }
  const footer = '<footer class="site-footer"><div class="shell footer-inner"><div>' + logo + '<p>Data engineering, intelligence and automation.<br>' + h(contact.location) + '</p></div><div class="footer-links">' +
    inline('GitHub', repo) + inline('LinkedIn', linkedIn) + inline('Archived CV', cv) + '<a href="' + link('design-system/') + '">Design system</a></div></div></footer>';
  const pageIntro = (eyebrow, title, description) => '<section class="page-intro"><div class="shell intro-grid"><div>' +
    label(eyebrow) + '<h1>' + h(title) + '</h1></div><p>' + h(description) + '</p></div></section>';

  function flow(steps, title = 'System schematic', id = '') {
    return '<figure class="schematic"><figcaption>' + label(title) + (id ? label(id) : '') + '</figcaption><ol class="flow" style="--steps:' +
      steps.length + '">' + steps.map((step, i) => '<li><span class="flow-node">' + label(String(i + 1).padStart(2, '0')) + '<span>' + h(step) + '</span></span></li>').join('') + '</ol></figure>';
  }
  function stagePanel(stage, index) {
    const facts = [['Tools', stage.tools], ['Typical deliverables', stage.deliverables], ['Business value', stage.value], ['Next handoff', stage.next]];
    return '<section class="stage-panel" role="tabpanel" id="stage-panel-' + index + '" aria-labelledby="stage-tab-' + index + '" tabindex="0"' +
      (index === 0 ? '' : ' hidden') + '><div>' + label('Stage ' + String(index + 1).padStart(2, '0')) + '<h3>' + h(stage.title) + '</h3><p>' + h(stage.purpose) +
      '</p></div><dl>' + facts.map(([term, description]) => '<div><dt>' + h(term) + '</dt><dd>' + h(description) + '</dd></div>').join('') + '</dl></section>';
  }

  const hero = '<section id="home" class="hero blueprint"><svg class="hero-lines" viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path pathLength="1" d="M64 0v720 M1367 0v720 M0 646h1440 M0 124h812v56h557 M626 720V565h122"/><circle cx="812" cy="124" r="4"/><circle cx="748" cy="565" r="3"/></svg><div class="shell hero-layout"><div class="hero-copy">' +
    '<div class="hero-kicker">' + badge('Data Science / Engineering / Analytics') + label('REF.001') + '</div>' +
    '<h1>Making sense of data.<br> Building what<br class="desktop-break"> comes next.</h1>' +
    '<p>I design and build end-to-end analytics solutions, from data ingestion and engineering to business intelligence, machine learning and intelligent automation.</p><div class="actions">' +
    action('Explore my work', link('work/'), true) + action('Let’s build something', enquiry) + '</div>' +
    '<dl class="hero-specs"><div><dt>Discipline</dt><dd>Full-Lifecycle Data</dd></div><div><dt>Orientation</dt><dd>Reproducible Systems</dd></div><div><dt>Based in</dt><dd><i aria-hidden="true"></i>' + h(contact.location) + '</dd></div></dl></div>' +
    '<figure class="poster-frame"><figcaption>' + label('FIG.01 / ANALYTICS ENGINE') + '<span class="frame-mark" aria-hidden="true">+</span></figcaption>' +
    '<div class="poster" data-poster><img src="' + link('media/analytics-engine-640.webp') + '" srcset="' + link('media/analytics-engine-640.webp') +
    ' 640w, ' + link('media/analytics-engine-1024.webp') + ' 1024w" sizes="(max-width: 500px) calc(100vw - 66px), 400px" width="1025" height="1534" fetchpriority="high" alt="From Data to Decisions poster. A cyan robot with red eyes and a glowing orange bulb. Stop guessing and call me already. I’m Jeremiah. I turn raw data into reproducible business insights. Analytics Engine: Data Engineering, Machine Learning, Predictive Analytics, Business Intelligence, AI and Automation.">' +
    '<canvas class="poster-refraction" aria-hidden="true"></canvas><i class="poster-bulb" aria-hidden="true"></i><i class="poster-core" aria-hidden="true"></i></div></figure></div></section>';
  const about = '<section id="about" class="section"><div class="shell split"><div>' + sectionTitle('01 / Introduction', 'Beyond the dashboard.') + '</div><div class="about-copy">' +
    '<div class="text-columns"><p>I’m ' + h(contact.name) + ', a data engineer and analytics solutions professional based in ' + h(contact.location) + '. I started with applied statistics and moved into building data pipelines, analytical models and automated decision tools.</p>' +
    '<p>I start with the decision a team needs to make. From there I work through the data, build the right analytical layer and document how to run it, so the work stays useful after handover.</p></div>' +
    flow(['Raw sources', 'Reliable data', 'Decision tools', 'Operational action'], 'System evolution') +
    '<div class="actions">' + inline('Explore my career journey', link('career/')) + inline('Archived CV (PDF)', cv) + '</div></div></div></section>';
  const disciplines = '<section id="expertise" class="section soft"><div class="shell">' + sectionTitle('02 / Expertise', 'Six disciplines, one connected practice.') +
    '<div class="disciplines">' + expertise.disciplines.map((item, i) => '<article class="discipline" id="' + h(item.id) + '">' + label('0' + (i + 1)) + '<h3>' + h(item.name) +
      '</h3><div><p>' + h(item.problem) + '</p><p class="discipline-deliverables">' + h(item.deliverables) + '</p><p class="tech">' + h(item.tools) + '</p></div></article>').join('') + '</div></div></section>';
  const lifecycle = '<section id="process" class="section"><div class="shell">' + sectionTitle('Data lifecycle', 'From raw ingestion to operational action.') +
    '<div class="lifecycle"><div class="stage-tabs" role="tablist" aria-label="Data lifecycle stages">' + expertise.lifecycle.map((stage, i) =>
      '<button type="button" role="tab" id="stage-tab-' + i + '" aria-controls="stage-panel-' + i + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) +
      '"><small>' + String(i + 1).padStart(2, '0') + '</small>' + h(stage.name) + '</button>').join('') + '</div>' + expertise.lifecycle.map(stagePanel).join('') +
    '<noscript><style>.stage-panel[hidden]{display:grid!important}.stage-tabs{display:none!important}</style></noscript></div></div></section>';
  const ecosystem = '<section id="portfolio" class="section soft"><div class="shell split"><div>' + sectionTitle('Technology ecosystem', 'Tools organized by capability.') +
    '<p>I choose tools around data access, reliability and what the team can maintain.</p>' + inline('Explore selected work', link('work/')) +
    '</div><dl class="tool-grid">' + [['Data platforms', 'Microsoft Fabric, OneLake, Databricks, Azure, Spark'], ['Analysis & modelling', 'SQL, Python, R, scikit-learn, Excel'], ['Business intelligence', 'Power BI, DAX, Metabase, Plotly'], ['Delivery & automation', 'Power Apps, Power Automate, FastAPI, Streamlit']].map(([area, tools]) =>
      '<div><dt>' + area + '</dt><dd>' + tools + '</dd></div>').join('') + '</dl></div></section>';

  function projectRow(project) {
    const destination = link('work/' + project.slug + '/');
    return '<article class="project-row" data-project data-categories="' + h(project.filters.join(' ')) + '"><div class="project-copy"><div class="row-meta">' +
      label(project.id + ' / ' + project.stack[0]) + label(project.type) + '</div><h2><a href="' + destination + '">' + h(project.title) + '</a></h2><p>' +
      h(project.summary) + '</p><div class="project-bottom"><p class="tech">' + h(project.stack.join(' / ')) + '</p>' + inline('Inspect full case study', destination) +
      '</div></div><div class="project-visual blueprint">' + flow(project.steps, 'Architecture overview') + '</div></article>';
  }
  const work = pageIntro('03 / Selected Work', 'Systems built for decision clarity.', 'Explore case studies, architecture, dashboards and workflow prototypes across the data lifecycle.') +
    '<div class="filters"><div class="shell filter-inner"><div class="filter-buttons" role="group" aria-label="Filter projects by discipline"><button type="button" data-filter="all" aria-pressed="true">All (' + projects.length + ')</button>' +
    expertise.disciplines.map((item) => '<button type="button" data-filter="' + h(item.id) + '" aria-pressed="false">' + h(item.name) + '</button>').join('') +
    '</div><p class="sr-only" role="status" data-project-count></p></div></div><section class="section soft" aria-label="Project catalogue"><div class="shell project-list">' +
    projects.map(projectRow).join('') + '</div></section>' + cta();
  function projectPage(project) {
    const evidence = project.links.map(({label: text, path, url}) => inline(text, path ? link(path) : h(url))).join('');
    const tags = project.stack.map(badge).join('');
    const visuals = (project.visuals ?? []).map(({path, alt, caption}) =>
      '<figure class="case-image"><img src="' + link(path) + '" loading="lazy" alt="' + h(alt) + '">' + (caption ? '<figcaption>' + h(caption) + '</figcaption>' : '') + '</figure>').join('');
    return '<section class="page-intro case-intro"><div class="shell"><a class="text-link" href="' + link('work/') + '">← Selected work</a><div class="intro-grid"><div>' +
      label(project.id + ' / ' + project.type) + '<h1>' + h(project.title) + '</h1><p>' + h(project.summary) + '</p></div><div class="case-stack">' +
      label('Technology stack') + '<div class="tags">' + tags + '</div></div></div></div></section>' +
      '<section class="section soft"><div class="shell text-columns"><div>' + sectionTitle('01 / Business problem', 'The problem') + '<p>' + h(project.problem) +
      '</p></div><div>' + sectionTitle('02 / Solution', 'The approach') + '<p>' + h(project.solution) + '</p></div></div></section>' +
      '<section class="section"><div class="shell">' + sectionTitle('03 / Technical architecture', 'System Blueprint Schematic') +
      '<div class="case-diagram blueprint">' + flow(project.steps, 'Data and decision flow', project.id) + '</div><div class="text-columns case-detail"><div><h3>Data sources</h3><p>' +
      h(project.sources) + '</p></div><div><h3>Implementation methodology</h3><p>' + h(project.method) + '</p></div></div>' + visuals +
      (evidence ? '<div class="actions case-evidence">' + evidence + '</div>' : '') + '</div></section>' +
      '<section class="section soft"><div class="shell">' + sectionTitle('04 / Deliverables and impact', 'What the work delivered') + '<div class="detail-grid">' +
      [['Deliverables', project.deliverables], ['Documented impact', project.impact], ['Lessons learned', project.lesson]].map(([title, body]) =>
        '<div><h3>' + h(title) + '</h3><p>' + h(body) + '</p></div>').join('') + '</div></div></section>' + cta();
  }

  const journey = pageIntro('04 / Career Journey', 'From statistical foundations to intelligent data platforms.', 'The progression from applied statistics to repeatable models, production data systems and enterprise decision tools.') +
    '<section class="section soft" aria-label="Career milestones"><div class="shell"><ol class="timeline">' +
    career.milestones.map((item) => '<li>' + label(item.period) + '<div><h2>' + h(item.title) + '</h2><p>' + h(item.description) + '</p></div></li>').join('') +
    '</ol></div></section><section class="section"><div class="shell split"><div>' + sectionTitle('Professional experience', 'Roles and education.') +
    inline('Archived CV (PDF)', cv) + '</div><div class="career-record">' + [...career.experience.slice().reverse(), career.education].map((item) =>
      '<article>' + label(item.period) + '<h3>' + h(item.title) + '</h3>' + (item.organization ? '<strong>' + h(item.organization) + '</strong>' : '') +
      '<p>' + h(item.description) + '</p></article>').join('') + '</div></div></section>' +
    '<section class="section soft"><div class="shell split"><div>' + sectionTitle('Professional development', 'Credentials.') + '</div><ul class="credentials">' +
    certifications.map((item) => '<li><strong>' + h(item.name) + '</strong><span>' + h(item.issuer) + '</span></li>').join('') + '</ul></div></section>' + cta();

  const field = (text, html, wide = false) => '<label' + (wide ? ' class="wide"' : '') + '><span>' + text + '</span>' + html + '</label>';
  const select = (name, options, required = false) => '<select name="' + name + '"' + (required ? ' required' : '') + '><option value="">Select an option</option>' +
    options.map((option) => '<option>' + h(option) + '</option>').join('') + '</select>';
  const email = 'mailto:' + h(contact.email);
  const faqPage = '<div id="faq">' + pageIntro('05 / Ask Me Anything', 'Good questions. Straight answers.', 'A guide to scope, timelines and how I work with teams on data projects.') +
    '<section class="section faq-section" aria-label="Frequently asked questions"><div class="shell faq-layout"><div class="questions">' + faq.map((entry, i) =>
      '<details' + (i === 0 ? ' open' : '') + '><summary>' + h(entry.question) + '<span aria-hidden="true"></span></summary><p>' + h(entry.answer) +
      '</p></details>').join('') + '</div><aside class="question-aside"><h2>Didn’t find your answer?</h2><p>Tell me a bit about the data, process or idea you have in mind.</p>' +
      action('Ask me a question', email + '?subject=Portfolio%20question') + '</aside></div></section></div>' +
    '<section id="contact" class="section soft"><div class="shell contact-layout"><div>' + sectionTitle('06 / Contact', 'Have data. Need direction?') +
    '<p>Tell me what you’re working on and what you’d like to change.</p><address><a href="' + email + '">' + h(contact.email) +
    '</a><a href="tel:' + h(contact.phoneHref) + '">' + h(contact.phone) + '</a><span>' + h(contact.location) +
    '</span><div class="actions">' + inline('GitHub', repo) + inline('LinkedIn', linkedIn) + '</div></address></div>' +
    '<form class="enquiry-form" data-enquiry data-email="' + h(contact.email) + '" action="' + email + '"><h3>Project enquiry</h3>' +
    '<p class="form-note" id="enquiry-note">The form prepares a draft in your email app. Send it from there, or email me directly.</p><div class="form-fields">' +
    field('Name', '<input name="name" autocomplete="name" maxlength="100" required>') +
    field('Email', '<input name="email" type="email" autocomplete="email" maxlength="150" required>') +
    field('Company (optional)', '<input name="company" autocomplete="organization" maxlength="100">') +
    field('Project type', select('type', [...expertise.disciplines.map(entry => entry.name), 'Other / still exploring'], true)) +
    field('Expected timeline', select('timeline', ['Within a month', '1–3 months', '3–6 months', 'Flexible / exploring'], true)) +
    field('Budget range (optional)', select('budget', ['Under USD 1,000', 'USD 1,000–5,000', 'USD 5,000–15,000', 'Over USD 15,000', 'Prefer to discuss'])) +
    field('Project description', '<textarea name="description" rows="5" maxlength="1200" required></textarea>', true) + '</div>' +
    '<div class="actions"><button class="button primary" aria-describedby="enquiry-note" type="submit" disabled>Open email draft ' + angle + '</button><a class="text-link" href="' + email +
    '">Email directly</a></div><div class="form-result" hidden data-result><p role="status" data-form-status></p><div class="actions"><a class="text-link" data-draft>Open draft again</a><button type="button" class="text-link" data-copy>Copy enquiry</button></div></div></form></div></section>';

  const palette = [['Blueprint White', '#F5F8FA'], ['Soft Technical Grey', '#E6EDF1'], ['Carbon Black', '#17212B'], ['Electric Cyan', '#00BCE4'], ['Signal Orange', '#FF5722'],
    ['Muted Slate', '#64748B'], ['Slate Ink', '#475569'], ['Cyan Ink', '#00677E'], ['Blueprint Grid', '#D5E3EC']];
  const system = pageIntro('Design reference', 'Blueprint Editorial Design System', 'The typography, colours and interaction rules behind the portfolio.') +
    '<section class="section"><div class="shell">' + sectionTitle('Colour system', 'Blueprint palette.') + '<ul class="palette">' +
    palette.map(([name, hex]) => '<li><span style="--swatch:' + hex + '"></span><strong>' + name + '</strong><code>' + hex + '</code></li>').join('') + '</ul></div></section>' +
    '<section class="section soft"><div class="shell text-columns"><div><h2>Typography</h2><p class="sample-serif">Instrument Serif</p><p>Inter for body and interface text.</p>' +
    label('IBM Plex Mono / Technical annotations') + '</div><div><h2>Spacing & states</h2><p>The layout uses an 8px spacing scale, thin grid lines and a bounded editorial grid. Links and buttons have visible focus and active states.</p><div class="actions">' +
    action('Selected work', link('work/'), true) + action('Career journey', link('career/')) + '</div></div></div></section>' +
    '<section class="section"><div class="shell text-columns"><div><h2>Artwork</h2><p>The robot poster retains its full composition, original colour palette and lettering in both themes.</p></div><div><h2>Motion</h2><p>Blueprint lines draw in once. Local refraction follows pointer motion and returns to rest. Reduced-motion settings show the static artwork.</p></div></div></section>';

  return [
    { route: '', nav: 'home', title: contact.name + ' | Data Engineering, BI & Analytics', description: 'Jeremiah Daniel Serenge builds end-to-end data engineering, business intelligence, machine learning and automation solutions in Nairobi, Kenya.', content: hero + about + disciplines + lifecycle + ecosystem + '<div id="contact">' + cta() + '</div>', hero: true },
    { route: 'work/', nav: 'work', title: 'Selected Work', description: 'Data engineering, business intelligence, data science, AI and automation case studies by Jeremiah Daniel Serenge.', content: work },
    ...projects.map((project) => ({ route: 'work/' + project.slug + '/', nav: 'work', title: project.title, description: project.summary, content: projectPage(project), project: true })),
    { route: 'career/', nav: 'career', title: 'Career Journey', description: 'Jeremiah Daniel Serenge’s career in statistics, data engineering, production ML, business intelligence and intelligent data platforms.', content: journey },
    { route: 'contact/', nav: 'faq', title: 'Ask Me Anything & Contact', description: 'Frequently asked questions, contact details and a project enquiry form for Jeremiah Daniel Serenge.', content: faqPage },
    { route: 'design-system/', title: 'Blueprint Editorial Design System', description: 'Colour, typography, image and motion standards for Jeremiah Daniel Serenge’s portfolio.', content: system },
    { route: '404.html', title: 'Page not found', description: 'Find your way back to the portfolio.', content: pageIntro('404 / Page not found', 'This page has moved.', 'Explore the home page or look for the case study in Selected Work.') + '<div class="shell actions error-actions">' + action('Home', link(), true) + action('Selected work', link('work/')) + '</div>', noindex: true }
  ].map((page) => ({
    ...page,
    body: header(page.nav) + '<main id="main">' + page.content + '</main>' + footer
  }));
}
