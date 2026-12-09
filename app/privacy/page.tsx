import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "../components/PageShell";
import { pages } from "../content/pages";

const page = pages.privacy;

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: page.route },
  openGraph: { title: page.title, description: page.description, url: page.route, images: [{ url: "/og-cover.png", width: 1200, height: 630, alt: "The Uoink dashboard: a populated local corpus of saved videos ready to hand to your AI." }] },
  twitter: { title: page.title, description: page.description, images: ["/og-cover.png"] },
};

export default function Page() {
  return (
    <PageShell page={page}>
      <section className="section" aria-labelledby="web-summarizer">
        <div className="container">
          <article className="article">
            <h2 id="web-summarizer">YouTube summarizer on the website</h2>
            <p>
              When you request a live summary, the <Link href="/youtube-summarizer">web summarizer</Link> sends
              the YouTube video ID to our server. The server fetches public captions from YouTube or ScrapeCreators
              and sends the transcript text to an AI model through Vercel AI Gateway. The video itself plays from YouTube.
            </p>
            <p>
              We cache successful summaries by video ID for about a week. You don’t need an account.
              The summarizer uses your IP address only to enforce request limits and keeps a hashed counter for up to one hour.
            </p>
            <p>The desktop app keeps your library on your computer and follows the desktop privacy settings above.</p>
          </article>
        </div>
      </section>
    </PageShell>
  );
}
