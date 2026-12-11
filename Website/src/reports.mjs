import {escapeHtml as h} from './markup.mjs';

// Standalone illustrative values. These previews contain no original report pixels or records.
const reports = {
  'sales-pipeline-intelligence': ['Pipeline visibility', 'Open deals', '', [['Lead',8],['Qualified',11],['Proposal',16],['Negotiation',7]]],
  'tender-radar': ['Tender discovery', 'Notices by review status', '', [['New',18],['Screened',27],['Matched',12],['Awaiting review',5]]],
  'enterprise-data-pipeline': ['Pipeline quality', 'Rows validated by source', '', [['Orders',840],['Inventory',620],['Contacts',430],['Returns',170]]],
  'mophones-portfolio-analytics': ['Device-finance portfolio', 'Sample accounts by repayment status', '', [['Current',640],['1–30 days',120],['31–60 days',54],['60+ days',32]]],
  'enterprise-bi-dashboards': ['Operations overview', 'Orders by region', '', [['Central',246],['Coastal',170],['Eastern',194],['Western',132]]],
  'loan-portfolio-dashboard': ['Credit portfolio overview', 'Outstanding balances by status', 'KES', [['Current',860000],['1–30 days',235000],['31–60 days',125000],['60+ days',74000]]],
  'sales-analytics-dashboard': ['Distribution sales overview', 'Sales by tyre category', 'KES', [['Passenger',840000],['Commercial',620000],['Industrial',385000],['Other',212000]]],
  'hr-management-dashboard': ['Workforce overview', 'Sample headcount by function', '', [['Operations',46],['Support',31],['Sales',24],['Finance',18]]],
  'service-desk-performance': ['Service desk overview', 'Tickets by status', '', [['New',21],['Assigned',38],['Escalated',8],['Closed',79]]],
  'journey-management-automation': ['Journey management', 'Requests by status', '', [['Draft',14],['In review',21],['Approved',33],['Completed',54]]],
  'pareto-cost-intelligence': ['Cost concentration', 'Cost by category', 'KES', [['Materials',540000],['Freight',230000],['Packaging',95000],['Other',42000]]],
  'dairy-products-sales': ['Dairy sales overview', 'Sales by product group', 'KES', [['Milk',480000],['Yogurt',310000],['Cheese',215000],['Other',125000]]],
  'hospital-services-sales': ['Hospital services overview', 'Sample visits by service', '', [['Outpatient',380],['Laboratory',240],['Imaging',115],['Specialist',91]]],
  'cab-utilisation': ['Fleet utilisation', 'Trips by shift', '', [['Morning',118],['Midday',86],['Evening',139],['Overnight',47]]],
  'appraisal-performance-reporting': ['Appraisal overview', 'Appraisals by stage', '', [['Not started',14],['In progress',32],['In review',21],['Complete',58]]]
};

const format = new Intl.NumberFormat('en-KE');

export function renderSyntheticReport(slug) {
  const report = reports[slug];
  if (!report) return '';
  const [title,metric,unit,rows] = report;
  const max = Math.max(...rows.map(([, value]) => value));
  const bars = rows.map(([name,value]) =>
    '<li><span>' + h(name) + '</span><strong>' + (unit ? unit + ' ' : '') + format.format(value) + '</strong>' +
    '<span class="preview-track" aria-hidden="true"><span style="width:' + Math.round(value / max * 100) + '%"></span></span></li>'
  ).join('');
  return '<figure class="report-preview"><figcaption><strong>' + h(title) +
    '</strong><span class="eyebrow">Synthetic report preview</span></figcaption><p>' + h(metric) + '</p><ul>' + bars + '</ul></figure>';
}
