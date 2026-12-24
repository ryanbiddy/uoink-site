// These four routes are served by Vercel, outside the static export.
const assert = require('node:assert/strict');
const config = require('../vercel.json');
const downloads = new Set(['/get/windows', '/get/mac', '/get/mcpb', '/get/mcpb-mac']);
for (const source of downloads) {
  assert(config.rewrites?.some(rule => rule.source === source &&
    rule.destination === 'https://uoink-usage.vercel.app' + source), 'Missing download rewrite for ' + source);
}
const desktopVersion = require('../content/release.json').version;

module.exports = function isDownload(url) {
  if (url.origin !== 'https://uoink.app' || !downloads.has(url.pathname)) return false;
  assert.deepEqual(url.searchParams.getAll('v'), [desktopVersion], 'Wrong download version on ' + url.href);
  return true;
};
