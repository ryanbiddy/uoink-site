import { createHash } from 'node:crypto';

// Date the content a reader can use. A new JS chunk, font or shared footer
// must not make a whole archive look freshly edited, even in a shallow clone.
export function contentDigest(html, route) {
  let parts;
  if (route.endsWith('.xml')) {
    parts = [html.replace(/<lastBuildDate>.*?<\/lastBuildDate>/g, '')];
  } else {
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
    if (!main) throw new Error(`No main content for ${route}`);
    const body = main.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<!--[\s\S]*?-->/g, '');
    const links = [...body.matchAll(/<(?:a|img|video|source)\b[^>]*>/g)]
      .flatMap(([tag]) => [...tag.matchAll(/\s(?:href|alt|src|poster)="([^"]+)"/g)].map(([, value]) => value));
    const schema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .flatMap(([, value]) => JSON.parse(value))
      .filter(obj => !['Organization', 'WebSite', 'SoftwareApplication'].includes(obj['@type']));
    parts = [
      html.match(/<title>([^<]*)<\/title>/)?.[1] || '',
      html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '',
      body.replace(/<[^>]+>/g, ' '), ...links, JSON.stringify(schema),
    ];
  }
  const normalized = parts.map(value => value.replace(/\s+/g, ' ').trim());
  return createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
}

export function modificationDate(previous, digest, today, lowerBound) {
  const unchanged = previous?.digest === digest && /^\d{4}-\d\d-\d\d$/.test(previous.date);
  const date = unchanged ? previous.date : today;
  if (date > today || lowerBound > today) throw new Error('Future date in sitemap evidence');
  return lowerBound && lowerBound > date ? lowerBound : date;
}
