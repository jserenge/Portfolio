import {escapeHtml as h} from './markup.mjs';

const categories = [
  ['bi','BI & Reporting'],
  ['data-engineering','Data Engineering'],
  ['analytics','Analytics'],
  ['ml','Machine Learning'],
  ['automation-ai','Automation & AI']
];

const categoryNames = new Map(categories);
const statusNames = {live:'Live report',preview:'Synthetic preview','case-study':'Case study'};

function thumbnail(helpers, item, extra = '') {
  return '<img src="' + helpers.link(item.thumb) + '" width="1200" height="675" loading="lazy" decoding="async" alt="' +
    h(item.thumbAlt) + '"' + extra + '>';
}

function featureCard(helpers, item) {
  const category = item.categories[0] ?? 'all';
  return '<article class="feature-work-card"><a href="' + helpers.link('work/') + '#' + h(category) + '">' +
    thumbnail(helpers,item) + '<span class="eyebrow">' + h(categoryNames.get(category) ?? 'Selected work') + '</span>' +
    '<h3>' + h(item.title) + '</h3><p>' + h(item.question) + '</p><span class="text-link">Explore this work <span aria-hidden="true">↗</span></span>' +
    '</a></article>';
}

export function renderFeaturedWork(helpers, items) {
  const featured = items.filter(item => item.featured === true);
  return '<section class="section" id="featured-work"><div class="shell"><div class="commercial-heading"><h2>Featured work</h2></div>' +
    '<div class="featured-work-grid">' + featured.map(item => featureCard(helpers,item)).join('') + '</div>' +
    '<div class="featured-demo"><div><span class="eyebrow">Interactive sample · synthetic data</span><h3>Explore a weekly signal</h3>' +
    '<p>Illustrative support requests by weekday. Hover or focus a bar to reveal its sample value.</p></div>' +
    '<div class="mini-chart" role="group" aria-label="Synthetic support requests by weekday">' +
    [['Mon','12'],['Tue','19'],['Wed','14'],['Thu','23'],['Fri','17']].map(([day,value]) =>
      '<button class="mini-chart-point" type="button" data-mini-tooltip="' + day + ' · ' + value +
      ' requests (synthetic data)" aria-label="' + day + ': ' + value + ' requests, synthetic data" style="--bar-height:' +
      Number(value) * 5 + 'px"><span class="mini-chart-bar"></span><span>' + day + '</span></button>').join('') +
    '</div><p class="mini-chart-status" data-mini-chart-status role="status" aria-live="polite">Sample values are synthetic, not client results.</p></div>' +
    '<p class="verified-results-slot"><strong>Verified outcomes</strong> · Results can be added when supporting evidence is approved.</p>' +
    '<div class="actions"><a class="button primary" href="' + helpers.link('work/') + '">Explore all work <span aria-hidden="true">↗</span></a></div></div></section>';
}

function workCard(helpers, item) {
  return '<article class="work-card" data-work-card data-categories="' + h(item.categories.join(' ')) + '">' +
    '<button class="work-card-open" type="button" data-work-open="' + h(item.id) + '" aria-haspopup="dialog">' +
    thumbnail(helpers,item) + '<span class="work-card-copy"><span class="work-card-meta"><span class="badge">' +
    h(statusNames[item.status]) + '</span><span class="eyebrow">' + h(item.dataNote) + '</span></span>' +
    '<strong class="work-card-title">' + h(item.title) + '</strong><span class="work-card-question">' + h(item.question) +
    '</span></span></button></article>';
}

export function renderWorkGallery(helpers, items) {
  const filterButtons = [['all','All'],...categories].map(([id,name]) =>
    '<button id="' + h(id) + '" type="button" data-work-filter="' + h(id) + '" aria-pressed="' + String(id === 'all') + '">' +
    h(name) + '</button>').join('');
  const data = JSON.stringify(items).replaceAll('<','\\u003c');
  return '<section class="section work-gallery" id="work-gallery" data-work-gallery><div class="shell">' +
    '<div class="work-filters" role="group" aria-label="Filter work by category">' + filterButtons + '</div>' +
    '<p class="work-count" role="status" aria-live="polite" data-work-count></p>' +
    '<div class="work-grid" data-work-grid>' + items.map(item => workCard(helpers,item)).join('') +
    '</div><p class="work-empty" data-work-empty hidden>No work matches this category yet.</p></div>' +
    '<script type="application/json" data-work-items>' + data + '</script></section>' +
    '<dialog class="work-dialog" data-work-dialog aria-labelledby="work-dialog-title">' +
    '<div class="work-dialog-panel"><button type="button" class="icon-button work-dialog-close" data-dialog-close aria-label="Close work details">×</button>' +
    '<div class="work-dialog-grid">' + thumbnail(helpers,items[0],' data-dialog-image') +
    '<div class="work-dialog-copy"><span class="badge" data-dialog-status></span><h2 id="work-dialog-title" data-dialog-title></h2>' +
    '<p data-dialog-question></p><p class="work-dialog-outcome" data-dialog-outcome hidden></p>' +
    '<p class="work-dialog-note" data-dialog-note></p><ul class="tags" data-dialog-tools></ul>' +
    '<div class="actions"><a class="button primary" data-dialog-case hidden>View case study <span aria-hidden="true">↗</span></a>' +
    '<button type="button" class="button" data-load-report hidden>Load interactive report</button></div>' +
    '<div class="work-embed" data-work-embed hidden><img src="" alt="" width="1200" height="675" data-embed-fallback>' +
    '<p class="sr-only" role="status" data-embed-status>Interactive report not loaded.</p></div></div></div></div></dialog>';
}
