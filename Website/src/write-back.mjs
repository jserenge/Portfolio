export const startingDeals = [8,11,16,7];
const stages = ['Lead','Qualified','Proposal','Negotiation'];
const steps = ['Spot it in Power BI','Fix it in the app','Report updates'];

export function renderWriteBackDemo() {
  const progression = steps.map((step,index) => '<li' + (index === 0 ? ' aria-current="step"' : '') + '>' + step + '</li>').join('');
  const bars = stages.map((stage,index) => '<li><span>' + stage + '</span><strong data-deal-count>' + startingDeals[index] +
    '</strong><span class="preview-track" aria-hidden="true"><span data-deal-bar style="width:' + Math.round(startingDeals[index] / 18 * 100) +
    '%"></span></span></li>').join('');
  return '<section class="section" id="write-back-demo"><div class="shell"><div class="commercial-heading">' +
    '<span class="eyebrow">Illustrative demo</span><h2>Turn insight into action</h2>' +
    '<p>Spot a stalled deal, move it in the app and refresh the report. The demo uses made-up data and simulates a Fabric write-back in your browser.</p></div>' +
    '<div class="write-back" data-write-back><ol class="write-back-steps" aria-label="Demo steps">' + progression + '</ol>' +
    '<div class="write-back-panels"><figure class="report-preview"><figcaption><strong>Power BI</strong>' +
    '<span class="eyebrow">Open deals by stage</span></figcaption><ul>' + bars + '</ul></figure>' +
    '<div class="write-back-deal"><p class="eyebrow">Fabric app · Sample deal 2041</p><h3>Warehouse forecasting</h3>' +
    '<p class="deal-stage" data-deal-stage>21 days at Proposal</p><p>KES 480,000</p>' +
    '<p data-write-back-state>Waiting for a change.</p></div></div>' +
    '<p class="demo-status" role="status" data-demo-status>Proposal has the most open deals. Find the deal that has been there for 21 days.</p>' +
    '<div class="actions" data-demo-actions hidden><button type="button" class="button primary" data-demo-next>Review stuck deal</button>' +
    '<button type="button" class="button" data-demo-reset>Reset demo</button></div>' +
    '<noscript><p>Enable JavaScript to move the deal and refresh the sample report.</p></noscript></div></div></section>';
}
