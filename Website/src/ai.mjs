const stages = [
  ['Check data readiness', 'Review the quality, ownership and sensitivity of the information the system would use.'],
  ['Choose a use case', 'Start with a task where AI can assist a real decision or reduce repetitive work. Agree what a useful result looks like.'],
  ['Set safeguards', 'Define human review and escalation, role-based access, data protection and what to log.'],
  ['Run a focused pilot', 'Use approved data to test usefulness, errors and handoffs. A tightly scoped pilot may take two to four weeks, depending on scope and data readiness.'],
  ['Prepare for rollout', 'Document the workflow, train users and agree who owns the system and its exceptions.'],
  ['Monitor and improve', 'Review quality, overrides, errors and costs. Update the system and training as the work changes.']
];

export function renderAiOverview({link, inline}) {
  return '<section class="section soft" id="ai"><div class="shell commercial-split"><h2>AI, in the right order.</h2><div>' +
    '<p>Start with a task your team needs help with. Use a focused pilot to check whether AI helps and where people need to stay involved.</p>' +
    '<div class="actions ai-overview-actions">' + inline('Explore AI adoption',link('ai/')) + '</div></div></div></section>';
}

export function renderAiPage({link, inline, sectionTitle}, pageIntro) {
  const staircase = stages.map(([title, description], index) =>
    '<li style="--step:' + index + '"><h3>' + title + '</h3><p>' + description + '</p></li>').join('');

  return pageIntro('AI solutions','AI, in the right order.','Start with a specific use case, protect the data involved and keep people accountable for decisions.') +
    '<section class="section soft"><div class="shell commercial-split"><div>' +
    sectionTitle('Adoption pathway','From use case to ongoing oversight') +
    '<p>This is one possible progression. Use the steps that fit your organisation, risk and the work already in place.</p></div>' +
    '<ol class="ai-staircase">' + staircase + '</ol></div></section>' +
    '<section class="section"><div class="shell text-columns"><div><h2>Implemented work</h2>' +
    '<p>A customer-support assistant that retrieves relevant information from support documents and grounds its responses in that material.</p>' +
    '<div class="actions ai-overview-actions">' + inline('Read the customer support case study',link('work/ai-customer-support/')) + '</div></div>' +
    '<div><h2>AI services</h2><p>Explore internal knowledge assistants, document processing and enquiry classification. I design approval and escalation workflows around the people responsible for the work.</p>' +
    '<div class="actions ai-overview-actions">' + inline('See automation solutions',link('solutions/') + '#automation') + '</div></div></div></section>';
}
