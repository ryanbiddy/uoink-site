import { OG_IMAGE } from "../lib/structured-data";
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
    images: [OG_IMAGE],
  },
  twitter: { ...social, images: [OG_IMAGE] },
};

export default function Page() {
  const apiBase = flags.tryApi.enabled ? flags.tryApi.url.trim() : "";
  return (
    <PageShell page={page}>
      <div className="yt-tool container">
        <header className="yt-hero">
          <h1>{apiBase ? "YouTube video summarizer" : "See a video summary with timestamps"}</h1>
          <p>{apiBase ? "Paste a YouTube link or pick an example. Click a timestamp to check the quote in the video." : "Pick an example, then click a timestamp to check the quote in the video."}</p>
        </header>
        <Summarizer apiBase={apiBase} />
        <section className="yt-desktop" aria-labelledby="yt-desktop-title">
          <div>
            <h2 id="yt-desktop-title">Keep a library of what you watch</h2>
            <p>Paste a YouTube link into the free desktop app. When the transcript is ready, you can find a line across all your saved videos.</p>
            <Link className="yt-sample" href="/sample">Browse the sample library</Link>
          </div>
          <Link className="btn primary" href="/install">Get Uoink for your own videos</Link>
        </section>
        <section className="yt-how" aria-labelledby="yt-how-title">
          <h2 id="yt-how-title">How it works</h2>
          <p>Each key point comes with a quote from the transcript. Click the timestamp to play that passage here or on YouTube. You can listen to what came before and after it.</p>
        </section>
        <section className="yt-faq" aria-labelledby="yt-faq-title">
          <h2 id="yt-faq-title">Frequently asked questions</h2>
          {page.faq?.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
          <p className="yt-privacy-link"><Link href="/privacy#web-summarizer">How Uoink handles video links</Link></p>
        </section>
      </div>
    </PageShell>
  );
}
