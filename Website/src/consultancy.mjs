
import {escapeHtml as h} from './markup.mjs';

export function renderHero({link, label, action, inline}, expertise, brand) {
  const method = link('method/');
  const model = JSON.stringify(expertise.orbit).replaceAll('<', '\\u003c');
  const colors = (item) => ' style="--category:' + h(item.color) + '"';
  const services = expertise.disciplines.map((item) => ({
    id:item.id, color:item.color, name:item.name, question:item.question,
    description:item.value, services:item.services
  }));
  const legend = services.map((item) => '<a class="orbit-legend-item" href="' + method + '#' + h(item.id) +
    '" data-discipline="' + h(item.id) + '"' + colors(item) + '><i aria-hidden="true"></i>' + h(item.name) + '</a>').join('');
  const catalogue = '<details class="orbit-catalogue"><summary><span class="catalogue-show">Show all capabilities</span><span class="catalogue-hide">Hide capabilities</span><span aria-hidden="true"></span></summary><div class="orbit-catalogue-groups">' +
    services.map(item => '<section><h3><a href="' + method + '#' + h(item.id) + '">' + h(item.name) + ' ↗</a></h3><ul>' +
      item.services.map(service => '<li>' + h(service.name) + '</li>').join('') + '</ul></section>').join('') + '</div></details>';
  const path = (name) => link('media/hero/' + name);
  return '<section id="home" class="hero"><div class="shell hero-layout"><div class="hero-copy">' +
    label(brand.tagline) +
    '<h1><span>Your data.</span><span>One unified system.</span><em>Better decisions.</em></h1>' +
    '<p>' + h(brand.description) + ' I help teams spend less time preparing reports and act earlier on what the numbers show.</p>' +
    '<p class="hero-context">I’m ' + h(brand.name) + ', an independent analytics consultant.</p>' +
    '<div class="actions">' + action('Let’s solve your data problem', link('lets-talk/') + '?path=discovery', true) + inline('Explore my work', link('work/')) + '</div></div>' +
    '<div class="orbit-visual" data-orbit data-method-url="' + method + '"><div class="orbit-stage" id="stage" aria-label="Services orbiting the robot">' +
    '<svg class="orbit-contours" viewBox="0 0 640 560" fill="none" aria-hidden="true" preserveAspectRatio="none">' +
    '<path d="M285 -40C145 72 244 191 466 226S714 386 565 567 M317 -43C164 84 273 179 489 213S742 377 601 569 M350 -47C191 80 292 169 509 201S755 356 639 567 M382 -43C228 71 319 155 534 190S781 343 674 564 M418 -43C270 67 342 143 558 181S799 319 712 562"/>' +
    '<circle cx="517" cy="205" r="3"/><circle cx="470" cy="228" r="2"/></svg>' +
    '<canvas id="bg" aria-hidden="true"></canvas><img id="robot" src="' + path('robot.webp') + '" srcset="' + path('robot.webp') + ' 520w, ' + path('robot-hd.webp') +
    ' 840w" sizes="(max-width: 500px) 55vw, (max-width: 800px) 360px, (max-width: 1180px) 350px, 380px" width="1094" height="1438" alt="Cyan mechanical robot with open arms and a glowing orange light bulb" fetchpriority="high"><canvas id="fg" aria-hidden="true"></canvas></div>' +
    '<div class="orbit-console"><div class="orbit-key"><div class="orbit-legend" role="group" aria-label="Explore the analytics ecosystem">' +
    '<button type="button" class="orbit-legend-item orbit-all" data-all aria-pressed="true" hidden>All disciplines</button>' + legend +
    '</div><button type="button" class="orbit-motion" data-orbit-motion aria-label="Pause orbit" title="Pause orbit" hidden><span aria-hidden="true">Ⅱ</span></button></div>' +
    '<div class="orbit-detail" aria-live="polite" id="orbit-detail"><p data-orbit-title>Five disciplines, one analytics ecosystem.</p><p data-orbit-description>Choose a discipline or select an orbiting service to explore what I build.</p>' +
    '<div class="orbit-detail-actions"><a class="text-link" data-orbit-link href="' + method + '#expertise">Explore all capabilities <span aria-hidden="true">↗</span></a><a class="text-link" data-orbit-all-link href="' + method + '#expertise" hidden>All capabilities ↗</a>' + catalogue + '</div></div></div>' +
    '<script type="application/json" data-orbit-model>' + '{"settings":' + model + ',"disciplines":' + JSON.stringify(services).replaceAll('<', '\\u003c') + '}</script></div></div></section>';
}

export function renderExpertise({label, sectionTitle}, expertise) {
  const facts = [['Approach','approach'],['Typical deliverables','deliverables'],['Tools','tools'],['Business value','value']];
  return '<section id="expertise" class="section soft"><div class="shell">' + sectionTitle('Expertise', 'What I build.') +
    '<div class="disciplines">' + expertise.disciplines.map((item) =>
      (item.id === 'predict' ? '<span id="forecast" class="legacy-anchor" aria-hidden="true"></span>' : '') +
      '<article class="discipline" id="' + h(item.id) + '" style="--category:' + h(item.color) + '">' +
      '<div><span class="discipline-mark" aria-hidden="true"></span><h3>' + h(item.name) + '</h3><p>' + h(item.question) + '</p></div>' +
      '<div><p>' + h(item.problem) + '</p><dl class="discipline-facts">' + facts.map(([title,key]) =>
      '<div><dt>' + title + '</dt><dd>' + h(item[key]) + '</dd></div>').join('') + '</dl><details class="capabilities"><summary>Explore ' + h(item.name.toLowerCase()) +
      ' capabilities<span aria-hidden="true"></span></summary><dl>' + item.services.map((service) => '<div><dt>' + h(service.name) +
      (service.aliases?.length ? '<small>' + h(service.aliases.join(' · ')) + '</small>' : '') + '</dt><dd>' + h(service.description) + '</dd></div>').join('') +
      '</dl></details></div></article>').join('') + '</div></div></section>';
}

export function renderTestimonials({sectionTitle, link, inline}, entries, relatedOnly = false) {
  const published = entries.filter(entry => entry.approved === true && entry.published === true && entry.quote.trim());
  if (!published.length) return '';
  return '<section id="testimonials" class="section soft"><div class="shell">' +
    (relatedOnly ? '<h2>Related testimonial</h2>' : '<h2>What clients and colleagues say.</h2>') +
    '<div class="testimonial-list">' + published.map(({name,role,organization,photo,quote,related}) =>
    '<figure class="testimonial"><blockquote>' + h(quote) + '</blockquote><figcaption>' +
    (photo ? '<img src="' + link(photo) + '" width="56" height="56" loading="lazy" alt="">' : '') +
    '<div><strong>' + h(name) + '</strong><span>' + h([role,organization].filter(Boolean).join(' · ')) + '</span>' +
    (related && !relatedOnly ? inline('See related work', link('work/' + related + '/')) : '') + '</div></figcaption></figure>').join('') +
    '</div></div></section>';
}

export function renderArchitecture({sectionTitle, link, inline}, supporting = '') {
  const options = [
    ['Enterprise ecosystem', ['Microsoft Fabric','OneLake','Fabric Lakehouse','Apache Spark','PySpark','MLflow','Fabric Data Factory','Power BI','Power Apps','Power Automate','Business Central integration','Azure services']],
    ['Open-source ecosystem', ['Python','R','SQL','Apache Spark','scikit-learn','MLflow','FastAPI','Docker','PostgreSQL','Metabase','StyleBI','Grafana']],
    ['Additional visualization', 'Flourish for interactive storytelling and publication.']
  ];
  return '<section id="portfolio" class="section soft"><div class="shell"><div class="split architecture-layout"><div>' +
    sectionTitle('Technology options', 'The right architecture. Not just the familiar one.') +
    '<p>I select the architecture around your existing infrastructure, budget, governance requirements and business objectives. Delivery can combine enterprise and open-source tools where that fits your team and workloads.</p>' +
    inline('Explore selected work', link('work/')) + '</div><dl class="architecture-options">' +
    options.map(([name, tools], index) => '<div><dt>' + h(name) + '</dt><dd>' +
      (index < 2 ? '<ul class="technology-list">' + tools.map(tool=>'<li>'+h(tool)+'</li>').join('') + '</ul>' : h(tools)) +
      '</dd></div>').join('') + '</dl></div>' + supporting + '</div></section>';
}

export function renderConsultation({link, label, sectionTitle, inline}, {contact, expertise, formKey, commercial}) {
  const {brand} = commercial;
  const email = 'mailto:' + h(contact.email);
  const field = (title, html, wide = false, brief = false) => '<label' + (wide ? ' class="wide"' : '') +
    (brief ? ' data-brief-field' : '') + '><span>' + title + '</span>' + html + '</label>';
  const select = (name, options, required = false) => '<select name="' + name + '"' + (required ? ' data-brief-required' : '') + '><option value="">Select an option</option>' +
    options.map((option) => '<option>' + h(option) + '</option>').join('') + '</select>';
  const guidance = formKey ?
    'Your enquiry goes to Jeremiah via Web3Forms. Share a description of the problem and the systems involved. Leave out confidential records and credentials.' :
    'The form prepares a draft in your email app. You can also copy the enquiry or email me directly.';
  const steps = [
    ['Discovery','We discuss the problem, who it affects and what a good outcome looks like.'],
    ['Data assessment','I review sources, data quality, access controls and confidentiality requirements.'],
    ['Proposal and quotation','Before you commit, we agree on deliverables, acceptance criteria, milestones, cost and ownership.'],
    ['Implementation','I build and validate the solution with the people who will use it.'],
    ['Handover and support','We review acceptance, hand over agreed materials and training, and discuss any separately scoped support.']
  ];
  return '<section class="consultation" id="contact"><div class="shell consultation-layout"><div class="consultation-profile">' + label('Let’s Talk') +
    '<h1>You bring the problem. <em>I’ll help build the solution.</em></h1><p>Whether your data is scattered across systems, your reporting takes too long, or you have an idea that needs to move into production, tell me what you are trying to achieve.</p>' +
    '<figure class="consultation-portrait"><img src="' + link('media/portraits/jeremiah-at-desk-480.webp') + '" srcset="' + link('media/portraits/jeremiah-at-desk-480.webp') + ' 480w, ' +
    link('media/portraits/jeremiah-at-desk-800.webp') + ' 800w" sizes="(max-width:461px) 78vw, (max-width:800px) 360px, 430px" width="480" height="600" alt="Jeremiah Daniel Serenge seated at his desk beside a computer">' +
    '<figcaption><strong>' + h(brand.name) + '</strong><span>' + h(brand.role) + ' · ' + h(contact.location) + '</span></figcaption></figure>' +
    '<address><a href="' + email + '">' + h(contact.email) + '</a><a href="tel:' + h(contact.phoneHref) + '">' + h(contact.phone) + '</a><div class="actions">' +
    inline('LinkedIn', h(contact.linkedin)) + inline('GitHub', h(contact.github)) + '</div></address></div>' +
    '<form class="enquiry-form" data-enquiry data-email="' + h(contact.email) + '" data-brand-name="' + h(brand.name) + '" method="post"' +
    (formKey ? ' action="https://api.web3forms.com/submit"><input type="hidden" name="access_key" value="' + h(formKey) + '"><input type="checkbox" name="botcheck" hidden tabindex="-1">' : '>') +
    '<h2>Talk to ' + h(brand.name) + '</h2><p class="form-note" id="enquiry-note">' + guidance + '</p>' +
    '<fieldset class="enquiry-path"><legend>How would you like to start?</legend>' +
    '<label><input type="radio" name="enquiry_path" value="discovery" checked><span>Introductory discovery conversation</span></label>' +
    '<label><input type="radio" name="enquiry_path" value="brief"><span>Detailed project brief</span></label></fieldset>' +
    '<p class="form-note" data-path-guidance>Share the business problem and how I can reach you.</p><div class="form-fields">' +
    field('Name', '<input name="name" autocomplete="name" maxlength="100" required>') +
    field('Organization (optional)', '<input name="organization" autocomplete="organization" maxlength="120">') +
    field('Email address', '<input name="email" type="email" autocomplete="email" maxlength="150" required>') +
    field('Solution of interest (optional)', '<select name="solution"><option value="">Still exploring</option>' +
      [...commercial.solutions,...commercial.specialties].map(({id,title}) => '<option value="' + h(id) + '">' + h(title) + '</option>').join('') + '</select>') +
    field('Project type', select('type', [...expertise.disciplines.map(({name}) => name), 'Multiple disciplines / still exploring'], true), false, true) +
    field('Existing systems or technologies (optional)', '<input name="systems" maxlength="250">', true, true) +
    field('Describe the business problem', '<textarea name="message" rows="5" maxlength="1500" required></textarea>', true) +
    field('Budget range (optional)', '<input name="budget" maxlength="120" placeholder="Include a currency if known">', false, true) +
    field('Expected timeline (optional)', select('timeline', ['Within a month','1–3 months','3–6 months','Flexible / exploring']), false, true) + '</div>' +
    '<div class="actions"><button class="button primary" aria-describedby="enquiry-note" type="submit"' + (formKey ? '' : ' disabled') + '>Send enquiry <span aria-hidden="true">↗</span></button>' +
    '<a class="text-link" href="' + email + '">Email directly</a></div><div class="form-result" hidden data-result><p role="status" data-form-status></p>' +
    '<div class="actions" data-email-alternatives hidden><a class="text-link" data-draft>Open email draft</a><button type="button" class="text-link" data-copy>Copy enquiry</button></div></div></form></div></section>' +
    '<section class="section soft"><div class="shell">' + sectionTitle('How we work', 'From first conversation to handover.') +
    '<ol class="engagement">' + steps.map(([title,detail], index) => '<li>' + label(String(index+1).padStart(2,'0')) +
    '<h3>' + h(title) + '</h3><p>' + h(detail) + '</p></li>').join('') + '</ol></div></section>';
}
