# Uoink YouTube summarizer API

Run the same transcript, AI and quote-checking pipeline used by the web endpoint:

```sh
cd try-api
npm ci
npm run summarize -- zjkBMFhNj_g
npm test
npm run typecheck
```

The CLI accepts a YouTube link or an 11-character video ID. Set `AI_GATEWAY_API_KEY` in your local environment to generate a summary. The transcript and chunk count go to stderr. A successful summary goes to stdout as JSON. Use `npm run --silent summarize -- <url-or-id>` when piping the JSON to another command.

## Deploy on Vercel

1. Import the repository as a separate project. Set the root directory to `try-api`, select **Other** as the framework preset and use Node.js 22. Leave the build and output directory overrides blank so Vercel serves `api/summarize.ts` as a Node function. The marketing site's static export stays in its existing project.
2. Enable AI Gateway access for the API project and keep Vercel's system environment variables available so the SDK can use OIDC. See [AI Gateway authentication](https://vercel.com/docs/ai-gateway/authentication-and-byok/authentication).
3. Optionally set both `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Upstash enforces 6 uncached requests per IP per clock hour and a shared cap of 400 per UTC day. Without it, the limits are per running function instance. The function uses an hourly hashed identifier for the IP counter and saves successful summaries for seven days.
4. Optionally set `SCRAPECREATORS_API_KEY`. If YouTube fails to serve captions, this enables the [ScrapeCreators transcript fallback](https://docs.scrapecreators.com/v1/youtube/video/transcript/). When YouTube didn't supply the duration, the API first calls the [video details endpoint](https://docs.scrapecreators.com/v1/youtube/video/) so it can apply the three-hour cap. Check that your ScrapeCreators credit budget covers both calls.
5. Set `SUMMARY_MODEL` if a different Gateway model is needed. The default is [Claude Haiku 5.5](https://vercel.com/changelog/claude-haiku-5-5-now-available-on-ai-gateway) (`anthropic/claude-haiku-5.5`).
6. Seed the site examples using `node scripts/seed-try-examples.mjs` from the repo root. After verifying the API and example files, set `tryApi.enabled` and `tryApi.url` in `content/flags.json` and rebuild the site. Use the API project's origin as the URL. The site serves its own example JSON before trying the API.

## Quick checks

```sh
curl -i 'https://YOUR-API-HOST/api/summarize?v=zjkBMFhNj_g' -H 'Origin: https://uoink.app'
```

A 200 has `Cache-Control: public, s-maxage=604800, stale-while-revalidate=86400` at the origin. Run it again to check for a CDN hit. Errors return `{"error":"<code>"}` and `Cache-Control: no-store`, with `Retry-After` when the rate limit is reached. CORS accepts the two uoink.app origins, the uoink-site project’s branch and commit aliases under `ryanbiddys-projects`, `http://localhost:3000` and `http://127.0.0.1:4173`.

YouTube sometimes declines caption requests from cloud IPs. Without the fallback key the endpoint returns `blocked` in that case. Example JSON files work independently of both providers.
