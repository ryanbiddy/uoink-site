import { pageSocials } from "../../lib/structured-data";
import type { Metadata } from "next";
import Link from "next/link";
import { DocRule, FaqList } from "../../components/Doc";
import { PageShell } from "../../components/PageShell";
import { GITHUB_URL, SitePage, FaqItem } from "../../content/pages";

const faq: FaqItem[] = [
  {
    question: "How do I give Claude or ChatGPT a YouTube transcript?",
    answer:
      "Click the Uoink button under the video (or right-click the link). Uoink saves it to your library with the full timestamped transcript and a few screenshots. Click Copy for Claude or Copy for ChatGPT in the notification, and Uoink copies the saved transcript and opens that chat. Paste it in and ask your question. To do that after every save, change After a save in the toolbar popup. No copy-pasting the transcript by hand, no browser extension gymnastics.",
  },
  {
    question: "Can Claude actually watch or read a YouTube video?",
    answer:
      "Not from a bare link — it hallucinates. Give it a Uoink corpus and it can quote the transcript, cite timestamps, and read the top comments, because the words and frames are in the paste. For agents, Uoink's local MCP server exposes uoink_video and search_uoinks so Claude Desktop and Cursor (the tested clients) can pull the transcript directly.",
  },
  {
    question: "What does Uoink capture besides the transcript?",
    answer:
      "The timestamped transcript, timestamped screenshots throughout the video, the top comments with authors and like counts, the title, channel, description, tags, views, and upload date, the thumbnail and channel context, and a JSON sidecar for agents and scripts. Everything a transcript-only tool leaves behind.",
  },
  {
    question: "Does the transcript include timestamps?",
    answer:
      "Transcripts and screenshots have timestamps. Chapter navigation is available for items that have chapters; cited range export includes the source, plus chapters and speaker labels when the item has them.",
  },
  {
    question: "Where do the saved videos go?",
    answer:
      "To your own disk as structured Markdown and a JSON sidecar, indexed in one local library. No account, no Uoink cloud. Each new save lands on a shelf, picked on your computer, and you can move it.",
  },
  {
    question: "Can I save a whole playlist at once?",
    answer:
      "Yes. Paste a playlist URL and Uoink queues the videos, extracts them asynchronously with live progress, and writes a combined corpus plus per-video files. For a whole channel or a long playlist, choose Save a whole show in Sources. You see up to 5,000 videos, how many are new, and the time and disk space before you start. Those runs save captions and skip video, screenshots and comments, and you can opt into local transcription for videos without captions.",
  },
  {
    question: "Some of my saves say “No captions available”. Can Uoink fix them?",
    answer:
      "Yes. Open Settings > Library and export > Transcribe saves that have no words. Uoink shows which videos it can use from disk, which it can download again and which sources are gone, then transcribes them on your computer, longest or newest first. New captures go first, you can pause, and the repair picks up after a restart. A video that's gone from YouTube can be transcribed only if its media is still on disk.",
  },
  {
    question: "Can I save the moment I was watching?",
    answer:
      "Yes. Save a video partway through and Uoink pins the moment you were watching. Open the item later to copy that quote with a link that lands two seconds before that moment. Each save keeps up to 20 pins.",
  },
  {
    question: "Can Uoink capture private or age-gated videos?",
    answer:
      "No. Uoink never signs in to YouTube and never uses browser cookies, so it can only capture videos YouTube shows to anyone. A public video can still fail: when YouTube asks for a bot check, a full save tries local Whisper, and if the audio is blocked too, the save waits in the queue or is refused. After three bot checks in 15 minutes, Uoink stops asking YouTube for captions for 30 minutes. Full saves can still try Whisper in that time, and light saves skip it. When Whisper wrote the transcript after a bot check, the save's note in Library says so.",
  },
  {
    question: "Do I need to install anything for YouTube's player checks?",
    answer:
      "Not on Windows or a Mac. The Windows installer and the Mac app include Deno so yt-dlp can solve YouTube's player challenges. On Linux, yt-dlp uses Deno 2.3 or newer if it is on your PATH.",
  },
  {
    question: "Is it free?",
    answer:
      "Yes. Uoink is free and open source (MIT). Core YouTube capture needs no API key. Optional AI features (Comment Intelligence, hook classification) use your own Anthropic key and are off by default.",
  },
];

const page: SitePage = {
  id: "sources",
  route: "/sources/youtube",
  mode: "mode-dark",
  title: "YouTube Transcripts for AI: Save and Search Videos",
  description:
    "Keep YouTube transcripts with timestamps on your own computer. Search every video you saved, or ask Claude or ChatGPT about them. Free and open source.",
  keywords: [
    "youtube transcript for ai",
    "chat with youtube video",
    "summarize youtube video with ai",
    "youtube to text with timestamps",
    "save youtube videos for research",
    "youtube mcp server",
  ],
  html: "",
  faq,
};

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  keywords: page.keywords,
  alternates: { canonical: page.route },
  ...pageSocials(page),
};

export default function Page() {
  return (
    <PageShell page={page}>
      <section className="hero" data-screen-label="sources youtube / hero">
        <div className="container">
          <div className="hero-grid">
            <div className="copy">
              <span className="eyebrow">sources / youtube</span>
              <h1 className="display-xl">
                Save a YouTube transcript you can <em>search later.</em>
              </h1>
              <p className="lede">
                Uoink is a free desktop app for finding something you heard on YouTube. Save a video and its captions land on your own computer with a timestamp on each line, plus screenshots and comments if you want them. Search every video you saved, or ask Claude, ChatGPT or your agent.
              </p>
              <p className="body-l">
                Uoink uses the captions when YouTube has them. When it doesn’t, a full save can transcribe the audio on your computer, if YouTube lets it download. Some videos still save without a transcript, and Uoink says so. Private and age-gated videos don’t work.
              </p>
              <div className="ctas">
                <Link className="btn primary large" href="/install">
                  Get Uoink
                </Link>
                <Link className="btn ghost large" href="/sources">
                  All sources
                </Link>
              </div>
              <div className="brand-strip" aria-label="Works with">
                <span>Claude</span>
                <span>ChatGPT</span>
                <span>Cursor</span>
                <span>MCP</span>
              </div>
            </div>
            <figure className="code-figure">
              <div className="figure-label">
                <span>youtube corpus</span>
                <span>video-native</span>
              </div>
              <pre className="code-block">{`# Video title
channel, subs, views, upload date, tags
## Transcript
[04:12] the hook lands right here...
## Screenshots
[04:12] [08:40] [12:03] frames on disk
## Comments
top comments saved with the source`}</pre>
            </figure>
          </div>
        </div>
      </section>

      <section className="section" data-screen-label="sources youtube / what gets captured">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">youtube transcript, and everything around it</span>
              <h2 className="display-l">
                A transcript downloader stops at the <em>words.</em>
              </h2>
              <p className="lede">
                Uoink saves the full context so your AI can quote it, cite the timestamp, and read the room.
              </p>
            </div>
            <ol className="doc-list numbered">
              <li>
                <span className="num">01</span>
                <h3>Timestamped transcript.</h3>
                <p>Full, chapter-aware transcript. Every line carries a timestamp your AI can cite and deep-link back to.</p>
              </li>
              <li>
                <span className="num">02</span>
                <h3>Screenshots + comments.</h3>
                <p>Timestamped frames throughout the video, plus the top comments with authors and like counts.</p>
              </li>
              <li>
                <span className="num">03</span>
                <h3>Metadata + channel context.</h3>
                <p>Title, description, tags, views, upload date, thumbnail, channel context, and a JSON sidecar for agents.</p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="sources youtube / agent path">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">for agents: youtube mcp server</span>
              <h2 className="display-l">
                Or let your agent <em>uoink it.</em>
              </h2>
              <p className="body-l">
                Connect Claude Desktop, Cursor, or Cline to the local Uoink helper and your agent can call{" "}
                <code>uoink_video</code>, <code>search_uoinks</code>, and <code>find_mentions</code> directly — no clipboard step. Ask it to &ldquo;uoink this video and decode the hook&rdquo; and it extracts, then analyzes.
              </p>
            </div>
            <div className="ctas">
              <Link className="btn primary" href="/developers">
                Developer setup
              </Link>
              <Link className="btn ghost" href="/compare/notebooklm">
                Uoink vs NotebookLM
              </Link>
            </div>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="sources youtube / faq">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">youtube FAQ</span>
              <h2 className="display-l">
                How to chat with a <em>YouTube video.</em>
              </h2>
            </div>
            <FaqList items={faq} />
            <div className="ctas">
              <a className="btn ghost" href={`${GITHUB_URL}`}>
                Source on GitHub
              </a>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
