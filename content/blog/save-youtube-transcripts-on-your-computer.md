# How to save YouTube transcripts on your own computer so your AI can search them

You can do this for free, in one of three ways. Pick by how many videos you have and who does the searching.

| | Best for | You need | What you keep |
|---|---|---|---|
| yt-dlp | A few videos, or a whole playlist, as plain files | A terminal and yt-dlp | One subtitle file per video that has English captions |
| uoink-lite | Asking Claude or Cursor about videos as you go | uv and Git, both free | One JSON file per video, searched by your AI |
| Uoink | A library you search yourself, with screenshots | Windows 10 or 11, or an Apple silicon Mac on macOS 15 or later | A Markdown file per video, with timestamps |

This page is published by Uoink, which makes the second and third. The first has nothing to do with us, and for one video it's often enough.

## 1. yt-dlp: a subtitle file from one command

[yt-dlp](https://github.com/yt-dlp/yt-dlp) is a free command line program. [Install it](https://github.com/yt-dlp/yt-dlp/wiki/Installation), then open a terminal in the folder where you want the files. Put your video's address in place of `VIDEO LINK` and keep the quote marks:

```
yt-dlp --skip-download --write-subs --write-auto-subs --sub-langs en --ignore-no-formats-error "VIDEO LINK"
```

You get a `.vtt` file, which is plain text with a time beside each line. The video itself isn't downloaded. The command looks for English subtitles, then YouTube's automatic English ones. A playlist link works too. For another language, run `yt-dlp --list-subs "VIDEO LINK"` and use its code in place of `en`.

**If you see "Requested format is not available,"** add `--ignore-no-formats-error`. On December 25, 2026, yt-dlp 2026.12.12 stopped with that message on our Windows test PC and saved nothing. With the option added, the same video's captions saved.

Then point your AI at the folder. Claude Code, Codex and Cursor can read files you give them. In a chat app, attach the file.

The catch: you name, sort and search the files yourself, and a video with no captions gives you nothing.

## 2. uoink-lite: let your AI save them as you ask

[uoink-lite](https://github.com/ryanbiddy/uoink-lite) is a small MCP server, which is a way for an AI app to use a tool on your computer. Give your assistant a YouTube link and it reads the captions. It also keeps a copy, so next week you can ask about a video without finding the link again.

Install [uv](https://docs.astral.sh/uv/getting-started/installation/) and [Git](https://git-scm.com/downloads). If you use Claude Code, run this in a terminal:

```
claude mcp add --scope user uoink-lite -- uvx --from git+https://github.com/ryanbiddy/uoink-lite uoink-lite
```

Restart Claude Code, paste a YouTube link and ask: "Read this video and tell me where they mention pricing." Next week, ask: "Which video I saved talked about the size of Mars?"

We ran that second search on a saved astronomy lecture. It came back with [the line at 3:50](https://www.youtube.com/watch?v=V9w3Fhh9BkM&t=230s): "about the size of Mars crashed into the very early Earth."

In Cursor or Claude Desktop, add the same `uvx` command to the app's MCP settings.

The catch: it matches words, not meaning, and it can't transcribe a video that has no captions. The files are in `.uoink-lite/transcripts` in your home folder.

## 3. Uoink: a library you can search without an AI

[Uoink](https://uoink.app/get) is a free desktop app. Open Library, paste a YouTube link into the search box and press Enter. When the save finishes, search for a few words you remember and open the result. Uoink keeps the transcript as a Markdown file on your computer, with timestamps, and can add screenshots.

You can also [connect Claude, Cursor or Codex](https://uoink.app/developers), so the AI searches the same library and links to the moment it's quoting. If a video has no captions, a full save can transcribe the audio on your computer.

The catch: it's a full install of several hundred megabytes. The Windows installer is unsigned, so Windows warns you first. The Mac app is a preview. For one transcript, once, use yt-dlp.

## Before you pick

- **Private and age-restricted videos.** uoink-lite and Uoink never sign in to YouTube, so they can't save these.
- **Wrong captions.** Automatic captions mishear names and numbers. Play the line before you quote it.
- **Privacy.** The files stay on your computer. If your AI runs in the cloud, the passages it reads are sent to that company.

## How this page was checked

The yt-dlp command and the uoink-lite search were run on one Windows PC on December 25, 2026, on [The Origin of the Moon](https://www.youtube.com/watch?v=V9w3Fhh9BkM). YouTube changes often, so a command can stop working. If one does, email hi@uoink.app.

Comparing servers for your AI app? See [Best YouTube MCP servers, compared](https://uoink.app/blog/best-youtube-mcp-servers).
