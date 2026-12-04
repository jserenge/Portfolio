const stages = [
  ['Check data readiness', 'Review data quality, access and sensitivity.', 'A readiness assessment with priority gaps and owners.'],
  ['Choose a use case', 'Agree on the task, users and what a useful result looks like.', 'A scoped use case and acceptance criteria.'],
  ['Set safeguards', 'Define human review, role-based access, logging and data protection.', 'An agreed access, oversight and escalation plan.'],
  ['Run a focused pilot', 'Test usefulness, errors and handoffs with approved data.', 'A working pilot and an evaluation to guide the rollout decision.'],
  ['Prepare for rollout', 'Document the workflow, train users and assign ownership.', 'A rollout checklist, training and an operating guide.'],
  ['Monitor and improve', 'Review quality, overrides, errors and costs after launch.', 'A monitoring plan with review responsibilities and update criteria.']
];

export function renderAiOverview({link, inline}) {
  return '<section class="section soft" id="ai"><div class="shell commercial-split"><h2>AI, in the right order.</h2><div>' +
    '<p>Start with a task your team needs help with. Use a focused pilot to check whether AI helps and where people need to stay involved.</p>' +
    '<div class="actions ai-overview-actions">' + inline('Explore AI adoption',link('ai/')) + '</div></div></div></section>';
}

export function renderAiPage({link, inline, sectionTitle}, pageIntro) {
  const pathway = stages.map(([title, description, deliverable], index) =>
    '<li><div class="ai-stage-heading"><span class="eyebrow" aria-hidden="true">' + (index + 1) + '</span><h3>' + title +
    '</h3></div><p>' + description + '</p><p class="ai-deliverable"><strong>You receive</strong> ' + deliverable + '</p></li>').join('');

  return pageIntro('AI solutions','AI, in the right order.','Start with a specific use case, protect the data involved and keep people accountable for decisions.') +
    '<section class="section soft" id="ai-pathway"><div class="shell"><div class="commercial-heading">' +
    sectionTitle('Adoption pathway','From use case to ongoing oversight') +
    '<p>Use the stages that fit your organisation and the work already in place. A focused pilot may take two to four weeks, depending on scope and data readiness.</p></div>' +
    '<ol class="ai-pathway" role="list">' + pathway + '</ol></div></section>' +
    '<section class="section"><div class="shell text-columns"><div><h2>Implemented work</h2>' +
    '<p>A customer-support assistant that retrieves relevant information from support documents and grounds its responses in that material.</p>' +
    '<div class="actions ai-overview-actions">' + inline('Read the customer support case study',link('work/ai-customer-support/')) + '</div></div>' +
    '<div><h2>AI services</h2><p>Explore internal knowledge assistants, document processing and enquiry classification. I design approval and escalation workflows around the people responsible for the work.</p>' +
    '<div class="actions ai-overview-actions">' + inline('See automation solutions',link('solutions/') + '#automation') + '</div></div></div></section>';
}
