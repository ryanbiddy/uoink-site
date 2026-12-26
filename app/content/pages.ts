import { homeHtml } from "./hero";
import { AGENT_SETUP_HTML } from "./agent-setup";
import { MCP_TOOL_COUNT, MCP_STDIO_TOOL_COUNT, mcpStdioToolNames, mcpTools } from "./mcp-tools";
import { CLAUDE_CODE_COMMAND, MCP_CURSOR_CONFIG, MCP_STDIO_CONFIG } from "./mcp-config";
import { GET_BASE, MAC_DMG_GET_URL, PRODUCT_STATUS } from "./product-status";
import { X_SAVES_WORK } from "./known-issues";
import release from "../../content/release.json";
import flags from "../../content/flags.json";

export type PageId =
  | "home"
  | "install"
  | "how"
  | "features"
  | "podcasts"
  | "agents"
  | "mcp"
  | "about"
  | "privacy"
  | "changelog"
  | "terms"
  | "memory"
  | "tweaks"
  | "creators"
  | "research"
  | "agentDocs"
  | "hooks"
  | "blog"
  | "twitter"
  | "dashboard"
  | "installed"
  | "sources"
  | "developers"
  | "youtubeSummarizer";

export type FaqItem = { question: string; answer: string };

export type SitePage = {
  id: PageId;
  route: string;
  mode: string;
  title: string;
  subtitle?: string;
  description: string;
  keywords: string[];
  html: string;
  faq?: FaqItem[];
};

export const CANONICAL_URL = process.env.NEXT_PUBLIC_CANONICAL_URL ?? "https://uoink.app";
export const GITHUB_URL = "https://github.com/ryanbiddy/uoink";
export const RELEASE_URL = "https://github.com/ryanbiddy/uoink/releases/latest";
export const X_URL = "https://www.twitter.com/uoinkapp";
export const X_HANDLE = "@uoinkapp";
export const CONTACT_EMAIL = "hi@uoink.app";
// content/release.json also supplies the release version to both content scripts.
// Static public metadata is checked against it by check-launch-content.cjs.
export const VERSION = `v${release.version}`;
// Numeric form (no leading "v") for machine-readable manifests and server cards.
export const VERSION_NUMBER = release.version;
export const VERSION_RELEASE_URL = `${GITHUB_URL}/releases/tag/${VERSION}`;
export const INSTALLER_SIZE = release.installerSizeBytes ? `${Math.round(release.installerSizeBytes / 1_000_000)} MB` : "size pending";
export const INSTALLER_SIZE_NOTE = release.installerSizeBytes ? `about ${INSTALLER_SIZE}` : INSTALLER_SIZE;
export const DOWNLOAD_URL = `${GITHUB_URL}/releases/download/${VERSION}/Uoink-Setup-${VERSION_NUMBER}.exe`;

// Tracked download links for people (the site counts the request, then sends you to the GitHub file).
// DOWNLOAD_URL and the GitHub URLs stay direct for JSON-LD, llms.txt, manifests and server cards.
export { GET_BASE };
export const WINDOWS_GET_URL = `${GET_BASE}/windows?v=${VERSION_NUMBER}`;
export const WINDOWS_MCPB_GET_URL = `${GET_BASE}/mcpb?v=${VERSION_NUMBER}`;

export const WINDOWS_MARK =
  '<span class="os-logo windows-logo" aria-hidden="true"><svg viewBox="0 0 48 48" focusable="false"><path d="M5 8l17-2.4v17.2H5V8zm20.5-2.8L43 2.7v20.1H25.5V5.2zM5 25.2h17v17.2L5 40V25.2zm20.5 0H43v20.1l-17.5-2.5V25.2z" fill="currentColor"/></svg></span>';
export const MAC_MARK =
  '<span class="os-logo mac-logo" aria-hidden="true"><svg viewBox="0 0 48 48" focusable="false"><path d="M32.4 4.4c.2 3.1-1.1 6.1-3 8.2-2.1 2.3-5.1 4-8 3.8-.4-3 .9-6 2.8-8.1 2-2.3 5.4-4 8.2-3.9zM42 34.3c-1.1 2.5-1.7 3.6-3.1 5.9-2 3-4.8 6.9-8.3 7-3.1.1-3.9-2-8.1-2s-5.1 1.9-8 2c-3.5.1-6.2-3.6-8.2-6.7-5.6-8.5-6.2-18.5-2.7-23.8 2.5-3.8 6.4-6 10-6.1 3.7-.1 7.1 2 9 2s5.6-2.4 9.5-2c1.6.1 6.2.7 9.1 4.9-.2.1-5.5 3.2-5.4 9.6.1 7.6 6.6 10.1 6.2 9.2z" fill="currentColor"/></svg></span>';

// Said once above each tool list. A row is labelled only when its tool lacks stdio.
const HTTP_ONLY_NOTE = mcpTools.every(([name]) => mcpStdioToolNames.includes(name)) ? "" : ", except the ones marked HTTP only";

// "2026-12-15" -> "Dec 15, 2026", the same style as the blog. Keep the ISO date in datetime.
export const humanDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

// Hairline between reading-column sections; the TSX pages use <DocRule />.
const DOC_RULE = '<div class="container"><hr class="doc-rule"/></div>';

const installFaq: FaqItem[] = [
  {
    question: "What operating systems are supported by Uoink?",
    answer:
      `${PRODUCT_STATUS.mac.visible}`,
  },
  {
    question: "Does the helper require administrator permissions?",
    answer:
      "No. The helper runs in user space. On Windows it installs under %LOCALAPPDATA% and starts from the current-user startup entry.",
  },
  {
    question: "What browsers support the extension?",
    answer:
      "The extension is Manifest V3 and is built and tested for Chrome. Other Chromium browsers such as Edge and Brave may work but are not tested. The desktop app includes the matching extension. The Chrome Web Store updates separately and can offer an older installer. Use one copy at a time.",
  },
  {
    question: "Why does Uoink need a desktop helper?",
    answer:
      "The browser extension can't run yt-dlp, ffmpeg, Whisper, SQLite indexing, or the local MCP server by itself. The helper does that work locally so your library never has to pass through a Uoink cloud.",
  },
];

const privacyFaq: FaqItem[] = [
  {
    question: "Do other devices get a copy of my library?",
    answer: "Only if you turn on sharing and pair a device. A paired computer keeps searchable copies of saved text. A phone can keep text you choose for offline reading. Disconnecting here can leave copies on those devices.",
  },
  {
    question: "Is my data sent to Uoink servers?",
    answer:
      "Captures live on your disk, with no Uoink account or hosted corpus. Source requests, model downloads and dependency telemetry still contact outside services. AI features and connected clients can share content.",
  },
  {
    question: "Where is my Anthropic API key stored?",
    answer:
      "Your Anthropic key is stored in Windows Credential Manager and excluded from normal settings writes. On a Mac, it is stored in the macOS Keychain. Removing it in Uoink may leave a legacy Yoink credential or an older plaintext settings entry; deletion failures can go unreported. Removal does not revoke the key at Anthropic. Allowed agent actions can use a saved key even if automatic analysis is off.",
  },
  {
    question: "When does anything leave my machine?",
    answer:
      "Capture requests go to source sites. A Hacker News thread comes from Algolia’s public API, and an Apple Podcasts link sends the show ID to Apple to find its feed. FxTwitter sees an X post’s ID and your IP address only if you turn on its switch for long posts. Enabled subscriptions poll in the background. Thumbnails, model downloads, dependency telemetry and release checks can also connect. The extension opens Claude or ChatGPT only when you click Copy for Claude or Copy for ChatGPT, or pick that in After a save. Podcast suggestions, if you turn them on, send a few topic words to Apple’s podcast search. The phone inbox, if you set it up, talks only to the relay you deploy. Anthropic receives data for automatic AI analysis you enable or an on-demand action you or an allowed agent starts with your key. ScrapeCreators receives a handle, channel ID, or query only after you enable discovery and authorize the request. If you click Download on Make a Short with Zing, Zing fetches that video from its own site, which Uoink names first. Nothing downloads before that click.",
  },
  {
    question: "Does semantic search send my library anywhere?",
    answer:
      "No. Semantic search is optional and stays off until you turn it on in Settings. After you accept Google's Gemma terms, Uoink downloads the EmbeddingGemma model from Hugging Face once (about 330 MB) and builds its index on your computer. Your searches and saved text stay on your computer, and search works offline after setup. The model is never bundled with Uoink. Removing semantic search deletes the model and its index; keyword search keeps working.",
  },
];

const agentsFaq: FaqItem[] = [
  {
    question: "What is MCP and how does Uoink use it?",
    answer:
      "Model Context Protocol lets an AI client call local tools. Uoink exposes a local stdio MCP server so Claude Desktop, Claude Code, and Cursor (the tested clients) can capture and search your library.",
  },
  {
    question: "Does the agent need the clipboard flow?",
    answer:
      "No. Claude Desktop, Claude Code, and Cursor can capture, search, and read your library over MCP. Setup connects ChatGPT desktop. ChatGPT Classic and browser chats use the clipboard.",
  },
  {
    question: "Is HTTP transport supported?",
    answer:
      `Uoink exposes ${MCP_STDIO_TOOL_COUNT} tools over stdio and ${MCP_TOOL_COUNT} over local HTTP JSON-RPC at 127.0.0.1:5179/mcp/v1.`,
  },
];

// Text moved off home by REVIEW-HERO-1. Render only on the matching route.
export const HOME_MOVED_CONTENT: Record<string, string> = {
  "/changelog": `<section class="section" data-screen-label="changelog / living library" id="living-library">
  <div class="container">
    <div class="doc">
      <div class="doc-head">
        <span class="eyebrow">Living Library and research</span>
        <h2 class="display-l">Find the moment. <em>Cite the source.</em></h2>
      </div>
      <ul class="doc-list">${docItems([
        ["Smarter search", "Search no longer needs every word to match, so plain questions find the right source. Choose All words to require every search term. Optional semantic search finds similar meaning and runs on your computer after you turn it on in Settings."],
        ["Clip search + evidence cards", "Search inside videos for timestamped, deep-linked excerpts your AI can quote and cite. Now on everyday stdio MCP."],
        ["Standing capture", "Follow a YouTube channel, YouTube playlist, or podcast RSS feed. With capture enabled, new uploads and episodes land in your library."],
        ["Library reach over MCP", "Search the library, read items, and use resource templates and prompts from your MCP client."],
        ["Cited range export", "Quote a stretch of video or an episode with speaker labels, chapters, and provenance."],
        ["Chapter navigation", "Jump between chapters on items that have them."],
        ["Library, Reader, and Activity", "Search or paste a link in Library, open a capture in Reader, and follow Activity’s five-step strip. One Settings page saves individual preferences as you change them; the extension popup and setup keep capture and connection controls close."],
        ["Five research playbooks", "Use your own library for outlier posts, transcript intelligence, comment mining, creator teardowns, and repurposing. MCP agents can request cited packets without a model call. Optional ScrapeCreators discovery is off by default, with a default 25-credit daily cap and paid calls only with consent."],
        ["Podcasts and quieter notifications", "Podcast transcripts enter the searchable library; interrupted jobs resume after a restart. Feed audio stays off until you enable Auto-ingest. Captures show a toast instead of opening Explorer, and notifications can be muted or suppressed during fullscreen use."],
        ["More reliable YouTube capture", "Caption rate limits no longer fail the whole capture. Local transcription can fill in with the Whisper base model that ships with Uoink; missing transcripts stay labeled. Requests are paced, yt-dlp is newer, and Activity distinguishes waiting, failure, and cancellation. When YouTube's bot check blocks captions, the capture still finishes with local Whisper and says so; after three bot checks in 15 minutes, Uoink pauses YouTube captions for 30 minutes."],
        ["Make a Short with Zing", "When Zing is installed, a button in the reader hands the open item to Zing. It uses the media Uoink kept (short videos only), or downloads the video only after you click Download for that item."],
        ["Tighter local boundaries", "Extension token minting checks the pinned extension ID, and page scripts cannot trigger capture buttons. Public-network checks protect supported fetch paths; error responses scrub paths and credentials, and corpus imports stay inside the exports folder."]
      ])}</ul>
      <p class="doc-links"><a class="arr-link" href="${GITHUB_URL}/releases/tag/${VERSION}">${VERSION_NUMBER} release notes</a> <a class="arr-link" href="/changelog">Changelog</a></p>
    </div>
  </div>
</section>`,
  "/how-it-works": `<section class="section" data-screen-label="how-it-works / corpus anatomy" id="corpus">
  <div class="container">
    <div class="doc">
      <div class="doc-head">
        <span class="eyebrow">inside a save</span>
        <h2 class="display-l">What stays on <em>your computer?</em></h2>
        <p class="lede">Open the folder for a saved talk. You can read its Markdown file in a text editor, even with Uoink closed.</p>
      </div>
      <ol class="doc-list numbered">
        <li><span class="num">01</span><h3>Find the <em>words.</em></h3><p>When a video has a transcript, you can see when each line was spoken. For a post or article, look for the text and the original link.</p><a class="arr-link" href="/sources">See what each source supports</a></li>
        <li><span class="num">02</span><h3>Check the <em>details.</em></h3><p>A video can also include screenshots and comments. What you get depends on your settings and what the site makes available.</p><a class="arr-link" href="/features">Browse features</a></li>
        <li><span class="num">03</span><h3>Use the <em>files.</em></h3><p>Copy a passage into a draft or ask a connected AI to search your saved talks for the same idea.</p><a class="arr-link" href="/developers">Connect your AI</a></li>
      </ol>
    </div>
  </div>
</section>`,
  "/privacy": `<section class="section" data-screen-label="privacy / local first">
  <div class="container">
    <div class="doc">
      <div class="doc-head">
        <span class="eyebrow">local-first, by design</span>
        <h2 class="display-l">No account. No Uoink cloud. <em>Your disk.</em></h2>
        <p class="lede">The helper runs on localhost. Your library stays on your disk. Entity extraction is opt-in and off by default. If you add your own Anthropic key, the model-usage meter shows real usage.</p>
      </div>
      <p class="doc-links"><a class="arr-link" href="/privacy">Read privacy -></a></p>
    </div>
  </div>
</section>`,
  "/creators": `<section class="section" data-screen-label="creators / three audiences">
  <div class="container">
    <div class="doc">
      <div class="doc-head">
        <span class="eyebrow">for creators and developers</span>
        <h2 class="display-l">Creators and developers use the same <em>source card.</em></h2>
        <p class="lede">You both start from the same saved source. What you do with it is up to you.</p>
      </div>
      <ul class="doc-list linked">
        <li><a class="doc-row" href="/creators"><h3>Creators.</h3><p>Find the moment you need, read the transcript beside the frames, and export a cited range for your next draft.</p><span class="arr-link">See creator workflow -></span></a></li>
        <li><a class="doc-row" href="/developers"><h3>Developers.</h3><span class="arr-link">Open developer docs -></span></a></li>
        <li><a class="doc-row" href="/sources"><h3>Sources.</h3><span class="arr-link">Browse supported sources -></span></a></li>
      </ul>
    </div>
  </div>
</section>`,
  "/mcp": `<section class="section" data-screen-label="mcp / model agnostic">
  <div class="container">
    <div class="doc">
      <div class="exchange">
        <div class="mini-heading">model agnostic</div>
        <p class="chat-bubble user">Find the moment this saved video discusses language models and give me a source link.</p>
        <p class="chat-bubble assistant">Calling <code>search_clips</code>, then <code>get_evidence_card</code>. Your AI reads timestamped excerpts it can quote and cite.</p>
        <div class="mini-heading">mcp tool trace</div>
        <pre class="code-block">search_library(query)
get_library_item(video_id)
search_clips(query)
get_evidence_card(video_id)</pre>
      </div>
      <p class="doc-links"><a class="arr-link" href="/developers">Read MCP setup -></a> <a class="arr-link" href="/mcp">Machine-readable MCP manifest -></a></p>
    </div>
  </div>
</section>`,
  "/developers": `<section class="section"><div class="container"><div class="doc"><ul class="doc-list linked"><li><a class="doc-row" href="/developers"><h3>Developers.</h3><p>Give Claude Desktop or Cursor a local library to search and cite. Start with the stdio config or the Claude Desktop bundle.</p><span class="arr-link">Open developer docs -></span></a></li></ul></div></div></section>`,
  "/sources": `<section class="section"><div class="container"><div class="doc"><ul class="doc-list linked"><li><a class="doc-row" href="/sources"><h3>Sources.</h3><p>Capture YouTube, X posts and videos, podcasts, web articles, and Reddit threads into one local library.</p><span class="arr-link">Browse supported sources -></span></a></li></ul></div></div></section>`,
};

const liveSummaries = Boolean(flags.tryApi.enabled && flags.tryApi.url.trim());

export const pages: Record<PageId, SitePage> = {
  youtubeSummarizer: {
    id: "youtubeSummarizer",
    route: "/youtube-summarizer",
    mode: "mode-light",
    title: liveSummaries ? "Free YouTube Video Summarizer with Timestamps" : "YouTube Video Summary Examples with Timestamps",
    description: liveSummaries
      ? "Summarize a YouTube video for free. Each key point includes a transcript quote and a timestamp for the section where it appears."
      : "Read a YouTube video summary with quotes and timestamps. Jump to the section that contains each quote and hear what the speaker said.",
    keywords: ["YouTube video summarizer", "YouTube summary with timestamps"],
    html: "",
    faq: liveSummaries ? [
      { question: "Is it free?", answer: "Yes. The web summarizer is free and needs no account. Live summaries have an hourly limit per connection and a shared daily limit." },
      { question: "Do you store my video?", answer: "We fetch public captions and cache the summary by video ID. The video itself plays from YouTube." },
      { question: "Which videos work?", answer: "Public YouTube videos with captions and a runtime of up to three hours. English captions come first when available. YouTube sometimes blocks caption requests from web servers." },
      { question: "How are timestamps checked?", answer: "We look for the quoted words in the transcript and link to the start of that section. If we can’t find the quote, we leave out the point." },
    ] : [
      { question: "Can I try this without installing anything?", answer: "Yes. Pick any example to read the summary and follow its timestamps. You don’t need an account." },
      { question: "Can I use my own YouTube link?", answer: "This page shows saved examples. Paste your own link into the free Uoink desktop app to save a video and search its transcript." },
      { question: "What does a timestamp open?", answer: "Playback starts at the beginning of the section that contains the quote. Listen here or on YouTube to hear it in context." },
      { question: "Where do my saves go?", answer: "The desktop app keeps your library on your computer. You can search it without connecting an AI app." },
    ],
  },
  home: {
    id: "home",
    route: "/",
    mode: "mode-dark",
    title: "Uoink | Save YouTube and podcast transcripts for your AI",
    description:
      "Save YouTube videos, podcasts and articles to your own disk. Your AI searches the library and cites the timestamp. Free and open source, for Windows and Mac.",
    keywords: [
      "youtube to AI",
      "local video corpus",
      "mcp youtube server",
      "local knowledge base",
      "writing studio",
    ],
    // Product first: hero with both downloads and the real flow, then Save it,
    // Find it, Write with receipts, Connect your AI, Go deeper and Zing. See hero.ts.
    html: homeHtml({
      windowsUrl: WINDOWS_GET_URL,
      releaseUrl: VERSION_RELEASE_URL,
      macUrl: MAC_DMG_GET_URL,
      windowsMark: WINDOWS_MARK,
      macMark: MAC_MARK,
      platforms: PRODUCT_STATUS.mac.visible,
      toolCount: MCP_TOOL_COUNT,
    }),
  },
  install: {
    id: "install",
    route: "/install",
    mode: "mode-dark",
    title: "Download Uoink: Windows, Mac preview and Linux",
    description:
      "Get the free Uoink desktop app for Windows or Apple silicon Macs. Paste a link and find a spoken line in your library. The Chrome extension is optional.",
    keywords: ["install uoink", "uoink download windows", "uoink download mac", "uoink chrome extension", "yt-dlp Chrome extension", "reddit context for AI"],
    // The page is a real component in app/install/page.tsx (PageShell supplies the
    // nav, footer and HowTo JSON-LD). Its facts are asserted against the built
    // out/install.html by scripts/check-launch-content.cjs.
    faq: installFaq,
    html: "",
  },
  how: {
    id: "how",
    route: "/how-it-works",
    mode: "mode-light",
    title: "How Uoink Works: Local Video and Podcast Corpus Workflow",
    description:
      "Learn how Uoink captures videos and podcasts, writes them to your disk as a local corpus, and exposes them to Claude and Cursor.",
    keywords: [
      "how uoink works",
      "local video corpus workflow",
      "transcribe video offline",
      "mcp video workflow",
    ],
    html: `
<section class="hero" data-screen-label="how / hero">
  <div class="container">
    <div class="doc">
      <span class="eyebrow">how it works</span>
      <h1 class="display-xl">How Uoink <em>works.</em></h1>
      <p class="lede">One click turns video and audio into a structured text database on your machine.</p>
      <p class="body-l">A local helper does the work: download, transcribe, index. Your browser extension and your AI agents talk to it over localhost. Captures are stored locally; AI features, connected clients, exports and synced folders can share copies.</p>
    </div>
    <figure class="figure">
      <img src="/product/hero-library.webp" alt="Dashboard Main Screen showing library grid and active tasks" />
      <figcaption><b>Dashboard Main Screen:</b> Browsing the local library grid and active transcription tasks. Your files stay on your disk.</figcaption>
    </figure>
  </div>
</section>

<section class="section" data-screen-label="how / five step loop">
  <div class="container">
    <div class="doc">
      <div class="doc-head">
        <span class="eyebrow">the five step loop</span>
        <h2 class="display-l">From raw video to context your model can <em>cite.</em></h2>
        <p class="lede">Capture to draft in 5 steps, all on your machine.</p>
      </div>
      <ol class="doc-list numbered">
        <li><span class="num">01</span><h3>Capture the source.</h3><p>One click grabs the transcript, screenshots, comments, and metadata. Hit the Uoink button on a YouTube watch page, right-click any link, or paste feed URLs into settings. The helper queues downloads in the background and handles the rate limits for you.</p></li>
        <li><span class="num">02</span><h3>Build the library.</h3><p>Every capture lands on your workstation as standard markdown and gets indexed in a local SQLite database. Search transcripts and comments instantly, even offline.</p></li>
        <li><span class="num">03</span><h3>Assemble workspaces.</h3><p>Group your captures around the thing you're making: transcripts, self-channel performance metrics, and research themes in one workspace. That workspace becomes clean grounding data for your model.</p></li>
        <li><span class="num">04</span><h3>Iterate on drafts.</h3><p>Draft in the local Writing Studio. The helper feeds grounding context to your AI client, checks each draft against your style anchors and formatting rules, and appends creator credit automatically.</p></li>
        <li><span class="num">05</span><h3>Distribute with agents.</h3><p>Claude Desktop, Claude Code, and Cursor can search and cite your library over MCP. Connect ChatGPT desktop in setup, or paste the transcript and frames into a browser chat.</p></li>
      </ol>
    </div>
  </div>
</section>
${DOC_RULE}
<section class="section" data-screen-label="how / install-cta">
  <div class="container">
    <div class="doc">
      <div class="doc-head">
        <span class="eyebrow">get started</span>
        <h2 class="display-l">Your library starts with one save.</h2>
        <p class="body-l">Download the helper and the extension, then click Uoink on the next video you study.</p>
      </div>
      <a class="btn primary" href="/install">Install Uoink -></a>
    </div>
  </div>
</section>`,
  },
  features: {
    id: "features",
    route: "/features",
    mode: "mode-dark",
    title: "Local Video Corpus and Creator Research Features",
    description:
      "Explore Uoink features: video capture, local memory, hook taxonomy, comment intelligence, MCP tools, podcast support, and privacy.",
    keywords: ["youtube transcript tool features", "local video corpus database", "uoink vs glasp", "uoink vs notebooklm"],
    html: `
<section class="hero" data-screen-label="features / hero"><div class="container"><div class="section-head"><span class="eyebrow">features</span><h1 class="display-xl">Everything Uoink <em>does.</em></h1><p class="lede">Save something worth studying and your library grows. Search it, quote it, or hand it to your AI.</p><div class="ctas"><a class="btn primary large" href="${RELEASE_URL}">Install Uoink</a><a class="btn ghost large" href="/changelog">See roadmap</a></div></div></div></section>
<section class="section" data-screen-label="features / capture"><div class="container"><div class="section-head"><span class="eyebrow">job 1 / capture</span><h2 class="display-l">Get content out of video and <em>audio.</em></h2><p class="lede">Capture from the browser, from a playlist, from a URL, or from a feed. However you save it, it lands in the same library.</p></div><div class="hook-grid">${featureCards([
["Import your saves","Bring in YouTube Watch Later, X bookmarks and Reddit saves from files or the Chrome panel. File imports are the tested path."],
["get_transcript","Saved copy, then YouTube captions, then local Whisper. Every result says where the words came from."],
["In-page Uoink button","Button under supported video pages with helper status and fast capture."],
["Right-click capture","Context menu for links, thumbnails, and video pages."],
["Playlist mode","Queue up to 10 videos at a time with partial-failure tolerance."],
["Universal URL mode","yt-dlp backed extraction for supported web video beyond YouTube."],
["Podcast RSS feeds","Poll feeds and process episodes through local transcription."],
["Mobile queue bridge","Save to a playlist on mobile; let the desktop helper catch up later."],
["Save from a sibling app","A local app such as Zing can save one link with uoink.capture/1. It uses the helper token and never recaptures a saved link."],
["Make a Short with Zing","When Zing is installed, a reader button hands the open item to Zing. It uses the media Uoink kept, or downloads only after you click Download for that item."]
])}</div></div></section>
<section class="section" data-screen-label="features / organize"><div class="container"><div class="section-head"><span class="eyebrow">job 2 / organize</span><h2 class="display-l">Turn captures into a <em>library.</em></h2><p class="lede">Every capture compounds: searchable, tagged, and citable from one local index that keeps getting denser.</p></div><div class="hook-grid">${featureCards([
["Gone from the web","Weekly checks show which saved sources have disappeared. Your copy stays in Uoink."],
["Deep research","Pick sources for a question. Your agent writes a report; Uoink checks quotes and timestamps against saved transcripts."],
["Thesis check","Give it a claim and some saved sources. Your AI lists the assumptions they share, the evidence for and against, and what your library doesn't cover, with a citation on every point."],
["Headless Linux","Run the CLI and MCP server in Docker, Codespaces and Linux sandboxes."],
["SQLite FTS5 search","Search transcripts, titles, comments and metadata on your computer."],
["Local files","Structured Markdown and a JSON sidecar on your own disk."],
["Memory dashboard","Browse recent captures, job states, thumbnails, health, and actions."],
["Entity mentions","Find every save that names a person, tool, company, or topic."],
["Hook taxonomy","Classify openings across nine categories for creator research."],
["Taste calibration","Planned local memory layer that learns what you actually revisit."]
])}</div></div></section>
<section class="section" data-screen-label="features / send"><div class="container"><div class="section-head"><span class="eyebrow">job 3 / send it to AI</span><h2 class="display-l">Use the model you already <em>pay for.</em></h2><p class="lede">Uoink skips the model bundle and chat lock-in. Paste anywhere, send directly, or let an agent call tools.</p></div><div class="three-cards" style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px"><article class="card"><span class="num">01</span><h3>Paste flow.</h3><p>Copy a save into Claude, ChatGPT, Gemini, local models, or any editor that accepts markdown.</p></article><article class="card"><span class="num">02</span><h3>MCP flow.</h3><p>${MCP_TOOL_COUNT} local tools for capture, search, comments, hooks, health, taxonomy, citations, writing, and site access.</p><a class="arr-link" href="/agents">See agents -></a></article><article class="card"><span class="num">03</span><h3>Operator Skill.</h3><p>Portable Skill instructions teach compatible agents how to use your library and cite it.</p></article></div></div></section>
<section class="section" data-screen-label="features / tune"><div class="container"><div class="section-head"><span class="eyebrow">job 4 / tune the helper</span><h2 class="display-l">Make the defaults fit your <em>machine.</em></h2></div><ul class="fact-list" style="display:grid;grid-template-columns:repeat(2,1fr);gap:24px 56px;list-style:none;padding:0"><li><div><b>BYO Anthropic key</b>Enables Hook Type, Comment Intelligence, and Entity Extraction. Stored in the OS credential vault.</div></li><li><div><b>Clipboard budget</b>Set screenshot caps, compression, and comment limits before pasting into a model.</div></li><li><div><b>Whisper model selector</b>Choose tiny/base/small/medium/large for podcast transcription cost and accuracy tradeoffs. Base ships with Uoink; other sizes download only when you ask.</div></li><li><div><b>Output folder picker</b>Save to the folder where you already work, including markdown vault workflows.</div></li></ul></div></section>
<section class="big-strip" data-screen-label="features / comparison"><div class="container"><span class="eyebrow">why not Glasp, NoteGPT, or NotebookLM?</span><h2 class="display-l">Transcript tools give you text. Uoink gives you a <em>local asset.</em></h2><p class="body-l" style="max-width:70ch">Cloud tools summarize, extensions grab transcripts, and generic MCP servers fetch captions. Uoink puts these together: a local library, screenshots, comments, hook classification, entity search, and MCP access. The archive compounds because it belongs to you.</p><p class="mt-24"><a class="btn ink" href="/privacy">Check privacy -></a> <a class="btn ghost" href="/agents">Check MCP -></a></p></div></section>`,
  },
  podcasts: aliasPage("podcasts", "/podcasts", "Podcast details moved to Sources", "Podcasts are now listed on the Uoink sources page.", "/sources/podcasts", "Podcasts"),
  agents: {
    id: "agents",
    route: "/agents",
    mode: "mode-light",
    title: "MCP YouTube Server: Claude Desktop, Claude Code, and Cursor Tools",
    subtitle: `${MCP_STDIO_TOOL_COUNT} tools over stdio and ${MCP_TOOL_COUNT} in the HTTP registry. Every tool is available on both transports.`,
    description:
      "Use Uoink as a local MCP server for Claude Desktop, Claude Code, and Cursor.",
    keywords: ["mcp youtube server", "claude desktop youtube tool", "cursor mcp server", "mcp video tool"],
    faq: agentsFaq,
    html: `
<section class="hero" data-screen-label="agents / hero"><div class="container"><div class="doc"><span class="eyebrow">agents and MCP</span><h1 class="display-xl">Uoink is an <em>MCP server.</em></h1><p class="lede">Give your agent a local library to search and cite. Uoink exposes ${MCP_STDIO_TOOL_COUNT} tools over stdio and ${MCP_TOOL_COUNT} in the HTTP registry.</p><div class="ctas"><a class="btn primary large" href="#configs">Copy config</a><a class="btn ghost large" href="/mcp">Read MCP manifest</a></div><div class="brand-strip" aria-label="Agent clients">
<!-- Claude logo source: https://www.anthropic.com/ and https://claude.ai/favicon.svg; license/usage confirmation: official Claude site mark, unmodified integration callout. -->
<span class="logo-chip brand-mark-pill logo-mark" aria-label="Claude"><img src="/assets/brand-logos/claude.svg" alt="Claude" width="30" height="30" loading="lazy" decoding="async" /></span>
<!-- Cursor logo source: https://cursor.com/ and https://cursor.com/marketing-static/favicon.svg; license/usage confirmation: official Cursor site asset, unmodified integration callout because no separate public brand portal was found. -->
<span class="logo-chip brand-mark-pill logo-mark" aria-label="Cursor"><img src="/assets/brand-logos/cursor.svg" alt="Cursor" width="30" height="30" loading="lazy" decoding="async" /></span>
<!-- GitHub logo source: https://github.com/logos; license/usage confirmation: official GitHub mark, unmodified integration callout under GitHub logo guidelines. -->
<span class="logo-chip brand-mark-pill logo-mark" aria-label="GitHub"><img src="/assets/brand-logos/github.svg" alt="GitHub" width="30" height="30" loading="lazy" decoding="async" /></span>
</div></div></div></section>
<section class="section" data-screen-label="agents / configs" id="configs"><div class="container"><div class="doc"><div class="doc-head"><span class="eyebrow">install in your client</span><h2 class="display-l">Connect your <em>library.</em></h2><p class="lede">Tested with Claude Desktop, Claude Code, and Cursor. Open the <a href="${RELEASE_URL}">.mcpb bundle from the latest release</a> for one-click Claude Desktop setup, or use the README config:</p></div><div class="docs-main"><pre class="code-block">${escapeHtml(MCP_STDIO_CONFIG)}</pre><p>Claude Desktop does not expand <code>%LOCALAPPDATA%</code>. Use absolute paths in both fields, or copy the generated config from the extension’s Settings page. Restart the client after saving. Cline and Continue were not individually smoke-tested. Setup connects ChatGPT desktop. ChatGPT Classic and browser chats use the clipboard.</p></div></div></div></section>
${DOC_RULE}
<section class="section" data-screen-label="agents / tools"><div class="container"><div class="doc"><div class="doc-head"><span class="eyebrow">tools your agent can call</span><h2 class="display-l">Real names, real <em>tools.</em></h2><p class="lede">Use the <code>uoink_*</code> names in new setups. Older installs may still answer to the old names. Every tool is available over stdio and HTTP${HTTP_ONLY_NOTE}. The full schemas are in <a href="/mcp/manifest.json">/mcp/manifest.json</a>.</p></div><div class="docs-main">${toolRows()}</div><div class="ctas"><a class="btn primary" href="/mcp">Open the MCP reference -></a></div></div></div></section>
${DOC_RULE}
<section class="section" data-screen-label="agents / trace"><div class="container"><div class="doc"><div class="doc-head"><span class="eyebrow">composing Uoink with other tools</span><h2 class="display-l">Ask Cursor to tear down 3 competitor videos <em>for real.</em></h2></div><div class="exchange"><div class="mini-heading">prompt</div><p class="chat-bubble user">Uoink these three competitor videos, classify the hooks, then write a short doc comparing pacing patterns.</p><div class="mini-heading">result</div><p class="chat-bubble assistant">The agent extracts each video, polls the jobs, fetches the transcripts, runs hook classification, then writes the comparison into your repo or notes folder.</p><div class="mini-heading">tool sequence</div><pre class="code-block">uoink_video(url_1)
uoink_video(url_2)
uoink_video(url_3)
get_job_status(job_id)
get_uoink_corpus(corpus_id)
classify_hook(corpus_id)
search_uoinks("pacing")</pre></div></div></div></section>
${DOC_RULE}
<section class="section" data-screen-label="agents / transport"><div class="container"><div class="doc"><div class="doc-head"><span class="eyebrow">transport options</span><h2 class="display-l">Stdio and HTTP <em>transports.</em></h2><p class="body-l">Uoink supports both stdio and HTTP (SSE) transports. The stdio path connects agents directly as subprocesses. The HTTP transport runs on <code>http://localhost:5179/mcp/v1</code> and requires the header <code>X-Uoink-Token</code> (token stored in <code>%LOCALAPPDATA%\\Uoink\\token.txt</code>).</p></div><div class="ctas"><a class="btn primary" href="/install">Install Uoink -></a><a class="btn ghost" href="${GITHUB_URL}">GitHub -></a></div></div></div></section>
${DOC_RULE}
<section class="section" data-screen-label="agents / faq"><div class="container"><div class="doc"><div class="doc-head"><span class="eyebrow">agent FAQ</span><h2 class="display-l">The integration questions <em>first.</em></h2></div>${renderFaq(agentsFaq)}</div></div></section>`,
  },
  mcp: {
    id: "mcp",
    route: "/mcp",
    mode: "mode-light",
    title: "Uoink MCP Manifest and Tool Schemas",
    description:
      "Machine-readable Uoink MCP server details: local transport, client snippets, capabilities, and tool names.",
    keywords: ["uoink mcp manifest", "mcp server manifest", "claude desktop mcp youtube", "cursor mcp video"],
    html: `
<section class="section" data-screen-label="mcp / manifest">
  <div class="container docs-shell">
    <nav class="docs-sidebar" aria-label="MCP guide"><p class="mini-heading">MCP</p><ul><li><a href="#server">Server</a></li><li><a href="#tools">Tools</a></li><li><a href="/mcp/manifest.json">manifest.json</a></li><li><a href="/llms.txt">llms.txt</a></li></ul></nav>
    <article class="docs-main">
      <p class="crumb">For AI agents</p>
      <h1 class="display-l">Uoink MCP <em>manifest.</em></h1>
      <p>Uoink is a free desktop app that saves YouTube videos, podcasts and articles as transcripts and text on your own computer. Its MCP server lets Claude, Cursor, Codex and other AI apps search that library and cite the timestamp.</p>
      <p>Agents should use this page and <a href="/mcp/manifest.json">/mcp/manifest.json</a> to discover the local server, install path, supported transports, and tool names.</p>
      <p>Official MCP registry: <code>io.github.ryanbiddy/uoink</code>. Clients and directories that read the registry can find Uoink.</p>
      <h2 id="server">Server</h2>
      <pre class="code-block">name: uoink
version: ${VERSION_NUMBER}
homepage: ${CANONICAL_URL}
source: https://github.com/ryanbiddy/uoink
license: MIT
transport:
  - stdio: supported
  - http: http://127.0.0.1:5179/mcp/v1
tools:
  stdio: ${MCP_STDIO_TOOL_COUNT}
  http: ${MCP_TOOL_COUNT}
install:
  windows: ${CANONICAL_URL}/install#windows${PRODUCT_STATUS.mac.available ? `
  macos: ${CANONICAL_URL}/install#mac` : ""}
platform: ${PRODUCT_STATUS.mac.visible}</pre>
      ${AGENT_SETUP_HTML}
      <h2>Stdio setup</h2>
      <p>For Claude Desktop on Windows, download and open <a href="${WINDOWS_MCPB_GET_URL}">uoink-${VERSION_NUMBER}.mcpb</a> for one-click Claude Desktop setup. Enter your full Uoink folder path when asked. The Claude Desktop bundle starts with the 42 core tools. Restart Claude Desktop after installing it. After a Uoink update, reopen the apps listed in the dashboard.</p>
      <p>Stdio works without the Uoink helper running. Start Uoink from the Start menu for the dashboard, browser button, and monitored-playlist polling.</p>
      <h3>Claude Code</h3>
      <p>Run this in PowerShell to use absolute paths. Verified with Claude Code 2.1.302:</p>
      <pre class="code-block">${escapeHtml(CLAUDE_CODE_COMMAND)}</pre>
      <h3>Cursor</h3>
      <p>Set <code>UOINK_MCP_TOOLSET=core</code> in the server environment for the 42-tool core set. Cursor loads tool descriptions on demand. If an older Cursor stops at 40 tools, use <code>search</code> instead:</p>
      <pre class="code-block">${escapeHtml(MCP_CURSOR_CONFIG)}</pre>
      <h3>Other stdio clients and manual Claude Desktop config</h3>
      <pre class="code-block">${escapeHtml(MCP_STDIO_CONFIG)}</pre>
      <p>Replace <code>%LOCALAPPDATA%</code> in both paths with your full local app-data directory. Claude Desktop does not expand it. You can also copy the generated config from the extension's Settings page. Restart your client after saving. Cline and Continue were not individually smoke-tested.</p>
      <p>Choose Connect beside ChatGPT desktop in setup. ChatGPT Classic and browser chats use copy and paste.</p>
      <p>HTTP uses <code>X-Uoink-Token</code> from <code>%LOCALAPPDATA%\\Uoink\\token.txt</code>. The OpenAPI 3.1 bridge is for local agents that do not speak MCP.</p>
      <p>HTTP MCP uses the same flattened tool schemas as stdio, so HTTP clients no longer drop Uoink's tools because of their schema shape. The server still checks the exact schema for every call.</p>
      <h2 id="tools">Tools</h2>
      <p>${MCP_STDIO_TOOL_COUNT} tools over stdio and ${MCP_TOOL_COUNT} in the HTTP registry below. Every tool is available over stdio and HTTP${HTTP_ONLY_NOTE}. The full schemas are in <a href="/mcp/manifest.json">/mcp/manifest.json</a>.</p>
      ${toolRows(true)}
      <h2>Canonical config note</h2>
      <p>Use the generated local paths. After install, Uoink's setup page generates the real config for the user's machine. Snippets on the website are templates for humans and crawlers.</p>
      <div class="ctas"><a class="btn primary" href="/developers">Human setup page</a><a class="btn ghost" href="/mcp/manifest.json">Raw manifest JSON</a></div>
    </article>
  </div>
</section>
<script type="application/json" id="uoink-mcp-manifest">
{"server":{"name":"uoink","version":"${VERSION_NUMBER}","homepage":"${CANONICAL_URL}","source":"https://github.com/ryanbiddy/uoink","license":"MIT","transports":["stdio","http"],"stdio_tool_count":${MCP_STDIO_TOOL_COUNT},"tool_count":${MCP_TOOL_COUNT}},"tools":${JSON.stringify(mcpTools.map(([name, description]) => ({ name, description })))}}</script>`,
  },
  about: {
    id: "about",
    route: "/about",
    mode: "mode-dark",
    title: "About Uoink: Open Source Local Corpus Software",
    description:
      "Learn why Uoink is local-first, open source, and built around public GitHub releases instead of user tracking.",
    keywords: ["uoink about", "uoink maker", "open source youtube tool", "local-first ai tool"],
    html: `
<section class="hero" data-screen-label="about / hero">
  <div class="container">
    <div class="hero-grid">
      <div class="copy">
        <span class="eyebrow">about</span>
        <h1 class="display-xl">Your sources. Your disk. <em>Your AI.</em></h1>
        <p class="lede">Uoink saves videos, podcasts and articles on your own computer, so you keep the source material you study. Ryan Biddy (@replayryan) makes Uoink as a personal side project. It is free and MIT-licensed.</p>
        <div class="ctas">
          <a class="btn primary large" href="${RELEASE_URL}">Latest release</a>
          <a class="btn ghost large" href="${GITHUB_URL}">Browse GitHub</a>
        </div>
      </div>
      <aside class="facts" aria-label="The basics">
        <p class="facts-head"><span>the basics</span></p>
        <dl class="facts-list">
          <div><dt>license</dt><dd>MIT<small>source: github.com/ryanbiddy/uoink</small></dd></div>
          <div><dt>tracking</dt><dd>none from Uoink unless you opt in<small>Vercel Web Analytics plus a download counter; no cookies</small></dd></div>
          <div><dt>platform</dt><dd>${PRODUCT_STATUS.mac.aboutPlatform}<small>${PRODUCT_STATUS.mac.aboutNote}</small></dd></div>
        </dl>
      </aside>
    </div>
  </div>
</section>
<section class="section" data-screen-label="about / why">
  <div class="container">
    <div class="doc">
      <div class="doc-head">
        <span class="eyebrow">why this exists</span>
        <h2 class="display-l">Your library belongs on <em>your computer.</em></h2>
        <p class="lede">A good video is hard to search and easy to lose. Uoink keeps the words, timestamps, screenshots and comments in files you and your AI can read.</p>
      </div>
      <ol class="doc-list numbered">
        <li><span class="num">01</span><h3>Local-first.</h3><p>No Uoink account, and no Uoink cloud holding your research.</p></li>
        <li><span class="num">02</span><h3>Open source.</h3><p>You can read the code for the desktop app, the browser extension and the agent tools.</p></li>
        <li><span class="num">03</span><h3>Ready for agents.</h3><p>This site publishes <a href="/llms.txt">/llms.txt</a> and <a href="/mcp/manifest.json">/mcp/manifest.json</a>, so an agent can look up the current tools and setup steps.</p></li>
      </ol>
    </div>
  </div>
</section>`,
  },
  privacy: {
    id: "privacy",
    route: "/privacy",
    mode: "mode-light",
    title: "Local-First Privacy: Network Calls and Controls",
    description:
      "Uoink stores your corpus locally with no hosted corpus database. Optional Anthropic calls and ScrapeCreators discovery use your own keys with your permission.",
    keywords: ["uoink privacy", "local-first youtube extractor", "opt-in telemetry youtube tool", "byo key youtube ai"],
    faq: privacyFaq,
    html: `
<section class="section" data-screen-label="privacy / main"><div class="container"><article class="article"><div class="meta"><span class="eyebrow">privacy</span></div><h1>Your library lives on your <em>computer.</em></h1><p class="standfirst">Uoink extracts video and podcast content, stores it on your disk, and hands it to the AI you choose. There is no Uoink cloud because we never built one.</p><h2>What Uoink does.</h2><p>Uoink captures transcripts, screenshots, comments, channel context, podcast transcripts, metadata, and local indexes. It writes those artifacts into normal local files and a local SQLite index. You can paste the corpus into Claude or ChatGPT, or let an MCP agent read it directly.</p><h2>What Uoink skips.</h2><p>No account or Uoink-hosted corpus. Local storage does not make every operation offline; model dependencies can send telemetry.</p><h3>Website analytics vs. local app privacy</h3><p>The public marketing website (<code>uoink.app</code>) uses Vercel Analytics to count page visits and help us see how people find the installer. This integration does not send your local captures, library, settings, or API keys.</p><p>The download buttons on this site go through <code>uoink.app/get</code>. It counts each request by platform, version, country and region, your operating system (Windows, macOS, iOS and so on), the site that sent you, campaign tags and the page you clicked, then sends you to the file on GitHub. It stores no IP address, sets no cookies, keeps no user agent and doesn't record your city. The desktop helper sends no Uoink analytics or crash reports unless you turn on anonymous usage counts, described next. Model-library telemetry is separate.</p><h3>Anonymous usage counts (off by default)</h3><p>Uoink sends nothing about how you use it unless you turn on <strong>Share anonymous usage counts</strong> in Settings. When it is on, the helper sends at most one report a day to <code>usage.uoink.app</code> with: a random install ID and report ID, the app version, your OS family, major version and processor type, the install type, the hours the report covers, and counts of MCP tool calls by tool name and by stdio or HTTP, AI apps connected (from a fixed list of names, anything else counted as other), captures by source type and whether they succeeded, and searches. It never sends content, URLs, titles, file paths, search text, prompts, API keys or account details.</p><p>Settings shows the exact report before it is sent and the last 10 reports sent. Turning sharing off stops reports and deletes the install ID and the counts on your PC. The receiver stores only daily totals, keeps no raw reports, and does not store IP addresses; like any web request, the connection exposes your IP address to the hosting provider.</p><h3>Update checks</h3><p>Uoink contacts <code>api.github.com</code> for the latest release tag only when you press <strong>Check now</strong> in Settings or turn on <strong>Check for new versions once a day</strong>, which is off by default. It sends no library payload, and the tray and menu bar never contact GitHub themselves. <strong>Update now</strong> (Windows) and <strong>Download update</strong> (Mac) download the installer from the GitHub release, and only when you press them; the file is checked against the release’s <code>SHA256SUMS.txt</code> first. Like other internet requests, these expose connection metadata such as your IP address.</p><h2>Where your data lives.</h2><p>On Windows, the helper lives under <code>%LOCALAPPDATA%\\Uoink</code>. Captures write into your chosen library folder, normally on your Windows Desktop. Windows can redirect that folder to OneDrive; upgrades can retain an older Yoink output folder. Settings, the index, jobs and subscription records normally live under the local app-data folder. Logs can contain source URLs, paths and capture details. Optional Anthropic and ScrapeCreators keys are stored in Windows Credential Manager.</p><p>On a Mac (the Apple Silicon preview, from 3.11.2), Uoink keeps the same items in macOS locations: captures, including the <code>_yoink-trash</code> folder, in <code>~/Desktop/Uoink/</code>; the library index, settings, helper state, discovery runs, optional usage counts and the extension copy in <code>~/Library/Application Support/Uoink/</code>; the Anthropic and ScrapeCreators keys in the macOS Keychain, under the same service and usernames as on Windows; and login-startup logs in <code>~/Library/Logs/Uoink/</code>.</p><h2>Network calls Uoink makes.</h2><p>Extraction calls go to the source you asked for: YouTube, X, RSS hosts, or another supported URL. Saving a Hacker News thread sends the item ID to Algolia’s public API at <code>hn.algolia.com</code>. For a comment link, Uoink also requests the parent story by ID. The linked article or video is a separate save. When source checks are enabled, Uoink sends a saved story’s ID to <code>hn.algolia.com</code> to check whether it is still public. When you paste an Apple Podcasts link, Uoink sends the show ID to <code>itunes.apple.com</code> to find the publisher’s feed. For an episode link, it also requests the show’s latest 200 episode listings and matches the episode on your computer. Uoink never signs in to YouTube and never uses browser cookies. Uoink’s yt-dlp also ignores any personal yt-dlp config file, so it never picks up browser cookies from one. The Windows installer and the Mac app both include Deno, the JavaScript runtime yt-dlp uses to read YouTube’s player. On a Mac, Deno is signed with one extra permission, allow-jit, and no other file in the app gets any. Deno runs that code with no file or network access, Uoink turns off Deno’s update check, and Deno’s cache stays in the Uoink data folder. On Linux, yt-dlp uses a Deno 2.3 or newer if it is on your PATH. Enabled podcast, YouTube channel and playlist subscriptions poll while the helper runs, even with automatic capture off. Connected agents can register subscriptions. Automatic capture starts off for a new source; enabling it permits eligible captures within its limits. Podcast auto-ingest does not approve downloading a missing Whisper model. For a pasted X post, and an X video’s post text, Uoink sends the post’s ID to X’s public syndication endpoint. If X refuses, Uoink sends the post’s address to X’s embed service at <code>publish.x.com</code>, does the same for a post it quotes, and asks <code>t.co</code>, X’s link shortener, where up to six links in each post point. It does not open those pages. Uoink contacts FxTwitter only after you turn on the setting described below. Source delivery hosts and redirects can receive requests too. Queued work can retry. Optional AI calls use your own Anthropic key. Entity extraction is opt-in and off by default; the model-usage meter reports real usage.</p><p>Connected agents can start paid Anthropic calls with your saved key when you allow those actions, even when automatic analysis is off. Comment and hook analysis, writing, and research generation can send relevant library text, comments, metadata, and saved discovery results to Anthropic; repurposing can also send active writing style anchors. Hook classification can send up to eight saved corrections, including the same video’s past corrections. It prioritizes the same channel, then topic, then recent corrections. Writing generation can include all active style anchors unless you select particular anchors. Local MCP playbook packets make no model call. Key removal has limits: Uoink attempts to delete the current Anthropic credential, but can still fall back to a legacy Yoink credential, and deletion failures can go unreported. Older plaintext keys can remain if migration failed. Check Windows Credential Manager and the active profile settings when removing a key; revoke it at Anthropic to invalidate it. Disconnect an agent in its client to end that client’s access. Nothing is proxied through Uoink.</p><h3>Connections without a new capture</h3><p>Extension setup screens and saved-item previews can load YouTube thumbnails, exposing the video ID and connection metadata.</p>
<p>Saving no longer opens a Claude tab. The <strong>After a save</strong> setting, in the toolbar popup or in Settings under Capture, decides what happens next. With Stay on the page, the default, nothing is copied or opened. The notification offers <strong>Copy for Claude</strong> and <strong>Copy for ChatGPT</strong>, and the YouTube button reads “Saved. Copy for Claude” for a few seconds. Clicking one copies the capture and opens <code>claude.ai/new</code> or <code>chatgpt.com</code>. Copy then open Claude and Copy then open ChatGPT do that after every save. Copy only copies and opens nothing. Opening a chat site contacts that company’s website. Uoink never pastes the capture, puts it in the URL or submits it. You decide whether to paste and send it.</p>
<h3>Podcast suggestions (off by default)</h3>
<p>Uoink suggests podcast episodes only if you turn on <strong>Suggest podcasts</strong> in Settings. When it’s on, Uoink sends a few topic words that come up often in the titles of your saves and of podcast shows in your library to Apple’s podcast search (<code>itunes.apple.com</code>) about once a day (an hour later if a try fails), and when you press Refresh. It never sends titles, links or transcripts, and the setting shows you the exact words. With fewer than 5 saves it sends nothing. Episode artwork loads only from Apple’s image servers (<code>mzstatic.com</code>). <strong>Save</strong> checks that transcription is set up, then downloads that one episode like any podcast capture and transcribes it on your computer. If Apple’s result had no feed address, <strong>Save</strong> or <strong>Follow show</strong> asks Apple for it by the show’s ID. Like other internet requests, these expose connection metadata such as your IP address.</p>
<h3 id="connected-library">Connected library (off by default)</h3>
<p>Pairing is optional. A paired computer receives searchable text, titles, public source links, comment text without author names, shelves, pins and connected notes. A save with more than 8 MiB of text is skipped. Each computer also receives a list of available media. Images, audio and video travel when you open them. Uoink leaves credentials, local paths and settings on your computer.</p>
<p>Both devices need Tailscale. Use Tailscale Serve on your private network and keep Funnel off. <strong>Requesting an HTTPS certificate puts your computer’s full network name in a permanent public certificate log.</strong> The log does not contain your library. Anyone on your Tailscale network who has the invitation link can claim it. Each link works once and expires after five minutes. A new invitation cancels the previous one. Share it only with a device you control.</p>
<p>A paired phone can read visible saves. To keep a passage in the phone’s browser, choose <strong>Remember this phone</strong>, then <strong>Keep text offline</strong>. Anyone using that browser can read it. Pausing keeps the pairing. Disconnecting archives edits and removes the connected copies on this computer. Copies on other devices can remain. For removal and recovery steps, read the <a href="${GITHUB_URL}/blob/${VERSION}/docs/connected-library.md">connected library guide</a>.</p>
<h3>Channel comparisons</h3>
<p>Saving a snapshot uses counts already in your library. If you choose to refresh them, Uoink sends the selected video IDs to YouTube for public titles and counts. Checking images also requests thumbnails from <code>i.ytimg.com</code>.</p>
<h3>Phone inbox (off by default)</h3>
<p>The phone inbox does nothing until you set it up. Your phone sends a link to a small relay you deploy to your own Render account, and Uoink on your computer picks it up from there with the relay’s pull token. No Uoink cloud is in the path. The relay holds each link with its optional note, an ID, the time it arrived and a fingerprint of the link that stops duplicates. It deletes them after Uoink picks the link up, or after 7 days. Uoink keeps the pull token in your system’s credential store. It draws the setup QR code on your computer, with no outside QR service. The phone’s key sits after the <code>#</code> in the QR link, so opening the link never puts it in a server log. The phone page then keeps the key in the phone browser’s storage and sends it to your relay only to authorize each link you send. The phone page loads no outside scripts, fonts or analytics. When you share from Android, the link arrives in the page’s address, so your relay sees it then, and the relay’s own log records only the method, route, status and time taken, not the link. The link is saved only when you tap <strong>Send</strong>.</p>
<h3>Rediscover and Idea starters</h3>
<p>The Rediscover shelf and Idea starters on the Library are picked on your computer from your own saves, with no network and no AI calls. To pick them, Uoink notes when you last opened each item, and that stays in your local index. One Settings switch turns both off.</p>
<h3>Which pages can be saved?</h3>
<p>Under Settings → Capture, <strong>Pages you save</strong> controls the dashboard and browser extension. The default is <strong>Any public site</strong>. <strong>Pages agents save</strong> covers AI tools, the command line, the phone inbox and other apps. They start with <strong>Listed sites only</strong>. If you limit your own saves to the list, agents use that list too. A page request goes to the source site and can include requests for images on the page.</p>
<h3>Full text from X (FxTwitter off by default)</h3>
<p>When you open a post in Chrome and save it from the Uoink extension’s popup, the extension reads that post’s text from the page and sends it only to Uoink on your computer. X’s public endpoint cuts long posts short and doesn’t give Article bodies, so Capture settings has a switch, <strong>Get full long posts and Articles through FxTwitter</strong>. It’s off by default. When it’s on and a saved post comes back cut off or links to an Article, Uoink asks FxTwitter, a free community service at <code>api.fxtwitter.com</code>, for that one post by its ID. <strong>Fix cut-off X posts</strong> in Settings, Library and export does the same for older saves, one post at a time, after you press Start. FxTwitter sees the post’s ID, your IP address and Uoink’s user agent, never your library, notes or sign-ins. With the switch off, Uoink never contacts it, even during a repair.</p>
<p><strong>Get whole X threads through FxTwitter</strong> is a second switch, also off by default. With both switches on, each X post you save sends its ID to FxTwitter so Uoink can look for more posts by the same author.</p>
<h3>Pages saved from your tab</h3>
<p><strong>Uoink this page</strong> reads the page in your own tab with Defuddle, an open-source library bundled in the extension, and sends the text, title, author and date to Uoink on your computer. It needs no extra permissions or remote code, and it skips browser, store, extension, file and PDF tabs. If the page changes or can’t be read, Uoink falls back to fetching the link, like a pasted page.</p>
<h3>Shelves</h3>
<p>Uoink picks a shelf for each new save on your computer. It compares meaning with potion-base-8M word vectors (about 30 MB, MIT), which ship with the app and need no GPU. It prefers EmbeddingGemma vectors when semantic search has them ready, and with neither model it goes by words, authors and nearby saves. Tidy Uncategorized works the same way, on your computer. A shelf you pick is written into the save’s own files.</p><h3>Make a Short with Zing</h3><p>When Zing is installed, the reader shows a <strong>Make a Short with Zing</strong> button. Uoink runs the local <code>zing</code> program only when you click it. It passes Zing the helper’s local URL and token in the program’s environment and never writes the token to a log. Zing reads the item’s kept media through the local helper. Uoink keeps media for short videos only. If the media wasn’t kept, nothing downloads until you click <strong>Download</strong> for that item. Then Zing, not Uoink, fetches the video from its own site, and Uoink names that site first. Uoink makes no outbound request for this. <a href="https://myzing.app">Zing</a> is a separate app.</p><h3>Sibling apps (suite capture)</h3><p>A local app that holds the helper token can save one link into your library with <code>uoink.capture/1</code>. The link goes through the same capture tools as <code>uoink capture</code>, with the same page allowlist and podcast consent: a page on a site you haven’t allowed, and any podcast feed, are refused until you allow them in Uoink. The route answers on the loopback address only, adds no new token and no new way to reach the network, and never recaptures a link that is already saved. Nothing new leaves your machine.</p><h3>Local transcription and model telemetry</h3><p>Audio transcription runs locally. Since 3.12, the Windows installer and the Mac app ship Whisper's base model (OpenAI Whisper, MIT-licensed, in SYSTRAN's faster-whisper conversion), so a video without captions is transcribed on your computer from the first capture, with no model download. A model you downloaded yourself takes precedence. Other sizes (tiny, small, medium and large) download only when you ask, and Uoink never downloads a model during a capture. Downloading a model that is not on your computer requires a per-request download-approval flag; a connected agent can set that flag without showing a Uoink prompt. The reliability checker has a separate model-download action and can fetch source audio again. Optional speaker labeling downloads <code>pyannote/speaker-diarization-community-1</code> from Hugging Face when needed and can send your Hugging Face token to <code>huggingface.co</code>. Supporting transcription and alignment models can also download from Hugging Face or PyTorch hosts, and language data from NLTK. A cached Whisper model does not make the whole runtime offline.</p><p>Since 3.18, transcription runs in its own processes, which free their memory after two idle minutes. <strong>English, quick</strong> (336 MB) and <strong>English, best</strong> (1.5 GB) download from Hugging Face on request, show progress and check each file against a pinned size and hash. Balanced, the base model that ships with Uoink, works offline. You can cancel or delete a download in Settings.</p><p>The pinned pyannote-audio 4.0.7 dependency enables metrics to <code>otel.pyannote.ai</code> by default. Its metrics include model or pipeline origin, library version, a random session identifier and, for pipeline runs, duration and speaker-count parameters. WhisperX uses pyannote for voice-activity detection even with speaker labeling off. Uoink provides no dashboard switch; the dependency supports setting <code>PYANNOTE_METRICS_ENABLED=false</code> in the helper’s environment.</p><h3>X text privacy controls</h3><p>X text capture is enabled by default. Setting <code>x_text_capture_enabled</code> to <code>false</code> in local settings turns off X post saves and pauses X bookmark imports. Video saves and link checks can still ask X about a post, and video saves and <strong>Fix cut-off X posts</strong> can still use FxTwitter if you turned it on. That setting has no dashboard or extension toggle, and <code>POST /settings</code> does not accept this field. Both FxTwitter switches in Capture settings are off by default. Video capture is separate.</p><h3>Background capture controls</h3><p>Turning automatic capture off stops new automatic starts; already-started work may finish and polling continues. <strong>Stop Uoink</strong> stops the helper and polling until restart. Disable <strong>Autostart on login</strong> to prevent a restart at Windows login. There is no per-source polling-pause button in the dashboard or extension. The authenticated local API can archive a subscription through <code>POST /sources/archive</code>; legacy podcast and monitored-playlist enable controls cover only sources with those records.</p><h3>Copies and retention</h3><p>Connected clients, clipboard copies and exports can carry library content to other services. Corpus exports write under <code>_exports</code> in the output folder. Optional library and Obsidian mirrors create more local copies, which sync software can upload; the memory mirror includes <code>TASTE.md</code> and <code>USER.md</code>. The extension’s screenshot-interval preference uses browser sync storage.</p><p>Soft-deleted captures stay in the output folder’s trash until purged. Cleanup of items older than 30 days is attempted at startup and every 24 hours. Uninstall leaves captures, the index, settings and saved credentials; model caches and the helper token can remain. Edited <code>topics.json</code> routing rules are removed with the application, so save a copy first. Uninstall is not data erasure: retained files, trash, legacy folders, exports and mirrors need separate cleanup. Copies already shared have their own lifecycles.</p><h3>Uninstall on a Mac</h3><p>Close AI clients that use Uoink, then run <code>bash /Applications/Uoink.app/Contents/Resources/scripts/mac/uninstall.sh /Applications/Uoink.app --remove</code>. It removes the app and its login item and keeps your data. Then, if you want, delete <code>~/Library/Application Support/Uoink/</code> and <code>~/Desktop/Uoink/</code>, and the <code>Uoink</code> entries in Keychain Access.</p><h3>Optional ScrapeCreators discovery</h3><p>Discovery is off by default. Only after you enable it, add your own key, and authorize a request does Uoink send your typed creator handle, YouTube channel ID, or search query to ScrapeCreators. It sends no library text, transcripts, or comments. Paid calls require credit confirmation and either a dashboard intent or separately enabled agent discovery. The daily cap defaults to 25 credits; checking the balance may also use a credit. Picking saved candidates queues ordinary source captures without another ScrapeCreators call.</p><p>Local discovery run files store the typed handle, channel ID, or query; request identity (provider, endpoint, mode, platform, and fetch time); normalized candidates and metrics; credit accounting, daily cap, and coverage; queue state; and errors, including partial and failed runs. They contain no raw vendor responses, thumbnails, or API keys. The daily purge removes these run files once they are older than 90 days. Local playbooks may reuse eligible snapshots up to 30 days old.</p><h3>Chrome Web Store</h3><p>Uoink’s use and transfer of user data complies with the <a href="https://developer.chrome.com/docs/webstore/program-policies/policies#protecting_user_privacy">Chrome Web Store User Data Policy</a>, including its Limited Use requirements.</p><h2>Open source: audit it yourself.</h2><p>The source is MIT-licensed at <a href="${GITHUB_URL}">github.com/ryanbiddy/uoink</a>. You can inspect the helper, loopback server, and network code.</p><div class="ctas"><a class="btn primary large" href="/install">Install Uoink</a><a class="btn ghost large" href="/terms">Read terms</a></div></article></div></section>
${DOC_RULE}
<section class="section" data-screen-label="privacy / faq"><div class="container"><div class="doc">${renderFaq(privacyFaq)}</div></div></section>`,
  },
  changelog: {
    id: "changelog",
    route: "/changelog",
    mode: "mode-dark",
    title: "Uoink release notes and desktop updates",
    description:
      `See what changed in Uoink ${VERSION_NUMBER}: X posts save again, and setup starts with your first save. Browse earlier releases back to 3.4.`,
    keywords: ["uoink changelog", "uoink release notes", "uoink updates", "universal video uoink changelog"],
    html: `
<section class="section" data-screen-label="changelog / main"><div class="container"><article class="article"><div class="meta"><span class="eyebrow">changelog</span></div><h1>Uoink <em>release notes.</em></h1><p class="standfirst">See what changed in each Uoink release.</p>
<h2>${VERSION} · Start with your first save</h2><p class="meta">${release.publishedOn ? '<time datetime="' + release.publishedOn + '">' + release.publishedOn + '</time> UTC' : 'Release date pending'}</p>
<p>Setup now opens on a box to paste a YouTube link. When the save finishes, choose <strong>Open it</strong> to read the transcript. No link handy? Choose <strong>Save a 19-second video</strong>. The browser button and the AI connection come after your first save. You can skip either one.</p>
<p><strong>X posts and videos save again.</strong> Around December 18, X closed the public lookup Uoink used, and every X save failed. Uoink now reads the post from X’s own embed service and gets the video separately. By default each link saves one post, plus the post it quotes when X shows it. The save tells you when it couldn’t check the rest of a thread, or when X cut the text short. Paste X links in the dashboard, because the setup box takes YouTube links.</p>
<p><strong>What X saves still can’t do.</strong> A post with two or more videos saves as one item with no transcript. A GIF post saves its words only. A pasted X Article link is refused, so open the Article in Chrome and use the Uoink button there. If you turned on <code>keep_media</code>, a video file kept from X has no sound. Its transcript still saves.</p>
<p><strong>Transcription on Windows no longer gets stuck.</strong> In 3.21.0 it could wait forever, so an X video, a podcast or a video without captions saved without its words. To fill those in, open <strong>Settings</strong>, then <strong>Library and export</strong>, and press <strong>Start</strong> under <strong>Transcribe saves that have no words</strong>.</p>
<p><strong>Long videos open in the Reader.</strong> Videos of about an hour or more opened as raw text. They now open with their screenshots, including the ones you already saved.</p>
<p><strong>Know when captions stop early.</strong> If a video ten minutes or longer has captions that end before 90% of it, the <code>uoink</code> command and your AI app say so, for example “The captions stop at 0:39 of 30:00.” The Reader doesn’t show it yet, and search and <code>uoink has --complete</code> can still call that save complete, so check the last timestamp before you rely on it. Your transcript isn’t changed.</p>
<p><strong>Messages you can act on.</strong> With no internet, Uoink says to check your connection. A channel or search link says to open a video first. If yt-dlp, ffmpeg or ffprobe is missing, the message names the one you need. A <code>youtube.com/live/</code> link saves once the stream has become a replay, and right-click Paste works in Uoink’s windows on Windows.</p>
<p><strong>Your saves behave.</strong> Saving a link you removed brings it back. Imports and followed shows still leave it removed. The browser button that comes with 3.22.0 also skips threads your Reddit saves only link to, and leaves unticked screenshots out of the copy. The Chrome Web Store version gets both fixes in its next update.</p>
<p><strong>Safer by default.</strong> On Windows, no other program can listen on Uoink’s local address while Uoink runs. Uoink ignores a yt-dlp or ffmpeg sitting in the folder it was opened from, and reads downloaded audio and video only as media. More replies to AI apps say that saved text is untrusted, and not to follow instructions inside it.</p>
<p><strong>Known issue: restoring one of two paired computers.</strong> Restoring an older library on one of them can stop the two from updating each other, sometimes without a warning. Pause sharing on the other computer before you restore. Afterwards, copy the notes, shelves and pins you added in the connected library, disconnect both and pair them again. Disconnecting removes those notes, shelves and pins. 3.21.0 has the same problem. Once you install 3.22.0 on paired computers, don’t go back to 3.21.0, because an older transcript could replace a newer one.</p>
<p>If a Windows update stops half way, close any AI app connected to Uoink and run the installer again. The database schema stays at version 46. Uoink adds the caption check to older saves in the background, and removes saved and cancelled queue rows 30 days after they finish. Restart your connected AI apps after updating. MCP still has 100 tools. Core now has 42, so Claude Desktop, ChatGPT desktop and Cursor can save X posts, notes, Reddit threads and articles from sites you allow, check for a saved link and watch a playlist. Search has 9 and research has 7. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.22.0">full release notes</a>.</p>
<h2>v3.21.0 · Which sources did the report miss?</h2><p class="meta"><time datetime="2026-12-15">2026-12-15</time> UTC</p>
<p>You saved six videos. The report lists five. Open <a href="/features/check-research-coverage">Check coverage</a> in Research, choose the shelf and paste the IDs from the report. Select the missing video to read a passage. You can leave the report as it is, add a source or retry a failed save after reviewing the preview.</p>
<p><strong>Check a quote before you publish.</strong> Paste a draft into <a href="/features/check-video-quotes">Check a script</a>. Choose <strong>Read at</strong> to see what came before and after the line. Listen to the recording when a name, number or single word could change the meaning.</p>
<p><strong>Compare uploads at the same age.</strong> In <a href="/features/compare-youtube-channels">Compare channels</a>, save a snapshot. See which videos got at least twice the median views of similar uploads on that channel. Checking YouTube for newer counts is optional.</p>
<p><strong>Choose what to save.</strong> Captions only gets YouTube captions without downloading the video or audio. If there are no usable captions, it stops. Original language checks the track before saving. Highlights makes a contact sheet from a full save. <a href="/features/youtube-shorts">Shorts</a> keep their label on retry.</p>
<p><strong>Leave a sponsor break out of a search.</strong> <a href="/features/skip-sponsor-reads">Tag the time range</a> in Reader. Use the filter in Library or add <code>--skip-sponsors</code> to a supported search or export. The original transcript keeps its timestamps.</p>
<p><strong>Read a save on another device.</strong> The <a href="/features/connected-library">connected library</a> pairs a second computer or a read-only phone over Tailscale. Sharing is off by default. <a href="/privacy#connected-library">Check what gets copied and what becomes public</a> before you connect.</p>
<p>Back up your library before installing. The database moves from version 44 to 46. If you already have Uoink in Chrome, keep one copy of the extension. Restart your connected AI apps. MCP still has 100 tools. Agents can request captions, check what a save contains and ask for a larger read with <code>full=true</code>. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.21.0">full release notes</a>.</p>
<h2>v3.20.0 · Check what you saved</h2><p class="meta"><time datetime="2026-12-13">2026-12-13</time> UTC</p>
<p>You asked your AI to read a shelf of videos. Did it get all of them? Put the IDs it read in <code>read.txt</code>, one per line. Run <code>uoink audit --shelf Research --videos-only --covered-by read.txt</code>. Uoink names the videos it missed.</p>
<p><strong>Save a list.</strong> Run <code>uoink queue add --file links.txt --shelf Research --light</code> for transcripts and up to 20 top comments per video when available. Light saves skip screenshots. If YouTube asks you to slow down, Activity shows the reason and when the queue can try again. You can close Uoink and pick up where you left off.</p>
<p><strong>Find smaller channels.</strong> With network discovery on, try <code>uoink research "camera tests" --sources youtube --under-subscribers 250000 --min-views-per-subscriber 3</code>. Uoink checks the actual ratio before it picks a shortlist. A hidden subscriber count stays unknown. Choose <strong>Use saved</strong> to work with transcripts already on your computer.</p>
<p><strong>Open the line behind a claim.</strong> In a research report, follow <strong>Read at</strong> to the passage. In the Reader, <strong>Copy quote</strong> keeps the timestamp and source link with the words. You can start a draft in Writing Studio and return to it with the source still attached.</p>
<p><strong>Keep one copy on several shelves.</strong> Save the link again with another shelf name. Both shelves now point to the same item. For a large shelf, use <code>uoink pack --batches --cues --shelf Research --output evidence</code> with a new output folder. Uoink writes a combined index and a list of items with timed lines. Add <code>--audience-sample</code> to keep saved viewer comments separate.</p>
<p><strong>Choose who can save a page.</strong> By default you can save public pages from the dashboard or browser button. Agents, the CLI and the phone inbox start with listed sites only. Review <strong>Pages you save</strong> and <strong>Pages agents save</strong> under Settings → Capture. To look for more posts by the same author on X, turn on both FxTwitter switches. That sends the IDs of saved X posts to FxTwitter.</p>
<p>The new <code>uoink_has</code> tool checks whether you already saved a link. The full MCP server has 100 tools. Core still has 36, search has 9 and research has 7. The Claude Desktop bundle starts with the 36 core tools.</p>
<p>After updating, reload the browser extension and restart any connected AI apps. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.20.0">full release notes</a>.</p>
<h2>v3.19.0: The first five minutes</h2><p class="meta"><time datetime="2026-12-05">2026-12-05</time></p>
<p>Setup now checks three things as you go. It sees your browser button connect, shows the title of your first save, and tells you when your AI reaches Uoink. Then you can copy a question about the video you just saved and ask it in your own chat.</p>
<p><strong>Pick up where you left off.</strong> Choose <strong>Skip for now</strong> on any step and come back on the next launch. In the library, you can paste your first link or open <strong>Connect your AI</strong> in Settings.</p>
<p><strong>Connect a desktop app.</strong> One click adds Uoink to the settings for Claude Desktop or ChatGPT desktop. If you already use the Uoink extension for Claude Desktop, setup recognizes it. After an update, the dashboard and the Uoink menu show which apps need to reopen.</p>
<p><strong>Use Uoink in Terminal on a Mac.</strong> Choose <strong>Install the uoink command</strong> in the menu bar. If another command already has that name, you can copy the full command to list your AI clients.</p>
<p><strong>See which saves will retry.</strong> Run <code>uoink queue</code> to see why a save is waiting and when Uoink will try again. If you save a link that’s already waiting, it keeps its original retry time. To include finished, failed and cancelled saves, add <code>--all</code>.</p>
<p><strong>Keep the video in an X post.</strong> Paste the link in Library or Sources to capture the video along with the text. If the video fails, you can retry it from Activity.</p>
<p>The MCP server still exposes 99 tools by default, 36 with <code>UOINK_MCP_TOOLSET=core</code>, 9 with <code>search</code> and 7 with <code>research</code>. The Claude Desktop bundle starts with the 36 core tools.</p>
<p>After updating, reload the browser extension and reopen any AI app listed in the dashboard. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.19.0">full release notes</a>.</p>
<h2>v3.18.1: Pin the moment, save Hacker News and cleaner transcripts</h2><p class="meta"><time datetime="2026-11-27">2026-11-27</time></p>
<p><strong>Pin the moment.</strong> Save a YouTube video partway through and Uoink now pins the moment you were watching. Open the item later to copy that quote with a link that lands two seconds before that moment, so you hear it in context. A timestamped link can pin an earlier moment too. Each save keeps up to 20 pins, and Claude and <code>uoink get</code> can read them. Transcript links in search, research reports and copied quotes also open two seconds before the cited line.</p>
<p><strong>Save Hacker News discussions.</strong> Paste or Uoink a thread to keep its nested replies, each with its own link. Saving a comment link puts that reply first. Open the saved discussion and choose <strong>Save linked story</strong> to capture the article or video the thread is about.</p>
<p><strong>Cleaner transcripts.</strong> Whisper sometimes invents a “Thanks for watching!” over silence. Uoink now holds likely inventions and non-speech labels back from search, citations and transcript exports, and <strong>Show them</strong> puts them in view. Run <code>uoink tidy-transcripts --dry-run</code> to check older saves and <code>--apply</code> to update them. YouTube auto-captions read as sentences instead of repeating rolling lines, and <code>uoink repair-captions VIDEO_ID --apply</code> fixes an older save while keeping the original in its folder.</p>
<p><strong>Follow Apple Podcasts links.</strong> Paste a show link to follow its feed, or an episode link to save just that episode. Episodes sort by release date even when a show changes its date format, and same-titled episodes keep their own audio.</p>
<p><strong>Connect your agent in one step.</strong> <code>uoink connect claude-code --write</code> adds Uoink through the Claude CLI. For Claude Desktop, Cursor, Cline and other clients with a known settings file, <code>--write</code> previews the change and backs up your settings before saving. Leave out <code>--write</code> to print the recipe as before. Claude Desktop setup also finds the Microsoft Store install on Windows.</p>
<p><strong>One dashboard window on Windows.</strong> Opening Uoink from the Start menu or tray brings the dashboard you already have forward, and restores it if it was minimized, instead of starting a second one. Item and tab links keep your unsaved Writing Studio draft.</p>
<p><strong>Pick up unfinished captures.</strong> Your agent can list the 20 newest interrupted captures and tell you whether <strong>Finish</strong> can reuse the video on disk, needs a download or is unavailable.</p>
<p><strong>Fixes from 3.18.0.</strong> Podcast episodes open in the dashboard reader again. <strong>Transcribe again</strong> saves its new transcript instead of reporting “revision_unavailable”. Large podcast feeds check their first 50 entries, and older followed shows resume their scheduled checks. If one YouTube caption track times out, a save tries the next one.</p>
<p><strong>Security.</strong> A full review fixed issues around linked library folders, media links and thumbnails, startup diagnostics, phone pairing, private session names and dashboard approval for new capture sites. Dependencies were updated, including HTTPX2 and HTTPCore2 2.16.2, Pydantic and python-multipart.</p>
<p><strong>Known limits.</strong> Moment pins come from YouTube saves. Other sources save without a pin. Older saves stored without speech scores are only checked for labels such as [Music] and for closing phrases.</p>
<p><strong>Updating.</strong> If you are on 3.15.1 or later, press <strong>Update now</strong> (Windows) or <strong>Download update</strong> (Mac) in Settings, Updates. The download is checked against the release’s <code>SHA256SUMS.txt</code> and only happens when you press the button. Older versions install the usual way.</p>
<p>No new tools: 99 over stdio and 99 in the HTTP registry, with 36 in core mode, 9 in search mode and 7 in research mode. Upgrading from 3.18.0 adds two database migrations (0040 and 0041, for podcast episode order and moment pins) and keeps your library and captures. Older saves keep their transcripts until you run <code>uoink tidy-transcripts --apply</code> or <code>uoink repair-captions</code>. Reload the extension after updating. Claude Desktop users should reinstall the 3.18.1 bundle and restart Desktop. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.18.1">full release notes</a>.</p>
<h2>v3.18.0: Finish old saves, save a whole show and free memory after transcription</h2><p class="meta"><time datetime="2026-11-22">2026-11-22</time></p>
<p><strong>Finish old saves.</strong> Saved a video that later showed “No captions available” where its transcript should be? Open <strong>Settings &gt; Library and export &gt; Transcribe saves that have no words</strong>. Uoink shows which videos it can use from disk, which it can download again and which sources are gone. Start with the longest or newest and keep saving other things. New captures go first. You can pause, and the repair picks up after a restart. For a capture that stopped partway, <strong>Finish</strong> reuses the files already on your computer.</p>
<p><strong>Save a whole show.</strong> In Sources, choose <strong>Save a whole show</strong> and paste a YouTube channel, a playlist or a podcast feed. Before you press Start, you see up to 5,000 episodes, how many are new, and the time and disk space it will take. YouTube runs save captions and skip video, screenshots and comments, and you can opt into local transcription for videos without captions. Podcast episodes are transcribed on your computer and keep their audio by default. A run goes one episode at a time behind your own saves, skips what you already have and picks up after a restart.</p>
<p><strong>The full text from X.</strong> Save a long post from its open tab and the extension expands “Show more”, keeping quoted posts and full links. <strong>Uoink this article</strong> saves an X Article with its headings, lists, quotes, links, code and images. For pasted links, you can turn on <strong>Get full long posts and Articles through FxTwitter</strong> in Capture settings. It’s off by default. When it’s on, FxTwitter, a free community service, sees the post’s ID, your IP address and Uoink’s user agent. Leave it off and save from the tab instead. <strong>Fix cut-off X posts</strong> in Library and export repairs older saves, one post at a time, once FxTwitter is on.</p>
<p><strong>Keep the page you read.</strong> On a page that needs a sign-in or runs on JavaScript, click <strong>Uoink this page</strong>. The extension reads the clean text you see with Defuddle, an open-source library bundled with it, and sends the text, title, author and date to Uoink on your computer. It needs no extra permissions. When a pasted link lands on a sign-in, a paywall preview or a robot check, the row says why nothing was saved and offers <strong>Open page</strong>.</p>
<p><strong>Saves land on the right shelf.</strong> Uoink picks a shelf for each new save on your computer, from its text, author, source and the shelves you already use. Short videos with little text go to Clips. When there isn’t enough to go on, a save waits in Uncategorized. Imported X bookmark folders and YouTube playlists become shelves. <strong>Tidy Uncategorized</strong> suggests moves with a reason for each, and you pick a whole group or single saves. <strong>Select</strong> moves library items together, and Undo still works after a reload. A shelf you pick stays put through a recapture, a late transcript or an index rebuild. The matching uses potion-base-8M (about 30 MB, MIT), a small word-vector model that ships with Uoink and needs no GPU.</p>
<p><strong>Choose how to transcribe.</strong> Local transcription now runs in its own processes and frees their memory after two idle minutes. In Capture settings, <strong>English, quick</strong> (336 MB) and <strong>English, best</strong> (1.5 GB) join Balanced, the offline model that ships with Uoink. The chooser lists each model’s languages, download size, quality and a speed estimate for your computer, and recommends an English model. The English models download from Hugging Face on request, and each file is checked against a pinned size and hash. To redo a transcript, open the item and choose <strong>Re-transcribe with</strong>. The old transcript stays if the new job fails.</p>
<p><strong>Search by when it came out.</strong> Saves now keep the original publish date apart from the day you saved them. Use <code>published_from</code> and <code>published_to</code> on <code>/memory/search</code> to find something by its publish date, even if you saved it months later. Clip tools can read timed cues, with word timings where available, from <code>GET /api/cues/v1/items</code> or <code>uoink cues &lt;id&gt;</code>.</p>
<p><strong>Nine fixes from the smoke tests.</strong> Videos without captions have readable search snippets. Short notes show up under Uncategorized. Library card titles open from the keyboard, and closing a dialog returns focus to the button that opened it. Closing the dashboard or popup frees its activity stream, and repeated dashboard loads recover from a token request limit. Lite saves explain skipped comments. Settings shows podcast audio disk use and can clean it up, and extension setup points to the right page for your browser.</p>
<p><strong>Capture and security updates.</strong> Video downloads use yt-dlp 2026.10.26 on Windows, macOS and Linux. The installer updates cryptography to 50.0.2, Starlette to 1.10.0 and python-multipart to 0.0.33. Saved pages drop unsafe links and raw HTML before they reach the reader.</p>
<p><strong>Known limits.</strong> A missing source can’t be transcribed unless its media is still on disk. YouTube can delay a whole-show run, and local transcription needs an audio track it can download. Two transcription jobs at once can hold two models in memory. The English models are optional downloads and need internet access.</p>
<p><strong>Updating.</strong> If you are on 3.15.1 or later, press <strong>Update now</strong> (Windows) or <strong>Download update</strong> (Mac) in Settings, Updates. The download is checked against the release’s <code>SHA256SUMS.txt</code> and only happens when you press the button. Older versions install the usual way.</p>
<p>No new tools: 99 over stdio and 99 in the HTTP registry, with 36 in core mode, 9 in search mode and 7 in research mode. Upgrading from 3.17.0 adds three database migrations (0037, 0038 and 0039, for shelves you pick, publish dates and podcast follows) and keeps your library and captures. Reload the extension after updating. Claude Desktop users should reinstall the 3.18.0 bundle and restart Desktop. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.18.0">full release notes</a>.</p>
<h2>v3.17.0: Quieter saves, Rediscover and a phone inbox with a QR code</h2><p class="meta"><time datetime="2026-11-12">2026-11-12</time></p>
<p><strong>Saving stays out of your way.</strong> Saving no longer opens a Claude tab or overwrites your clipboard. Your save goes to your library, where your AI can already search it. The notification offers <strong>Copy for Claude</strong> and <strong>Copy for ChatGPT</strong>, and the YouTube button reads “Saved. Copy for Claude” for a few seconds. Nothing leaves your computer until you click one of those. Want the old way? The new <strong>After a save</strong> setting, in the toolbar popup or in Settings under Capture, has Copy then open Claude, Copy then open ChatGPT and Copy only. Stay on the page is the default.</p>
<p><strong>Rediscover what you saved.</strong> A Rediscover shelf on the Library shows up to four saves each day: one from about a week ago, one from about a month ago, one saved on this day in an earlier year, or one you never opened. Up to three <strong>Idea starters</strong> group saves that share a topic, like “You saved 3 things about onboarding. Compare what they say.” Each one has <strong>Write from these</strong> and <strong>Copy prompt</strong>. Both run on your computer, with no network and no AI calls. One Settings switch turns both off.</p>
<p><strong>Podcast episodes picked for you, if you want them.</strong> Turn on <strong>Suggest podcasts</strong> in Settings and the For You tab shows episodes that match what you save, each with the reason, like “Because you saved 3 things about pricing”. <strong>Save</strong> pulls in just that episode and its transcript without following the show. <strong>Follow show</strong> and <strong>Not interested</strong> are separate. It’s off until you turn it on. When it’s on, Uoink sends a few topic words to Apple’s podcast search about once a day. It never sends titles, links or transcripts, and the setting shows you the exact words. With fewer than 5 saves it sends nothing.</p>
<p><strong>Phone inbox setup you can follow.</strong> Settings &gt; Capture &gt; <strong>Phone inbox</strong> is now three numbered steps: make your relay with one Deploy to Render button, connect it (it says Connected, or Not connected and why), and scan a QR code with your phone. The QR code opens a page on your own relay where you can paste links, add Uoink to the Android share sheet, or follow the one-time iPhone Shortcut steps. Uoink draws the code on your computer, and the key in it never reaches a server log. Made your relay before this release? Open it in Render and choose <strong>Manual Deploy</strong> to get the phone page. Your existing Shortcut keeps working either way.</p>
<p><strong>Fixes from a stress test.</strong> We fed every screen the worst data we could find and fixed what broke. Titles longer than 300 characters are cut at a safe point, never inside an emoji or accent, for every source. Long error messages, addresses, topics and author names wrap or end in an ellipsis, with the full text on hover. Long transcripts show the first 200 paragraphs with Show more. The speaker timeline covers the whole talk. AI tool errors no longer show file paths, and they say what to do next. <code>uoink serve --help</code> prints help instead of starting the helper.</p>
<p><strong>Smaller fixes.</strong> If the Keychain or Windows Credential Manager doesn’t answer, saving a relay token says so instead of freezing Uoink. The extension says ⌘V instead of Ctrl+V on a Mac. After a save, the YouTube button’s hover text says “Saved to your library.” It used to name the folder, which often holds your account name.</p>
<p><strong>Known limits.</strong> The phone page’s Android share target and iPhone Home Screen behavior were tested in a desktop browser, not yet on real phones. Podcast suggestions come from words in your saved titles, so a small or very mixed library gets broader picks. Not interested hides that one episode. It doesn’t learn from it yet.</p>
<p><strong>Updating.</strong> If you are on 3.15.1 or later, press <strong>Update now</strong> (Windows) or <strong>Download update</strong> (Mac) in Settings, Updates. The download is checked against the release’s <code>SHA256SUMS.txt</code> and only happens when you press the button. Older versions install the usual way.</p>
<p>No new tools: 99 over stdio and 99 in the HTTP registry, with 36 in core mode, 9 in search mode and 7 in research mode. Upgrading from 3.16.3 adds one database migration (0034, which notes when you last opened an item, for Rediscover) and keeps your library and captures. Reload the extension after updating. Claude Desktop users should reinstall the 3.17.0 bundle and restart Desktop. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.17.0">full release notes</a>.</p>
<h2>v3.16.3: A one-screen Windows install and a real Mac install window</h2><p class="meta"><time datetime="2026-11-10">2026-11-10</time></p>
<p><strong>A one-screen Windows install.</strong> Setup opens on one screen with the Uoink icon and an Install button, then shows its progress, then says “Uoink is installed”. To pick the install folder, the desktop shortcut or the PATH option for AI agents, tick <strong>Choose the install folder and shortcuts</strong> first. Setup follows Windows light and dark mode. Over an existing install, it says <strong>Update Uoink</strong>.</p>
<p><strong>The installer’s buttons read right again.</strong> In recent Windows installers, the Next, Install and Finish buttons showed * instead of their names. They say Next, Install and Finish again.</p>
<p><strong>A real Mac install window.</strong> The DMG opens to a window with Uoink on the left, Applications on the right and an arrow between them. Drag Uoink across and you’re done. The DMG is also smaller, from tighter compression. The app inside is the same size.</p>
<p><strong>The Mac app has its icon.</strong> Finder, the Dock and Launchpad showed the generic app icon for Uoink. They now show the Uoink icon.</p>
<p><strong>One icon everywhere.</strong> Setup, the Start menu and desktop shortcuts, the uninstaller, notifications and the dashboard window use the same icon as this download page.</p>
<p><strong>Updating.</strong> If you are on 3.15.1 or later, press <strong>Update now</strong> (Windows) or <strong>Download update</strong> (Mac) in Settings, Updates. The download is checked against the release’s <code>SHA256SUMS.txt</code> and only happens when you press the button. Older versions install the usual way.</p>
<p>No new tools: 99 over stdio and 99 in the HTTP registry, with 36 in core mode, 9 in search mode and 7 in research mode. Upgrading from 3.16.2 adds no database migrations and keeps your library and captures. Reload the extension after updating; Claude Desktop users should reinstall the 3.16.3 bundle and restart Desktop. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.16.3">full release notes</a>.</p>
<h2>v3.16.2: Deno inside the Mac app and security updates</h2><p class="meta"><time datetime="2026-11-09">2026-11-09</time></p>
<p><strong>Deno ships inside the Mac app.</strong> YouTube capture on a Mac can now solve YouTube’s player challenges with nothing to install, as on Windows since 3.16.1. Deno 2.9.8 is signed with one extra permission, allow-jit, which it needs to run JavaScript under macOS’s hardened runtime. No other file in the app gets any extra permission. On Linux, yt-dlp still uses a Deno 2.3 or newer that is already on your PATH.</p>
<p><strong>Diagnose checks that Deno can run JavaScript.</strong> It no longer only checks that Deno starts. A Deno that cannot run code, for example one blocked by macOS code signing, shows as a warning.</p>
<p><strong>Security updates.</strong> The Windows installer’s bundled libraries are refreshed to clear open security alerts: PyJWT 2.15.1, aiohttp 3.14.5, urllib3 2.8.0, setuptools 84.2.1, Mako 1.4.3, multidict 6.9.1, yarl 1.25.1 and the OpenTelemetry packages 1.45.1. NLTK moves from a locally patched build to upstream 3.10.4, which includes the path-policy fixes. Uoink does not use NLTK itself; WhisperX does. crawl4ai is no longer installed by default in source installs. Neither installer ever shipped it. Uoink uses it only if you install it yourself, and otherwise reads pages with its built-in extractor.</p>
<p><strong>Updating.</strong> If you are on 3.15.1 or later, press <strong>Update now</strong> (Windows) or <strong>Download update</strong> (Mac) in Settings, Updates. The download is checked against the release’s <code>SHA256SUMS.txt</code> and only happens when you press the button. Older versions install the usual way.</p>
<p>No new tools: 99 over stdio and 99 in the HTTP registry, with 36 in core mode, 9 in search mode and 7 in research mode. Upgrading from 3.16.1 adds no database migrations and keeps your library and captures. Reload the extension after updating; Claude Desktop users should reinstall the 3.16.2 bundle and restart Desktop. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.16.2">full release notes</a>.</p>
<h2>v3.16.1: Deno for YouTube, Thesis check and bot-check retries</h2><p class="meta"><time datetime="2026-11-08">2026-11-08</time></p>
<p><strong>Deno ships with the Windows installer.</strong> yt-dlp needs a JavaScript runtime to solve YouTube’s player challenges, so the installer now includes Deno 2.9.8 and yt-dlp-ejs 0.8.0. Deno runs that code in its sandbox, with no file or network access. Uoink downloads nothing at runtime for it, turns off Deno’s own update check and keeps Deno’s small cache in the Uoink data folder. On a Mac or Linux, yt-dlp uses a Deno 2.3 or newer that is already on your PATH.</p>
<p><strong>Thesis check, the sixth research playbook.</strong> Give it a claim and a selection of saved captures, or a topic or creator. Your AI gets a cited packet of the clips that match the claim, the opening of each source and the top comments. It asks for the assumptions the sources share, the evidence for and against, and what your library does not cover, with a citation on every point. Clip citations carry the timestamp. It is a prompt and a <code>get_playbook_input</code> playbook, and it is also in the Generate research list.</p>
<p><strong>A bot check pauses a capture.</strong> When YouTube asks for a bot check at the details or media step, Uoink now pauses the capture instead of failing it. It retries after 30 minutes, then 1 hour, then 4 hours, and never inside the caption cooldown. Library shows the row as Paused with the retry time. After three attempts the capture fails with bot-check wording instead of “HTTP 429”, and the message says a bot check usually clears within an hour.</p>
<p><strong>Your yt-dlp config is ignored.</strong> On Windows and Linux, Uoink’s yt-dlp now ignores a personal yt-dlp config file, as the Mac app already did. Options in that file, such as browser cookies or a forced player client, no longer change what Uoink sends.</p>
<p><strong>Retry with cookies is gone.</strong> The control and its <code>use_cookies</code> parameter are removed. Uoink never signs in or uses browser cookies, so the control had nothing to offer.</p>
<p><strong>Smaller fixes.</strong> The bundled yt-dlp is now 2026.10.21. Make a Short with Zing works when your library is on a mapped network drive: Uoink now sends the drive-letter path instead of a network-share path, so Zing reads the kept media instead of asking to download it. Failed rows you dismiss in Library stay dismissed after a reload.</p>
<p><strong>Updating.</strong> If you are on 3.15.1 or later, press <strong>Update now</strong> (Windows) or <strong>Download update</strong> (Mac) in Settings, Updates. The download is checked against the release’s <code>SHA256SUMS.txt</code> and only happens when you press the button. Older versions install the usual way.</p>
<p>No new tools: 99 over stdio and 99 in the HTTP registry, with 36 in core mode, 9 in search mode and 7 in research mode. Upgrading from 3.16.0 adds no database migrations and keeps your library and captures. Reload the extension after updating; Claude Desktop users should reinstall the 3.16.1 bundle and restart Desktop. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.16.1">full release notes</a>.</p>
<h2>v3.16.0: Make a Short with Zing</h2><p class="meta"><time datetime="2026-11-08">2026-11-08</time></p>
<p><strong>Make a Short with Zing.</strong> When <a href="https://myzing.app">Zing</a> is installed, the reader has a button that hands the open item to Zing and opens Zing’s review page. Nothing shows if Zing is not installed. Zing needs the item’s video. If Uoink kept the media, Zing uses it (Uoink keeps media for short videos only). If not, Zing downloads the video only after you click <strong>Download</strong> for that item, and shows progress while it does. Nothing downloads on its own. Uoink talks to Zing only on your machine, through the local helper; the one thing that leaves it is the download you approve, which Zing fetches from the video’s own site.</p>
<p><strong>Save a link from a sibling app.</strong> A local app such as Zing can save one link into your library with <code>uoink.capture/1</code>. It uses the helper token and never recaptures a link that is already saved. It still asks for the page allowlist and the podcast consent first.</p>
<p><strong>YouTube bot check, named.</strong> When YouTube asks to confirm you are not a bot, the capture still finishes with local Whisper. The Library note and Activity row now say so, the saved capture records <code>captions_skipped_reason</code>, and <code>server.log</code> names the category instead of a generic error.</p>
<p><strong>A pause after repeated bot checks.</strong> After three bot checks in 15 minutes, Uoink stops asking YouTube for captions for 30 minutes and transcribes locally. The dashboard shows a notice you can dismiss, and <code>/health</code> reports <code>youtube_bot_check</code>. Uoink never adds browser cookies on its own.</p>
<p><strong>Updating.</strong> If you are on 3.15.1, press <strong>Update now</strong> (Windows) or <strong>Download update</strong> (Mac) in Settings, Updates. The download is checked against the release’s <code>SHA256SUMS.txt</code> and only happens when you press the button. Older versions install the usual way.</p>
<p>No new tools: 99 over stdio and 99 in the HTTP registry, with 36 in core mode, 9 in search mode and 7 in research mode. Upgrading from 3.15.1 adds no database migrations and keeps your library and captures. Reload the extension after updating; Claude Desktop users should reinstall the 3.16.0 bundle and restart Desktop. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.16.0">full release notes</a>.</p>
<h2>v3.15.1: Update notices and podcast feed checks</h2><p class="meta"><time datetime="2026-11-07">2026-11-07</time></p>
<p><strong>Know when there’s a new Uoink.</strong> In Settings, Updates, turn on <strong>Check for new versions once a day</strong>. It is off by default, and <strong>Check now</strong> works either way. When a newer version is out, a banner says so, and the Windows tray and Mac menu bar show “Update available”. The check asks <code>api.github.com</code> for the latest release tag and sends nothing else; the tray and menu bar never contact GitHub themselves.</p>
<p><strong>Update now.</strong> On Windows, <strong>Update now</strong> downloads the new installer from the GitHub release, checks it against the release’s <code>SHA256SUMS.txt</code> and only then runs it; Uoink closes and starts again. On a Mac, <strong>Download update</strong> does the same check and opens the DMG for you to drag in. Nothing downloads unless you press the button. This release is the first with the button, so you install 3.15.1 the usual way; later versions can update from inside Uoink. Linux, source checkouts and isolated test installs link to the release page instead, and because the Windows installer is unsigned, the update is checked against the release’s published checksums, not a code signature.</p>
<p><strong>Check a podcast feed now.</strong> Feed cards on Sources and feed rows in Settings have <strong>Check now</strong>. It skips the hourly wait once the feed has gone 2 minutes unchecked, and still respects backoff and a check already running. Whisper also gets a short hint from the show and episode titles (or the channel and video titles), so niche names come out spelled right more often.</p>
<p><strong>Claude Code stays connected after a big capture.</strong> A tool reply over the 64 KiB reply frame used to be replaced with “Inbound request exceeds protocol limits”, which left the session unusable. Replies are now trimmed to fit, with a note pointing to the full record. <code>uoink_x</code> returns the post text, author, counts and one best MP4 per video; the full evidence stays in the sidecar.</p>
<p><strong>Search, Library and podcasts.</strong> The search box says whether it is using keyword or meaning search, failed captures only show under a search they match, and highlights match whole words. Back-catalog episodes show as podcasts with the feed’s artwork, cached locally once per feed; the dashboard still loads no remote images. After you allow a feed, its card shows the first check instead of stopping at “0 enrolled”. In Research, any candidate already in your library shows <strong>Use saved</strong>, and reports say “1 channel cited”.</p>
<p>Smaller fixes: Insights leads with its numbers; For You waits for 10 library items before naming a gap; the “Uoink anything” paste box is first on Sources; X thumbnails no longer fail with 403 and X captures stop logging a failed channel lookup; Copy as Markdown leaves out unknown fields instead of printing dashes; <code>uoink --text</code> no longer crashes on a Windows console that can’t print ♪.</p>
<p>No new tools: 99 over stdio and 99 in the HTTP registry, with 36 in core mode, 9 in search mode and 7 in research mode. Upgrading from 3.15.0 adds no database migrations and keeps your library and captures. Reload the extension after updating; Claude Desktop users should reinstall the 3.15.1 bundle and restart Desktop. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.15.1">full release notes</a>.</p>
<h2>v3.15.0: Search, reader and podcast polish</h2><p class="meta"><time datetime="2026-11-06">2026-11-06</time></p>
<p><strong>Search finds the moment.</strong> Library search matches all your words by default and sorts by relevance while you type. Each result shows the line that matched with its timestamp; click it to open the item at that point in the transcript. Choose <strong>Any words</strong> for broader results.</p>
<p><strong>A cleaner reader.</strong> Black frames (a video fading in) are no longer used as screenshots in the reader or the Generate picker, and screenshots and transcript lines appear in time order. <strong>Copy as Markdown</strong> puts the transcript first, leaves out empty sections and uses full file links.</p>
<p><strong>Plain capture status.</strong> Captures say “Getting transcript” or “Saving screenshots”, then “Ready”. A failed capture leads with the plain reason, such as “This video is private or unavailable in your region”; the raw downloader message is under <strong>Details</strong>.</p>
<p><strong>Podcasts and research sources.</strong> Each podcast episode gets one Activity row, and the sidebar count matches Activity. Episodes use the feed’s title instead of “Untitled podcast”, including episodes you already saved; your saved files are not rewritten. Uoink doesn’t read a feed until you allow it or press <strong>Check now</strong>. In research, each source has one control: <strong>Use saved</strong> for items in your library, <strong>Capture new</strong> for the rest. On the Sources page the paste box comes first, and web pages ask for site permission inline.</p>
<p>Smaller fixes: the sidebar footer says “Running on this PC” (or Mac); on a Mac, Uoink finds Claude Desktop in <code>/Applications</code> before its first launch; <strong>Write from this</strong> and <strong>Generate</strong> say “Connect Claude first” until a writing agent is set up; For You no longer pairs items only because both are uncategorized; Insights shows readable dates.</p>
<p>No new tools: 99 over stdio and 99 in the HTTP registry, with 36 in core mode, 9 in search mode and 7 in research mode. Upgrading from 3.14.1 adds no database migrations and keeps your library and captures. Reload the extension after updating; Claude Desktop users should reinstall the 3.15.0 bundle and restart Desktop. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.15.0">full release notes</a>.</p>
<h2>v3.14.1: Saved-video research and CLI fixes</h2><p class="meta"><time datetime="2026-11-05">2026-11-05</time></p>
<p>Deep research can return excerpts from videos captured outside a research run again. It repairs those items when first read, after checking their transcript and saved files.</p>
<p>The <code>--text</code> output for <code>search</code>, <code>recent</code> and <code>research</code> uses <code>m:ss</code> timestamp ranges and normal quotes in titles. Search results include the source and a verified quote; recent saves show the date, kind and source. Research shows a short reason for each candidate; use <code>--explain</code> for the full score breakdown. JSON output is unchanged.</p>
<p>Research <code>report.md</code> files use Markdown escapes instead of HTML entities. Reports and share text use “1 claim” and “1 source” for single counts. Research MCP tools explain that <code>run_id</code> comes from <code>research_start</code>. Saves import headers use matching source labels and show list titles once in the CLI and dashboard. The Windows installer bundles <code>filelock</code> 4.2.1.</p>
<p>No new tools: 99 over stdio and 99 in the HTTP registry, with 36 in core mode, 9 in search mode and 7 in research mode. Upgrading from 3.14.0 adds no database migrations and keeps your library and captures. Reload the extension after updating; Claude Desktop users should reinstall the 3.14.1 bundle and restart Desktop. See the <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.14.1">full release notes</a>.</p>
<h2>v3.14.0: Deep research, saved sources and headless Linux</h2><p class="meta"><time datetime="2026-11-04">2026-11-04</time></p>
<p><strong>Deep research.</strong> Ask a question, pick sources and let your agent write the report. Uoink searches your library and, once you allow them, YouTube, Hacker News, HackerTube and podcasts. It captures selected video transcripts within a per-run budget and gives your agent short, cited excerpts. Before saving the report, it checks every quote and timestamp against the saved source. Start in the dashboard's <strong>Research</strong> tab, with <code>uoink research "How do teams test agents?"</code>, or with the <code>deep-research</code> prompt and six <code>research_*</code> tools. Network discovery is off until you enable the sources you want.</p>
<p><strong>get_transcript.</strong> A YouTube transcript tool that doesn't fail silently: saved copy first, then captions, then the bundled local Whisper model. Every result says where the words came from and explains any fallback. It works as a drop-in for popular YouTube transcript MCP servers.</p>
<p><strong>Import your saves.</strong> Bring in YouTube Watch Later, X bookmarks and Reddit saved posts. Choose <strong>Import a saves file</strong> or run <code>uoink import &lt;file&gt;</code> with a Google Takeout playlist CSV, Reddit export CSVs or X status links. Existing saves are skipped; new ones get <code>watch later</code>, <code>reddit saved</code> or <code>x bookmarks</code> tags. The Chrome extension's panel can also collect what you scroll past, or use <strong>Auto-scroll</strong>, sending 50 saves at a time. File imports are the tested path; the browser collectors have automated tests but have not yet been tried in a real browser.</p>
<p><strong>Gone from the web.</strong> Weekly checks from your own machine flag saved videos, posts, podcasts and pages that disappear. Your copy stays in Uoink. A badge, filter and monthly notice show what's gone. Turn checks off with <strong>Check if saved sources go offline</strong> in Settings.</p>
<p><strong>Linux (headless).</strong> Install from a checkout with <code>scripts/linux/install.sh</code>, then run <code>uoink mcp</code> in Docker, Codespaces or a cloud sandbox. <code>docker/capture.Dockerfile</code> builds a capture image. Linux has no tray, splash or dashboard window; the helper serves a dashboard URL. A host install needs ffmpeg and ffprobe. See the <a href="/install#linux">Linux install steps</a>.</p>
<p>The MCP inventory is 99 tools: 36 in core mode, 9 in search mode and 7 in research mode (the six research tools plus <code>uoink_url</code>). Use <code>uoink connect &lt;client&gt; --toolset search</code> for a smaller client config. The Windows installer is 519,322,824 bytes (about 519 MB) and is unsigned. The Mac preview DMG is about 695 MB, Developer ID signed and notarized by Apple.</p>
<p>The installer bundles Pillow 13.0.0, and MCP results mark saved third-party text as untrusted. Updating no longer shows “Uoink could not register crash recovery”. The upgrade keeps your library and captures; migration <code>0033_source_availability.sql</code> stores availability separately. Reload the extension for the saves panel. Claude Desktop users should reinstall the 3.14.0 bundle and restart Desktop.</p>
<p><strong>Known limits.</strong> YouTube can block cloud IPs; Whisper helps only when audio can be downloaded. Research does not yet capture newly discovered podcast episodes or search Reddit. Saved podcast transcripts still count as evidence. Linux podcast transcription uses CPU faster-whisper without speaker labels unless the optional WhisperX requirements are installed. See the <a href="https://github.com/ryanbiddy/uoink/blob/v3.14.0/docs/research.md">research guide</a> and <a href="https://github.com/ryanbiddy/uoink/releases/tag/v3.14.0">full release notes</a>.</p>
<h2>v3.13.0: Import a list, mid-video card images and silent-update restarts</h2><p class="meta"><time datetime="2026-11-01">2026-11-01</time></p>
<p><strong>Import a list.</strong> Paste a list link in Sources &gt; <strong>Import a list</strong> and Uoink queues every video in it for a normal capture, with transcripts. It reads a HackerTube playlist, category, area or the whole collection, a Hacker News thread, a Reddit thread or a YouTube playlist. You see a preview first (“Found 37 videos, 5 already in your library”), then one Import button. Imports go 50 videos at a time, and <strong>Next 50</strong> works through long lists. Videos you already have are skipped, and the rest join the download queue, which captures one video at a time. Each import keeps where it came from as a tag, and HackerTube's note on why Hacker News likes a video shows in the reader.</p>
<p>From the command line, run <code>uoink import-list &lt;url&gt; --preview</code>, then run it again without <code>--preview</code> to queue the batch; <code>--limit</code> and <code>--offset</code> page through big lists. Agents get the new <code>import_list</code> MCP tool.</p>
<p>HackerTube (<a href="https://hackertube.org">hackertube.org</a>) is by Andrej Karpathy. Its data is built on the open-index/hacker-news dataset (Hacker News data by Y Combinator) and is licensed ODC-By 1.0. Uoink fetches it when you import and bundles none of it, and every imported HackerTube item keeps the credit line.</p>
<p>For You has a <strong>From lists you imported</strong> panel: the imported videos you haven't opened yet, ranked by your own taste.</p>
<p>A <strong>Card image</strong> setting in Settings &gt; Library and export: Library and For You cards for saved videos show a screenshot from the middle of the video by default, or the original thumbnail. Older captures switch only when a screenshot near the halfway mark is already saved; nothing is downloaded again.</p>
<p>A silent Windows install or upgrade, such as <code>winget upgrade</code>, starts Uoink again if it was running before, with no splash, dashboard or toast. If you quit Uoink before the update, it stays quit. The Linux container creates an empty library before it serves MCP, so a fresh container answers searches with no results instead of an error.</p>
<p>The MCP server now exposes 92 tools, or 35 with <code>UOINK_MCP_TOOLSET=core</code>; <code>import_list</code> is the new one. Import a list needs the network when you import (HackerTube, the Algolia Hacker News API, Reddit or YouTube). The Windows installer is about 519 MB and the Mac preview DMG about 716 MB. The Windows installer is still unsigned, so SmartScreen warns. The Mac build is still a preview for Apple Silicon on macOS 15 or later.</p>
<h3>What was tested for 3.13.0</h3>
<p>Agent Install 32 tested the installed 3.13.0 build in an isolated profile: 26/26 PASS. Stdio listed 92 full / 35 core / 92 modern tools, and Claude Code 2.1.316 (haiku) connected with 92 tools and called get_schema_version. <code>uoink import-list --preview</code> previewed a HackerTube list, paged it with <code>--offset</code>, refused a single-video link cleanly and left the library unchanged. The silent restart was checked step by step against the isolated install: a quiet start with no window, splash or toast, and a real Quit that stayed quit. The full silent installer over a running copy was not run, because an isolated install skips that step by design. Receipt 31's checks, including an in-place upgrade over 3.12.1, passed again. Codex CLI was not re-tested, and the Mac build was not part of this receipt.</p>
<p>On Windows, reload the browser extension once after updating; Claude Desktop users should reinstall the 3.13.0 bundle and restart Desktop to get <code>import_list</code>. On a Mac, quit Uoink and close MCP clients before replacing the app.</p>
<h2>v3.12.1: Phone inbox, uoink mcp and cleaner buttons</h2><p class="meta"><time datetime="2026-11-01">2026-11-01</time></p>
<p>A <strong>Phone inbox</strong> (Uoink Relay) is off by default. Deploy a small relay to your own Render account, then share links to it from an iOS Shortcut or an Android share target. Uoink captures each link the way <code>uoink capture</code> does and then deletes it from the relay. A link Uoink can't capture is saved as a note, so nothing you share is lost. The relay stores the link and an optional note, with a 7-day expiry, and the phone's push token is separate from the desktop's pull token. Set it up in Settings &gt; Capture &gt; <strong>Phone inbox</strong>.</p>
<p><code>uoink mcp</code> starts the stdio MCP server from the <code>uoink</code> command on PATH, so a client can launch Uoink with <code>"command": "uoink", "args": ["mcp"]</code> and no install path. On Windows, clients that cannot start <code>.cmd</code> files use <code>cmd /c uoink mcp</code>. It runs the same server as before and honors <code>UOINK_MCP_TOOLSET</code>.</p>
<p>Wikipedia articles capture instead of failing as an empty JavaScript page, and they are titled with the article name instead of its short description. Captured web pages get a Library thumbnail from the page's <code>og:image</code>. An X post with a video shows the video's poster on its Library row, and X and Reddit video posts open in the reader as a video with a timed transcript.</p>
<p>Buttons share one style across the dashboard, the extension popup, the setup page and the in-page Uoink buttons, with visible hover, press, keyboard focus and disabled states in light and dark. Each view keeps one primary action. The Windows tray menu uses the Mac menu's words.</p>
<p>Newest first now sorts a library that mixes videos with pages, posts and notes correctly. Topic keywords match whole words, so a page that says “average” no longer files under AI and ML. Opening Settings at a section from another page lands on that section, and the article reader shows italics.</p>
<p>Raycast, Flow Launcher, Alfred and Obsidian integrations are in the source repository. None is in its store yet.</p>
<p>The MCP server still exposes 91 tools, or 35 with <code>UOINK_MCP_TOOLSET=core</code>. The Windows installer is about 519 MB and the Mac preview DMG about 711 MB. The Windows installer is still unsigned, so SmartScreen warns. The Mac build is still a preview for Apple Silicon on macOS 15 or later.</p>
<h3>What was tested for 3.12.1</h3>
<p>Agent Install 31 tested the installed 3.12.1 build in an isolated profile: 24/24 PASS. Stdio listed 91 full / 35 core / 91 modern tools, and Claude Code 2.1.316 (haiku) connected with 91 tools and called get_schema_version. <code>uoink mcp</code> started the server through both installed launchers, the phone inbox stayed off with no relay set up, and a Wikipedia article captured once its site was allowed. The bundled Whisper model, YouTube captions and an in-place upgrade over 3.12.0 passed again. Codex CLI was not re-tested, and the Mac build was not part of this receipt.</p>
<p>On Windows, reload the browser extension once after updating; Claude Desktop users should reinstall the 3.12.1 bundle and restart Desktop. On a Mac, quit Uoink and close MCP clients before replacing the app.</p>
<h2>v3.12.0: Whisper in every download and clearer health badges</h2><p class="meta"><time datetime="2026-10-30">2026-10-30</time></p>
<p>Every download now ships Whisper's base transcription model, so a fresh install transcribes a video that has no captions from the first capture, with no download step. The Windows installer and the Mac preview carry OpenAI Whisper's base model (MIT) in SYSTRAN's faster-whisper conversion, pinned to one Hugging Face revision and SHA-256 checked when Uoink is built. A model you downloaded yourself still takes precedence, and the other sizes (tiny, small, medium and large) still download only when you ask. Uoink never downloads a model during a capture. Podcast transcription uses the same copy.</p>
<p>The needs-attention badge names the problem, such as <code>No transcript</code>, <code>Comments failed</code> or <code>2 issues</code>. Click it for a drawer that says why for each item and offers <strong>Re-uoink</strong>, which refreshes the item in place. When a model really is missing, the drawer's link opens Settings at the transcription-model control.</p>
<p>Health checks count only what a source can have. Web pages, X and Reddit text posts and images are no longer flagged for a missing transcript, screenshots or comments, and comments the uploader turned off no longer count as missing. X and Reddit posts with a video keep their transcript and screenshot checks. Existing items are corrected the next time the Library loads, with no re-capture. A row reads <strong>Done</strong> only when nothing is outstanding; a row with a badge reads <strong>Saved</strong>.</p>
<p>Videos with nothing to transcribe are not problems. A video with no audio reads “no audio”, and one where Whisper heard no speech, such as music or silence, reads <strong>Done · no speech found</strong>. Video posts on X and Reddit say how their transcript came out, such as “transcript by Whisper” or “no captions”.</p>
<p>A page the site allowlist turned away gets <strong>Allow &lt;site&gt;</strong> on its Library row. One click adds the site and saves the page. In Settings, Enter adds a site to “Sites Uoink works on”, and a pasted link saves its host instead of the whole URL.</p>
<p>Settings &gt; App &gt; <strong>Appearance</strong> offers Match Windows (Match system on a Mac), Light or Dark. The Uoink window and a browser tab agree, and the page opens in the chosen theme with no flash. While you read an item, the Back row stays at the top as you scroll, Esc closes the reader, and Back returns to the same place in the Library.</p>
<p>Screenshots are taken at the times their labels say. Each one used to be half an interval late, and a clip shorter than half the interval got none, so re-capturing a short X clip failed. Short clips now get a screenshot.</p>
<p>The dashboard and setup splash are fetched fresh on every load, so a tab left open across an upgrade shows the new version. From a source checkout, <code>./uoink status</code>, <code>./uoink tools</code> and the other agent subcommands run the agent CLI instead of starting the helper.</p>
<p>The MCP server still exposes 91 tools, or 35 with <code>UOINK_MCP_TOOLSET=core</code>. Because both carry the Whisper base model, the Windows installer is about 519 MB (390 MB in 3.11.2) and the Mac preview DMG about 709 MB (580 MB). The Windows installer is still unsigned, so SmartScreen warns. The Mac build is still a preview for Apple Silicon on macOS 15 or later.</p>
<h3>What was tested for 3.12.0</h3>
<p>Agent Install 30 tested the installed 3.12.0 build in an isolated profile: 21/21 PASS. The Whisper base model came with the install: with an empty Hugging Face cache and downloads blocked, a caption-less X video was transcribed locally, and nothing went to huggingface.co. A music-only X video read Done · no speech found. Stdio listed 91 full / 35 core / 91 modern tools, and Claude Code 2.1.314 (haiku) connected with 91 tools and called get_schema_version. YouTube captures saved English captions, a short X clip got its screenshot, and an in-place upgrade over 3.11.2 kept the library byte-identical. Codex CLI was not re-tested.</p>
<p>On Windows, reload the browser extension once after updating; Claude Desktop users should reinstall the 3.12.0 bundle and restart Desktop. On a Mac, quit Uoink and close MCP clients before replacing the app.</p>
<h2>v3.11.2: Mac preview and steadier saves</h2><p class="meta"><time datetime="2026-10-25">2026-10-25</time></p>
${PRODUCT_STATUS.mac.changelog}
<p>YouTube captures save their transcript again. In 3.11.0 and 3.11.1 many said “YouTube refused captions”: Uoink also asked for YouTube’s auto-translated caption tracks, which YouTube rate-limits, and one refusal stopped the whole download. Uoink now asks only for the English tracks and prefers uploaded captions. Capture an affected video again and it refreshes in place.</p>
<p>A failed index write no longer wedges the helper. Before, a write that failed, for example on a duplicate folder name during the startup backfill, left its database transaction open, and every later save failed until a restart. Upserts, deletes and the other 22 older write paths now roll back their own failures.</p>
<p>Re-capturing an item saved by an older version refreshes it in place instead of creating a second folder. Duplicate folder names no longer fail the startup backfill; each is skipped with one warning, and <code>uoink doctor</code> lists them. Known items are not re-indexed on each start.</p>
<p>An MCP stdio request over 64 KiB, such as a long <code>uoink_note</code>, is refused with its own request ID, so the client no longer waits forever. Captions longer than the video are cut at the video's end, and YouTube's hard-space and censor markers are cleaned out of transcripts. The supervisor writes the helper's output to <code>helper-output.log</code> as it arrives.</p>
<p>The setup page, dashboard and extension popup know which system they run on and no longer say Windows-only things on a Mac. The extension no longer requests the unused youtu.be, mobile.twitter.com and localhost:5179 host permissions. The setup splash lists Chrome first and detects Comet; when a browser won't open its extensions page from the splash, Uoink copies the address and the steps say to paste it in the address bar.</p>
<p>The MCP server still exposes 91 tools, or 35 with <code>UOINK_MCP_TOOLSET=core</code>. The Windows installer is still unsigned, so SmartScreen warns. The Chrome Web Store listing is not live yet, so the extension still loads unpacked.</p>
${/* TODO(receipt 28): add "What was tested for 3.11.2" here when the 3.11.2 receipt lands. Until then no 3.11.2 test claims. */ ""}
<p>On Windows, reload the browser extension once after updating; Claude Desktop users should reinstall the 3.11.2 bundle and restart Desktop.</p>
<h2>v3.11.1: Saves that stick and better captures</h2><p class="meta"><time datetime="2026-10-25">2026-10-25</time></p>
<p>Caption-less X videos can now get a local Whisper transcript. The fallback previously received a video-only file and always failed. Uoink now checks for audio and downloads the source audio when needed. The fallback needs a Whisper model you have already downloaded in Settings. If the video has no audio, the saved note says <strong>No transcript:</strong> and explains why.</p>
<p>Built-in Readability-style article extraction keeps headings, lists, quotes, code, simple tables and links. Paywalls, login walls and empty pages are labeled failures. Saved X posts keep quote posts, media descriptors, expanded links and real counts, and disclose whether the text is complete, truncated or unknown.</p>
<p>Fixed 22 helper write paths for tags, claims, style anchors, allowed sites, channels, writing drafts, workspaces and more. These saves could report success, vanish when the helper closed, and leave the library locked for other apps. They now commit when the save succeeds.</p>
<p>A per-user scheduled task restarts the helper after a crash, up to three times in ten minutes. Quit stays quit until the next login or a manual start. Typing <code>127.0.0.1:5179</code> in a browser opens the dashboard instead of an error.</p>
<p>Tool and listing descriptions were rewritten. The MCP inventory remains 91 tools over stdio and 91 in the HTTP registry, with 35 in core mode.</p>
<h3>What was tested for 3.11.1</h3>
<p>Agent Install 27 passed 11/11 checks with the installed 3.11.1 build in an isolated profile: installation; <code>/health</code> at 3.11.1, migration 32; stdio with 91 full, 35 core and 91 modern tools; Claude Code 2.1.310 (haiku) connected with 91 tools and called <code>get_schema_version</code>; usage sharing off with no network sends observed in that check; the bundled ffprobe audio probe; no isolated startup entries; dashboard at 1400 and 1100 pixels wide; clean uninstall; helper writes persisted across a restart; and <code>GET /</code> redirected to <code>/dashboard</code>. Codex CLI was not re-tested in receipt 27. Earlier client results are documented in the <a href="/changelog/3-11-0">3.11.0</a> and <a href="/changelog/3-10-0">3.10.0</a> release notes.</p>
<p>This release was for Windows 10/11. The Mac preview followed in <a href="/changelog/3-11-2">3.11.2</a>.</p>
<p>Installing over the previous release keeps your library and saved captures. Reload the browser extension once; Claude Desktop users should reinstall the 3.11.1 bundle and restart Desktop.</p>
<h2>v3.11.0: Smarter search and MCP SDK 2.3.0</h2><p class="meta"><time datetime="2026-10-22">2026-10-22</time></p>
<p>Search no longer requires every word. It skips common words, matches the words that remain, and ranks sources with every word and exact titles first. In a test of 30 questions over 693 saved sources, keyword search now puts the right source in the top 5 for 24 questions; the old search found it for 10.</p>
<p>Optional semantic search finds passages with similar meaning even when the words differ. Turn it on in Settings under <strong>Semantic search</strong>. After you accept Google's Gemma terms, Uoink downloads the EmbeddingGemma model once (about 330 MB) and builds its index in the background. It runs on your computer, works offline after setup, and is never bundled with Uoink. In the same test, semantic search found the right source for 27 of 30 questions, and hybrid search, which combines both, found 28. Removing semantic search deletes the model and its index; keyword search keeps working.</p>
<p>Uoink 3.11 called strict matching <strong>Exact words</strong>. In the current Library, choose <strong>All words</strong>. A search tool can use <code>match: "strict"</code>. A result includes a quotable passage only when that passage really contains the match. Otherwise <code>passage_verified</code> is false and the result says why.</p>
<p>For agents, <code>search_library</code>, <code>search_uoinks</code>, and <code>search_clips</code> take optional <code>match</code> (<code>forgiving</code> or <code>strict</code>) and <code>mode</code> (<code>auto</code>, <code>keyword</code>, <code>semantic</code>, or <code>hybrid</code>) parameters; <code>find_mentions</code> takes <code>match</code>. Auto uses hybrid when semantic search is ready and keyword search otherwise, and each response says which mode ran. The MCP server still exposes 91 tools, or 35 with <code>UOINK_MCP_TOOLSET=core</code>. Updating rebuilds the local keyword search index once.</p>
<p>The MCP server now runs on the official MCP Python SDK 2.3.0. Claude Desktop, Claude Code, Cursor, and Codex keep connecting as before, and apps that speak the newer 2026-07-28 MCP protocol can connect too. No action is needed. The local HTTP endpoint keeps its existing behavior.</p>
<p><code>uoink connect</code> recipes and the client tables in <a href="${GITHUB_URL}/blob/main/docs/connect-your-agent.md">Connect your agent</a> now list a Linux location where the client has a Linux setup. Clients without a Linux build say so instead of printing another system's path. Continue is set up by hand; the dashboard now shows it as connected once its config launches this Uoink install. Claude Desktop, Cursor, and Cline also count as connected only when an entry launches this install, so an entry that points at an old or moved install shows Connect, which rewrites it and keeps a backup.</p>
<p><code>uoink connect --list</code> now has setup recipes for 48 clients and integrations, 10 more than 3.10.0. 45 are checked against each client's official documentation, and each recipe prints its verification status. Most recipes are not yet tested in the client itself.</p>
<p>Anonymous usage counts are off by default. If you turn on <strong>Share anonymous usage counts</strong> in Settings, Uoink sends at most one report a day: a random install ID and report ID, the app version, your OS family, major version and processor type, the install type, the hours covered, and counts of tool calls (by tool name and by stdio or HTTP), connected AI apps from a fixed list, captures by source type and result, and searches. It never sends content, URLs, titles, file paths, search text, prompts, or API keys. Settings shows the exact report before it is sent. See <a href="/privacy">Privacy</a> for details.</p>
<p>Tested with the installed 3.11.0 build in an isolated profile: Claude Code 2.1.308 listed all 91 tools and called one, and Codex CLI 0.153.4 called two tools.</p>
<p>Installing over the previous release keeps your library and saved captures.</p>
<h2>v3.10.0: Use Uoink from any AI agent</h2><p class="meta"><time datetime="2026-10-19">2026-10-19</time></p>
<p>The <code>uoink</code> command lets agents search saved sources, read evidence, capture URLs, save notes, and call registry tools from a shell:</p>
<pre class="code-block">uoink search "working memory" --limit 5
uoink recent --limit 10
uoink note "A useful thought" --title "Research note"</pre>
<p>Local reads work without the helper running. Capture and paid tools keep their existing gates. The installer leaves <strong>Add the uoink command to PATH for AI agents</strong> checked by default. Open a new terminal after installing, then run <code>uoink status</code>.</p>
<p>The portable Uoink skill covers Claude Code, Codex, pi, Hermes Agent, and OpenClaw. Find it with <code>uoink skill path</code> or copy it with its references using <code>uoink skill install --to &lt;dir&gt;</code>. The Claude Code plugin marketplace bundles the skill and MCP connection for a default install:</p>
<pre class="code-block">claude plugin marketplace add ryanbiddy/uoink-agent-kit
claude plugin install uoink@uoink</pre>
<p><code>uoink connect --list</code> lists setup recipes for 38 clients and integrations. Run <code>uoink connect &lt;client&gt;</code> for config or instructions and their destination. It does not edit client settings. The dashboard's <strong>Add to Cursor</strong> and <strong>Add to VS Code</strong> buttons open the client's review flow.</p>
<p>The MCP server still exposes 91 tools by default. Consent gates are unchanged. There are no data or settings changes besides the optional PATH entry, and no new index or migration. Installing over the previous release keeps your library and saved captures.</p>
<p>Tested on a clean, isolated install: Claude Code 2.1.302 over MCP (all 91 tools listed; a note saved and listed back), Claude Code with the skill and CLI only (skill loaded; <code>uoink note</code> and <code>uoink recent</code> ran), Codex CLI 0.153.4 over MCP (a note saved and listed back), and the CLI's <code>status</code>, <code>note</code>, <code>recent</code>, and <code>connect</code> commands.</p>
<p>The Claude Code plugin loads its skill and starts its MCP server. Its tool calls were not run end to end because the test install is isolated from a normal one. Not yet tested: Gemini CLI and pi (no sign-in on the test machine) and every other recipe in <code>uoink connect</code>.</p>
<p>See <a href="/developers">agent setup</a>, <a href="${GITHUB_URL}/blob/main/docs/connect-your-agent.md">Connect your agent</a>, and the <a href="${GITHUB_URL}/blob/main/llms-install.md">agent installation steps</a>.</p>
<h2>v3.9.3: MCP registry listing and HTTP tool fix</h2><p class="meta"><time datetime="2026-10-19">2026-10-19</time></p><p>Uoink is now listed in the official MCP registry as <code>io.github.ryanbiddy/uoink</code>. Clients and directories that read the registry can find it.</p>
<p>HTTP MCP now uses the same flattened tool schemas as stdio, so HTTP clients no longer drop Uoink's tools because of their schema shape. The server still checks the exact schema for every call.</p>
<p>Activity reads are faster on large libraries. Median read time fell from 461 to 286 ms at 10,000 items in local runs. This release makes no data or settings changes. Installing over 3.9.2 keeps your library and saved captures.</p>
<h2>v3.9.2: Every tool on the standard connection</h2><p class="meta"><time datetime="2026-10-18">2026-10-18</time></p><p>Every Uoink tool is now available through the standard stdio connection used by Claude Desktop (.mcpb), Claude Code, and Cursor: 91 tools over stdio and 91 in the HTTP registry. Agents can capture pages, X posts, Reddit threads, notes, and images; use writing, script, and workspace tools; and work with sources and the Library queue.</p>
<p><code>UOINK_MCP_TOOLSET=core</code> keeps the previous 35-tool set for clients that cap tool counts. Full mode is the default and keeps those tools first. Consent gates are unchanged. This release makes no data or settings changes. Installing over 3.9.1 keeps your library and saved captures.</p>
<h2>v3.9.1 — Writing warnings and reliability</h2><p class="meta"><time datetime="2026-10-18">2026-10-18</time></p><p>Writing checks now say “canned-phrase warnings”. Voice DNA remains the voice spec’s name. This patch includes reliability and test fixes, with no data or settings changes. Installing over 3.9.0 keeps your library and saved captures.</p>
<h2>v3.9.0 — Living Library and research</h2><p class="meta">First public release since v3.7.0</p><p>The 3.8.x work was not published separately. Clip search and evidence cards join everyday stdio MCP. Standing capture follows YouTube channels, playlists, and podcast RSS feeds; MCP library search, item reads, resource templates, and prompts make the library easier to cite. Cited range export carries speaker labels, chapters, and provenance, with chapter navigation where chapters exist. Captures now show a toast instead of opening Explorer. Entity extraction is opt-in, the Anthropic usage meter reports real usage, and the recall hook is hardened against prompt injection from captured text.</p>
<p>Podcast feeds poll for new episode metadata; audio stays off until you enable Auto-ingest for a feed. Local transcription jobs survive restarts, and completed episodes enter the searchable corpus. Notifications can be silenced and are suppressed during fullscreen use without losing Activity history.</p>
<p>The redesigned dashboard puts search-or-paste in Library and opens saved captures in Reader. Activity shows five steps: details, waiting for YouTube, video, transcript, and screenshots and save. Settings brings preferences into one page and saves individual changes automatically. The extension popup keeps capture at hand, with setup and connection controls available.</p>
<p>Five local research playbooks cover outlier posts, transcript intelligence, comment mining, creator teardowns, and repurposing over your own library. MCP agents can request cited packets without a model or network call. That release had 35 stdio tools and 91 HTTP tools. Optional ScrapeCreators discovery is off by default, uses your own key, and has a default 25-credit daily cap. Paid calls need credit confirmation and a dashboard intent or separately enabled agent discovery.</p>
<p>YouTube caption rate limits no longer fail a capture: Uoink tries local transcription with an already-downloaded model when fallback is enabled, and labels a missing transcript when it cannot produce one. Paced requests and newer yt-dlp improve capture reliability. Waiting, failures, and cancellation remain distinct; a cancellation request is refused once publication has started.</p>
<p>Extension token minting checks the pinned extension ID (or an ID you explicitly configure), and in-page capture buttons reject scripted clicks. Private-network fetch protection now covers feed polls, standard page fetches, thumbnails, and checked redirect chains. Requests inside yt-dlp and the browser renderer are outside that protection. Returned and stored job errors scrub local paths and credentials; the local diagnostic log can retain raw tool output. Corpus imports accept only files inside the active output folder’s <code>_exports</code> directory.</p>
<h2>v3.7.0</h2><p class="meta"><time datetime="2026-07-24">2026-07-24</time></p><p>Library cards and filters became quieter, Sources put available captures first, and saved items gained a clearer action menu. Updated video extraction and stricter URL, schema, and path checks hardened capture and local integrations; MCP initialization began reporting the product version.</p>
<h2>v3.6.0</h2><p class="meta"><time datetime="2026-07-08">2026-07-08</time></p><p>Added local notes, short-video capture for TikTok, Reels, and Shorts, and image capture as library items. Each entered the shared corpus with source filters; image search used captions, filenames, and source metadata, with OCR deferred.</p>
<h2>v3.5.0</h2><p class="meta"><time datetime="2026-07-08">2026-07-08</time></p><p>Made the Library source-first with platform, source-type, and author filters, readable folders, and searchable author information. X Article detection became consistent across capture entry points, with clearer messages when X blocked a fetch.</p>
<h2>v3.4.1</h2><p class="meta"><time datetime="2026-07-07">2026-07-07</time></p><p>Pinned the extension popup’s primary capture action so it stayed reachable while secondary panels scrolled. Enlarged source and screenshot thumbnails in Generate and gave text sources an explicit no-preview tile.</p>
<h2>v3.4.0</h2><p class="meta"><time datetime="2026-07-07">2026-07-07</time></p><p>Added X Article capture from the rendered, logged-in page and clearer failures for blocked link fetches. Activity messages better explained X posts without downloadable video, and saved-item action buttons wrapped to stay reachable on smaller displays.</p>
<div class="ctas"><a class="btn primary large" href="${GITHUB_URL}/releases/tag/${VERSION}">${VERSION_NUMBER} release notes</a><a class="btn ghost large" href="${RELEASE_URL}">Latest GitHub release</a></div></article></div></section>`,
  },
  terms: {
    id: "terms",
    route: "/terms",
    mode: "mode-light",
    title: "License and Open Source Terms",
    description:
      "Uoink is MIT-licensed local software. Review short terms for website use, open source license, warranty, and contact.",
    keywords: ["uoink terms", "uoink license", "uoink mit license"],
    html: `
<section class="section" data-screen-label="terms / main"><div class="container"><article class="article"><div class="meta"><span class="eyebrow">terms</span></div><h1>Terms of <em>use.</em></h1><p class="standfirst">Uoink is local, open-source software. These terms are intentionally short.</p><h2>The software is MIT-licensed.</h2><p>Uoink source is published at <a href="${GITHUB_URL}">github.com/ryanbiddy/uoink</a> under the MIT License. The license grants broad permission to use, copy, modify, merge, publish, distribute, sublicense, and sell copies, subject to the license notice.</p><h2>No warranty.</h2><p>The software is provided as-is, without warranty of any kind. Use it at your own discretion and keep backups of work you care about.</p><h2>Your responsibility.</h2><p><strong>Uoink is designed and built for personal research and study.</strong> You are solely responsible for ensuring that your use of video, podcast, transcript, screenshot, and comment material captured with Uoink complies with the Terms of Service, copyright policies, and API guidelines of YouTube, Reddit, X (Twitter), and any other source platforms. Uoink does not host, share, or claim any ownership rights over third-party media.</p><h2>Trademark and brand.</h2><p>Uoink is Ryan Biddy's product name and mark. Avoid impersonating the project or representing unofficial builds as official.</p><h2>Contact.</h2><p>Email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> or follow <a href="${X_URL}">${X_HANDLE}</a> for terms, trademark, or abuse concerns.</p><div class="ctas"><a class="btn primary large" href="/install">Install Uoink</a><a class="btn ghost large" href="/privacy">Privacy policy</a></div></article></div></section>`,
  },
  memory: aliasPage("memory", "/memory", "Uoink Memory moved into Features", "Memory is now covered on the Features page.", "/features", "Features"),
  tweaks: aliasPage("tweaks", "/tweaks", "Uoink settings moved into Features", "Settings and tuning are now covered on the Features page.", "/features", "Features"),
  creators: {
    id: "creators",
    route: "/creators",
    mode: "mode-light",
    title: "Uoink for Creators: Ground your drafts in your local corpus",
    description:
      "Turn your videos, podcasts, and articles into clean local markdown files. Draft posts in your voice with attribution intact.",
    keywords: [
      "uoink for creators",
      "ai writing tool creators",
      "local video corpus creator",
      "grounded script writing",
    ],
    html: `
<section class="hero" data-screen-label="creators / hero">
  <div class="container">
    <div class="section-head">
      <span class="eyebrow">uoink for creators</span>
      <h1 class="display-xl">Turn your research into <em>original drafts.</em></h1>
      <p class="lede">Stop copying transcripts and guessing the context. Uoink keeps the videos, podcasts, and articles you study on your own disk, then helps you write drafts that match your voice.</p>
    </div>
  </div>
</section>

<section class="section" data-screen-label="creators / workflow">
  <div class="container" style="max-width:80ch">
    <h2 class="display-l" style="margin-bottom:32px">Write from a cited <em>corpus.</em></h2>
    
    <div style="display:flex;flex-direction:column;gap:32px">
      <div>
        <h3>1. Capture any source</h3>
        <p>Save YouTube videos, podcasts, web articles${X_SAVES_WORK ? ", X video and post text," : ""} and Reddit threads. Uoink structures the transcript, frames, comments, and metadata into a clean markdown document on your disk.</p>
      </div>

      <div>
        <h3>2. Calibrate your voice</h3>
        <p>Import your own articles or newsletters as style anchors. Uoink studies your writing patterns, vocabulary, and paragraph lengths to guide draft outputs. You avoid generic, salesy AI phrasing by grounding the model in your tone.</p>
      </div>

      <div>
        <h3>3. Draft in Writing Studio</h3>
        <p>Select any source from your library and load it into the local editor. Draft threads, posts, or articles directly from the transcript facts. Uoink checks the drafts for style guidelines, character counts, and formatting rules.</p>
      </div>

      <div>
        <h3>4. Protect creator credit</h3>
        <p>We believe in creator credit. Every draft you write in Writing Studio automatically appends a citation linking back to the original source. You share insights while keeping the citation trail visible for your audience.</p>
      </div>

      <div>
        <h3>5. Cut a Short with Zing</h3>
        <p>When <a href="https://myzing.app">Zing</a> is installed, the reader’s <strong>Make a Short with Zing</strong> button hands the open item to Zing, which opens its review page. Zing uses the video Uoink kept, or downloads it after you click Download for that item.</p>
      </div>
    </div>
  </div>
</section>

<section class="big-strip" data-screen-label="creators / install-cta">
  <div class="container" style="display:grid;grid-template-columns:1fr auto;gap:32px;align-items:center">
    <div>
      <span class="eyebrow">get started</span>
      <h2 class="display-l" style="margin:8px 0 0">Ready to write in your voice?</h2>
      <p class="body-l" style="margin-top:18px">Download Uoink to build your local research library.</p>
    </div>
    <a class="btn ink" href="/install">Install Uoink -></a>
  </div>
</section>
    `,
  },
  research: aliasPage("research", "/research", "Research workflow moved into Podcasts and Features", "Research workflows now live across Podcasts and Features.", "/features", "Features"),
  agentDocs: aliasPage("agentDocs", "/agent-docs", "Agent docs moved to Developers and MCP", "Agent docs now live at /developers and /mcp.", "/developers", "Developers"),
  hooks: aliasPage("hooks", "/hooks", "Hook taxonomy moved into Features", "Hook Type classification is covered in Features and Agents.", "/features", "Features"),
  blog: aliasPage("blog", "/blog", "Uoink Field Notes", "Launch articles about hooks, agents, local-first architecture, and corpus workflows.", "/blog", "Field notes"),
  twitter: aliasPage("twitter", "/twitter", "Uoink for Twitter video", "Capture X and Twitter video context into your local corpus.", "/twitter", "X and Twitter video"),
  dashboard: aliasPage("dashboard", "/dashboard", "Dashboard moved into Features", "The dashboard and memory are covered in Features.", "/features", "Features"),
  installed: {
    ...aliasPage("installed", "/installed", "Uoink installed", "Paste a YouTube link into Library, then search for a line you remember.", "/how-it-works", "How it works"),
    html: `<section class="section" data-screen-label="installed / next steps"><div class="container"><article class="article"><h1>Uoink is installed.</h1><p class="standfirst">Paste a YouTube link into Library, then search for a line you remember.</p><div class="ctas"><a class="btn primary large" href="/how-it-works">See the three steps</a><a class="btn ghost large" href="/install#connect">Connect your AI</a></div></article></div></section>`,
  },
  sources: {
    id: "sources",
    route: "/sources",
    mode: "mode-dark",
    title: "Supported Sources: Capture YouTube, Podcasts, Reddit, and Web Pages",
    description:
      "Browse supported sources in Uoink, including video platforms, podcast feeds, web articles, and social thread discussions.",
    keywords: [
      "uoink sources",
      "youtube to ai",
      "reddit thread to ai",
      "podcast whisper transcription",
      "web page markdown extractor",
    ],
    html: `
<section class="hero" data-screen-label="sources / hero">
  <div class="container">
    <div class="section-head">
      <span class="eyebrow">supported sources</span>
      <h1 class="display-xl">Supported <em>sources.</em></h1>
      <p class="lede">Uoink runs entirely on your local machine to extract transcripts, text, and media. We are explicit about what we support and honest about where platforms block you.</p>
    </div>
  </div>
</section>

<section class="section" data-screen-label="sources / grid">
  <div class="container">
    <div class="sources-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:24px">
      
      <article class="card" id="youtube" style="border:1px solid var(--ink-dim);padding:24px;border-radius:6px;background:rgba(255,255,255,0.02)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
          <span style="font-weight:bold;font-size:20px;color:var(--cream)">YouTube</span>
          <span class="feature-status shipped" style="padding:2px 8px;font-size:10px;text-transform:uppercase;border-radius:4px;background:rgba(0,200,83,0.15);color:#00C853;border:1px solid rgba(0,200,83,0.3)">active</span>
        </div>
        <p style="font-size:14px;color:var(--parchment);margin-bottom:12px"><strong>What it captures:</strong> Video transcripts (both manual and auto-generated), descriptions, comments, and video frames (via the clipboard screenshot utility).</p>
        <p style="font-size:14px;color:var(--parchment-dim);margin-bottom:12px"><strong>How it lands:</strong> Saves directly to your local library as clean Markdown text files with timestamps and optional JSON sidecars.</p>
        <p style="font-size:13px;color:var(--vermillion)"><strong>Limitations:</strong> Uoink never signs in to YouTube or uses browser cookies, so private and age-gated videos can't be captured. When YouTube's bot check blocks captions, a full save tries local Whisper. If the audio is blocked too, the save waits in the queue or is refused. After three bot checks in 15 minutes, Uoink pauses YouTube captions for 30 minutes. HD video downloads are throttled by YouTube's rate limits. The Windows installer and the Mac app include Deno so yt-dlp can solve YouTube's player challenges; on Linux, yt-dlp uses Deno 2.3 or newer if it is on your PATH.</p>
      </article>

      <article class="card" id="podcasts" style="border:1px solid var(--ink-dim);padding:24px;border-radius:6px;background:rgba(255,255,255,0.02)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
          <span style="font-weight:bold;font-size:20px;color:var(--cream)">Podcasts</span>
          <span class="feature-status shipped" style="padding:2px 8px;font-size:10px;text-transform:uppercase;border-radius:4px;background:rgba(0,200,83,0.15);color:#00C853;border:1px solid rgba(0,200,83,0.3)">active</span>
        </div>
        <p style="font-size:14px;color:var(--parchment);margin-bottom:12px"><strong>What it captures:</strong> Audio files from public RSS podcast feeds or direct uploads, processing them through a local transcription engine.</p>
        <p style="font-size:14px;color:var(--parchment-dim);margin-bottom:12px"><strong>How it lands:</strong> Transcribes audio into text on your machine with Whisper. Optional speaker diarization (separating guest and host) needs your own Hugging Face token.</p>
        <p style="font-size:13px;color:var(--vermillion)"><strong>Limitations:</strong> Local audio processing requires CPU and GPU power. Transcribing a long episode can take a few minutes on standard hardware.</p>
      </article>

      <article class="card" id="reddit" style="border:1px solid var(--ink-dim);padding:24px;border-radius:6px;background:rgba(255,255,255,0.02)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
          <span style="font-weight:bold;font-size:20px;color:var(--cream)">Reddit Threads</span>
          <span class="feature-status shipped" style="padding:2px 8px;font-size:10px;text-transform:uppercase;border-radius:4px;background:rgba(0,200,83,0.15);color:#00C853;border:1px solid rgba(0,200,83,0.3)">active</span>
        </div>
        <p style="font-size:14px;color:var(--parchment);margin-bottom:12px"><strong>What it captures:</strong> In-depth text discussions and comment trees from public Reddit thread links.</p>
        <p style="font-size:14px;color:var(--parchment-dim);margin-bottom:12px"><strong>How it lands:</strong> Flattens nested reply trees into structured Markdown files, mapping author names, scores, and comment relationships.</p>
        <p style="font-size:13px;color:var(--vermillion)"><strong>Limitations:</strong> Giant threads with thousands of replies are trimmed to top-rated branches to keep context within model limits.</p>
      </article>

      <article class="card" id="pages" style="border:1px solid var(--ink-dim);padding:24px;border-radius:6px;background:rgba(255,255,255,0.02)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
          <span style="font-weight:bold;font-size:20px;color:var(--cream)">Web Articles & Pages</span>
          <span class="feature-status shipped" style="padding:2px 8px;font-size:10px;text-transform:uppercase;border-radius:4px;background:rgba(0,200,83,0.15);color:#00C853;border:1px solid rgba(0,200,83,0.3)">active</span>
        </div>
        <p style="font-size:14px;color:var(--parchment);margin-bottom:12px"><strong>What it captures:</strong> Universal web pages, technical articles, and text-based posts using local page extraction selectors.</p>
        <p style="font-size:14px;color:var(--parchment-dim);margin-bottom:12px"><strong>How it lands:</strong> Strips out navigation bars, headers, ads, and trackers to save the primary body content as clean Markdown prose.</p>
        <p style="font-size:13px;color:var(--vermillion)"><strong>Limitations:</strong> Dynamic single-page apps (SPAs) or sites protected behind paywalls and Cloudflare shields can fail to extract correctly.</p>
      </article>

      <article class="card" id="twitter" style="border:1px solid var(--ink-dim);padding:24px;border-radius:6px;background:rgba(255,255,255,0.02)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
          <span style="font-weight:bold;font-size:20px;color:var(--cream)">X (Twitter) Video</span>
          <span class="feature-status shipped" style="padding:2px 8px;font-size:10px;text-transform:uppercase;border-radius:4px;background:rgba(0,200,83,0.15);color:#00C853;border:1px solid rgba(0,200,83,0.3)">active</span>
        </div>
        <p style="font-size:14px;color:var(--parchment);margin-bottom:12px"><strong>What it captures:</strong> Video media attached to tweets and posts.</p>
        <p style="font-size:14px;color:var(--parchment-dim);margin-bottom:12px"><strong>How it lands:</strong> Downloads the video stream, extracts the audio, and runs local Whisper transcription to produce text transcripts.</p>
        <p style="font-size:13px;color:var(--vermillion)"><strong>Limitations:</strong> X post text can also be captured into the local library.</p>
      </article>

    </div>
  </div>
</section>
    `,
  },
  developers: {
    id: "developers",
    route: "/developers",
    mode: "mode-dark",
    title: "Uoink for Developers: Local MCP Server and SQLite Database",
    description:
      "Connect Uoink to Claude Desktop, Claude Code, and Cursor using Model Context Protocol. Run loopback tools to query transcripts locally.",
    keywords: [
      "uoink for developers",
      "mcp server video",
      "model context protocol server",
      "sqlite video corpus",
      "local video indexer api",
    ],
    html: `
<section class="hero" data-screen-label="developers / hero">
  <div class="container">
    <div class="section-head">
      <span class="eyebrow">uoink for developers</span>
      <h1 class="display-xl">Use Uoink from any <em>AI agent.</em></h1>
      <p class="lede">Uoink runs a local Model Context Protocol (MCP) server on your machine. Give Claude Desktop, Claude Code, and Cursor tools to capture, index, and query web media without clipboard steps.</p>
    </div>
  </div>
</section>

<section class="section" data-screen-label="developers / integration">
  <div class="container" style="max-width:80ch">
    ${AGENT_SETUP_HTML}
    <h2 class="display-l" style="margin-bottom:24px">Standard stdio & HTTP <em>transports.</em></h2>
    <p class="body-l" style="margin-bottom:32px">The helper exposes ${MCP_STDIO_TOOL_COUNT} tools over stdio and ${MCP_TOOL_COUNT} over local HTTP. Capture fetches the source; optional AI calls use your own Anthropic key.</p>

      <p>For Claude Desktop on Windows, download and open <a href="${WINDOWS_MCPB_GET_URL}">uoink-${VERSION_NUMBER}.mcpb</a> for one-click Claude Desktop setup. Enter your full Uoink folder path when asked. The Claude Desktop bundle starts with the 42 core tools. Restart Claude Desktop after installing it. After a Uoink update, reopen the apps listed in the dashboard.</p>
      <p>Stdio works without the Uoink helper running. Start Uoink from the Start menu for the dashboard, browser button, and monitored-playlist polling.</p>
      <h3>Claude Code</h3>
      <p>Run this in PowerShell to use absolute paths. Verified with Claude Code 2.1.302:</p>
      <pre class="code-block">${escapeHtml(CLAUDE_CODE_COMMAND)}</pre>
      <h3>Cursor</h3>
      <p>Set <code>UOINK_MCP_TOOLSET=core</code> in the server environment for the 42-tool core set. Cursor loads tool descriptions on demand. If an older Cursor stops at 40 tools, use <code>search</code> instead:</p>
      <pre class="code-block">${escapeHtml(MCP_CURSOR_CONFIG)}</pre>
      <h3>Other stdio clients and manual Claude Desktop config</h3>
      <pre class="code-block">${escapeHtml(MCP_STDIO_CONFIG)}</pre>
      <p>Replace <code>%LOCALAPPDATA%</code> in both paths with your full local app-data directory. Claude Desktop does not expand it. You can also copy the generated config from the extension's Settings page. Restart your client after saving. Cline and Continue were not individually smoke-tested.</p>
      <p>Choose Connect beside ChatGPT desktop in setup. ChatGPT Classic and browser chats use copy and paste.</p>

    <h3>2. HTTP (SSE) Transport Details</h3>
    <div class="docs-main" style="margin-bottom:32px;padding:20px;background:rgba(255,255,255,0.02);border-radius:6px;border:1px solid var(--ink-dim)">
      <p style="margin:0 0 8px"><strong>Endpoint URL:</strong> <code>http://localhost:5179/mcp/v1</code></p>
      <p style="margin:0 0 8px"><strong>Authentication Header:</strong> <code>X-Uoink-Token</code></p>
      <p style="margin:0"><strong>Token Location:</strong> Read the token from the local file <code>%LOCALAPPDATA%\\Uoink\\token.txt</code>.</p>
    </div>

    <h3>2. Run a sample tool call</h3>
    <p>Your agent can call tools like <code>uoink_video</code>, poll for job completion, and read the local corpus directly.</p>
    
    <div class="docs-main" style="margin-bottom:32px">
      <h4>Tool Call Schema</h4>
      <pre style="background:var(--ink-bg);padding:18px;border-radius:6px;border:1px solid var(--ink-dim);color:var(--parchment)">{
  "name": "uoink_video",
  "arguments": {
    "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  }
}</pre>
    </div>

    <h3>3. Suite contracts</h3>
    <p>Uoink lists what it offers sibling apps at <code>/.well-known/suite-service.json</code>. One entry is <code>uoink.capture/1</code>, which lets a local app save one link. Send <code>POST /api/suite/v1/capture</code> with <code>{"url": "...", "source_hint": optional}</code> and the <code>X-Uoink-Token</code> header. Loopback only; a missing or wrong token gets 403.</p>
    <p>The response has <code>status</code> of <code>saved</code> or <code>exists</code> (200) or <code>queued</code> (202), with <code>item_id</code>, <code>job_id</code> and <code>item_uri</code>. While queued, <code>item_id</code> and <code>item_uri</code> are null. Poll <code>GET /api/suite/v1/capture/&lt;job_id&gt;</code> for <code>queued</code>, <code>saved</code> or <code>error</code> with a <code>message</code>. A link already in the library returns <code>exists</code> and is never recaptured.</p>
    <p>Errors come back as <code>{"ok": false, "error": code, "message"}</code>: <code>bad_request</code> 400, <code>unsupported_url</code> 400, <code>consent_required</code> 409 (site not on the page allowlist, or a podcast feed), <code>media_unavailable</code> 501, <code>busy</code> 429, <code>not_found</code> 404, <code>capture_failed</code> 502.</p>

    <h3>4. Local SQLite database</h3>
    <p>Uoink stores transcripts, tags, and comment records in an offline SQLite database under your local app data directory. You can query the index via SQL, back up the files, or load the database into other tools.</p>
  </div>
</section>

<section class="big-strip" data-screen-label="developers / github-cta">
  <div class="container" style="display:grid;grid-template-columns:1fr auto;gap:32px;align-items:center">
    <div>
      <span class="eyebrow">open source</span>
      <h2 class="display-l" style="margin:8px 0 0">Built on MIT licensed code.</h2>
      <p class="body-l" style="margin-top:18px">Inspect the MCP server implementation, sqlite schemas, and helper logic on GitHub.</p>
    </div>
    <a class="btn ink" href="${GITHUB_URL}">Browse GitHub -></a>
  </div>
</section>
    `,
  },
};

function featureCards(items: [string, string][]): string {
  return items
    .map(
      ([title, body], index) =>
        `<article class="hook"><span class="num">${String(index + 1).padStart(2, "0")}</span><span class="label">capability</span><h3>${title}</h3><p>${body}</p></article>`,
    )
    .join("");
}

function docItems(items: [string, string][]): string {
  return items.map(([title, body]) => `<li><h3>${title}</h3><p>${body}</p></li>`).join("");
}

function toolRows(linkTools = false): string {
  return mcpTools
    .map(
      ([name, description]) =>
        `<div class="tool-row"><div class="name">${linkTools ? `<a style="text-decoration:underline;text-underline-offset:3px" href="/mcp/tools/${escapeHtml(name)}">${escapeHtml(name)}</a>` : escapeHtml(name)}${mcpStdioToolNames.includes(name) ? "" : '<span class="args">HTTP only</span>'}</div><div class="desc">${escapeHtml(description)}${name === "uoink_x" && !X_SAVES_WORK ? " <strong>Not working right now.</strong> X blocked the way Uoink reads public posts." : ""}</div></div>`,
    )
    .join("");
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Same markup as FaqList in app/components/Doc.tsx: question and answer on
// the reading column, one hairline row each.
function renderFaq(items: FaqItem[]): string {
  return `<ul class="doc-list">${items
    .map((item) => `<li><h3>${item.question}</h3><p>${item.answer}</p></li>`)
    .join("")}</ul>`;
}

function aliasPage(id: PageId, route: string, title: string, description: string, target: string, destination: string): SitePage {
  return {
    id,
    route,
    mode: "mode-light",
    title,
    description,
    keywords: [],
    html: `<section class="section" data-screen-label="${id} / moved"><div class="container"><article class="article"><h1>${title}</h1><p class="standfirst">${description}</p><div class="ctas"><a class="btn primary large" href="${target}">Go to ${destination}</a><a class="btn ghost large" href="/install">Install Uoink</a></div></article></div></section>`,
  };
}
