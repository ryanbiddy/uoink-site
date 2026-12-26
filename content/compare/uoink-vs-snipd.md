---
title: "Snipd vs Uoink for Podcast Transcripts"
slug: "snipd"
description: "Snipd lets you save clips as you listen on your phone. Uoink keeps podcast transcripts on disk alongside YouTube videos, X posts and Reddit threads."
date: 2026-11-04
---

# Uoink vs Snipd

Pick Snipd if you listen to podcasts on your phone and want a player that saves a moment when you tap your headphones, shows the transcript as you listen and sends your snips to Notion, Obsidian or Readwise. Pick Uoink if you are on Windows or an Apple Silicon Mac (preview) and want podcast transcripts saved as files on your own disk, next to your YouTube videos, X posts and Reddit threads. Claude, Cursor and Codex can connect to either one.

These are different kinds of tools, and you could use both. Snipd is where you listen. Uoink does not play podcasts. It follows a show's RSS feed, transcribes up to 25 recent episodes and then new ones on your computer once you turn on standing capture for that show, and adds them to one library that your AI searches through a local MCP server.

## Pick Snipd if

- You want a podcast player. The free plan includes "Unlimited listening to all podcasts." [2]
- You listen on the go. Snipd has an iPhone app and an Android app, with CarPlay, Android Auto and Apple Watch support. [2][4][5]
- You want to save a moment by tapping your headphones, with the audio, transcript and summary in one snip. [1]
- You want your AI to search what was said across all public podcasts, including episodes you never saved. Snipd’s MCP server does that. [7]
- You want to read along with transcripts that identify speakers, plus chapters and episode summaries. [1][2]
- You want snips sent to Readwise, Notion, Obsidian or Glasp, or exported as Markdown files. [2][3]
- You want to chat with an episode, or import your own audio files and YouTube videos (Premium). [2][3]

## Pick Uoink if

- You want each episode's transcript made on your own computer and kept as a file, with the audio stored locally too.
- You want podcasts, YouTube videos, X posts, Reddit threads and web articles in one searchable library.
- You want Claude, Cursor or Codex to read full transcripts and cite the timestamp with no subscription or credits, through an MCP server on your own computer.
- You want podcast feeds and YouTube channels watched in the background, with automatic capture turned on for the ones you choose.
- You want it free and open source (MIT), with no account.
- You use Windows 10 or 11, or an Apple Silicon Mac with macOS 15 or later (preview).

## Feature comparison

| Feature | Uoink | Snipd |
|---|---|---|
| What it is | A desktop app that keeps a local library of the podcasts, videos and posts you study, for your AI to search and cite | "The Podcast App for Knowledge Seekers" [1] |
| Listening | Not a podcast player | A full player, with auto downloads and smart downloads [2] |
| Platforms | Windows 10/11, a Mac preview for Apple Silicon (macOS 15 or later), and headless Linux for agents | iPhone and Android apps, with CarPlay, Android Auto and Apple Watch [2][4][5] |
| How podcasts get in | Paste an Apple Podcasts episode link, or follow a show's RSS or Atom feed. Once you turn on standing capture for that show, up to 25 recent episodes and then new ones are downloaded and transcribed on your computer | Listen in the app. Snipd processes "the most popular shows" itself, and Premium adds 900 minutes a month of AI processing for other episodes [2] |
| Transcripts | Saved as files and added to the searchable library | "Read along and search full episode transcripts with speaker identification," [3] and export a full transcript [8]. The free plan covers AI features for 2 episodes a week [2] |
| Highlights | Not a feature | Snips by tapping your headphones, each with audio, transcript and summary [1] |
| Other sources | YouTube, X posts and videos, web articles, Reddit threads | Your own audio files and YouTube videos, on Premium [2][3] |
| AI assistant access | Local MCP server with 100 tools over stdio, a CLI and an OpenAPI bridge. ChatGPT desktop connects with the 42 core tools. | An MCP server at mcp.snipd.com for Claude, ChatGPT, Codex, Cursor and others. It lists your snips and shows, and searches what was said across all public podcasts. Finding a show or episode by name is free. Transcript searches and summaries use AI credits, and full transcripts need Premium and credits [7]. Also chat inside the app (Premium) [2] |
| Export | The files are already on your disk; cited range export, with chapters and speaker labels when the item has them | Snips sync to Readwise, Notion, Obsidian and Glasp, or export as Markdown for Obsidian, Bear and Logseq [2][3]. Full transcripts export too [8] |
| Price | Free, open source (MIT) | Free plan. Snipd lists Premium at $6.99 a month with a one-week free trial [2]. App stores list other prices, so check yours [4] |

## Privacy and where your data lives

**Uoink.** Captures and indexes stay on your disk, and podcast audio and transcripts stay in Uoink's local data folder. There is no account and no Uoink-hosted copy of your library. Capturing a source contacts that source's site, and enabled podcast feeds are polled while the helper runs. Optional AI features, and connected agents you allow to use them, can send relevant library text to Anthropic with your own key. Anonymous usage counts are off by default; if you turn them on, Uoink sends daily counts and never content, URLs, titles or search text. Some things still reach the network: model downloads from Hugging Face, release checks with GitHub, and telemetry from one model dependency (pyannote-audio), which you can turn off with an environment variable. The full list is in Uoink's disclosures. [U1][U2]

**Snipd.** Snipd's privacy notice says it collects data such as "search queries, questions, listening behaviour" and content you "create, upload or save, such as snips, notes, questions, conversations." It lists Google Cloud and Amazon Web Services among the providers that host and store data, with Google Cloud processing in the United States. "If you do not want to provide personal user data you can use the anonymous sign up," which covers the Free service. [6]

## Price

- **Uoink:** free and MIT-licensed. Optional AI features use your own Anthropic key, and optional paid discovery uses your own ScrapeCreators key, so those costs bill to your own accounts. [U1][U2]
- **Snipd:** the Free plan has unlimited listening and core features, with AI features for 2 episodes a week. Snipd lists Premium at $6.99 a month with a one-week free trial. It adds unlimited AI features on processed episodes, chat, imports, custom prompts and 900 minutes a month of AI processing. Snipd notes that prices may vary by country, and app stores list other prices. [2][4]

## Uoink's honest limits

- **Windows 10 and 11, plus a Mac preview for Apple Silicon (macOS 15 or later).** Intel Macs are not supported, and there’s no native mobile app. Snipd lives on your phone, in your car and on your watch.
- **Reading while you travel.** Pair your phone over Tailscale to read or copy a line. To save a passage in the browser, choose **Remember this phone**, then **Keep text offline**. To pin a moment, open Uoink on your computer. [U3]
- **Not a player.** You listen somewhere else. Uoink has no headphone snips, no playback queue and no smart downloads.
- **Podcasts need a feed or an Apple Podcasts link.** A show with no public feed doesn’t work. Following a show lists its episodes. The audio and transcripts start when you turn on standing capture for it. A single Apple Podcasts episode link works if the episode is among the show’s latest 200.
- **Transcription takes your computer's time.** Episodes are transcribed locally instead of on a server, so a long backlog takes a while.
- **Rougher install.** The Windows installer is unsigned, so [check its SHA-256](/install#windows-checksum) before you open it. If it matches and Windows SmartScreen warns you, choose More info, then Run anyway. If it doesn’t match, or Windows shows a different warning, stop. The matching Chrome button comes with the desktop app. You load it once in Developer mode.
- **Agents must run on the same computer.** An agent has to be able to run Uoink on the computer that holds the library. Choose Connect beside ChatGPT desktop in setup. ChatGPT Classic and browser chats use copy and paste.
- **A side project.** Uoink is a personal side project by one maker, Ryan Biddy.

## Sources

Competitor pages were opened and read again on 2026-12-25.

1. Snipd home page: https://www.snipd.com/ (seen 2026-12-25)
2. Snipd pricing and plan comparison: https://www.snipd.com/pricing (seen 2026-12-25)
3. Snipd features: https://www.snipd.com/all-features (seen 2026-12-25)
4. Snipd on the App Store: https://apps.apple.com/us/app/id1557206126 (seen 2026-12-25)
5. Snipd on Google Play: https://play.google.com/store/apps/details?id=ai.topicfinder.podcastdiscovery (seen 2026-12-25)
6. Snipd privacy notice, applicable as of October 8, 2026: https://www.snipd.com/privacy-policy (seen 2026-12-25)
7. Snipd MCP: https://www.snipd.com/mcp (seen 2026-12-25)
8. Snipd, features shipped in 2026 and 2025: https://www.snipd.com/blog/some-of-the-things-weve-shipped-in-2026-and-2025 (seen 2026-12-25)

Uoink facts:

- U1. Uoink product summary https://uoink.app/llms.txt
- U2. Uoink setup and data disclosures https://uoink.app/llms-full.txt
- U3. Uoink’s guide to pairing and reading on another device https://uoink.app/features/connected-library
