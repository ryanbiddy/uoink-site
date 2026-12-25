# How to save YouTube transcripts on your own computer so your AI can search them

For a video or two, use **yt-dlp**, a free command that saves the captions as a file. To have Claude or Cursor fetch and search videos while you talk to it, use **uoink-lite**. For a library you can also search yourself, with screenshots, use the **Uoink** desktop app.

All three are free. Uoink publishes this page and makes the second and third. The first has nothing to do with us, and for one video it's often enough.

| | You need | What you keep |
|---|---|---|
| yt-dlp | A terminal and yt-dlp | One subtitle file per video that has English captions |
| uoink-lite | An AI app that runs MCP servers, plus uv and Git, both free | One JSON file per video, searched by your AI |
| Uoink | Windows 10 or 11, or an Apple silicon Mac on macOS 15 or later | A Markdown file per video, with timestamps |

The examples all use one lecture, [The Origin of the Moon](https://www.youtube.com/watch?v=V9w3Fhh9BkM). Swap in your own link.

## 1. yt-dlp: a subtitle file from one command

[yt-dlp](https://github.com/yt-dlp/yt-dlp) is a free command line program. [Install it](https://github.com/yt-dlp/yt-dlp/wiki/Installation), open a terminal in the folder where you want the files, and run this. Keep the quote marks around the link:

```
yt-dlp --skip-download --write-subs --write-auto-subs --sub-langs en --ignore-no-formats-error "https://www.youtube.com/watch?v=V9w3Fhh9BkM"
```

You get a `.vtt` file, which is plain text with a time beside each line. The video itself isn't downloaded. The command looks for English subtitles, then YouTube's automatic English ones. A playlist link works too. For another language, run `yt-dlp --list-subs` with the link and use its code in place of `en`.

**Check that the `.vtt` file is there.** The last option in that command, `--ignore-no-formats-error`, lets yt-dlp carry on when it can't find a video format. Without it, yt-dlp 2026.12.12 stopped on our Windows test PC and saved nothing. With it, a video that has no English captions finishes without a file or an error. The one clue is a line that says "There are no subtitles for the requested languages."

Then give the file to your AI. Claude Code, Codex and Cursor can read a folder you open them in. In a chat app, attach the file.

You name, sort and search these files yourself. A video with no captions gives you nothing.

## 2. uoink-lite: let your AI save them as you ask

[uoink-lite](https://github.com/ryanbiddy/uoink-lite) is a small MCP server, which is a way for an AI app to use a tool on your computer. Give your assistant a YouTube link and it reads the captions. It also keeps a copy, so next week you can ask about a video without finding the link again.

Install [uv](https://docs.astral.sh/uv/getting-started/installation/) and [Git](https://git-scm.com/downloads). If you use Claude Code, run this in a terminal:

```
claude mcp add --scope user uoink-lite -- uvx --from git+https://github.com/ryanbiddy/uoink-lite uoink-lite
```

Restart Claude Code, paste the lecture's link and ask: "Read this video and tell me how the Moon formed." Next week, ask: "Which video I saved talked about the size of Mars?"

We ran that second search on the saved lecture. It came back with [the line at 3:50](https://www.youtube.com/watch?v=V9w3Fhh9BkM&t=230s): "about the size of Mars crashed into the very early Earth."

In Claude Desktop, open Settings, then Developer, then Edit Config. In Cursor, open the file `.cursor/mcp.json` in your home folder. Add this, save the file and restart the app:

```json
{
  "mcpServers": {
    "uoink-lite": {
      "command": "uvx",
      "args": ["--from", "git+https://github.com/ryanbiddy/uoink-lite", "uoink-lite"]
    }
  }
}
```

If the file already has an `mcpServers` section, add only the `uoink-lite` part inside it. If the app says it can't find `uvx`, replace `uvx` with its full path. Run `where uvx` on Windows or `which uvx` on a Mac to see it. On Windows, write each backslash in the path twice.

It matches words, not meaning, so ask with words that were said in the video. It can't transcribe a video that has no captions. The files are in `.uoink-lite/transcripts` in your home folder.

## 3. Uoink: a library you can search without an AI

[Uoink](https://uoink.app/get) is a free desktop app. Install it and go through its short setup. In the dashboard, open Library, paste the lecture's link into the search box and press Enter. When the save finishes, search for "size of Mars" and open the result. Uoink keeps the transcript as a Markdown file on your computer, with timestamps, and can add screenshots.

You can also [connect Claude, Cursor or Codex](https://uoink.app/developers), so the AI searches the same library and links to the moment it's quoting. If a video has no captions, a full save can transcribe the audio on your computer, as long as YouTube lets the audio download.

It's a full install of several hundred megabytes. The Windows installer is unsigned, so Windows warns you first. The Mac app is a preview.

## Before you pick

- **Private and age-restricted videos.** uoink-lite and Uoink never sign in to YouTube, so they can't save these.
- **Wrong captions.** Automatic captions mishear names and numbers. Play the line before you quote it.
- **Privacy.** The saved copy stays on your computer. What your AI reads goes to the company that runs it, unless the model runs on your computer too. Attaching a file uploads the whole file. When uoink-lite reads a video for a cloud assistant, it can hand over the full transcript.

## How this page was checked

The yt-dlp command and the uoink-lite search were run on one Windows PC on December 25, 2026. The Uoink steps come from the app's own instructions and weren't rerun for this page. YouTube changes often, so a command can stop working. If one does, email hi@uoink.app.

Comparing servers for your AI app? See [Best YouTube MCP servers, compared](https://uoink.app/blog/best-youtube-mcp-servers).
