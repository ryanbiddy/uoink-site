import type { Feature } from "../features/feature-data";

// Problems in the download people can get today, shown on the pages that describe
// the broken part.

// X closed the public post lookup Uoink reads (HTTP 403 for every post). The repair
// is ryanbiddy/uoink#508. Set this to true in the pull request that puts a release
// containing it in content/release.json, and put the X lines back in
// public/llms.txt, public/llms-full.txt, content/compare and the two blog posts.
// Reverting the commit that added this file does all of that.
export const X_SAVES_WORK = false;

export const X_SAVES_ISSUE = {
  title: "Saving X posts and videos isn’t working right now",
  body: "X blocked the way Uoink reads public posts. Saving an X post or video now stops with an error such as “X returned HTTP 403.” A fix is being tested and isn’t in the download yet. X Articles use a different route: open the Article in Chrome and click “Uoink this article.” YouTube, podcasts, Reddit and web pages don’t depend on X.",
};

export const X_ARTICLE_STEPS = [
  "Add the Uoink button to Chrome and keep the desktop app running.",
  "Sign in to X in Chrome and open the Article itself, at an address with /article/ in it.",
  "Click “Uoink this article” in the bottom right corner of the page.",
  "Open Library in Uoink to read it.",
];

// While X saves are down, the feature pages, the feature list, their search
// descriptions and their structured data all read these fields instead.
const X_FEATURES: Record<string, Partial<Feature>> = {
  "twitter-video": {
    title: "X Articles",
    metaTitle: "Save an X Article (X posts and videos aren’t saving)",
    summary: "Save an X Article from its open tab. Saving X posts and videos isn’t working right now.",
    description: "Save an X Article from its open tab in Chrome. Saving X posts and videos with Uoink isn’t working right now, because X blocked public lookups.",
    keywords: ["save x article", "x article to markdown"],
    whatItDoes: "“Uoink this article” saves an X Article with its headings, lists, quotes, links, code and images. Chrome reads the page you have open and hands it to Uoink on your computer. Posts and videos you saved from X earlier stay in your library.",
    gettingStarted: X_ARTICLE_STEPS,
    behindScenes: "X posts and videos need a public lookup that X now refuses for every post. That includes long posts saved from an open tab, posts saved through FxTwitter, Fix cut-off X posts and imported X bookmarks. The Article button reads the page in your own browser, so it doesn’t need that lookup.",
    mcpTools: [],
    mcpNote: "Your AI can’t save an X post or video for you right now. It can search and cite X posts, videos and Articles already in your library.",
    cta: "Open an X Article and save it from the page.",
    screenshot: undefined,
  },
  "right-click-any-link": {
    metaTitle: "Save a YouTube video link with a right-click",
    summary: "Save a YouTube video from its link, without opening it. X links aren’t saving right now.",
    description: "Right-click a YouTube link in Chrome to save the video while you keep reading. Saving X links isn’t working right now.",
    whatItDoes: "Right-click a link to a YouTube video and choose “Uoink video link.” Uoink saves it in the background while you keep reading, and the save shows up in your library when it finishes. The same menu appears on X, but those saves fail right now.",
    gettingStarted: [
      "Find a link to a YouTube video on any page.",
      "Right-click the link and choose “Uoink video link.”",
      "Keep reading while Uoink saves it.",
      "Open Library in Uoink to see which text and frames it could save.",
    ],
    related: ["in-page-button", "keyboard-shortcut"],
  },
  "import-saves": {
    metaTitle: "Import YouTube Watch Later and Reddit saves",
    summary: "Bring YouTube Watch Later and Reddit saves into your local library. X bookmarks aren’t importing right now.",
    keywords: ["Watch Later import", "Reddit saved posts", "import saves"],
    whatItDoes: "Import a Google Takeout playlist CSV for Watch Later, or Reddit export CSVs. Uoink skips saves already in your library and tags the rest watch later or reddit saved. The Chrome extension can also collect saves as you scroll, or when you click Auto-scroll. Uoink can read a list of X bookmarks, but saving the posts fails right now.",
    gettingStarted: [
      "Export your Watch Later or Reddit saves.",
      "Choose Import a saves file in the dashboard, or run uoink import with the file path.",
      "Preview a batch and import it. Work through long lists 50 items at a time.",
      "Find the imported sources by their watch later or reddit saved tag.",
    ],
    behindScenes: "The existing import_list MCP tool also accepts files or items. File imports are the tested path in 3.14.0. The extension's Watch Later and Reddit saved collectors have automated tests but have not yet been tried in a real browser.",
    related: ["playlist-mode", "source-availability"],
  },
};

export const isXFeature = (slug: string) => slug in X_FEATURES;
export const withKnownIssues = (feature: Feature): Feature => (X_SAVES_WORK ? feature : { ...feature, ...X_FEATURES[feature.slug] });
