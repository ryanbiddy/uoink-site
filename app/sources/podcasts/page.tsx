import { pageSocials } from "../../lib/structured-data";
import type { Metadata } from "next";
import Link from "next/link";
import { DocRule, FaqList } from "../../components/Doc";
import { PageShell } from "../../components/PageShell";
import { GITHUB_URL, SitePage } from "../../content/pages";

const page: SitePage = {
  id: "podcasts",
  route: "/sources/podcasts",
  mode: "mode-dark",
  title: "Podcast Transcripts You Can Search on Your Computer",
  description:
    "Turn podcast episodes into transcripts on your own computer, then search what was said in every episode you saved. Free, open source, runs on local Whisper.",
  keywords: ["podcast transcription open source", "podcast to ai", "podcast diarization local", "whisper podcast workflow"],
  html: "",
};

const faq = [
  {
    question: "Does Uoink identify speakers by real name?",
    answer:
      "Optional diarization separates speakers as Speaker 1, Speaker 2, and so on. It needs your own Hugging Face token for the speaker model. You can rename speakers later when you know who is speaking.",
  },
  {
    question: "Does local Whisper need a GPU?",
    answer:
      "CPU transcription works. Larger models take longer. Dedicated GPUs can speed it up when available. Transcription runs in its own process, which frees its memory after two idle minutes, and podcasts use faster-whisper unless you turn on speaker labels.",
  },
  {
    question: "Can I save a show's back catalog?",
    answer:
      "Yes. In Sources, choose Save a whole show and paste the podcast's RSS feed. You see up to 5,000 episodes, how many are new, and the time and disk space before you start. Episodes are transcribed on your computer one at a time, behind your own saves, and keep their audio by default. Settings shows how much disk the audio uses and can clean up audio for episodes that have a finished transcript.",
  },
  {
    question: "Can I paste an Apple Podcasts link?",
    answer:
      "Yes. Paste a show link to follow its feed, or an episode link to save just that episode. The episode has to be among the show's latest 200. Uoink sends the show ID to Apple to find the publisher's feed. Episodes sort by release date even when a show changes its date format, and same-titled episodes keep their own audio.",
  },
  {
    question: "Are podcast feeds uploaded to Uoink?",
    answer:
      "No. Your own computer checks the feeds. It downloads and transcribes the episodes you save. If you turn on standing capture for a show, it also does up to 25 recent episodes and new ones as they come out.",
  },
  {
    question: "Can Uoink suggest podcast episodes?",
    answer:
      "Yes, if you turn on Suggest podcasts in Settings. It's off by default. The For You tab then shows episodes that match what you save, each with the reason. Uoink sends a few topic words to Apple's podcast search about once a day, never titles, links or transcripts. With fewer than 5 saves it sends nothing. Save pulls in just that episode and its transcript without following the show.",
  },
];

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
      <section className="hero" data-screen-label="sources podcasts / hero">
        <div className="container">
          <div className="hero-grid">
            <div className="copy">
              <span className="eyebrow">sources / podcasts</span>
              <h1 className="display-xl">
                Search what was said in your <em>podcasts.</em>
              </h1>
              <p className="lede">
                Remember the line but not the episode? Uoink is a free desktop app that turns the episodes you pick into transcripts on your own computer, then searches all of them at once. Start with one Apple Podcasts episode link.
              </p>
              <div className="ctas">
                <Link className="btn primary large" href="/install">
                  Get Uoink
                </Link>
                <Link className="btn ghost large" href="/sources">
                  All sources
                </Link>
              </div>
              <div className="brand-strip" aria-label="Podcast sources">
                {/* Apple Podcasts logo source: https://tools.applemediaservices.com/apple-podcasts/identity-guidelines; official Apple Podcasts identity asset, unmodified integration callout. */}
                <span className="logo-chip brand-mark-pill logo-mark" aria-label="Apple Podcasts">
                  <img src="/assets/brand-logos/apple-podcasts.png" alt="Apple Podcasts" width="30" height="30" loading="lazy" decoding="async" />
                </span>
                <span>RSS</span>
                <span>Whisper</span>
              </div>
            </div>
            <figure className="code-figure">
              <div className="figure-label">
                <span>What a saved episode holds</span>
              </div>
              <pre className="code-block">{`# Episode title
feed, episode URL, duration, publish date
## Transcript
[14:22] the claim is...
[14:31] and here is why...`}</pre>
            </figure>
          </div>
        </div>
      </section>

      <section className="section" data-screen-label="sources podcasts / workflow">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">from audio to text</span>
              <h2 className="display-l">
                Three steps to a <em>transcript.</em>
              </h2>
              <p className="lede">
                Podcasts sit in the same local library as videos. Your AI can look through a founder interview, a lecture and a YouTube teardown in one search.
              </p>
            </div>
            <ol className="doc-list numbered">
              <li>
                <span className="num">01</span>
                <h3>Pick an episode or a show.</h3>
                <p>For one episode, paste its Apple Podcasts link into Library and press Enter. It has to be among the show’s latest 200 episodes. To follow a show, open <strong>Sources</strong>, choose <strong>Podcast RSS</strong>, paste the feed’s address and click <strong>Subscribe</strong>.</p>
              </li>
              <li>
                <span className="num">02</span>
                <h3>For a show, turn on transcripts.</h3>
                <p>Following a show only lists its episodes. To transcribe them, choose <strong>Turn On Standing Capture</strong> on that show, then <strong>Confirm &amp; Enable</strong>. Uoink starts with up to 25 recent episodes and adds new ones as they come out, up to 10 a day for each show. For the rest of the back catalog, use <strong>Save a whole show</strong>.</p>
              </li>
              <li>
                <span className="num">03</span>
                <h3>Search what was said.</h3>
                <p>Whisper turns the audio into text on your computer. It joins your library with the episode details and a timestamp for each line. Speaker labels are optional and off until you set them up.</p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="sources podcasts / tradeoff">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <h2 className="display-l">
                Local transcription takes <em>time.</em>
              </h2>
              <p className="body-l">
                Long episodes can take a while, especially without a graphics card. Uoink works in the background and saves the transcript on your computer when it finishes.
              </p>
            </div>
            <div className="ctas">
              <Link className="btn primary" href="/privacy">
                Privacy details
              </Link>
              <a className="btn ghost" href={`${GITHUB_URL}/issues`}>
                Request feed support
              </a>
            </div>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="sources podcasts / faq">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">podcast FAQ</span>
              <h2 className="display-l">
                Common <em>questions.</em>
              </h2>
            </div>
            <FaqList items={faq} />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
