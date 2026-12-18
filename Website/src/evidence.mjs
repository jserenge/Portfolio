
import {escapeHtml as h} from './markup.mjs';
import {renderSyntheticReport} from './reports.mjs';

const types = new Set(['synthetic','chart','architecture','screenshot','redacted','embed','external']);
const evidenceLabels = {
  synthetic:'Synthetic report preview', chart:'Illustrative analytical chart',
  architecture:'Architecture diagram', screenshot:'Original screenshot',
  redacted:'Redacted screenshot', embed:'Interactive demonstration', external:'External demonstration'
};
const publicImage = path => typeof path === 'string' && /^media\/(?:evidence|recovered)\/[a-z0-9_/-]+\.(?:png|webp|jpg|jpeg|avif)$/i.test(path) && !path.includes('..');
const https = value => typeof value === 'string' && URL.canParse(value) && new URL(value).protocol === 'https:';
const aspect = config => config?.aspectRatio ?? '16/9';

export function validateEvidence(config,slug) {
  if (!config) return;
  const fail = () => { throw new Error('Invalid project evidence configuration: ' + slug); };
  if (!types.has(config.type) || typeof config.title !== 'string' || !config.title.trim()
      || !/^[1-9]\d{0,3}\/[1-9]\d{0,3}$/.test(aspect(config))) fail();
  if (['screenshot','redacted'].includes(config.type)
      && (!publicImage(config.source) || typeof config.alt !== 'string' || !config.alt.trim()
          || typeof config.clearance !== 'string' || !config.clearance.trim())) fail();
  if (config.fallback && (!publicImage(config.fallback.source) || typeof config.fallback.alt !== 'string'
      || !config.fallback.alt.trim() || typeof config.fallback.clearance !== 'string' || !config.fallback.clearance.trim())) fail();
  if (['embed','external'].includes(config.type)) {
    if (!https(config.url) || typeof config.clearance !== 'string' || !config.clearance.trim()) fail();
    if (config.externalUrl && !https(config.externalUrl)) fail();
  }
  if (config.type === 'embed') {
    const origin = new URL(config.url).origin;
    const allowedPowerBI = config.provider === 'power-bi' && origin === 'https://app.powerbi.com';
    const allowedApp = config.provider === 'approved-app' && origin === config.approvedOrigin
      && !['https://jserenge.github.io'].includes(origin);
    if (!allowedPowerBI && !allowedApp) fail();
    if (config.loading && !['click','lazy'].includes(config.loading)) fail();
  }
  if (config.source && !['screenshot','redacted'].includes(config.type)) fail();
}

export function projectEvidence(project) {
  if (project.evidence) return project.evidence;
  // Compatibility with the existing per-project data fields.
  if (project.preview) return {type:'redacted', title:project.title, source:project.preview.path,
    alt:project.preview.alt, caption:project.preview.caption};
  if (project.demo?.embed) return {type:'embed', title:project.demo.embed.title,
    url:project.demo.embed.url, externalUrl:project.demo.url, provider:project.demo.embed.provider ?? 'power-bi',
    approvedOrigin:project.demo.embed.approvedOrigin, clearance:project.demo.clearance,
    loading:'click', caption:project.demo.note};
  return null;
}

function image(helpers,source,alt) {
  return '<img class="evidence-image" src="' + helpers.link(source) +
    '" alt="' + h(alt) + '" loading="lazy" decoding="async">';
}
function embedMarkup(helpers,config,fallback,compact) {
  const destination = h(config.externalUrl ?? config.url);
  const external = '<a class="text-link" href="' + destination + '" target="_blank" rel="noopener">Open full report or demo ↗</a>';
  if (compact) return fallback + '<div class="evidence-actions">' + external + '</div>';
  const attrs = ' title="' + h(config.title) + '" loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" referrerpolicy="no-referrer" allowfullscreen';
  if (config.loading === 'lazy') {
    return '<div class="evidence-media" style="--evidence-ratio:' + aspect(config) + '"><iframe src="' +
      h(config.url) + '"' + attrs + '></iframe></div><div class="evidence-actions">' + external + '</div>';
  }
  return '<div data-project-embed data-url="' + h(config.url) + '" data-title="' + h(config.title) +
    '" style="--evidence-ratio:' + aspect(config) + '"><div data-embed-fallback>' + fallback +
    '</div><div class="evidence-actions"><button class="button" type="button" data-embed-toggle>Load interactive preview</button>' +
    external + '</div><p class="evidence-status" role="status" data-embed-status></p></div>';
}

export function renderProjectPreview(helpers,project,{flow,chart='',compact=false,includeWorkflow=true,interactiveEmbed=false}={}) {
  const config = projectEvidence(project);
  const report = renderSyntheticReport(project.slug);
  const story = project.caseStudy;
  const workflow = () => flow(story?.visualSteps ?? project.steps, story?.visualTitle ?? 'Project workflow');
  const defaultType = chart ? 'chart' : report ? 'synthetic' : 'architecture';
  const defaultVisual = () => chart || report || (includeWorkflow ? workflow() : '');
  let kind = config?.type ?? defaultType;
  let content;
  if (!config) content = defaultVisual() + (!compact && chart && report ? report : '');
  else if (kind === 'screenshot' || kind === 'redacted') content = '<div class="evidence-media" style="--evidence-ratio:' + aspect(config) + '">' + image(helpers,config.source,config.alt) + '</div>';
  else if (kind === 'embed') {
    const fallback = config.fallback ? '<div class="evidence-media">' + image(helpers,config.fallback.source,config.fallback.alt) + '</div>' : (defaultVisual() || workflow());
    content = embedMarkup(helpers,config,fallback,compact && !interactiveEmbed);
  } else if (kind === 'external') {
    content = (config.fallback ? '<div class="evidence-media">' + image(helpers,config.fallback.source,config.fallback.alt) + '</div>' : defaultVisual() || workflow()) +
      '<div class="evidence-actions"><a class="text-link" href="' + h(config.url) + '" target="_blank" rel="noopener">Open demonstration ↗</a></div>';
  } else if (kind === 'synthetic') content = report;
  else if (kind === 'chart') content = chart;
  else content = workflow();
  if (!content) return '';
  return '<div class="evidence-frame" data-evidence-kind="' + h(kind) + '" role="group" aria-label="' + h(config?.title ?? project.title) +
    ' evidence"><div class="evidence-kind">' + h(evidenceLabels[kind]) + '</div><div class="evidence-body">' + content +
    '</div>' + (config?.caption ? '<p class="evidence-caption">' + h(config.caption) + '</p>' : '') + '</div>';
}

export function projectEvidenceLabel(project) {
  const config = projectEvidence(project);
  return evidenceLabels[config?.type ?? (project.chart ? 'chart' : renderSyntheticReport(project.slug) ? 'synthetic' : 'architecture')];
}

