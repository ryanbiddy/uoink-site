// Problems in the download people can get today, shown on the pages that describe
// the broken part.

// X closed the public post lookup Uoink reads (HTTP 403 for every post). The repair
// is ryanbiddy/uoink#508. Set this to true in the pull request that puts a release
// containing it in content/release.json, and take the matching lines out of
// public/llms.txt and public/llms-full.txt.
export const X_SAVES_WORK = false;

export const X_SAVES_ISSUE = {
  title: "Saving X posts and videos isn’t working right now",
  body: "In December 2026, X blocked the way Uoink reads public posts. Saving an X post or video now stops with “X returned HTTP 403.” A fix is being tested and isn’t in the download yet. YouTube, podcasts, Reddit, web pages and X Articles saved from their open tab don’t go through X’s blocked service.",
};
