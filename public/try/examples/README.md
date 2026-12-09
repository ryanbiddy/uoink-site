# YouTube summarizer examples

From the repository root, install the API dependencies with `npm ci --prefix try-api`. With `AI_GATEWAY_API_KEY` set in your local environment, run `node scripts/seed-try-examples.mjs`.

The script reads the four videos in `content/try-examples.json`. It writes one summary per video to `public/try/examples/<videoId>.json`. Review the quotes and timestamps before adding the files to the site. Until a file exists, its chip shows an availability message when live summaries are off.
