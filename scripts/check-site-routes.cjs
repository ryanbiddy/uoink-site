// Check the entire export, including routes outside the individual SEO suites.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'out');
const origin = 'https://uoink.app';
const read = file => fs.readFileSync(file, 'utf8');
const decode = text => text.replace(/&(?:amp|quot|apos|lt|gt|#x27|#39);/g, value => ({
  '&amp;': '&', '&quot;': '"', '&apos;': "'", '&#x27;': "'", '&#39;': "'", '&lt;': '<', '&gt;': '>',
}[value]));
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
function resolve(route) {
  const base = path.resolve(out, '.' + decodeURIComponent(route));
  if (base !== out && !base.startsWith(out + path.sep)) return undefined;
  return [base, base + '.html', path.join(base, 'index.html')].find(file => fs.existsSync(file) && fs.statSync(file).isFile());
}
// Redirected routes (vercel.json) and JSON endpoints are exported but not canonical pages.
const config = JSON.parse(read(path.join(root, 'vercel.json')));
const redirected = new Set(config.redirects.map(item => item.source));
const isDownload = require('./download-route.cjs');
const expected = Object.keys(JSON.parse(read(path.join(root, '.next/prerender-manifest.json'))).routes)
  .filter(route => !route.startsWith('/_') && !route.startsWith('/api/') && !redirected.has(route)).sort();
const actual = [...read(path.join(out, 'sitemap.xml')).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname).sort();
assert.equal(actual.length, new Set(actual).size, 'Duplicate sitemap route');
assert(actual.includes('/youtube-summarizer'), 'YouTube summarizer must be an exported canonical route');
assert.deepEqual(actual, expected, 'Sitemap must match every exported canonical page and RSS route');
for (const route of actual) assert(resolve(route), `Sitemap target missing: ${route}`);
const issues = [];
const home = read(path.join(out, 'index.html'));
const sampleMain = read(resolve('/sample')).match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
for (const page of [home, sampleMain]) {
  assert(page.includes('href="/youtube-summarizer"'), 'YouTube summarizer must be linked from the site navigation and sample library');
}
const homeTitle = 'Uoink | Save YouTube and podcast transcripts for your AI';
const homeDescription = 'Save YouTube videos, podcasts and articles to your own disk. Your AI searches the library and cites the timestamp. Free and open source, for Windows and Mac.';
assert(home.includes(`<title>${homeTitle}</title>`), 'Homepage must preserve the #48 search title');
for (const name of ['description', 'og:description', 'twitter:description']) assert(home.includes(`${name}" content="${homeDescription}"`), `Homepage ${name}`);
for (const name of ['og:title', 'twitter:title']) assert(home.includes(`${name}" content="${homeTitle}"`), `Homepage ${name}`);
assert(read(path.join(root, 'public/llms.txt')).includes('> Uoink is a free, open-source local library of the YouTube videos, podcasts, X posts and articles you study, saved on your own computer (Windows, plus a Mac preview), that your AI can search and cite with timestamps.'), 'llms.txt summary blockquote (llmstxt.org format)');
const pages = new Set(actual.filter(route => !route.endsWith('.xml')));
const outgoing = new Map();
const titles = new Set(), descriptions = new Set();
for (const route of pages) {
  const html = read(resolve(route));
  const head = html.slice(0, html.indexOf('</head>'));
  const meta = new Map([...head.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)"/g)].map(([, key, value]) => [key, decode(value)]));
  const title = decode(head.match(/<title>([^<]+)<\/title>/)?.[1] || '');
  const description = meta.get('description');
  assert(title && !titles.has(title), `${route}: missing or duplicate title`);
  assert(description && !descriptions.has(description), `${route}: missing or duplicate description`);
  // Count the brand as a word, not the prefix in a tool name such as uoink_video.
  assert.equal((title.match(/\bUoink\b/gi) || []).length, 1, `${route}: name Uoink once in the page title`);
  assert(!title.includes(': Uoink feature'), `${route}: give the feature a descriptive title`);
  if (route === '/features') {
    const hero = html.match(/<section\b[^>]*class="hero"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    const image = hero?.match(/<img\b[^>]*>/)?.[0] || '';
    assert.match(image, /\bloading="eager"/, 'Load the feature index screenshot with the first viewport');
    assert.match(image, /\bfetchpriority="high"/i, 'Prioritize the feature index screenshot');
  }
  if (route.startsWith('/features/')) {
    for (const key of ['og:title', 'twitter:title']) {
      const preview = meta.get(key);
      assert(preview && !preview.includes(': Uoink feature') &&
        (title === preview || title === `${preview} | Uoink`), `${route}: ${key} must describe the same feature`);
    }
  }
  if (route === '/features/engagement-memory' || route === '/features/substack') {
    const steps = html.match(/<section id="getting-started"[^>]*>([\s\S]*?)<\/section>/)?.[1] || '';
    if (route.endsWith('/engagement-memory')) {
      assert.match(html, /1\.65 points/);
      assert.match(steps, /get_engagement_signal/);
      assert.match(steps, /video_id/);
      assert.doesNotMatch(steps, /Most referenced/i);
    } else {
      assert.match(html, /Dedicated Substack support is planned/);
      assert.match(steps, /Uoink this page/);
      assert.doesNotMatch(steps, /Uoink this article/);
    }
  }
  if (route === '/youtube-summarizer' || route.startsWith('/youtube-summarizer/')) {
    for (const key of ['description', 'og:description', 'twitter:description']) {
      const preview = meta.get(key);
      assert(preview && !/\bexact (?:moment|time|timestamp|second|passage)\b/i.test(preview), `${route}: ${key} must not promise exact quote timing`);
      if (route === '/youtube-summarizer') assert(/\bsection\b/i.test(preview), `${route}: explain where timestamps land in ${key}`);
    }
  }
  titles.add(title);
  descriptions.add(description);
  const canonicals = [...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
  assert.equal(canonicals.length, 1, `${route}: one canonical URL`);
  const url = new URL(route, origin).href;
  assert.equal(new URL(canonicals[0][1]).href, url, `${route}: canonical target`);
  assert(!/noindex/i.test(meta.get('robots') || ''), `${route}: noindex in sitemap`);
  assert.equal(meta.get('og:site_name'), 'Uoink', `${route}: missing site name`);
  assert.equal(new URL(meta.get('og:url')).href, url, `${route}: social URL`);
  for (const prefix of ['og', 'twitter']) {
    for (const field of ['title', 'description', 'image', 'image:alt']) {
      assert(meta.get(`${prefix}:${field}`), `${route}: missing ${prefix}:${field}`);
    }
    const image = new URL(meta.get(`${prefix}:image`));
    assert(image.protocol === 'https:' && (image.origin !== origin || resolve(image.pathname)), `${route}: missing social image`);
  }
  const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap(([, body]) => JSON.parse(body)).flatMap(item => item['@graph'] || item);
  assert(data.length, `${route}: missing structured data`);
  if (route !== '/') {
    const trail = data.find(item => item['@type'] === 'BreadcrumbList')?.itemListElement;
    assert(trail?.length >= 2 && trail.at(-1).item === origin + route, `${route}: breadcrumb target`);
  }
  outgoing.set(route, new Set());
}
let links = 0;
for (const file of walk(out).filter(file => file.endsWith('.html'))) {
  const route = '/' + path.relative(out, file).replaceAll('\\', '/').replace(/index\.html$/, '').replace(/\.html$/, '');
  const html = read(file).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
  for (const [, encoded] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    const href = decode(encoded), url = new URL(href, origin + route);
    assert(url.hostname !== 'usage.uoink.app' || !url.pathname.startsWith('/get/'), 'Old download host on ' + route);
    if (url.origin !== origin) continue;
    if (isDownload(url)) continue;
    links++;
    if (pages.has(url.pathname)) outgoing.get(route)?.add(url.pathname);
    const target = resolve(url.pathname);
    if (!target) { issues.push({ route, href, reason: 'Missing route or file' }); continue; }
    if (url.hash && target.endsWith('.html')) {
      const id = decodeURIComponent(url.hash.slice(1));
      const ids = [...read(target).matchAll(/\b(?:id|name)="([^"]+)"/g)].map(([, value]) => decode(value));
      if (!ids.includes(id)) issues.push({ route, href, reason: 'Missing fragment' });
    }
  }
}
// A sitemap entry alone cannot lead a reader there. Follow ordinary links from home.
const reachable = new Set(['/']);
for (const route of reachable) {
  for (const destination of outgoing.get(route)) reachable.add(destination);
}
assert.deepEqual([...pages].filter(route => !reachable.has(route)), [], 'Pages unreachable from home');
const notFound = read(path.join(out, '404.html'));
assert(notFound.includes('name="robots" content="noindex"') && !notFound.includes('application/ld+json'), '404 must stay out of the index and omit product schema');
const examples = JSON.parse(read(path.join(root, 'content/try-examples.json')));
const summaries = '/youtube-summarizer';
const sourceIds = new Set();
for (const example of examples) {
  const route = summaries + '/' + example.slug;
  assert(outgoing.get(summaries).has(route) && outgoing.get(route)?.has(summaries), `${route}: visible links in both directions`);
  assert(!sourceIds.has(example.id), `${route}: repeated source`);
  sourceIds.add(example.id);
  const file = `public/try/examples/${example.id}.json`;
  const video = JSON.parse(read(path.join(root, file)));
  assert.equal(video.videoId, example.id);
  const html = read(resolve(route)).split('<main>')[1].split('</main>')[0].replaceAll('<!-- -->', '');
  assert(!html.includes('<iframe') && !html.includes('<form'), `${route}: static reading page`);
  const times = [...html.matchAll(/<a class="yt-timestamp" href="([^"]+)"/g)].map(([, href]) => decode(href));
  const quotes = [...html.matchAll(/<blockquote[^>]*>“([^<]*)”<\/blockquote>/g)].map(([, quote]) => decode(quote));
  assert.deepEqual(times, video.keyPoints.map(point => `https://www.youtube.com/watch?v=${video.videoId}&t=${Math.floor(point.start)}s`), `${route}: source timestamps`);
  assert.deepEqual(quotes, video.keyPoints.map(point => point.quote), `${route}: transcript quotations`);
  const points = [...html.matchAll(/<li id="point-\d+">[\s\S]*?<p>([^<]+)<\/p>/g)].map(([, wording]) => decode(wording));
  assert.deepEqual(points, video.keyPoints.map(item => item.point), `${route}: example and reading page agree`);
  // A verbatim quote can still fail to support a number in its summary.
  // Flag quantities for the editor. Context still needs a human read.
  const quantities = text => text.toLowerCase().match(/\b(?:\d[\d,]*(?:\.\d+)?(?:[kmb]|gb)?|zero|one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|billion)\b/g) || [];
  const checkQuantities = (wording, quote) => {
    for (const number of quantities(wording)) {
      assert(quantities(quote).includes(number), `${route}: check the source for "${number}" in ${wording}`);
    }
  };
  for (const { point, quote } of video.keyPoints) checkQuantities(point, quote);
  const intro = html.split('<p class="yt-intro">')[1].split('</p>')[0];
  const leads = [...intro.matchAll(/<span>\s*([^<]+)<a href="#point-(\d+)"[^>]*>([\d:]+)<\/a><\/span>/g)];
  assert.equal(leads.length, example.intro.length, `${route}: every intro sentence links to a quote`);
  assert(leads.length > 0);
  for (const [index, [, wording, point, clock]] of leads.entries()) {
    const lead = example.intro[index];
    assert.equal(decode(wording).trim(), lead.text);
    assert.equal(Number(point), lead.point);
    const cited = video.keyPoints[lead.point - 1];
    assert(cited, `${route}: intro point ${point} exists`);
    assert.equal(clock.split(':').reduce((time, unit) => time * 60 + Number(unit), 0), Math.floor(cited.start));
    checkQuantities(lead.text, cited.quote);
  }
  assert(html.includes('start of a transcript section') && !/exact (?:passage|second|quote time)/i.test(example.description), `${route}: label the section time accurately`);
}
const counts = {};
for (const route of actual) {
  const type = route === '/' ? 'home' : route === '/blog/rss.xml' ? 'rss' : route.startsWith('/blog/') ? 'blogPosts' : route.startsWith('/mcp/tools/') ? 'tools' : route.startsWith('/use-cases/') ? 'useCases' : route.startsWith('/features/') ? 'features' : route === '/compare' || route.startsWith('/compare/') ? 'compare' : route === '/facts' ? 'facts' : route === '/changelog' ? 'changelogIndex' : route.startsWith('/changelog/') ? 'releases' : 'pages';
  counts[type] = (counts[type] || 0) + 1;
}
fs.mkdirSync(path.join(root, '_scratch/shots-live'), { recursive: true });
fs.writeFileSync(path.join(root, '_scratch/shots-live/routes.json'), JSON.stringify({ routes: actual.length, counts, links, issues }, null, 2) + '\n');
assert.deepEqual(issues, [], 'Broken internal links');
console.log(`PASS: ${actual.length} unique sitemap routes; ${links} internal links and fragments resolve. ${JSON.stringify(counts)}`);
