import { MCP_TOOL_COUNT, MCP_STDIO_TOOL_COUNT } from "../content/mcp-tools";

export type FeatureCategory =
  | "Capture"
  | "Library"
  | "Workspace"
  | "Verification"
  | "Distribution"
  | "Identity";

export type FeatureStatus = "shipped" | "in flight" | "planned";

export type FeatureScreenshot = {
  title: string;
  alt: string;
  src?: string;
  width?: number;
  height?: number;
};

export type Feature = {
  slug: string;
  title: string;
  category: FeatureCategory;
  status: FeatureStatus;
  summary: string;
  description?: string;
  metaTitle?: string;
  keywords: string[];
  whatItDoes: string;
  gettingStarted: string[];
  behindScenes: string;
  mcpTools: string[];
  mcpExample?: string;
  related: string[];
  cta: string;
  screenshot: FeatureScreenshot;
};

export const featureCategories: { name: FeatureCategory; deck: string }[] = [
  {
    "name": "Capture",
    "deck": "Get source material into Uoink: YouTube pages, playlists, Shorts, podcasts, Twitter video, and approved web pages."
  },
  {
    "name": "Library",
    "deck": "Turn captures into memory: search, facets, your channel, taste anchors, and resurfacing."
  },
  {
    "name": "Workspace",
    "deck": "Assemble source sets, critique ideas against evidence, write scripts, and draft posts from the corpus."
  },
  {
    "name": "Verification",
    "deck": "Extract claims and keep the evidence panel close so outputs stay grounded."
  },
  {
    "name": "Distribution",
    "deck": "Give Claude Desktop, Cursor, and other clients a local MCP path into your research library."
  },
  {
    "name": "Identity",
    "deck": "Keep the trust layer visible: BYO keys, local-first processing, and no Uoink cloud."
  }
];

export const features: Feature[] = [
  {
    slug: "deep-research",
    title: "Deep research",
    category: "Verification",
    status: "shipped",
    summary: "Ask a question. Your agent writes a report; Uoink checks every quote and timestamp against saved sources.",
    keywords: ["deep research", "verified quotes", "video research", "timestamp citations"],
    whatItDoes: "Search your library and, once you allow them, YouTube, Hacker News, HackerTube and podcasts. Pick videos to capture within a transcription budget. Uoink gives your agent short, cited excerpts and checks the quotes and timestamps before saving its report. Matching a quote does not prove a claim is true.",
    gettingStarted: [
      "Open the Research tab and enter a question, or run uoink research with your question in quotes.",
      "Enable the network sources you want. Library search is available without network consent.",
      "Pick sources and choose Capture selected.",
      "Copy the prompt to your agent, or start with the deep-research MCP prompt.",
      "Review the report and its source links, then export Markdown or HTML."
    ],
    behindScenes: "The six research tools keep the run, excerpts and reports on your disk. Your agent writes the claims. Uoink checks them against the saved excerpts and records accepted, flagged and dropped claims. Research does not yet capture newly discovered podcast episodes or search Reddit; saved podcast transcripts can supply evidence.",
    mcpTools: ["research_start", "research_discover", "research_capture", "research_status", "research_evidence", "research_publish"],
    related: ["get-transcript", "evidence-panel", "headless-linux"],
    cta: "Start with one question in the Research tab.",
    screenshot: { title: "Research tab", alt: "Choose sources, capture transcripts and review the report's quotes and timestamps." }
  },
  {
    slug: "thesis-check",
    title: "Thesis check",
    category: "Verification",
    status: "shipped",
    summary: "Give it a claim and some saved sources. Your AI tests the claim against them and cites every point.",
    keywords: ["thesis check", "research playbook", "cited evidence", "get_playbook_input"],
    whatItDoes: "Write a claim, such as \"Small agencies will pay for a local transcript library\", and pick the saved captures to test it against: up to ten videos, a topic, or one creator, optionally only captures saved since a date. Uoink prepares a cited packet from those sources: the clips that match the claim, the opening of each source and the top comments. Your AI writes the assumptions the sources share, the evidence for and against, the strongest counterargument the sources make, and what your library does not cover. Every point carries a citation, and clip citations carry the timestamp. It tells your AI never to fill a gap from general knowledge and to write \"not in your library\" instead.",
    gettingStarted: [
      "Connect your AI client over MCP, then use the thesis-check prompt or call get_playbook_input with the thesis-check playbook. You can also start it from the Generate research list.",
      "Enter the thesis (up to 500 characters).",
      "Choose the sources: video IDs (up to 10), a topic, or a creator. Optionally add a since date.",
      "Read the write-up. Each assumption, quote and counterargument points to a saved source, and clips carry their timestamp."
    ],
    behindScenes: "Uoink builds the packet on your computer. Over MCP, your own AI client does the writing and Uoink makes no model call. From the Generate research list, Uoink sends the packet and its fixed instruction to Anthropic with your saved key, one call per run. Clips marked relevant matched the claim's text. Opening clips are context, not support. Comments are single voices, so the write-up counts distinct comments and does not call them a trend. A library holds what you chose to save, not a fair sample, and the write-up says so when the evidence leans one way.",
    mcpTools: ["get_playbook_input"],
    related: ["deep-research", "get-transcript", "local-first"],
    cta: "Pick one claim you are unsure about and test it against a handful of saved videos.",
    screenshot: { title: "Thesis check", alt: "A thesis check write-up listing shared assumptions, evidence for and against, and gaps, with a citation on each point." }
  },
  {
    slug: "get-transcript",
    metaTitle: "YouTube Transcript Tool with Local Whisper Fallback",
    title: "A transcript tool that explains its fallback",
    category: "Capture",
    status: "shipped",
    summary: "get_transcript tries your saved copy, then YouTube captions, then local Whisper. Every result says where the words came from.",
    keywords: ["get_transcript", "YouTube transcript MCP", "local Whisper", "captions"],
    whatItDoes: "Get a YouTube transcript without a silent failure. Uoink reads the saved copy first, tries captions next and uses the bundled Whisper model to transcribe audio locally when YouTube refuses captions. It uses the same tool name, url and lang inputs as popular YouTube transcript MCP servers.",
    gettingStarted: [
      "Connect your agent to Uoink over MCP.",
      "Call get_transcript with a YouTube URL and, optionally, lang.",
      "Read the source and language fields, plus the reason for any fallback.",
      "Use include_timestamps for timed text and next_cursor for longer transcripts."
    ],
    behindScenes: "The saved-copy path needs no network. Caption requests use your own connection; Whisper runs locally. YouTube can block cloud IPs, and transcription helps only when the audio download works. A fallback explains why it ran instead of hiding the caption failure. When YouTube's bot check blocks captions, the capture still finishes with local Whisper and says so. Uoink never signs in to YouTube or uses browser cookies.",
    mcpTools: ["get_transcript"],
    related: ["deep-research", "mcp-server", "headless-linux"],
    cta: "Ask your connected agent for a YouTube transcript and check its source field.",
    screenshot: { title: "Transcript provenance", alt: "Results identify a saved transcript, captions, auto-captions or local Whisper, with a reason for any fallback." }
  },
  {
    slug: "import-saves",
    title: "Import your saves",
    category: "Capture",
    status: "shipped",
    summary: "Bring YouTube Watch Later, X bookmarks and Reddit saves into your local library.",
    keywords: ["Watch Later import", "X bookmarks", "Reddit saved posts", "import saves"],
    whatItDoes: "Import a Google Takeout playlist CSV for Watch Later, Reddit export CSVs or a list of X status links. Uoink skips saves already in your library and tags the rest watch later, reddit saved or x bookmarks. The Chrome extension can also collect saves as you scroll, or when you click Auto-scroll.",
    gettingStarted: [
      "Export your Watch Later or Reddit saves, or prepare a list of X status links.",
      "Choose Import a saves file in the dashboard, or run uoink import with the file path.",
      "Preview a batch and import it. Work through long lists 50 items at a time.",
      "Find the imported sources by their watch later, reddit saved or x bookmarks tag."
    ],
    behindScenes: "The existing import_list MCP tool also accepts files or items. File imports are the tested path in 3.14.0. The extension's Watch Later, X bookmarks and Reddit saved collectors have automated tests but have not yet been tried in a real browser.",
    mcpTools: ["import_list"],
    related: ["playlist-mode", "twitter-video", "source-availability"],
    cta: "Start with a saves file you have already exported.",
    screenshot: { title: "Import a saves file", alt: "Preview a batch, skip existing saves and add the rest to your library." }
  },
  {
    slug: "source-availability",
    title: "Gone from the web",
    category: "Library",
    status: "shipped",
    summary: "Know when a saved video, post, podcast or page disappears. Your saved copy stays in Uoink.",
    keywords: ["source availability", "gone from the web", "saved sources", "offline copies"],
    whatItDoes: "Uoink checks saved sources once a week from your own machine. A badge, the Gone from the web filter and a monthly notice show what is now only in your library.",
    gettingStarted: [
      "Keep using your library; source checks are on by default.",
      "Use the Gone from the web filter to find sources that have disappeared.",
      "Open your saved copy as usual.",
      "Turn checks off in Settings with Check if saved sources go offline."
    ],
    behindScenes: "Two matching checks confirm that a source is gone. Requests are paced and back off when a site is busy. Availability is stored separately from saved content. MCP search results include source_status and source_last_checked.",
    mcpTools: ["search_uoinks", "search_clips"],
    related: ["import-saves", "local-first", "memory-search"],
    cta: "Open Gone from the web to see which saved copies you can still read.",
    screenshot: { title: "Source availability", alt: "Library badges and a filter identify saved sources that are no longer online." }
  },
  {
    slug: "rediscover",
    title: "Rediscover",
    category: "Library",
    status: "shipped",
    summary: "A shelf on the Library brings back up to four of your saves each day.",
    description: "Once your library has five saves, Rediscover brings back up to four each day. You might see a video from last month or a save you never opened.",
    keywords: ["rediscover", "resurface old saves", "on this day", "saved items"],
    whatItDoes: "A Rediscover shelf sits above the Library list. Once you have 5 or more saves, it picks up to four each day, such as one from about a week ago, one from about a month ago, one saved on this day in an earlier year, or one you never opened. Uoink picks them on your computer, with no network and no AI calls.",
    gettingStarted: [
      "Open the Library in the dashboard.",
      "Look at the Rediscover shelf above the list.",
      "Open a save to read it again.",
      "Collapse the shelf, or turn Rediscover and Idea starters off with one switch in Settings."
    ],
    behindScenes: "Uoink notes when you last opened each item, in your local index (migration 0034). The shelf uses those dates and your save dates, and it picks fresh each day. Each shelf stays collapsed per browser if you collapse it.",
    mcpTools: [],
    related: ["idea-starters", "memory-search", "source-availability"],
    cta: "Open the Library and see what Rediscover brings back today.",
    screenshot: { title: "Rediscover", alt: "The Rediscover shelf above the Library list shows up to four saves." }
  },
  {
    slug: "make-a-short-with-zing",
    title: "Make a Short with Zing",
    category: "Workspace",
    status: "shipped",
    summary: "When Zing is installed, a reader button hands the open item to Zing and opens Zing's review page.",
    keywords: ["Make a Short with Zing", "Zing", "YouTube Shorts", "uoink.capture"],
    whatItDoes: "When Zing is installed, the reader has a Make a Short with Zing button. It hands the open item to Zing and opens Zing's review page. Nothing shows if Zing is not installed. Zing needs the item's video. If Uoink kept the media (short videos only), Zing uses it. If not, Zing downloads the video only after you click Download for that item, and the reader shows progress.",
    gettingStarted: [
      "Install Zing from myzing.app. Uoink looks for the zing program on your computer.",
      "Open an item in the Uoink reader and click Make a Short with Zing.",
      "If Uoink did not keep the video, the reader names the site it comes from. Click Download to let Zing fetch it, or Cancel.",
      "Review the project in Zing's review page."
    ],
    behindScenes: "Uoink runs the local zing program only when you click the button and passes it the helper's local URL and token in its environment; the token is never logged. Zing reads kept media through the local helper. Uoink itself makes no outbound request. The button is not an MCP tool. Separately, a local app such as Zing can save one link into your library with uoink.capture/1, which uses the same page allowlist and podcast consent.",
    mcpTools: [],
    related: ["writing-studio", "get-transcript", "local-first"],
    cta: "Open an item in the reader and look for the Zing button.",
    screenshot: { title: "Make a Short with Zing", alt: "The Uoink reader with a Make a Short with Zing button, shown when Zing is installed." }
  },
  {
    slug: "idea-starters",
    title: "Idea starters",
    category: "Workspace",
    status: "shipped",
    summary: "Up to three writing ideas built from saves that share a topic.",
    description: "Uoink groups saves on the same topic and suggests up to three writing ideas. Pick one to start a draft or copy the prompt for your AI.",
    keywords: ["idea starters", "writing ideas", "saves on one topic", "write from saves"],
    whatItDoes: "Idea starters group saves that share a topic, like “You saved 3 things about onboarding. Compare what they say.” The Library shows up to three. Each one has Write from these and Copy prompt. Uoink builds them on your computer, with no network and no AI calls.",
    gettingStarted: [
      "Save a few things on the same topic.",
      "Open the Library and look for Idea starters.",
      "Pick Write from these, or Copy prompt to take the idea to your AI.",
      "Turn Rediscover and Idea starters off with one switch in Settings."
    ],
    behindScenes: "Uoink groups saves that share a topic in your local library. Building the starters makes no network or AI calls.",
    mcpTools: [],
    related: ["rediscover", "writing-studio", "memory-search"],
    cta: "Save a few things on one topic, then check the Library for an Idea starter.",
    screenshot: { title: "Idea starters", alt: "Idea starters on the Library group saves that share a topic." }
  },
  {
    slug: "finish-old-saves",
    title: "Finish old saves",
    category: "Library",
    status: "shipped",
    summary: "Transcribe saves that ended with no words, and finish captures that stopped partway.",
    keywords: ["finish old saves", "transcript backfill", "no captions available", "transcribe old videos"],
    whatItDoes: "Saved a video that shows “No captions available” where its transcript should be? Settings > Library and export > Transcribe saves that have no words shows which videos Uoink can use from disk, which it can download again and which sources are gone. Start with the longest or newest and keep saving other things. New captures go first. You can pause, and the repair picks up after a restart. Library health also lists captures that stopped partway. Finish reuses the video, captions, thumbnail and screenshots already on your computer.",
    gettingStarted: [
      "Open Settings > Library and export.",
      "Choose Transcribe saves that have no words and check the counts.",
      "Pick longest or newest first, then press Start.",
      "Pause any time. The repair picks up after a restart."
    ],
    behindScenes: "When a site refuses requests, the repair waits 5, 20, then 60 minutes, and longer after a bot check. New words show up in keyword and meaning search, the corpus Markdown and get_transcript without rebuilding the index. From a terminal, run uoink backfill status, start, pause or resume, with --order longest or newest. A missing source can't be transcribed unless its media is still on disk.",
    mcpTools: [],
    related: ["get-transcript", "source-availability", "transcription-models"],
    cta: "Open Settings > Library and export to see how many saves have no words.",
    screenshot: { title: "Transcribe saves that have no words", alt: "Settings lists saves with no words, split by what Uoink can transcribe from disk or download again." }
  },
  {
    slug: "save-a-whole-show",
    title: "Save a whole show",
    category: "Capture",
    status: "shipped",
    summary: "Paste a YouTube channel, a playlist or a podcast feed and save its back catalog.",
    keywords: ["save a whole show", "youtube channel back catalog", "podcast back catalog", "bulk transcripts"],
    whatItDoes: "In Sources, choose Save a whole show and paste a YouTube channel, a playlist, a podcast RSS feed or a list of links. Before you press Start, you see up to 5,000 episodes, how many are new, and the time and disk space it will take. YouTube runs save captions and skip video, screenshots and comments, and you can opt into local transcription for videos without captions. Podcast episodes are transcribed on your computer and keep their audio by default.",
    gettingStarted: [
      "Open Sources in the dashboard and choose Save a whole show.",
      "Paste a channel, a playlist, a feed or a list of links.",
      "Check the episode count, the time and the disk space, then press Start.",
      "Pause, resume or cancel the run, and retry failed episodes by reason."
    ],
    behindScenes: "A run queues one episode at a time behind your own saves and skips episodes you already have. When YouTube asks Uoink to wait, the run shows when it can try again. Progress survives a restart. Local transcription needs an audio track Uoink can download.",
    mcpTools: [],
    related: ["playlist-mode", "podcast-feeds", "finish-old-saves"],
    cta: "Pick one show you follow and preview its back catalog in Sources.",
    screenshot: { title: "Save a whole show", alt: "Sources previews a show's episodes with the time and disk space before a run starts." }
  },
  {
    slug: "shelves",
    title: "Shelves that fill themselves",
    category: "Library",
    status: "shipped",
    summary: "New saves land on a shelf, picked on your computer. Tidy Uncategorized suggests the rest.",
    keywords: ["library shelves", "tidy uncategorized", "auto organize saves", "bookmark folders"],
    whatItDoes: "Uoink picks a shelf for each new save from its text, quotes, author, transcript, source and the shelves you already use. Short videos with little text go to Clips. When there isn't enough to go on, a save waits in Uncategorized. Imported X bookmark folders and YouTube playlists become shelves. Tidy Uncategorized groups suggested moves by shelf and gives a reason for each. Pick a whole group or single saves, or leave them where they are. A shelf you pick stays put through a recapture, a late transcript or an index rebuild.",
    gettingStarted: [
      "Save as usual. New saves land on a shelf.",
      "Open Tidy Uncategorized to see suggested moves and the reason for each.",
      "Choose a group or single saves, or use Select to move library items together.",
      "Undo a move if you change your mind. Undo still works after a reload."
    ],
    behindScenes: "Shelving compares meaning with the bundled potion-base-8M word vectors (about 30 MB, MIT), on your computer in milliseconds and without a GPU. It prefers EmbeddingGemma vectors when semantic search has them ready. Uoink records a shelf you pick in the save's files. From a terminal, use uoink shelves tidy, apply, move and undo, or uoink capture --shelf NAME.",
    mcpTools: [],
    related: ["faceted-classification", "import-saves", "memory-search"],
    cta: "Open Tidy Uncategorized and see where Uoink would put the rest.",
    screenshot: { title: "Tidy Uncategorized", alt: "Suggested moves grouped by shelf, each with a reason, and an Undo button." }
  },
  {
    slug: "transcription-models",
    title: "Choose how to transcribe",
    category: "Capture",
    status: "shipped",
    summary: "Pick Balanced, English quick or English best, and redo a transcript with another model.",
    keywords: ["local transcription model", "whisper english model", "re-transcribe", "offline transcription"],
    whatItDoes: "In Capture settings, English, quick (336 MB) and English, best (1.5 GB) join Balanced, the offline model that ships with Uoink. The chooser lists each model's languages, download size, quality and a speed estimate for your computer, and recommends an English model. To redo a transcript, open the item and choose Re-transcribe with. The old transcript stays if the new job fails.",
    gettingStarted: [
      "Open Settings > Capture and find the transcription model chooser.",
      "Compare the models by size and estimated speed.",
      "Download an English model, or keep Balanced for offline use.",
      "Open a saved item and choose Re-transcribe with to try another model."
    ],
    behindScenes: "Transcription runs in its own processes, which free their memory after two idle minutes. Two busy jobs can hold two models. The English models download from Hugging Face only when you ask, resume after a stop and check each file against a pinned size and hash. From a terminal, use uoink models list, download, delete or use.",
    mcpTools: ["get_transcript", "transcribe_podcast_episode"],
    related: ["get-transcript", "finish-old-saves", "local-first"],
    cta: "Open Capture settings and compare the transcription models.",
    screenshot: { title: "Transcription models", alt: "Capture settings list each transcription model with its size, languages and speed estimate." }
  },
  {
    slug: "moment-pins",
    title: "Pin the moment",
    category: "Library",
    status: "shipped",
    summary: "Save a YouTube video partway through and Uoink pins the moment you were watching.",
    keywords: ["youtube timestamp pin", "save youtube moment", "quote with timestamp link", "video moment bookmark"],
    whatItDoes: "Save a YouTube video partway through and Uoink pins the moment you were watching. Open the item later to copy that quote with a link that lands two seconds before that moment, so you hear it in context. A timestamped link can pin an earlier moment too. Each save keeps up to 20 pins, and you can remove one.",
    gettingStarted: [
      "Watch a YouTube video and save it partway through.",
      "Open the item in the dashboard to see the pinned time.",
      "Choose Copy this moment to copy the quote with its link.",
      "Remove a pin you don't need. Each save keeps up to 20."
    ],
    behindScenes: "The extension shows the pinned time with first-save help, session details and queue updates. Claude and uoink get can read the pins. When a passage overlaps the 45 seconds on either side of a pin, forgiving keyword search gives it a small boost. Moment pins come from YouTube saves; other sources save without a pin.",
    mcpTools: [],
    related: ["in-page-button", "memory-search", "get-transcript"],
    cta: "Save a video partway through and open it to copy the moment.",
    screenshot: { title: "Pinned moment", alt: "A saved video with its pinned moment and a Copy this moment button." }
  },
  {
    slug: "hacker-news",
    title: "Hacker News discussions",
    category: "Capture",
    status: "shipped",
    summary: "Save a Hacker News thread with its nested replies, each with its own link.",
    keywords: ["save hacker news thread", "hacker news comments markdown", "hn discussion archive", "hacker news to ai"],
    whatItDoes: "Paste or Uoink a Hacker News thread to keep its nested replies, each with its own link. Saving a comment link puts that reply first. Open the saved discussion and choose Save linked story to capture the article or video the thread is about.",
    gettingStarted: [
      "Copy a Hacker News thread or comment link.",
      "Paste it in the dashboard or click Uoink on the page.",
      "Open the saved discussion to read the replies.",
      "Choose Save linked story to save the article or video too."
    ],
    behindScenes: "Uoink sends the item ID to Algolia's public Hacker News API at hn.algolia.com. For a comment link it also requests the parent story by ID. The linked article or video is a separate save. Stories keep their own shelves when you save another reply.",
    mcpTools: ["uoink_page", "uoink_url"],
    related: ["reddit-threads", "universal-page-uoink", "import-saves"],
    cta: "Save a thread you keep coming back to.",
    screenshot: { title: "Hacker News discussion", alt: "A saved Hacker News thread with nested replies and a Save linked story button." }
  },
  {
    slug: "cleaner-transcripts",
    title: "Cleaner transcripts",
    category: "Capture",
    status: "shipped",
    summary: "Hold back lines Whisper invented, and read YouTube auto-captions as sentences.",
    keywords: ["whisper hallucination", "thanks for watching whisper", "clean youtube auto captions", "transcript cleanup"],
    whatItDoes: "Whisper sometimes invents a \u201cThanks for watching!\u201d over silence. Uoink holds likely inventions and non-speech labels back from search, citations and transcript exports, and Show them puts them in view. YouTube auto-captions read as sentences instead of repeating rolling lines.",
    gettingStarted: [
      "Open a saved transcript and choose Show them to read held lines.",
      "Run uoink tidy-transcripts --dry-run to check older saves.",
      "Run it with --apply to update them, or --restore ITEM LINE to put a line back.",
      "Run uoink repair-captions VIDEO_ID --apply to fix an older auto-caption save."
    ],
    behindScenes: "Transcript review judges Whisper lines by their speech scores. Older saves stored without speech scores are only checked for labels such as [Music] and for closing phrases. Lyrics between musical notes and confidently spoken repetitions stay in the transcript. repair-captions keeps the original in the save folder.",
    mcpTools: ["get_transcript"],
    related: ["transcription-models", "finish-old-saves", "get-transcript"],
    cta: "Run uoink tidy-transcripts --dry-run to see what it would hold back.",
    screenshot: { title: "Held transcript lines", alt: "A transcript with held lines hidden and a Show them button." }
  },
  {
    slug: "headless-linux",
    title: "Headless Linux for agents",
    category: "Distribution",
    status: "shipped",
    summary: "Run Uoink's CLI and MCP server in Docker, Codespaces or a Linux sandbox, with no tray or app windows.",
    keywords: ["headless Linux", "Docker MCP", "Codespaces", "agent sandbox"],
    whatItDoes: "Install from a source checkout with scripts/linux/install.sh, then run uoink mcp. The installer creates a Python environment and stages the pinned Whisper base model and the shelf model. docker/capture.Dockerfile builds an image for capture and local search.",
    gettingStarted: [
      "Follow the Linux steps at /install#linux. A host install needs Git, Python 3.11 or newer, venv support, ffmpeg and ffprobe.",
      "Clone the release and run sh uoink/scripts/linux/install.sh.",
      "Add ~/.local/bin to PATH and run uoink status.",
      "Run uoink connect for your agent's setup recipe, or use uoink mcp for stdio.",
      "Keep the data folder on persistent storage if the sandbox will be discarded."
    ],
    behindScenes: "Linux runs headless, with no tray, splash or dashboard window. The helper still serves a dashboard URL. YouTube can block cloud IPs, so the Whisper fallback helps only if audio can be downloaded. Podcast transcription uses CPU faster-whisper without speaker labels unless the optional WhisperX requirements are installed.",
    mcpTools: ["get_transcript", "search_library"],
    related: ["mcp-server", "get-transcript", "deep-research"],
    cta: "Use the Linux install steps to prepare the machine your agent runs on.",
    screenshot: { title: "CLI and MCP on Linux", alt: "Install from a checkout or build the capture image for an agent's Linux environment." }
  },
  {
    "slug": "in-page-button",
    "title": "In-page Uoink button",
    "category": "Capture",
    "status": "shipped",
    "summary": "Capture YouTube transcripts and frames directly from your browser.",
    "description": "Click the Uoink button under a YouTube video to save its transcript, comments and frames. You can see the capture status without leaving the tab.",
    "keywords": [
      "uoink feature",
      "in page button",
      "in-page uoink button",
      "capture",
      "youtube",
      "transcripts",
      "frames"
    ],
    "whatItDoes": "The in-page button inserts a rust-colored U directly into the YouTube action row below the video title. When you click it, the extension pings your local helper to start the download. It pulls the transcript, audience comments, and video frames without making you copy URLs or leave the browser tab. The status updates right inside the page.",
    "gettingStarted": [
      "Open a YouTube video page in Chrome.",
      "Locate the rust-colored U button next to the Save actions.",
      "Click the button to start the capture job.",
      "Wait for the green success checkmark to show in the action row.",
      "The capture is in your library. To paste it into a chat, click Copy for Claude or Copy for ChatGPT in the notification."
    ],
    "behindScenes": "The browser extension runs a content script that waits for the video player container to render. It injects a native HTML button styled to match the page theme. Clicking the button posts a payload to the loopback server running on your machine. The helper downloads the audio stream, runs the transcription process, and saves the file directly to your local library without sending your data to external servers.",
    "mcpTools": [
      "uoink_video",
      "get_job_status"
    ],
    "related": [
      "keyboard-shortcut",
      "right-click-any-link",
      "playlist-mode"
    ],
    "cta": "Install the browser extension and start capturing video content with one click.",
    "screenshot": {
      "title": "Rust Uoink button next to YouTube player actions",
      "alt": "Rust Uoink button next to YouTube player actions",
      "src": "/screenshots/features/youtube-video-capture-clean.png",
    }
  },
  {
    "slug": "right-click-any-link",
    "title": "Right-click context capture",
    "category": "Capture",
    "status": "shipped",
    "summary": "Capture YouTube and X videos directly from link context menus.",
    "description": "Right-click a YouTube or X video link to save its transcript, comments and frames in the background. You can keep reading without opening the video.",
    "keywords": [
      "uoink feature",
      "right click any link",
      "right-click context capture",
      "capture",
      "youtube",
      "videos",
      "directly"
    ],
    "whatItDoes": "You can capture videos without opening the watch pages. Right-click any YouTube or X video link, select the capture option from your browser context menu, and the helper starts the job in the background. It extracts the transcript, comments, and frames while you continue reading your feed. Your new corpus lands in your local library as soon as the background extraction finishes.",
    "gettingStarted": [
      "Hover over any video link on YouTube or X.",
      "Right-click the link to open the context menu.",
      "Select Uoink this video from the menu list.",
      "Look for the tray icon notification confirming the job started.",
      "Open the library folder once the process completes."
    ],
    "behindScenes": "The extension registers context menu items via the background script. When triggered, it extracts the URL from the target link and relays it to the local helper. The helper runs the extraction asynchronously, checking your allowlist settings before starting. The background worker communicates status updates to the system tray so you know when the file is ready.",
    "mcpTools": [
      "uoink_video",
      "uoink_page",
      "get_job_status"
    ],
    "related": [
      "in-page-button",
      "keyboard-shortcut",
      "twitter-video"
    ],
    "cta": "Right-click links to build your video library without leaving your current page.",
    "screenshot": {
      "title": "Right-click context menu showing Uoink option",
      "alt": "Right-click context menu showing Uoink option",
      "src": "/screenshots/right-click-any-link/hero-1280x800.png",
    }
  },
  {
    "slug": "keyboard-shortcut",
    "title": "Keyboard capture shortcut",
    "category": "Capture",
    "status": "shipped",
    "summary": "Capture from the keyboard with Alt+U.",
    "description": "Press Alt+U to send the active tab to Uoink. The helper saves the capture to your local library in the background while you keep browsing.",
    "keywords": [
      "uoink feature",
      "keyboard shortcut",
      "keyboard capture shortcut",
      "trigger",
      "instant",
      "extraction",
      "customizable"
    ],
    "whatItDoes": "Trigger video capture without reaching for your mouse. Pressing the keyboard shortcut sends the URL of the active browser tab to the local helper instantly. The helper starts the extraction, formats the markdown document, and saves it to your library in the background. You can customize the keyboard combination to match your existing window management settings.",
    "gettingStarted": [
      "Open Chrome's extension keyboard settings.",
      "Bind Uoink to your preferred keys.",
      "Open any public video page.",
      "Press your configured keyboard combination.",
      "Check the system tray icon for progress status."
    ],
    "behindScenes": "The extension listens for the global commands API event registered in the manifest. When the shortcut is triggered, the background script queries the active window to retrieve the tab URL. It forwards the request to the local API endpoint on port 5179. The helper processes the URL, creates the directory structure on disk, and populates the database index.",
    "mcpTools": [
      "uoink_video",
      "uoink_page"
    ],
    "related": [
      "in-page-button",
      "right-click-any-link"
    ],
    "cta": "Set up your custom shortcut to extract video content instantly.",
    "screenshot": {
      "title": "Settings panel showing configurable capture surfaces",
      "alt": "Uoink settings panel showing configurable capture surfaces",
      "src": "/screenshots/settings/settings-top-channels.png",
    }
  },
  {
    "slug": "mobile-playlist-bridge",
    "title": "Mobile playlist bridge",
    "category": "Capture",
    "status": "shipped",
    "summary": "Follow a YouTube playlist and capture new videos into your local library.",
    "keywords": [
      "uoink feature",
      "mobile playlist bridge",
      "videos",
      "mobile",
      "automatically",
      "capture",
      "desktop"
    ],
    "whatItDoes": "Standing capture follows a YouTube playlist so new videos land in your library without re-grabbing them. You choose which source to follow and enable capture.",
    "gettingStarted": [
      "Add a YouTube playlist as a source.",
      "Enable standing capture for that source.",
      "Find new captures in your local library."
    ],
    "behindScenes": "The HTTP registry exposes source registration, status, and consent tools for YouTube channels, YouTube playlists, and podcast RSS feeds.",
    "mcpTools": [
      "list_sources",
      "register_source",
      "source_status",
      "set_source_consent"
    ],
    "related": [
      "playlist-mode",
      "podcast-feeds"
    ],
    "cta": "Create the \"uoink me\" playlist, connect it once, and let your desktop library catch up.",
    "screenshot": {
      "title": "Uoink settings showing mobile bridge config",
      "alt": "Uoink settings showing mobile bridge config",
      "src": "/screenshots/mobile-playlist-bridge/hero-1280x800.png",
    }
  },
  {
    "slug": "universal-page-uoink",
    "title": "Universal page extraction",
    "category": "Capture",
    "status": "shipped",
    "summary": "Save web articles as Markdown and a JSON sidecar on your disk.",
    "description": "Save a web article as Markdown with a JSON file on your disk. For pages that need a sign-in or JavaScript, Uoink can read the text in your open tab.",
    "keywords": [
      "uoink feature",
      "universal page uoink",
      "universal page extraction",
      "extract",
      "markdown",
      "metadata",
      "article extractor"
    ],
    "whatItDoes": "Capture a web article into the same local library as your videos and podcasts. Saved text can be searched and handed to your AI as source material. On a page that needs a sign-in or runs on JavaScript, Uoink this page reads the clean text you see in your own tab and sends it to Uoink on your computer. When a pasted link lands on a sign-in, a paywall preview or a robot check, the row says why nothing was saved and offers Open page.",
    "gettingStarted": [
      "Open an article or documentation page in your browser.",
      "Right-click the page background.",
      "Click Uoink this page to run the extraction.",
      "Approve the allowlist prompt if this is a new domain.",
      "Check your library for the clean markdown document."
    ],
    "behindScenes": "The HTTP registry tool uoink_page captures an allowed page with Uoink's built-in article extractor, which reads the fetched HTML on your machine, keeps the article's structure and records which extractor was used. If you have installed Crawl4AI yourself, Uoink can use it as an optional second try for pages the built-in extractor cannot read; neither installer includes it. A basic static HTML read is the last fallback. When you click Uoink this page in the browser, the extension first reads your tab with Defuddle 0.19.6 (MIT), bundled with the extension, and sends the text, title, author and date to the local helper. It skips browser, store, extension, file and PDF tabs, and falls back to fetching the link if the page changes or can't be read.",
    "mcpTools": [
      "uoink_page",
      "list_allowed_sites",
      "add_allowed_site"
    ],
    "related": [
      "local-first",
      "memory-search",
      "mcp-server"
    ],
    "cta": "Add websites to your allowlist and capture articles as clean local markdown.",
    "screenshot": {
      "title": "Right-click menu on generic webpage showing Uoink action",
      "alt": "Right-click menu on generic webpage showing Uoink action",
      "src": "/screenshots/universal-page-uoink/hero-1280x800.png",
    }
  },
  {
    "slug": "twitter-video",
    "title": "X video transcripts",
    "category": "Capture",
    "status": "shipped",
    "summary": "Capture X video, long posts and X Articles into your local library.",
    "description": "Save X videos, long posts and X Articles in your local library. Uoink transcribes video on your computer and links back to the original post.",
    "keywords": [
      "uoink feature",
      "twitter video",
      "x video transcripts",
      "extract",
      "transcripts",
      "creator",
      "citations"
    ],
    "whatItDoes": "Extract text and metadata from videos posted on X. Right-click any tweet containing a video to send the media URL to your local helper. The helper downloads the audio stream, runs local transcription, and writes the structured markdown file. Every output includes a citation that links back to the original author and tweet so you can credit creators. Save a long post from its open tab and the extension expands “Show more”, keeping quoted posts and full links. Uoink this article saves an X Article with its headings, lists, quotes, links, code and images. For pasted links, Get full long posts and Articles through FxTwitter is an opt-in switch in Capture settings, off by default.",
    "gettingStarted": [
      "Find a tweet containing a video on X.",
      "Right-click the video player or the link.",
      "Select Uoink video from the context menu.",
      "Wait for the notification that transcription completed.",
      "Open the markdown file to read the transcript and the author citation."
    ],
    "behindScenes": "The helper uses yt-dlp to download the audio track from the X post. It sends the audio stream to the transcription module to generate the timestamped text. The helper queries the public post metadata to retrieve the creator's handle and post URL. It formats the citation into the header of the markdown file, ensuring compliance with creator credit rules. With the FxTwitter switch on, Fix cut-off X posts in Library and export repairs older saves one post at a time, about every 3.5 seconds. FxTwitter sees the post ID and your internet address. A missing post keeps its original text.",
    "mcpTools": [
      "uoink_page",
      "write_tweet"
    ],
    "related": [
      "right-click-any-link",
      "in-page-button"
    ],
    "cta": "Capture X video transcripts directly into your local knowledge base.",
    "screenshot": {
      "title": "X video source with creator credit intact",
      "alt": "X post with a video about personal agents",
      "src": "/screenshots/twitter-video/micky-personal-agents-tweet.png",
      "width": 596,
      "height": 471,
    }
  },
  {
    "slug": "podcast-feeds",
    "title": "Podcast RSS ingestion",
    "category": "Capture",
    "status": "shipped",
    "summary": "Watch RSS/Atom feeds with optional auto-ingest and local WhisperX transcription.",
    "keywords": [
      "uoink feature",
      "podcast feeds",
      "podcast rss ingestion",
      "podcast",
      "transcribe",
      "episodes",
      "locally"
    ],
    "whatItDoes": "Follow a podcast RSS or Atom feed, or paste an Apple Podcasts show link to follow its feed. An Apple Podcasts episode link saves just that episode. With per-feed auto-ingest enabled, new episodes download as local MP3s and transcribe with WhisperX before entering the library.",
    "gettingStarted": [
      "Add a podcast feed.",
      "Enable Auto-ingest if you want new episodes captured.",
      "Search the saved episodes in your library."
    ],
    "behindScenes": "Feed, episode, local transcription, and episode_to_corpus tools are available over stdio.",
    "mcpTools": [
      "add_podcast_feed",
      "list_podcast_episodes",
      "transcribe_podcast_episode",
      "episode_to_corpus"
    ],
    "related": [
      "local-first",
      "memory-search",
      "mobile-playlist-bridge"
    ],
    "cta": "Add your favorite podcast RSS feeds to build a local audio transcript archive.",
    "screenshot": {
      "title": "Settings tab showing podcast RSS config section",
      "alt": "Settings tab showing podcast RSS config section",
      "src": "/screenshots/podcast-feeds/hero-1280x800.png",
    }
  },
  {
    "slug": "youtube-shorts",
    "title": "YouTube Shorts transcription",
    "category": "Capture",
    "status": "shipped",
    "summary": "Capture and classify YouTube Shorts to analyze fast-paced video hooks.",
    "keywords": [
      "uoink feature",
      "youtube shorts",
      "youtube shorts transcription",
      "capture",
      "classify",
      "youtube",
      "shorts"
    ],
    "whatItDoes": "Extract transcripts and analyze hooks from YouTube Shorts. The extension adds a capture button onto the Shorts player interface. When clicked, the helper downloads the short audio track, runs transcription, and classifies the opening hook. It packages the text, metadata, and classification type into a compact markdown file that you can use to study creator hooks.",
    "gettingStarted": [
      "Open YouTube Shorts in your browser.",
      "Find the rust-colored U button overlaid on the right control bar.",
      "Click the button to start the capture.",
      "Open the Uoink dashboard to see the hook classification.",
      "Paste the markdown file into Claude to study the script structure."
    ],
    "behindScenes": "The content script matches the YouTube Shorts container and overlays the button next to the native share icons. Clicking it posts the video URL to the local helper API. The helper extracts the media, transcribes the brief audio stream, and passes the first ten seconds of text to the hook classifier. The resulting markdown file is saved to your library.",
    "mcpTools": [
      "uoink_video",
      "search_uoinks"
    ],
    "related": [
      "in-page-button",
      "your-channel",
      "faceted-classification"
    ],
    "cta": "Capture and analyze YouTube Shorts to learn how creators hook their audience.",
    "screenshot": {
      "title": "YouTube capture surface with in-page Uoink button visible",
      "alt": "YouTube video page showing the in-page Uoink button",
      "src": "/screenshots/features/youtube-video-capture-clean.png",
    }
  },
  {
    "slug": "playlist-mode",
    "title": "Playlist queue extraction",
    "category": "Capture",
    "status": "shipped",
    "summary": "Batch extract up to 10 YouTube videos at once with partial-failure tolerance.",
    "keywords": [
      "uoink feature",
      "playlist mode",
      "playlist queue extraction",
      "extract",
      "youtube",
      "videos",
      "partial"
    ],
    "whatItDoes": "Batch capture video series without manual repetition. Playlist mode lets you queue up to ten video URLs at a time. The local helper processes the queue in the background, transcribing audio and extracting frames sequentially. If one video fails due to a network error, the helper skips it and continues the queue so your batch job finishes.",
    "gettingStarted": [
      "Open a YouTube playlist page.",
      "Click the Uoink extension icon to open the popup.",
      "Select the Playlist tab.",
      "Paste the playlist URL or check the auto-detected link.",
      "Click Uoink Playlist to start the batch download."
    ],
    "behindScenes": "The extension sends the playlist URL to the queue manager endpoint in the helper. The helper resolves the playlist into individual video URLs. It stores these in a SQLite queue table and processes them one by one. The helper uses isolated threads for each extraction task, ensuring that a crash in yt-dlp warns without blocking subsequent videos.",
    "mcpTools": [
      "uoink_playlist",
      "cancel_job",
      "get_job_status"
    ],
    "related": [
      "mobile-playlist-bridge",
      "in-page-button"
    ],
    "cta": "Queue up a playlist to capture a structured course or video sequence automatically.",
    "screenshot": {
      "title": "Extension popup showing single video and playlist tabs",
      "alt": "Extension popup showing single video and playlist tabs",
      "src": "/screenshots/playlist-mode/hero-1280x800.png",
    }
  },
  {
    "slug": "substack",
    "title": "Substack article extraction",
    "category": "Capture",
    "status": "in flight",
    "summary": "Extract clean markdown texts and metadata from Substack newsletters.",
    "description": "Substack support is in development. The plan is to save newsletter text and links as Markdown on your disk, without the menus and subscription prompts.",
    "keywords": [
      "uoink feature",
      "substack",
      "substack article extraction",
      "extract",
      "markdown",
      "newsletters"
    ],
    "whatItDoes": "Extract structured texts from Substack posts. Uoink strips ads, menus, and subscription prompts, saving clean markdown on disk. It preserves external links and layout. The files share the same format as your video corpus and save to your local library automatically.",
    "gettingStarted": [
      "Open a Substack article in your browser.",
      "Right-click the page background.",
      "Select Uoink this article from the context menu.",
      "Approve the domain allowlist prompt.",
      "Check your library for the clean markdown document."
    ],
    "behindScenes": "The local helper uses a standard extraction path to parse the Substack HTML content. It isolates the article body, filters out marketing widgets, and converts elements to clean markdown syntax. The helper indexes the text in your local database, making it available for local search. Everything runs on your machine.",
    "mcpTools": [
      "uoink_page"
    ],
    "mcpExample": "{\n  \"name\": \"uoink_page\",\n  \"arguments\": {\n    \"url\": \"https://example.substack.com/p/article-slug\"\n  }\n}",
    "related": [
      "universal-page-uoink",
      "local-first",
      "mcp-server"
    ],
    "cta": "Extract Substack posts as clean local markdown documents.",
    "screenshot": {
      "title": "Substack article source with clean markdown body",
      "alt": "Substack article source with clean markdown body",
      "src": "/screenshots/universal-page-uoink/hero-1280x800.png"
    }
  },
  {
    "slug": "reddit-threads",
    "title": "Reddit thread extraction",
    "category": "Capture",
    "status": "shipped",
    "summary": "Save structured text discussions from Reddit posts into your local library.",
    "keywords": [
      "uoink feature",
      "reddit",
      "reddit threads",
      "reddit thread extraction",
      "discussions",
      "markdown"
    ],
    "whatItDoes": "Save complete Reddit discussions as clean text files. Uoink parses comment hierarchies, removes layout elements, and writes a readable markdown document. It saves the discussion directly to your disk, making it searchable offline.",
    "gettingStarted": [
      "Open a Reddit thread.",
      "Capture it with Uoink.",
      "Search or read the saved thread in your library."
    ],
    "behindScenes": "The local helper parses the JSON representation of the Reddit page. It extracts the comments, resolves the nested relationships, and outputs the text using clean indentation. The helper indexes the thread contents in the local search database without external APIs.",
    "mcpTools": [
      "uoink_reddit_thread"
    ],
    "mcpExample": "{\n  \"name\": \"uoink_reddit_thread\",\n  \"arguments\": {\n    \"url\": \"https://www.reddit.com/r/subreddit/comments/id/slug/\"\n  }\n}",
    "related": [
      "universal-page-uoink",
      "local-first",
      "memory-search"
    ],
    "cta": "Convert noisy online threads into clean markdown files.",
    "screenshot": {
      "title": "Reddit discussion thread converted to clean markdown hierarchy",
      "alt": "Reddit discussion thread converted to clean markdown hierarchy",
      "src": "/screenshots/universal-page-uoink/hero-1280x800.png"
    }
  },
  {
    "slug": "memory-search",
    "title": "Local SQLite FTS5 search",
    "category": "Library",
    "status": "shipped",
    "summary": "Search and read sources saved in your local library.",
    "description": "Search your local library for a topic, speaker or phrase. Open a matching save or use clip search to find the exact moment in a video.",
    "keywords": [
      "uoink feature",
      "memory search",
      "local sqlite fts5 search",
      "search",
      "transcripts",
      "comments",
      "metadata"
    ],
    "whatItDoes": [
      "Find saved items through library search. Clip search goes inside videos to return timestamped, deep-linked excerpts, and evidence cards collect material your AI can quote and cite.",
      "Search no longer needs every word: it skips common words and ranks sources with every word and exact titles first. Choose Exact words when you need every word to match. Optional semantic search finds passages with similar meaning; turn it on in Settings, and it downloads its model once (about 330 MB) and runs on your computer.",
      "Saves keep the original publish date apart from the day you saved them, so published_from and published_to on the helper's /memory/search route find a source by when it came out.",
    ].join(" "),
    "gettingStarted": [
      "Open the Uoink desktop dashboard.",
      "Click the search bar at the top of the interface.",
      "Type your search query, such as a topic, speaker name, or tool.",
      "View the matching corpus cards with highlighted search snippets.",
      "Click any card to open the markdown file."
    ],
    "behindScenes": [
      "The stdio tools search_library, get_library_item, search_clips, and get_evidence_card expose saved source material to MCP clients.",
      "Keyword search runs on the local SQLite full-text index with BM25 ranking. Optional semantic search keeps an EmbeddingGemma vector index on your computer. search_library, search_uoinks, and search_clips take optional match and mode parameters, and each result cites a passage only when that passage contains the match.",
    ].join(" "),
    "mcpTools": [
      "search_library",
      "get_library_item",
      "search_clips",
      "get_evidence_card"
    ],
    "related": [
      "faceted-classification",
      "resurface-for-you",
      "mcp-server"
    ],
    "cta": "Search across your entire captured library instantly without cloud latency.",
    "screenshot": {
      "title": "Uoink dashboard showing the main library search bar",
      "alt": "Uoink dashboard showing the main library search bar",
      "src": "/screenshots/memory-search/hero-1280x800.png",
    }
  },
  {
    "slug": "faceted-classification",
    "title": "Facet and tag organization",
    "category": "Library",
    "status": "shipped",
    "summary": "Organize your video corpus using facets and tags you or your agent assign.",
    "keywords": [
      "uoink feature",
      "faceted classification",
      "facet and tag organization",
      "organize",
      "corpus",
      "automatically",
      "generated"
    ],
    "whatItDoes": "Filter saved sources using facets and tags assigned by you or your agent. New saves also land on a shelf, picked on your computer (see Shelves that fill themselves). The Librarian only proposes; applying is off by default and its quality gate has not passed.",
    "gettingStarted": [
      "Capture a source into your local library.",
      "Search the library for the source you need.",
      "Use assigned facets or tags to narrow the results."
    ],
    "behindScenes": "The HTTP registry’s classify_facets tool stores agent-assigned facets and tags. query_by_facets filters saved sources by those values; it does not move files or apply Librarian proposals.",
    "mcpTools": [
      "classify_facets",
      "query_by_facets",
      "get_facet_taxonomy"
    ],
    "related": [
      "shelves",
      "memory-search",
      "your-channel",
      "taste-anchors"
    ],
    "cta": "Search and filter the sources on your disk.",
    "screenshot": {
      "title": "Settings tab showing topic folder routing rules",
      "alt": "Settings tab showing topic folder routing rules",
      "src": "/screenshots/faceted-classification/hero-1280x800.png",
    }
  },
  {
    "slug": "your-channel",
    "title": "Your channel mode",
    "category": "Library",
    "status": "in flight",
    "summary": "Configure your own YouTube channel to analyze hook performance and audience patterns.",
    "keywords": [
      "uoink feature",
      "your channel",
      "your channel mode",
      "configure",
      "youtube",
      "channel",
      "analyze"
    ],
    "whatItDoes": "The HTTP registry tool analyze_self_channel aggregates your own saved videos. It can scope the read to a registered channel handle.",
    "gettingStarted": [
      "Open settings in the Uoink dashboard.",
      "Locate the Your Channel configuration section.",
      "Paste your YouTube channel handle or ID.",
      "Click Verify to connect and fetch public channel metadata.",
      "View your channel analytics dashboard to study your hook performance."
    ],
    "behindScenes": "The tool reads the existing corpus and returns hook and format evolution, monthly performance, and top performers.",
    "mcpTools": [
      "analyze_self_channel"
    ],
    "related": [
      "faceted-classification",
      "resurface-for-you",
      "taste-anchors"
    ],
    "cta": "Connect your own YouTube channel to analyze your performance trends.",
    "screenshot": {
      "title": "Settings showing Your Channel configuration field",
      "alt": "Settings showing Your Channel configuration field",
      "src": "/screenshots/your-channel/hero-1280x800.png",
    }
  },
  {
    "slug": "resurface-for-you",
    "title": "Resurface for you",
    "category": "Library",
    "status": "shipped",
    "summary": "Resurfacing shipped in 3.17.0 as the Rediscover shelf on the Library.",
    "description": "Uoink 3.17.0 added Rediscover to the Library. It uses your local history to bring back older saves, including items you haven't opened.",
    "keywords": [
      "uoink feature",
      "resurface for you",
      "discover",
      "forgotten",
      "insights",
      "library",
      "personalized"
    ],
    "whatItDoes": "Resurfacing is the Rediscover shelf above the Library list. Once you have 5 or more saves, it brings back up to four each day, such as one from about a week ago, one from about a month ago, one saved on this day in an earlier year, or one you never opened. To know what you never opened, Uoink notes when you last opened each item. That record stays in your local index and never leaves your computer.",
    "gettingStarted": [
      "Open the Library in the dashboard.",
      "Look at the Rediscover shelf above the list.",
      "Open a save to read it again.",
      "Turn Rediscover and Idea starters off with one switch in Settings."
    ],
    "behindScenes": "The shelf uses your save dates and the last-opened dates in your local index (migration 0034). It picks fresh each day, with no network and no AI calls.",
    "mcpTools": [],
    "related": [
      "rediscover",
      "idea-starters",
      "memory-search"
    ],
    "cta": "Open the Library and see what Rediscover brings back today.",
    "screenshot": {
      "title": "Rediscover",
      "alt": "The Rediscover shelf above the Library list shows up to four saves."
    }
  },
  {
    "slug": "engagement-memory",
    "title": "Engagement memory",
    "category": "Library",
    "status": "planned",
    "summary": "Track which videos you reference most to build a durable local knowledge base.",
    "keywords": [
      "uoink feature",
      "engagement memory",
      "videos",
      "reference",
      "durable",
      "knowledge"
    ],
    "whatItDoes": "Keep track of the research that you use. Uoink monitors when you copy a transcript, export a citation, or search for specific video files. It updates the database to rank your captures by utility. The helper uses these engagement signals to improve your local search results and highlight your most valuable research assets.",
    "gettingStarted": [
      "Use Uoink to copy transcripts and cite videos.",
      "Open the dashboard Activity tab to view your engagement log.",
      "Sort your library by Most referenced in the dashboard.",
      "View the videos that have driven your writing.",
      "Configure retention rules for tracking logs in settings."
    ],
    "behindScenes": "The desktop helper logs actions like clipboard copy events, citation exports, and search clicks into the SQLite database. It calculates a utility score for each video using a decay algorithm. This score influences local search ranking and resurfacing recommendations. Your activity data is stored in the local index file, maintaining privacy.",
    "mcpTools": [
      "analyze_comments",
      "find_mentions"
    ],
    "related": [
      "resurface-for-you",
      "memory-search",
      "taste-anchors"
    ],
    "cta": "Revisit the sources you reference in your local library.",
    "screenshot": {
      "title": "Activity tab showing engagement history and action logs",
      "alt": "Activity tab showing engagement history and action logs",
      "src": "/screenshots/engagement-memory/hero-1280x800.png",
    }
  },
  {
    "slug": "taste-anchors",
    "title": "Taste anchors calibration",
    "category": "Library",
    "status": "in flight",
    "summary": "Calibrate your local memory layer by selecting reference videos that define your research taste.",
    "keywords": [
      "uoink feature",
      "taste anchors",
      "taste anchors calibration",
      "calibrate",
      "memory",
      "selecting",
      "reference"
    ],
    "whatItDoes": "Calibrate your local memory layer. You select a set of reference videos that define your research interests or script style. The helper uses these taste anchors to guide search weights and highlight relevant patterns in new captures. It helps align recommendations with your creative style without sharing your personal preferences with external services.",
    "gettingStarted": [
      "Open a video card in the dashboard.",
      "Click the star icon to designate it as a Taste Anchor.",
      "Open your settings to review active Taste Anchors.",
      "Toggle anchors on or off depending on your current project.",
      "Observe how search highlights adapt to your selections."
    ],
    "behindScenes": "The helper stores Taste Anchor selections in a local configurations table. When calculating relevance for search queries and recommendations, it applies a multiplier to documents matching the topic nodes of your anchors. This calculation runs on your GPU or CPU, ensuring your taste profile stays private. No analytics tags or profiles are sent online.",
    "mcpTools": [
      "add_style_anchor",
      "list_style_anchors"
    ],
    "related": [
      "engagement-memory",
      "resurface-for-you",
      "faceted-classification"
    ],
    "cta": "Set your taste anchors to customize your local search weights.",
    "screenshot": {
      "title": "Writing Studio style anchor controls",
      "alt": "Writing Studio controls used for local voice calibration",
      "src": "/screenshots/style-anchors/hero-1280x800.png",
    }
  },
  {
    "slug": "build-workspace",
    "title": "Workspace assembly",
    "category": "Workspace",
    "status": "in flight",
    "summary": "Assemble a local markdown corpus from multiple video sources for a project workspace.",
    "keywords": [
      "uoink feature",
      "build workspace",
      "workspace assembly",
      "assemble",
      "markdown",
      "corpus",
      "multiple"
    ],
    "whatItDoes": "Build a workspace for your writing projects. You select multiple captures from your library and group them into a workspace folder. The helper compiles transcripts, comments, and citation anchors into one project corpus. This organizes your source material, making it easy to paste into Claude or open in Obsidian.",
    "gettingStarted": [
      "Open the Build Workspace tab in the dashboard.",
      "Select the video cards you want to include.",
      "Click Assemble Workspace to compile the sources.",
      "Name your workspace folder.",
      "Open the folder to view the compiled markdown corpus."
    ],
    "behindScenes": "The helper reads the selected document files from your local storage. It extracts the content blocks and references, merging them into a unified project file. The helper writes the compiled file to a project directory under your Uoink path, updating the SQLite index to track the relationship between source documents and the new workspace.",
    "mcpTools": [
      "assemble_workspace",
      "search_uoinks"
    ],
    "related": [
      "critique-corpus",
      "script-studio",
      "writing-studio"
    ],
    "cta": "Assemble your references into a clean workspace to start your next project.",
    "screenshot": {
      "title": "Build Workspace tab showing source selection columns",
      "alt": "Build Workspace tab showing source selection columns",
      "src": "/screenshots/build-workspace/hero-1280x800.png",
    }
  },
  {
    "slug": "critique-corpus",
    "title": "Corpus analysis critique",
    "category": "Workspace",
    "status": "in flight",
    "summary": "Run structured critiques on your draft against a local video and article corpus.",
    "keywords": [
      "uoink feature",
      "critique corpus",
      "corpus analysis critique",
      "structured",
      "critiques",
      "against",
      "article"
    ],
    "whatItDoes": "The HTTP registry tool critique_against_corpus supplies context for an agent to critique a draft and can save findings the agent supplies.",
    "gettingStarted": [
      "Navigate to the Critique tab in the dashboard.",
      "Paste your draft text into the editor.",
      "Select the reference corpus files from the list.",
      "Click Analyze Draft to run the critique.",
      "Review the highlighted corrections and source links."
    ],
    "behindScenes": "The calling agent performs the analysis. The local tool retrieves context and persists supplied findings.",
    "mcpTools": [
      "critique_against_corpus",
      "get_citation_map"
    ],
    "related": [
      "build-workspace",
      "evidence-panel",
      "script-studio"
    ],
    "cta": "Compare your draft against your corpus to verify your facts before publishing.",
    "screenshot": {
      "title": "Critique tab showing draft upload field and corpus selector",
      "alt": "Critique tab showing draft upload field and corpus selector",
      "src": "/screenshots/critique-corpus/hero-1280x800.png",
    }
  },
  {
    "slug": "script-studio",
    "title": "Script studio workspace",
    "category": "Workspace",
    "status": "in flight",
    "summary": "Generate, revise, and outline video scripts grounded in your local markdown corpus.",
    "keywords": [
      "uoink feature",
      "script studio",
      "script studio workspace",
      "generate",
      "revise",
      "outline",
      "scripts"
    ],
    "whatItDoes": "Draft scripts backed by your research files. Script Studio helps you outline and write video scripts using your captured library. It pulls outlines, quotes, and formatting templates from your saved corpus files, inserting citation anchors. You write with the support of your reference database, avoiding generic scripts.",
    "gettingStarted": [
      "Open the Script Studio tab in the dashboard.",
      "Select the source files from the sidebar.",
      "Choose a template or paste an outline.",
      "Click Generate Script Draft.",
      "Review the script and the cited source quotes."
    ],
    "behindScenes": "The helper loads the selected corpus files and outline templates. It formats the prompt with the reference text and calls the model via the API. The model generates the script draft, linking quotes to specific source segments. The helper saves the draft to your workspace folder and updates the local project index.",
    "mcpTools": [
      "generate_script",
      "get_uoink_corpus"
    ],
    "related": [
      "build-workspace",
      "writing-studio",
      "style-anchors"
    ],
    "cta": "Open Script Studio to draft scripts directly connected to your research files.",
    "screenshot": {
      "title": "Script Studio showing script editor and source panel",
      "alt": "Script Studio showing script editor and source panel",
      "src": "/screenshots/script-studio/hero-1280x800.png",
    }
  },
  {
    "slug": "writing-studio",
    "title": "Writing studio tool",
    "category": "Workspace",
    "status": "in flight",
    "summary": "Generate tweets, threads, and blog posts grounded in your captured video corpus.",
    "keywords": [
      "uoink feature",
      "writing studio",
      "writing studio tool",
      "generate",
      "tweets",
      "threads",
      "grounded"
    ],
    "whatItDoes": "Turn captured videos into short-form writing. The Writing Studio generates tweets, threads, and blog articles directly from your saved files. It references the source transcript to keep your summaries factual. Every draft includes a citation referencing the creator and the source link, helping you credit authors when sharing.",
    "gettingStarted": [
      "Open the Writing Studio tab in your dashboard.",
      "Select a video from your library to use as the source.",
      "Choose your output mode: Tweet, Thread, or Blog.",
      "Select your style mode and anchors.",
      "Click Generate to write the draft."
    ],
    "behindScenes": "The helper formats a request with the source corpus text and sends it to the model. It directs the model to extract key ideas and write the draft. When writing checks are enabled, the helper scans the output and returns canned-phrase warnings in the UI before you copy.",
    "mcpTools": [
      "write_tweet",
      "write_blog"
    ],
    "related": [
      "script-studio",
      "style-anchors",
      "byo-anthropic-key"
    ],
    "cta": "Use the Writing Studio to summarize videos and podcasts for your social feed.",
    "screenshot": {
      "title": "Writing Studio tab showing layout and options",
      "alt": "Writing Studio tab showing layout and options",
      "src": "/screenshots/writing-studio/hero-1280x800.png",
    }
  },
  {
    "slug": "style-anchors",
    "title": "Style anchor management",
    "category": "Workspace",
    "status": "in flight",
    "summary": "Import and manage style anchors from Substack or text to guide AI voice tone.",
    "keywords": [
      "uoink feature",
      "style anchors",
      "style anchor management",
      "import",
      "manage",
      "anchors",
      "substack"
    ],
    "whatItDoes": "Train the helper on your voice. You add and manage up to ten style anchors using Substack URLs or raw text files. The helper analyzes these references to guide the tone of your generated scripts and posts. This keeps your output matching your personal writing style, avoiding generic AI marketing phrasing.",
    "gettingStarted": [
      "Open the Writing tab and look for the Style Anchors section.",
      "Click Add Anchor to open the form.",
      "Paste a Substack URL or type a text sample.",
      "View the extracted prose preview and click Save.",
      "Toggle active status for your anchors before generating a draft."
    ],
    "behindScenes": "When you provide a Substack URL, the helper fetches the page content using the local crawler. It strips HTML to extract your prose style and saves it locally. When generating drafts, the helper includes these style anchors in the prompt, directing the model to analyze and match your writing patterns.",
    "mcpTools": [
      "add_style_anchor",
      "list_style_anchors",
      "remove_style_anchor"
    ],
    "related": [
      "writing-studio",
      "taste-anchors",
      "byo-anthropic-key"
    ],
    "cta": "Add your style anchors to ensure your AI assistant matches your tone.",
    "screenshot": {
      "title": "Settings panel showing style anchors management list",
      "alt": "Settings panel showing style anchors management list",
      "src": "/screenshots/style-anchors/hero-1280x800.png",
    }
  },
  {
    "slug": "claim-extraction",
    "title": "Claim extraction tool",
    "category": "Verification",
    "status": "in flight",
    "summary": "Extract factual claims from transcripts to audit evidence and source references.",
    "keywords": [
      "uoink feature",
      "claim extraction",
      "claim extraction tool",
      "extract",
      "factual",
      "claims",
      "transcripts"
    ],
    "whatItDoes": "The calling agent identifies claims in saved source material. The HTTP registry tool extract_claims validates and stores supplied claims; it does not decide whether they are true.",
    "gettingStarted": [
      "Open a video in the Uoink dashboard.",
      "Navigate to the Claims tab.",
      "Click Extract Claims to analyze the transcript.",
      "Review the list of isolated assertions and metrics.",
      "Click any claim timestamp to play the video segment."
    ],
    "behindScenes": "The verify_claim tool records supporting or conflicting evidence. The user decides what the evidence establishes.",
    "mcpTools": [
      "extract_claims",
      "verify_claim",
      "list_claims"
    ],
    "related": [
      "evidence-panel",
      "critique-corpus",
      "faceted-classification"
    ],
    "cta": "Extract claims from your video library to verify source facts.",
    "screenshot": {
      "title": "Card view showing Claims tab layout",
      "alt": "Card view showing Claims tab layout",
      "src": "/screenshots/claim-extraction/hero-1280x800.png",
    }
  },
  {
    "slug": "evidence-panel",
    "title": "Evidence and citation panel",
    "category": "Verification",
    "status": "in flight",
    "summary": "View supporting evidence and source citations for claims in your corpus.",
    "keywords": [
      "uoink feature",
      "evidence panel",
      "evidence and citation panel",
      "supporting",
      "evidence",
      "source",
      "citations"
    ],
    "whatItDoes": "Trace claims back to their source material. The evidence panel displays the transcripts, comments, and screenshot frames that back up each claim. It helps you verify assertions by linking them to specific timestamps and media files. This keeps your research grounded, making it easy to cite original sources.",
    "gettingStarted": [
      "Open the Evidence panel in your workspace.",
      "Select a claim from the project list.",
      "View the supporting transcript segments and screenshots.",
      "Click the link to open the source video at that moment.",
      "Export the citation to your notes or editor."
    ],
    "behindScenes": "The helper uses the SQLite database to query matches between claims and source transcript segments. It maps the results to media timestamps and writes the output as citation anchors. The dashboard reads these anchors to display the source context and media frames, ensuring that references remain verifiable.",
    "mcpTools": [
      "get_citation_map",
      "get_uoink_corpus"
    ],
    "related": [
      "claim-extraction",
      "critique-corpus",
      "mcp-server"
    ],
    "cta": "Use the evidence panel to review the references supporting your notes.",
    "screenshot": {
      "title": "Workspace view showing Evidence panel sidebar",
      "alt": "Workspace view showing Evidence panel sidebar",
      "src": "/screenshots/evidence-panel/hero-1280x800.png",
    }
  },
  {
    "slug": "mcp-server",
    "title": "Model Context Protocol server",
    "category": "Distribution",
    "status": "shipped",
    "summary": `Every Uoink tool is available to your AI: ${MCP_STDIO_TOOL_COUNT} tools over stdio and ${MCP_TOOL_COUNT} in the local HTTP registry for capture, search, citations, and writing.`,
    "keywords": [
      "uoink feature",
      "mcp server",
      "model context protocol server",
      "server",
      "claude",
      "cursor",
      "capture"
    ],
    "whatItDoes": "Give your AI tools access to video data. The local helper runs an MCP server that exposes the local corpus to your AI clients. Your agent can capture videos, query your library, analyze comments, and pull citations without clipboard steps. The server runs on localhost, keeping your research database private.",
    "gettingStarted": [
      "Install the Uoink helper on your machine.",
      "Open the setup page to get the command path.",
      "Add the server to your AI client configuration.",
      "Start the client and verify the connection.",
      "Ask the agent to capture a video to test the setup."
    ],
    "behindScenes": "Stdio runs the bundled Python against uoink_mcp.py. The separate HTTP JSON-RPC registry is at http://127.0.0.1:5179/mcp/v1 and uses X-Uoink-Token from the local install. HTTP and stdio advertise the same flattened tool schemas; the server still checks the exact schema for every call. Claude Desktop, Claude Code, and Cursor are the tested clients.",
    "mcpTools": [
      "uoink_video",
      "search_uoinks",
      "get_uoink_corpus"
    ],
    "mcpExample": "{\n  \"name\": \"uoink_video\",\n  \"arguments\": {\n    \"url\": \"https://www.youtube.com/watch?v=dQw4w9WgXcQ\"\n  }\n}",
    "related": [
      "claude-desktop-integration",
      "cursor-integration",
      "local-first"
    ],
    "cta": "Connect Uoink to your AI clients to enable video and transcript tools.",
    "screenshot": {
      "title": "Setup page displaying generated MCP command",
      "alt": "Setup page displaying generated MCP command",
      "src": "/screenshots/mcp-server/hero-1280x800.png",
    }
  },
  {
    "slug": "claude-desktop-integration",
    "title": "Claude Desktop MCP integration",
    "category": "Distribution",
    "status": "shipped",
    "summary": "Connect Uoink to Claude Desktop to let Claude capture and search video files.",
    "keywords": [
      "uoink feature",
      "claude desktop integration",
      "claude desktop mcp integration",
      "connect",
      "claude",
      "desktop",
      "capture"
    ],
    "whatItDoes": "Connect Uoink to Claude Desktop. By adding the helper command to your configuration file, you give Claude tools to capture videos and query your local library. Claude can pull transcripts, read comment clusters, and cite timestamps directly in your chat sessions. The connection runs locally on your computer.",
    "gettingStarted": [
      "Install Uoink on Windows 10/11.",
      "Open the .mcpb bundle from the latest GitHub release for one-click Claude Desktop setup.",
      "For manual setup, copy the generated config from the extension’s Settings page, or replace %LOCALAPPDATA% in both example paths with your full local app-data directory; Claude Desktop needs absolute paths.",
      "Restart Claude Desktop and ask it to search your library."
    ],
    "behindScenes": "Claude Desktop starts the helper as a background process using the command path in your configuration. It establishes communication via stdio JSON-RPC. When you prompt Claude about a video, the model calls the uoink_video tool, and the helper executes the task locally, returning the text directly to the active chat.",
    "mcpTools": [
      "uoink_video",
      "classify_hook",
      "search_clips"
    ],
    "mcpExample": "{\n  \"mcpServers\": {\n    \"uoink\": {\n      \"command\": \"%LOCALAPPDATA%\\\\Uoink\\\\python\\\\python.exe\",\n      \"args\": [\n        \"%LOCALAPPDATA%\\\\Uoink\\\\uoink_mcp.py\"\n      ]\n    }\n  }\n}",
    "related": [
      "mcp-server",
      "cursor-integration",
      "local-first"
    ],
    "cta": "Connect Claude Desktop to your local helper to query transcripts directly.",
    "screenshot": {
      "title": "VS Code showing claude_desktop_config.json",
      "alt": "VS Code showing claude_desktop_config.json",
      "src": "/screenshots/claude-desktop-integration/hero-1280x800.png",
    }
  },
  {
    "slug": "cursor-integration",
    "title": "Cursor MCP integration",
    "category": "Distribution",
    "status": "shipped",
    "summary": "Add Uoink to Cursor to search and reference your video corpus inside your editor.",
    "keywords": [
      "uoink feature",
      "cursor integration",
      "cursor mcp integration",
      "cursor",
      "search",
      "reference",
      "corpus"
    ],
    "whatItDoes": "Bring your video corpus into Cursor. Register the helper as an MCP server to reference transcripts and documentation directly in your editor. You can prompt Cursor to write code matching a video walkthrough, citing sources as you write. Everything runs on your machine, protecting your workspace.",
    "gettingStarted": [
      "Open Settings in Cursor.",
      "Navigate to features and select MCP.",
      "Click Add New MCP Server.",
      "Paste the Uoink command, args, and env from the stdio config, using absolute paths.",
      "Set UOINK_MCP_TOOLSET=core in the server env to use the 36-tool core set under Cursor's reported 40-tool cap.",
      "Ask Cursor's chat panel to search your library."
    ],
    "behindScenes": "Cursor runs the bundled Python against uoink_mcp.py as a stdio subprocess. Tools such as search_library and get_library_item let the client search and read saved source material.",
    "mcpTools": [
      "search_uoinks",
      "search_library",
      "get_uoink_corpus"
    ],
    "mcpExample": "{\n  \"name\": \"search_uoinks\",\n  \"arguments\": {\n    \"query\": \"Model Context Protocol\"\n  }\n}",
    "related": [
      "mcp-server",
      "claude-desktop-integration",
      "local-first"
    ],
    "cta": "Configure Cursor to query your transcript corpus directly from the editor.",
    "screenshot": {
      "title": "Cursor settings panel showing MCP server list",
      "alt": "Cursor settings panel showing MCP server list",
      "src": "/screenshots/cursor-integration/hero-1280x800.png",
    }
  },
  {
    "slug": "byo-anthropic-key",
    "title": "Bring your own API key",
    "category": "Identity",
    "status": "shipped",
    "summary": "Use your own Anthropic API key to run Hook Type and Comment Intelligence passes.",
    "keywords": [
      "uoink feature",
      "byo anthropic key",
      "bring your own api key",
      "anthropic",
      "comment",
      "intelligence",
      "passes"
    ],
    "whatItDoes": "Optional AI features use your own Anthropic key. Entity extraction is opt-in and off by default. Since 3.9.0, the model-usage meter shows real usage when you add your key.",
    "gettingStarted": [
      "Open your Anthropic developer console.",
      "Generate a new API key.",
      "Open the Uoink dashboard settings.",
      "Paste your API key into the field.",
      "Click Save to store the key in the OS vault."
    ],
    "behindScenes": "The helper uses the python keyring library to store your API key in the OS vault. On Windows, it calls the Credential Manager APIs. When running an AI analysis, the helper retrieves the key, calls the Anthropic endpoint directly, and writes the output. The key never touches Uoink servers.",
    "mcpTools": [
      "classify_hook",
      "analyze_comments",
      "write_blog"
    ],
    "related": [
      "local-first",
      "no-cloud",
      "writing-studio"
    ],
    "cta": "Add your API key to activate local hook and comment analysis.",
    "screenshot": {
      "title": "Settings showing API Key configuration section",
      "alt": "Settings showing API Key configuration section",
      "src": "/screenshots/byo-anthropic-key/hero-1280x800.png",
    }
  },
  {
    "slug": "local-first",
    "title": "Local-first architecture",
    "category": "Identity",
    "status": "shipped",
    "summary": "Save transcripts, comments, and databases to your local drive for private research.",
    "keywords": [
      "uoink feature",
      "local first",
      "local-first architecture",
      "transcripts",
      "comments",
      "databases",
      "private"
    ],
    "whatItDoes": "Your research belongs on your machine. Uoink uses a local-first architecture where transcripts, databases, and configuration files live on your computer. The helper runs on localhost, and your files write to your local drive. You can browse, edit, and back up your library without depending on external web platforms.",
    "gettingStarted": [
      "Install the desktop helper.",
      "Open the dashboard and check the library path.",
      "Open File Explorer to see your corpus folders.",
      "Open any markdown file in your text editor.",
      "Backup your library by copying the folder."
    ],
    "behindScenes": "The desktop helper runs an internal server that reads and writes files on your storage drive. It logs transactions in a local SQLite file. The browser extension speaks to this helper via a loopback port. The library stays on your disk. Source requests, background polling, thumbnails, model downloads and dependency telemetry can still contact outside services; AI features and connected clients can share content.",
    "mcpTools": [
      "get_uoink_health",
      "search_uoinks"
    ],
    "related": [
      "no-cloud",
      "byo-anthropic-key",
      "memory-search"
    ],
    "cta": "Install the helper and start building a private local library.",
    "screenshot": {
      "title": "Settings panel showing default library folder path",
      "alt": "Settings panel showing default library folder path",
      "src": "/screenshots/local-first/hero-1280x800.png",
    }
  },
  {
    "slug": "no-cloud",
    "title": "No cloud database",
    "category": "Identity",
    "status": "shipped",
    "summary": "Keep your video corpus and research in local files and a local index without a Uoink-hosted database.",
    "keywords": [
      "uoink feature",
      "no cloud",
      "no cloud database",
      "corpus",
      "research",
      "private",
      "databases"
    ],
    "whatItDoes": [
      "No Uoink cloud database. The helper stores captured transcripts and files on your computer without an account or hosted corpus. Source requests, background polling, model downloads and dependency telemetry still use the network. AI features, connected clients, exports and mirrors can share saved content.",
      "Anonymous usage counts are off by default. If you turn them on in Settings, the helper sends one daily report of counts with a random install ID, never content, URLs, titles, file paths or search text.",
    ].join(" "),
    "gettingStarted": [
      "Download the helper without creating an account.",
      "Open the dashboard to see your local files.",
      "Check your network settings to verify loopback connections.",
      "Turn off your internet connection.",
      "Run a search across your library to test the offline index."
    ],
    "behindScenes": "The helper binds to port 5179 on the loopback interface, meaning it only accepts requests from your own machine. It stores all indexed text in a local SQLite database file. Optional mirrors create additional local copies; sync software watching those folders can upload them.",
    "mcpTools": [
      "get_uoink_health"
    ],
    "related": [
      "local-first",
      "byo-anthropic-key",
      "memory-search"
    ],
    "cta": "Store your transcripts and search databases offline without cloud accounts.",
    "screenshot": {
      "title": "Uoink dashboard Library tab showing offline cards",
      "alt": "Uoink dashboard Library tab showing offline cards",
      "src": "/screenshots/no-cloud/hero-1280x800.png",
    }
  }
];

export const featureBySlug = new Map(features.map((feature) => [feature.slug, feature]));

export function getRelatedFeatures(feature: Feature): Feature[] {
  return feature.related
    .map((slug) => featureBySlug.get(slug))
    .filter((item): item is Feature => Boolean(item));
}

export function featuresByCategory(category: FeatureCategory): Feature[] {
  return features.filter((feature) => feature.category === category);
}
