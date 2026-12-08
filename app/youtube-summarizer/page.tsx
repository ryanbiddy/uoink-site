import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "../components/PageShell";
import { pages } from "../content/pages";
import flags from "../../content/flags.json";
import { Summarizer } from "./Summarizer";
import "./summarizer.css";

const page = pages.youtubeSummarizer;
const social = { title: `${page.title} | Uoink`, description: page.description };

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: page.route },
  openGraph: {
    ...social,
    type: "website",
    url: page.route,
    images: [{ url: "/og-cover.png", width: 1200, height: 630, alt: "Uoink’s searchable library of saved videos" }],
  },
  twitter: { ...social, images: ["/og-cover.png"] },
};

export default function Page() {
  const apiBase = flags.tryApi.enabled ? flags.tryApi.url.trim() : "";
  return (
    <PageShell page={page}>
      <div className="yt-tool container">
        <header className="yt-hero">
          <h1>YouTube video summarizer</h1>
          <p>Get the main points from a YouTube video, with a timestamp and a quote you can check.</p>
        </header>
        <Summarizer apiBase={apiBase} />
        <section className="yt-desktop" aria-labelledby="yt-desktop-title">
          <div>
            <h2 id="yt-desktop-title">Keep a library of what you watch</h2>
            <p>The Uoink app does this for every video you save and keeps them all in a searchable library on your computer. Connect Claude or ChatGPT through MCP to ask across your library and get answers that cite the original moment.</p>
          </div>
          <Link className="btn primary" href="/install">Get Uoink</Link>
        </section>
        <section className="yt-how" aria-labelledby="yt-how-title">
          <h2 id="yt-how-title">How it works</h2>
          <p>Paste a YouTube link or choose an example. We read the captions, summarize the video, and check each quote against the transcript. Pick a timestamp to hear that part for yourself.</p>
        </section>
        <section className="yt-faq" aria-labelledby="yt-faq-title">
          <h2 id="yt-faq-title">Frequently asked questions</h2>
          {page.faq?.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
          <p className="yt-privacy-link">Read the <Link href="/privacy#web-summarizer">web summarizer privacy policy</Link>.</p>
        </section>
      </div>
    </PageShell>
  );
}
