// Problems in the download people can get today, shown on the pages that describe
// the broken part. Each one names the release it was seen in.

// X closed the public post lookup Uoink reads (HTTP 403 for every post). The repair
// is ryanbiddy/uoink#508. Set this to true in the pull request that puts a release
// containing it in content/release.json, and take the matching lines out of
// public/llms.txt and public/llms-full.txt.
export const X_SAVES_WORK = false;

export const X_SAVES_ISSUE = {
  title: "Saving X posts and videos isn’t working right now",
  body: "X closed the public lookup Uoink reads in December 2026, so saving an X post or video in 3.21.0 stops with “X returned HTTP 403.” A fix is being tested and isn’t in the download yet. X Articles you save from their open tab don’t use that lookup. YouTube, podcasts, Reddit and web pages don’t either.",
};
