import fs from 'node:fs';
import path from 'node:path';
import { contentDigest, modificationDate } from './sitemap-content.mjs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
require('./register-typescript.cjs');
const { releases } = require('../app/content/seo-pages.ts');
const examples = require('../content/try-examples.json');
const exampleRoutes = new Map(examples.map(item => [`/youtube-summarizer/${item.slug}`, item.id]));
const seoRoutes = new Set([...exampleRoutes.keys(), '/facts', '/changelog', '/youtube-summarizer', ...releases.map(release => release.route)]);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildDate = new Date().toISOString().slice(0, 10);
const relative = file => path.relative(root, file).replaceAll('\\', '/');
function sourceFiles(route) {
  let entry = route === '/' ? 'app/page.tsx' : `app${route}/page.tsx`;
  if (exampleRoutes.has(route)) entry = 'app/youtube-summarizer/[slug]/page.tsx';
  if (route.startsWith('/mcp/tools/')) entry = 'app/mcp/tools/[tool]/page.tsx';
  if (route.startsWith('/use-cases/')) entry = 'app/use-cases/[slug]/page.tsx';
  if (fs.existsSync(path.join(root, `app${route}/route.ts`))) entry = `app${route}/route.ts`;
  if (!fs.existsSync(path.join(root, entry))) {
    entry = route.startsWith('/compare/') ? 'app/compare/[slug]/page.tsx' : route.startsWith('/changelog/') ? 'app/changelog/[version]/page.tsx' : route.startsWith('/features/') ? 'app/features/[slug]/page.tsx' : 'app/blog/[slug]/page.tsx';
  }
  const found = new Set();
  function visit(file) {
    if (!fs.existsSync(file) || found.has(file)) return;
    found.add(file);
    if (!/\.[cm]?[jt]sx?$/.test(file)) return;
    const source = fs.readFileSync(file, 'utf8');
    for (const match of source.matchAll(/(?:from\s*|import\s*)["'](\.[^"']+)["']/g)) {
      const base = path.resolve(path.dirname(file), match[1]);
      const resolved = [base, ...['.ts', '.tsx', '.json', '.css'].map(ext => base + ext)].find(candidate => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
      if (resolved) visit(resolved);
    }
  }
  visit(path.join(root, entry));
  if (exampleRoutes.has(route)) visit(path.join(root, 'public/try/examples', exampleRoutes.get(route) + '.json'));
  visit(path.join(root, 'app/layout.tsx'));
  if (route.startsWith('/use-cases/')) {
    for (const file of ['public/llms.txt', 'public/mcp/manifest.json', 'scripts/generate-use-cases.cjs']) visit(path.join(root, file));
  }
  if (route.startsWith('/blog/') && route !== '/blog/rss.xml') visit(path.join(root, `content${route}.md`));
  if (route.startsWith('/compare/') && route !== '/compare/notebooklm') visit(path.join(root, `content/compare/uoink-vs-${route.split('/').at(-1)}.md`));
  if (route === '/facts') visit(path.join(root, 'public/llms.txt'));
  return [...found].map(relative);
}
// Reconcile against this build, so added pages appear and retired URLs disappear.
// The registry and generated use cases must agree with the exported routes.
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'public/mcp/manifest.json'), 'utf8'));
const useCases = JSON.parse(fs.readFileSync(path.join(root, 'app/content/use-cases.generated.json'), 'utf8'));
const prerender = JSON.parse(fs.readFileSync(path.join(root, '.next/prerender-manifest.json'), 'utf8'));
// A sitemap lists canonical pages only. Routes that vercel.json redirects (308s
// to their new home) and machine-readable JSON endpoints stay out of it.
const redirected = new Set(JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')).redirects.map(item => item.source));
const sitemapRoute = route => !route.startsWith('/_') && !route.startsWith('/api/') && !redirected.has(route);
const exportedRoutes = Object.keys(prerender.routes).filter(sitemapRoute);
const toolRoutes = manifest.tools.map(tool => `/mcp/tools/${tool.name}`);
const useCaseRoutes = useCases.pages.map(page => page.route);
for (const route of [...seoRoutes, ...toolRoutes, ...useCaseRoutes]) {
  if (!exportedRoutes.includes(route)) throw new Error(`Missing exported sitemap route: ${route}`);
}
const routes = new Set([
  ...exportedRoutes.filter(route => !route.startsWith('/mcp/tools/') && !route.startsWith('/use-cases/')),
  ...toolRoutes, ...useCaseRoutes,
]);
const previous = fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8');
const priorities = new Map([...previous.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, body]) => [
  new URL(body.match(/<loc>(.*?)<\/loc>/)[1]).pathname, body.match(/<priority>.*?<\/priority>/)?.[0] || '',
]));
const template = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...routes].sort().map(route => `  <url><loc>https://uoink.app${route === '/' ? '' : route}</loc><lastmod></lastmod>${priorities.get(route) || ''}</url>`).join('\n')}\n</urlset>\n`;
// The history is committed with the export's sitemap, so builds from a zip or
// a shallow checkout assign the same dates as a full repository checkout.
const historyFile = path.join(root, 'content/sitemap-history.json');
const history = JSON.parse(fs.readFileSync(historyFile, 'utf8'));
const nextHistory = {};
const evidence = [];
const cookbook = require('../content/cookbook-openrouter.json');
const xmlText = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const cookbookVideo = `
    <video:video xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
      <video:thumbnail_loc>${xmlText(new URL(cookbook.explainer.poster, 'https://uoink.app').href)}</video:thumbnail_loc>
      <video:title>One video from the pieces</video:title>
      <video:description>The generated lunar clip, edited images and spoken recap from the OpenRouter cookbook run on ${xmlText(cookbook.ranOn)}.</video:description>
      <video:content_loc>${xmlText(new URL(cookbook.explainer.video, 'https://uoink.app').href)}</video:content_loc>
    </video:video>
  `;
const sitemap = template.replace(/<url>([\s\S]*?)<\/url>/g, (block, body) => {
  const route = new URL(body.match(/<loc>(.*?)<\/loc>/)[1]).pathname;
  const files = sourceFiles(route);
  const filename = route === '/' ? 'index.html' : route.slice(1) + (route.endsWith('.xml') ? '' : '.html');
  const digest = contentDigest(fs.readFileSync(path.join(root, 'out', filename), 'utf8'), route);
  const registryDate = route.startsWith('/mcp/tools/') ? manifest.generated : undefined;
  const date = modificationDate(history[route], digest, buildDate, registryDate);
  nextHistory[route] = { date, digest };
  evidence.push({ route, lastmod: date, digest, files });
  if (route === '/cookbook/openrouter') block = block.replace('</url>', cookbookVideo + '</url>');
  return block.replace(/<lastmod>.*?<\/lastmod>/, `<lastmod>${date}</lastmod>`);
});
fs.writeFileSync(historyFile, JSON.stringify(nextHistory, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'public/sitemap.xml'), sitemap);
fs.writeFileSync(path.join(root, 'out/sitemap.xml'), sitemap);
fs.mkdirSync(path.join(root, '_scratch/shots-hero'), { recursive: true });
fs.writeFileSync(path.join(root, '_scratch/shots-hero/sitemap-dates.json'), JSON.stringify(evidence, null, 2));
console.log(`sitemap: ${evidence.length} route dates from exported content`);
fs.mkdirSync(path.join(root, '_scratch/shots-seo'), { recursive: true });
fs.writeFileSync(path.join(root, '_scratch/shots-seo/sitemap-dates.json'), JSON.stringify(evidence, null, 2));
