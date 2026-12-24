import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contentDigest, modificationDate } from './sitemap-content.mjs';

const route = '/example';
const html = '<title>Title</title><main class="v1"><h1>Chapter</h1><a href="/one">One</a></main><footer>Footer</footer>';
const digest = contentDigest(html, route);
const previous = { date: '2026-12-10', digest };
const today = '2026-12-15';

test('layout and bundle changes keep the recorded date', () => {
  const other = html.replace('v1', 'v2').replace('Footer', 'New footer').replace('One', 'One<!-- -->');
  assert.equal(modificationDate(previous, contentDigest(other, route), today), previous.date);
});

test('new pages, title changes, text edits, and a new destination count', () => {
  assert.equal(modificationDate(undefined, digest, today), today);
  for (const word of ['Title', 'Chapter', '/one']) {
    assert.equal(modificationDate(previous, contentDigest(html.replace(word, word + '2'), route), today), today);
  }
});

test('tool dates respect the actual registry sync date', () => {
  assert.equal(modificationDate(previous, digest, today, '2026-12-12'), '2026-12-12');
  assert.throws(() => modificationDate(previous, digest, today, '2026-12-16'), /Future/);
});

test('an RSS rebuild alone preserves the date', () => {
  const rss = day => contentDigest(`<rss><lastBuildDate>${day}</lastBuildDate><item>Article</item></rss>`, '/blog/rss.xml');
  assert.equal(rss(previous.date), rss(today));
});
