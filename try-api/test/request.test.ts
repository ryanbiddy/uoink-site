import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import test from "node:test";
import { createHandler } from "../api/summarize";
import { SummaryError } from "../lib/errors";
import { isSiteOrigin } from "../lib/request-controls";
import type { VideoSummary } from "../shared/summary";

const id = "zjkBMFhNj_g";
const summary: VideoSummary = {
  videoId: id, title: "Fixture title", channel: "Fixture channel", durationSec: 100,
  tldr: "A fixture summary.", keyPoints: [{ point: "A point.", quote: "A quote", start: 3, verified: true }],
  topics: ["Fixture"], model: "fixture", transcriptSource: "youtube", generatedAt: "2026-12-08T00:00:00.000Z",
};
const successCache = "public, s-maxage=604800, stale-while-revalidate=86400";
const allowedOrigin = "https://uoink.app";

async function withHandler(
  dependencies: Partial<Parameters<typeof createHandler>[0]>,
  run: (url: string) => Promise<void>,
) {
  const listener = createHandler({
    read: async () => null,
    limit: async () => null,
    summarize: async () => summary,
    save: async () => {},
    ...dependencies,
  });
  const server = createServer(listener).listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const address = server.address();
    assert(address && typeof address === "object");
    await run(`http://127.0.0.1:${address.port}/api/summarize`);
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

test("allowlists only the site, its preview scope, and the local origins", () => {
  for (const domain of [
    allowedOrigin, "https://www.uoink.app", "http://localhost:3000", "http://127.0.0.1:4173",
    "https://uoink-site-3nd99asxp-ryanbiddys-projects.vercel.app",
    "https://uoink-site-git-feat-youtube-summarizer-ryanbiddys-projects.vercel.app",
  ]) assert.equal(isSiteOrigin(domain), true, domain);
  for (const domain of [
    "https://uoink.app.evil.test", "https://uoink-site-git-feat-elsewhere.vercel.app",
    "https://other-site-3nd99asxp-ryanbiddys-projects.vercel.app", "http://uoink.app", "null",
  ]) assert.equal(isSiteOrigin(domain), false, domain);
});

test("returns cached summaries before consulting limits and varies caching by origin", async () => {
  await withHandler({
    read: async key => { assert.equal(key, id); return summary; },
    limit: async () => { assert.fail("Cached requests must not be counted"); },
    summarize: async () => { assert.fail("A cached summary must not be re-generated"); },
  }, async url => {
    const response = await fetch(`${url}?v=${id}`, { headers: { Origin: allowedOrigin } });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Vary"), "Origin");
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), allowedOrigin);
    assert.equal(response.headers.get("Cache-Control"), successCache);
    assert.deepEqual(await response.json(), summary);
  });
});

test("rate-limited responses provide a retry time and do not start a summary", async () => {
  await withHandler({
    limit: async () => Date.now() + 30_000,
    summarize: async () => { assert.fail("A limited request must not run the model"); },
  }, async url => {
    const response = await fetch(`${url}?v=${id}`);
    assert.equal(response.status, 429);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert(Number(response.headers.get("Retry-After")) > 0);
    assert.deepEqual(await response.json(), { error: "rate_limited" });
  });
});

test("rejects malformed or duplicate IDs and refuses cross-origin requests outside the allowlist", async () => {
  await withHandler({ read: async () => { assert.fail("A rejected request must not read the cache"); } }, async url => {
    for (const query of ["", "?v=a", `?v=${id}&v=${id}`, `?v=${id}%0A`, `?v=${id}&other=1`]) {
      const bad = await fetch(url + query);
      assert.equal(bad.status, 400);
      assert.equal(bad.headers.get("Cache-Control"), "no-store");
      assert.deepEqual(await bad.json(), { error: "not_found" });
    }
    const forbidden = await fetch(`${url}?v=${id}`, { headers: { Origin: "https://other.example" } });
    assert.equal(forbidden.status, 403);
    assert.equal(forbidden.headers.get("Access-Control-Allow-Origin"), null);
    await forbidden.json();

    const options = await fetch(url, { method: "OPTIONS", headers: { Origin: allowedOrigin } });
    assert.equal(options.status, 204);
    assert.equal(options.headers.get("Access-Control-Allow-Origin"), allowedOrigin);
  });
});

test("stores successful uncached summaries and keeps provider errors out of the cache", async () => {
  let stored: VideoSummary | undefined;
  await withHandler({ save: async item => { stored = item; } }, async url => {
    const response = await fetch(`${url}?v=${id}`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Cache-Control"), successCache);
    assert.deepEqual(await response.json(), summary);
    assert.deepEqual(stored, summary);
  });

  await withHandler({
    summarize: async () => { throw new SummaryError("blocked", "Internal provider details"); },
    save: async () => { assert.fail("Errors must not be cached"); },
  }, async url => {
    const response = await fetch(`${url}?v=${id}`);
    assert.equal(response.status, 502);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert.deepEqual(await response.json(), { error: "blocked" });
  });
});
