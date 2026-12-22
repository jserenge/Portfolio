
import {cp, mkdir, readFile, rm, stat, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createPages, escapeHtml as h} from './src/pages.mjs';
import {getWebfonts} from './src/local-fonts.mjs';
import {validateEvidence, projectEvidence} from './src/evidence.mjs';

const website = fileURLToPath(new URL('.', import.meta.url));
const repository = path.resolve(website, '..');
const dist = path.resolve(website, 'dist');
const canonicalBase = new URL('https://jserenge.github.io/Portfolio/');
const base = process.env.PORTFOLIO_BASE ?? canonicalBase.pathname;
const fontDirectory = process.env.PORTFOLIO_FONT_DIRECTORY ??
  path.join(repository, 'FontshareKit-2612000335', 'Satoshi', 'Fonts', 'WEB', 'fonts');
const webfonts = await getWebfonts(fontDirectory);

if (!/^\/(?:[a-zA-Z0-9][a-zA-Z0-9._-]*\/)*$/.test(base)) {
  throw new Error('PORTFOLIO_BASE must be an absolute URL path with a trailing slash.');
}
const load = async (key) => JSON.parse(await readFile(path.join(repository, 'Portfolio_Content', key + '.json'), 'utf8'));
const keys = ['contact', 'career', 'expertise', 'faq', 'projects', 'certifications', 'clientExperience', 'testimonials', 'appliedMl', 'commercial'];
const data = Object.fromEntries(await Promise.all(keys.map(async (key) => [key, await load(key)])));
if (process.env.PORTFOLIO_REVIEW_CASES === '1') {
  data.commercial.featured[0] = data.commercial.reviewLead;
} else {
  data.projects = data.projects.filter(project => project.catalogue.engagement !== 'implementation-review');
  delete data.commercial.archiveGroups.stage['implementation-review'];
}
// Web3Forms designates this value as a public inbox-routing token. Reuse the legacy form's token.
const legacy = await readFile(path.join(repository, 'index.html'), 'utf8');
const configuredKey = process.env.PORTFOLIO_FORM_KEY ?? legacy.match(/name="access_key"\s+value="([^"]+)"/)?.[1] ?? '';
data.formKey = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(configuredKey) ? configuredKey : '';
if (process.env.PORTFOLIO_REQUIRE_FORM === '1' && !data.formKey) {
  throw new Error('Configure a verified Web3Forms access key before deploying.');
}
const validFilters = new Set(data.expertise.disciplines.map(({id}) => id));
const knownSolutions = new Set([...data.commercial.solutions,...data.commercial.specialties].map(({id}) => id));
const knownProjects = new Set(data.projects.map(({slug}) => slug));
const groups = data.commercial.archiveGroups;
const proofRoot = 'media/recovered/';
const projectFields = ['title','id','type','summary','problem','solution','sources','method','deliverables','impact','lesson'];
const projectIds = new Set();
const isHttps = url => typeof url === 'string' && URL.canParse(url) && new URL(url).protocol === 'https:';
for (const project of data.projects) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) ||
      projectFields.some((key) => typeof project[key] !== 'string' || !project[key].trim()) ||
      !project.filters.length || project.filters.some((filter) => !validFilters.has(filter)) ||
      project.steps.length < 2 || project.steps.length > 5 || !project.stack.length ||
      projectIds.has(project.id) || (project.chart && !data.appliedMl.charts[project.chart])) {
    throw new Error('Invalid case-study configuration: ' + JSON.stringify({slug:project.slug, id:project.id}));
  }
  projectIds.add(project.id);
  const {industry, engagement, problem, solutions} = project.catalogue;
  if (!Object.hasOwn(groups.industry, industry) || !Object.hasOwn(groups.stage, engagement) ||
      problem.some(key => !Object.hasOwn(groups.problem, key)) || solutions.some(key => !knownSolutions.has(key)) ||
      (project.preview && !project.preview.path.startsWith(proofRoot))) {
    throw new Error('Invalid archive classification or redacted evidence for ' + project.slug);
  }
  if (project.evidence) validateEvidence(project.evidence,project.slug);
  if (project.demo?.embed) validateEvidence(projectEvidence(project),project.slug);
  if (project.evidence?.type === 'chart' && !project.chart) throw new Error('Chart evidence requires a configured chart: ' + project.slug);
  if (project.demo) {
    const {path: demoPath, url, kind, embed, clearance} = project.demo;
    const invalidEmbed = embed && (!isHttps(embed.url) || typeof embed.title !== 'string' || !embed.title.trim() ||
      (kind === 'original' && (typeof clearance !== 'string' || !clearance.trim())));
    if (!['synthetic','original'].includes(kind) || (!demoPath && !url && !embed) || (demoPath && url) ||
        (url && !isHttps(url)) || invalidEmbed) {
      throw new Error('Invalid demo destination, evidence kind, iframe title or publication clearance: ' + project.slug);
    }
  }
}
const linkedProjects = [
  ...data.commercial.featured, ...data.commercial.solutions.flatMap(solution => solution.projects),
  ...data.commercial.industryExamples.map(example => example.project),
  ...Object.values(data.commercial.legacyEvidence), ...data.testimonials.filter(item => item.related).map(item => item.related)
];
if (linkedProjects.some(slug => !knownProjects.has(slug))) throw new Error('The commercial catalogue links to a project unavailable in this build.');
for (const slug of data.appliedMl.featured) {
  if (!data.projects.some(project => project.slug === slug && project.chart)) {
    throw new Error('Applied ML case study requires a configured chart: ' + slug);
  }
}
const pages = createPages(base, data);
if (new Set(pages.map(({route}) => route)).size !== pages.length) throw new Error('A route is declared twice.');

async function write(relative, value) {
  const destination = path.resolve(dist, relative);
  const within = path.relative(dist, destination);
  if (!within || within === '..' || within.startsWith('..' + path.sep) || path.isAbsolute(within)) {
    throw new Error('Output path leaves dist: ' + relative);
  }
  await mkdir(path.dirname(destination), {recursive:true});
  await writeFile(destination, value);
}
if (path.dirname(dist) !== path.resolve(website) || path.basename(dist) !== 'dist') {
  throw new Error('Unexpected output location: ' + dist);
}
await rm(dist, {recursive:true, force:true});
await cp(path.join(website, 'public'), dist, {recursive:true});
await cp(path.join(website, 'src', 'site.js'), path.join(dist, 'site.js'));
await cp(path.join(website, 'src', 'animation'), path.join(dist, 'animation'), {recursive:true});
for (const [filename, bytes] of webfonts) await write('fonts/satoshi/' + filename, bytes);
for (const [organization, logo] of Object.entries(data.clientExperience.logos ?? {})) {
  if (!data.clientExperience.organizations.includes(organization) ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:png|svg)$/.test(logo.file) ||
      ![logo.width, logo.height, logo.displayWidth, logo.mobileWidth ?? logo.displayWidth].every(value => Number.isInteger(value) && value > 0)) {
    throw new Error('Invalid client logo configuration: ' + organization);
  }
  await write('media/clients/' + logo.file, await readFile(path.join(repository,'Brand_Assets','Client_Logos',logo.file)));
}

// Bundle only the styles shared by every page. Hero and ML remain conditional.
const coreStyles = await Promise.all(['site.css','consultancy.css','commercial.css'].map(file=>readFile(path.join(website,'public',file),'utf8')));
const localFontCss = webfonts.length ? (await readFile(path.join(website,'public','fonts','satoshi.css'),'utf8')).replaceAll('url("satoshi/','url("fonts/satoshi/') : '';
await write('core.css', [localFontCss,...coreStyles].join('\n'));

const art = new URL('media/brand/social-cover.jpg?v=personal-wordmark', canonicalBase).href;
const {name: brand, role: brandRole} = data.commercial.brand;
const personId = new URL('#jeremiah-serenge', canonicalBase).href;
const businessSchema = JSON.stringify({
  '@context':'https://schema.org',
  '@graph': [
    {'@type':'Person', '@id':personId, name:brand, jobTitle:brandRole, url:canonicalBase.href,
      image:new URL('media/portraits/jeremiah-at-desk-800.webp', canonicalBase).href, sameAs:[data.contact.linkedin,data.contact.github]},
    {'@type':'Service', name:'Data and analytics consulting', url:new URL('solutions/', canonicalBase).href,
      provider:{'@id':personId}, image:art,
      description:'Independent consultancy for data platforms, business intelligence, machine learning and automation.',
      hasOfferCatalog:{'@type':'OfferCatalog', name:'Analytics solutions', itemListElement:data.commercial.solutions.map(({title}) =>
        ({'@type':'Offer', itemOffered:{'@type':'Service', name:title}}))}}
  ]
}).replaceAll('<','\\u003c');
for (const page of pages) {
  const title = page.route ? page.title + ' | ' + brand : page.title;
  const canonical = new URL(page.route, canonicalBase).href;
  const meta = page.noindex ? '<meta name="robots" content="noindex">' :
    '<link rel="canonical" href="' + h(canonical) + '">' +
    '<meta property="og:type" content="' + (page.project ? 'article' : 'website') + '">' +
    '<meta property="og:site_name" content="' + h(brand) + '">' +
    '<meta property="og:title" content="' + h(title) + '">' +
    '<meta property="og:description" content="' + h(page.description) + '">' +
    '<meta property="og:url" content="' + h(canonical) + '">' +
    '<meta property="og:image" content="' + h(art) + '">' +
    '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
    '<meta property="og:image:alt" content="' + h(brand + ' beside the cyan lightbulb robot') + '">' +
    '<meta name="twitter:card" content="summary_large_image">';
  const html = '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + h(title) + '</title><meta name="description" content="' + h(page.description) + '">' + meta +
    '<meta name="color-scheme" content="light"><link rel="icon" href="' + base + 'media/hero/favicon.png" type="image/png" sizes="64x64">' +
    (page.hero ? '<script type="application/ld+json">' + businessSchema + '</script>' : '') +
    (webfonts.length ? '<link rel="preload" href="' + base + 'fonts/satoshi/Satoshi-Bold.woff2" as="font" type="font/woff2" crossorigin>' : '') +
    '<link rel="stylesheet" href="' + base + 'core.css">' +
    (page.hero ? '<link rel="stylesheet" href="' + base + 'hero.css">' : '') +
    (page.appliedMl ? '<link rel="stylesheet" href="' + base + 'applied-ml.css">' : '') +
    '<script type="module" src="' + base + 'site.js"></script>' +
    '<noscript><style>.tabset .stage-panel[hidden]{display:grid!important}.tabset .stage-tabs,.chart-toggles{display:none!important}[data-chart-view][hidden]{display:block!important}</style></noscript></head><body>\n' +
    page.body + '\n</body></html>\n';
  await write(page.route.endsWith('.html') ? page.route : page.route + 'index.html', html);
}

const assets = new Set([
  data.contact.cv,
  ...data.projects.flatMap(({links, visuals = [], demo}) =>
    [...links, ...visuals, ...(demo ? [demo] : [])].map(item => item.path).filter(Boolean))
]);
for (const asset of assets) {
  if (!asset.startsWith('assets/') || asset.split('/').includes('..') || asset.includes('\\')) {
    throw new Error('Expected a repository-relative path under assets/: ' + asset);
  }
  const source = path.join(repository, asset);
  if (!asset.endsWith('.html')) {
    await write(asset, await readFile(source));
    continue;
  }
  await write(asset, await readFile(source, 'utf8'));
}
for (const [legacyPath, slug] of Object.entries(data.commercial.legacyEvidence)) {
  const destination = h(base + 'work/' + slug + '/');
  // Keep the old document URL usable without publishing the raw screenshot gallery.
  await write(legacyPath, '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">' +
    '<title>Portfolio evidence | ' + h(brand) + '</title><meta name="robots" content="noindex">' +
    '<meta http-equiv="refresh" content="0;url=' + destination + '"><body><h1>This portfolio evidence has moved</h1>' +
    '<p><a href="' + destination + '">Open the case study</a></p></body></html>');
}
for (const file of ['media/brand/social-cover.jpg','media/brand/symbol.svg','media/brand/symbol-dark.svg',
  'media/brand/horizontal-light.svg','media/brand/horizontal-dark.svg','media/brand/favicon.svg',
  ...data.projects.flatMap(project => [project.preview?.path,project.evidence?.source,project.evidence?.fallback?.source].filter(Boolean)),'media/hero/robot.webp','media/hero/robot-hd.webp','media/hero/favicon.png',
  'media/portraits/jeremiah-at-desk-480.webp','media/portraits/jeremiah-at-desk-800.webp']) {
  await stat(path.join(dist, file));
}

const urls = pages.filter((page) => !page.noindex).map((page) => '  <url><loc>' + h(new URL(page.route, canonicalBase).href) + '</loc></url>');
await write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>\n');
await write('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + new URL('sitemap.xml', canonicalBase).href + '\n');
await write('.nojekyll', '');
console.log('Built ' + pages.length + ' routes in Website/dist for ' + base);
