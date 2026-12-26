# Best YouTube MCP servers, compared

A YouTube MCP server lets an AI assistant such as Claude, ChatGPT, Cursor or Codex read YouTube for you. Three of the ten below do one job, which is fetching a video's transcript. The others also search YouTube, read channel numbers, download the file or keep what they fetch.

This page is published by Uoink, which is one of the ten servers below. So it is sorted by the job you need done, with no ranking, and every claim about another project links to the page it came from. All of those pages were opened and read on December 7, 2026.

## The short answer

- **One video, right now, nothing to sign up for.** Use [mcp-youtube-transcript](https://github.com/jkawamoto/mcp-youtube-transcript) or [mcp-server-youtube-transcript](https://github.com/kimtaeyoon83/mcp-server-youtube-transcript). Each is one config entry.
- **Nothing to install at all.** Use a hosted server, [TranscriptAPI](https://transcriptapi.com), [youtube-transcript.ai](https://youtube-transcript.ai/mcp) or [TubeAlfred](https://github.com/tubealfred/youtube-mcp). You sign in and get a small free allowance.
- **Search YouTube, channels and playlists.** Use [youtube-mcp-server](https://github.com/ZubeidHendricks/youtube-mcp-server) with your own YouTube Data API key.
- **Channel numbers, trending and comments.** Use [kirbah/mcp-youtube](https://github.com/kirbah/mcp-youtube) with your own YouTube Data API key, or TubeAlfred or youtube-transcript.ai with no YouTube key.
- **Download the video or audio.** Use [yt-dlp-mcp](https://github.com/kevinwatt/yt-dlp-mcp).
- **Keep every transcript and search all of them later.** Use [Uoink](https://uoink.app), or [uoink-lite](https://github.com/ryanbiddy/uoink-lite) if you want that in one line of config.

## What the AI assistants recommend

On December 7, 2026 the question "What is the best MCP server for YouTube transcripts?" went to ChatGPT, Claude, Gemini, Grok and Perplexity through their APIs with web search on. Eight answers came back. This was Uoink's own test, and the replies are not published here.

- **mcp-youtube-transcript** (jkawamoto) was named in 7 of the 8 answers
- **TranscriptAPI** in 6
- **mcp-server-youtube-transcript** (kimtaeyoon83) in 5
- **youtube-transcript.ai** in 5
- **mcp-youtube** (anaisbetts) in 4
- **TubeAlfred** in 4
- **youtube-mcp-server** (ZubeidHendricks) in 1
- **Uoink** in 0

That is the reason those names are on this page. It is a small sample, and answers through an API can differ from the phone and web apps.

## The ten servers side by side

| Server | Runs | Needs | Transcripts | Beyond transcripts | Keeps what it fetches | Price |
|---|---|---|---|---|---|---|
| mcp-youtube-transcript | Your computer | uv | Yes, plain or timed | Video info, language list | Not described | Free, MIT |
| mcp-server-youtube-transcript | Your computer | Node.js | Yes, optional timestamps | Sponsor filtering, optional video analysis | Not described | Free, MIT |
| mcp-youtube | Your computer | yt-dlp, installed first | Yes, from subtitles | Not described | Not described | Free, MIT |
| yt-dlp-mcp | Your computer | Node.js and yt-dlp | Yes | Search, video and audio download, metadata, comments | Downloads go to a folder. No search over them is described. | Free, MIT |
| youtube-mcp-server | Your computer | Node.js and a YouTube Data API key | Yes | Video and channel search, channel and playlist lookups | Not described | Free, MIT |
| kirbah/mcp-youtube | Your computer | Node.js 22 or higher. An API key for everything past transcripts. | Yes, with no key. Key segments by default, full text on request. | Search, channel statistics, trending, comments | Optional MongoDB cache | Free, MIT |
| TranscriptAPI | Hosted | An account | Yes | YouTube search, channel and playlist listings | Not described | 100 free credits, then from $5 a month |
| youtube-transcript.ai | Hosted | A Google sign-in or a key | Yes, single, batch or by section | YouTube search, comments, channel listings, and search inside its own index of spoken sentences | Its own index. Not your library. | 10 free requests a day, then from $120 a year |
| TubeAlfred | Hosted, or a local bridge | An account | Yes, with timestamps | Comments, channels, search, trending | Not described | 50 free credits a month, then from $15 a month |
| Uoink | Your computer | The desktop app | Yes, and Whisper when a video has no captions | Podcasts, X posts, Reddit threads, web articles | Yes. One library on your disk that your AI can search. | Free, MIT |

"Not described" means the project's own page does not say it. It does not mean the project cannot do it.

## One video, right now

**mcp-youtube-transcript** by jkawamoto is the one the assistants name most. It has four tools, `get_transcript`, `get_timed_transcript`, `get_available_languages` and `get_video_info`. It runs through `uvx`, so you need uv installed. Transcripts over 50,000 characters come back in pages, which keeps a three hour video from flooding your AI's context. It supports proxies for when YouTube rate limits you. 508 stars on GitHub, MIT license, last updated December 5, 2026.

**mcp-server-youtube-transcript** by kimtaeyoon83 runs through `npx`, so you need Node.js. Its `get_transcript` tool strips sponsor reads and promotions by default, using the video's chapter markers. An optional second tool, `analyze_video`, describes what is shown on screen through TwelveLabs with your own key. It needs a direct link to a video file. A YouTube watch link does not work. 611 stars, MIT license.

**mcp-youtube** by anaisbetts downloads subtitles with yt-dlp, which you install first with Homebrew or WinGet. Its README is three short paragraphs. If you already use yt-dlp, this is the least new software. 555 stars, MIT license, last updated in August 2026.

Pick one of these three if you ask about a video once and move on. None of them describes saving the transcript, so the next question about the same video fetches it again.

## Nothing to install

**TranscriptAPI** is a hosted server at one URL. Claude and ChatGPT connect with a sign-in. Its tools cover transcripts, YouTube search, channel listings and playlists. A new account gets 100 free credits with no card, and one transcript costs one credit. After that it is $5 a month for 1,000 credits.

**youtube-transcript.ai** is hosted too, with 16 tools. It also searches YouTube, reads comments and lists channel videos. The unusual part is a search across its own index of about 100 million spoken sentences from more than 425,000 videos, so your AI can find who said a phrase without knowing the video first. The free plan is 10 requests a day. Paid plans start at $120 a year for 1,000 requests a day.

**TubeAlfred** has 34 read-only tools for transcripts, comments and replies, channels, search and trending. It needs no YouTube API key. Use the hosted server with a sign-in, or run its npm bridge on your computer with a TubeAlfred key. Free accounts start with 50 credits that reset each month, and paid plans start at $15 a month for 5,000. Fetching comments can spend more than one credit.

Pick a hosted server if you cannot install software on the machine, or if you use an AI app in the browser that takes a server URL. The cost is an account, a meter and your requests going through someone else's service.

## Search YouTube and read channel numbers

**youtube-mcp-server** by ZubeidHendricks wraps the official YouTube Data API in 10 tools for video and channel search, channel and playlist lookups and transcripts. You bring a YouTube Data API key, up to three, and it falls back when a key runs out of quota. It runs through `npx`, so you need Node.js. 618 stars, MIT license.

**kirbah/mcp-youtube** has nine tools and trims YouTube's responses down so they use fewer tokens. Transcripts work with no key, and come back as key segments unless you ask for full text. Search, channel statistics, trending videos and comments need a YouTube Data API key. It needs Node.js 22 or higher, and an optional MongoDB cache saves API quota on repeat requests.

Pick one of these if the question is about YouTube itself, such as which videos a channel posted or how they performed, more than what was said in one video.

## Download the video or audio

**yt-dlp-mcp** by kevinwatt puts yt-dlp behind ten tools. It searches YouTube, downloads video from 480p up with trimming, downloads audio, and fetches subtitles, metadata and comments. Video download is not limited to YouTube. You need Node.js 18 or higher and yt-dlp installed. 323 stars, MIT license.

## Keep every transcript and search it later

None of the servers above describes a library of your own transcripts that you can search later. yt-dlp-mcp saves the files it downloads, kirbah can cache repeat API calls, and youtube-transcript.ai searches its own index of other people's videos. That is fine until you want to ask "which of the forty videos I watched this month said that?"

**Uoink** is a desktop app for Windows, with a Mac preview for Apple Silicon, and an MCP server with 100 tools in full mode. Uoink keeps each saved video's details, and its transcript when there is one, as Markdown and JSON files in one library on your disk. Your AI searches that library and cites the exact timestamp. For a full save, Uoink can use Whisper on your computer when captions are missing. It also saves podcasts, X posts, Reddit threads and web articles into the same library. There is no account and no Uoink cloud. It is free and MIT licensed.

**uoink-lite** is the small version from the same project. It needs uv and Git, fetches YouTube captions and saves each transcript on your computer, so its `search_saved` tool can find a line from a video you looked at last week. Add it to Claude Code with `claude mcp add uoink-lite -- uvx --from git+https://github.com/ryanbiddy/uoink-lite uoink-lite`

## Where Uoink is the wrong choice

- **You want one transcript once.** A transcript server does that with one line of config. Uoink requires a local installation.
- **You are on Linux with a desktop, or an Intel Mac.** Uoink's app runs on Windows 10 and 11 and on Apple Silicon Macs with macOS 15 or later. Linux works headless for agents. Intel Macs are not supported.
- **You want channel statistics, trending videos or YouTube search.** The YouTube Data API servers above are built for that.
- **You cannot install software.** Use a hosted server.
- **You want a project with a crowd behind it.** Uoink is a side project by one maker, Ryan Biddy, with 2 stars on GitHub. The transcript servers above have hundreds. The Windows installer is unsigned, so [check its SHA-256](/install#windows-checksum) before you open it. If it matches and Windows SmartScreen warns you, choose More info, then Run anyway. If it doesn’t match, or Windows shows a different warning, stop.

Only want the transcripts as files? See [How to save YouTube transcripts on your own computer](https://uoink.app/blog/save-youtube-transcripts-on-your-computer). There is a longer head to head at [Uoink vs YouTube transcript MCP servers](https://uoink.app/compare/youtube-transcript-mcp).

## How this page was put together

Each project's own page was read on December 7, 2026, and star counts and dates are from GitHub that day. Nothing here was tested for speed or accuracy, so this page says what each project states about itself and no more. If something about your project is wrong or out of date, email hi@uoink.app and it gets fixed.

## Sources

- [mcp-youtube-transcript README](https://github.com/jkawamoto/mcp-youtube-transcript), jkawamoto
- [mcp-server-youtube-transcript README](https://github.com/kimtaeyoon83/mcp-server-youtube-transcript), kimtaeyoon83
- [mcp-youtube README](https://github.com/anaisbetts/mcp-youtube), anaisbetts
- [yt-dlp-mcp README](https://github.com/kevinwatt/yt-dlp-mcp), kevinwatt
- [youtube-mcp-server README](https://github.com/ZubeidHendricks/youtube-mcp-server), ZubeidHendricks
- [mcp-youtube README](https://github.com/kirbah/mcp-youtube), kirbah
- [TranscriptAPI home page and pricing](https://transcriptapi.com)
- [youtube-transcript.ai MCP page](https://youtube-transcript.ai/mcp)
- [TubeAlfred youtube-mcp README](https://github.com/tubealfred/youtube-mcp) and [pricing](https://tubealfred.com/pricing)
- [Uoink full disclosures](https://uoink.app/llms-full.txt)
- [uoink-lite README](https://github.com/ryanbiddy/uoink-lite)
