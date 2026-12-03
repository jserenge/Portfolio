
import {cp, mkdir, readFile, rm, stat, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createPages, escapeHtml as h} from './src/pages.mjs';
import {getWebfonts} from './src/local-fonts.mjs';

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
const keys = ['contact', 'career', 'expertise', 'faq', 'projects', 'certifications', 'clientExperience', 'testimonials', 'appliedMl'];
const data = Object.fromEntries(await Promise.all(keys.map(async (key) => [key, await load(key)])));
// Web3Forms designates this value as a public inbox-routing token. Reuse the legacy form's token.
const legacy = await readFile(path.join(repository, 'index.html'), 'utf8');
const configuredKey = process.env.PORTFOLIO_FORM_KEY ?? legacy.match(/name="access_key"\s+value="([^"]+)"/)?.[1] ?? '';
data.formKey = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(configuredKey) ? configuredKey : '';
if (process.env.PORTFOLIO_REQUIRE_FORM === '1' && !data.formKey) {
  throw new Error('Configure a verified Web3Forms access key before deploying.');
}
const validFilters = new Set(data.expertise.disciplines.map(({id}) => id));
const projectFields = ['title','id','type','summary','problem','solution','sources','method','deliverables','impact','lesson'];
const projectIds = new Set();
for (const project of data.projects) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) ||
      projectFields.some((key) => typeof project[key] !== 'string' || !project[key].trim()) ||
      !project.filters.length || project.filters.some((filter) => !validFilters.has(filter)) ||
      project.steps.length < 2 || project.steps.length > 5 || !project.stack.length ||
      projectIds.has(project.id) || (project.chart && !data.appliedMl.charts[project.chart])) {
    throw new Error('Invalid case-study configuration: ' + JSON.stringify({slug:project.slug, id:project.id}));
  }
  projectIds.add(project.id);
}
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

const art = new URL('media/social-cover.jpg', canonicalBase).href;
const themeScript = "(()=>{let theme='light';try{if(localStorage.getItem('jayswork-theme')==='dark')theme='dark'}catch{}document.documentElement.dataset.theme=theme})()";
const brand = 'JAYSWORK';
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
    '<meta property="og:image:alt" content="Jayswork’s cyan lightbulb robot beside the main portfolio headline">' +
    '<meta name="twitter:card" content="summary_large_image">';
  const html = '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + h(title) + '</title><meta name="description" content="' + h(page.description) + '">' + meta +
    '<script>' + themeScript + '</script><link rel="icon" href="' + base + 'favicon.svg" type="image/svg+xml">' +
    (webfonts.length ? '<link rel="preload" href="' + base + 'fonts/satoshi/Satoshi-Bold.woff2" as="font" type="font/woff2" crossorigin>' +
      '<link rel="stylesheet" href="' + base + 'fonts/satoshi.css">' : '') +
    '<link rel="stylesheet" href="' + base + 'site.css"><link rel="stylesheet" href="' + base + 'consultancy.css">' +
    (page.hero ? '<link rel="stylesheet" href="' + base + 'hero.css">' : '') +
    (page.appliedMl ? '<link rel="stylesheet" href="' + base + 'applied-ml.css">' : '') +
    '<script type="module" src="' + base + 'site.js"></script>' +
    '<noscript><style>.tabset .stage-panel[hidden]{display:grid!important}.tabset .stage-tabs,.chart-toggles{display:none!important}[data-chart-view][hidden]{display:block!important}</style></noscript></head><body>\n' +
    page.body + '\n</body></html>\n';
  await write(page.route.endsWith('.html') ? page.route : page.route + 'index.html', html);
}

const salesFixes = new Map([
  ['sales-analytics-page-01.png', 'silverstone-overview-01.png'],
  ['sales-analytics-page-02.png', 'silverstone-categorydrilldown-02.png'],
  ['sales-analytics-page-03.png', 'Silverstone-brandanalysis-03.png'],
  ['sales-analytics-page-04.png', 'silversone-abcanalysis-04.png'],
  ['silvrstone-categorydrilldown-02.png', 'silverstone-categorydrilldown-02.png'],
  ['silverstone-brandanalysis-03.png', 'Silverstone-brandanalysis-03.png'],
  ['silverstone-abcanalysis-04.png', 'silversone-abcanalysis-04.png']
]);

const assets = new Set([
  data.contact.cv,
  ...data.projects.flatMap(({links, visuals = []}) => [...links, ...visuals].map((item) => item.path).filter(Boolean))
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
  let html = await readFile(source, 'utf8');
  if (asset === 'assets/docs/sales-analytics.html') {
    html = html.replace(/\.\.\/images\/([a-z\d-]+\.png)/gi, (match, name) => '../images/' + (salesFixes.get(name) ?? name));
  }
  for (const match of html.matchAll(/\.\.\/images\/([^"'?#\s<>]+\.(?:png|jpg|jpeg|webp|svg))/gi)) {
    const name = match[1];
    if (name.includes('/') || name.includes('\\')) throw new Error('Unexpected supporting image path: ' + name);
    const image = 'assets/images/' + name;
    await write(image, await readFile(path.join(repository, image)));
  }
  await write(asset, html);
}
for (const file of ['media/social-cover.jpg','media/hero/robot.webp','media/hero/robot-hd.webp',
  'media/portraits/jeremiah-480.webp','media/portraits/jeremiah-800.webp']) {
  await stat(path.join(dist, file));
}

const urls = pages.filter((page) => !page.noindex).map((page) => '  <url><loc>' + h(new URL(page.route, canonicalBase).href) + '</loc></url>');
await write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>\n');
await write('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + new URL('sitemap.xml', canonicalBase).href + '\n');
await write('.nojekyll', '');
console.log('Built ' + pages.length + ' routes in Website/dist for ' + base);
