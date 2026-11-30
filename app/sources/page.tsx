import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "../components/PageShell";
import { PlatformLogoStrip } from "../components/PlatformLogoStrip";
import type { PlatformLogoKey } from "../components/PlatformLogoStrip";
import { SitePage } from "../content/pages";

type SourceStatus = "shipped" | "in flight" | "planned";

const page: SitePage = {
  id: "features",
  route: "/sources",
  mode: "mode-light",
  title: "Uoink Sources: Video, Podcasts, Articles, Threads",
  description:
    "Browse the source types Uoink captures into a local corpus: YouTube, X posts and video, podcasts, Reddit threads, and web articles.",
  keywords: [
    "uoink sources",
    "youtube podcast article corpus",
    "local source capture",
    "video podcast text to ai",
    "reddit thread to ai",
  ],
  html: "",
};

const sources: {
  title: string;
  status: SourceStatus;
  capture: string;
  corpus: string;
  output: string;
  logos: PlatformLogoKey[];
  href?: string;
  limits?: string;
}[] = [
  {
    title: "YouTube",
    status: "shipped",
    capture: "Button, right-click, playlist queue, Shorts, and Save a whole show for a channel or playlist.",
    corpus: "Transcript, frames, comments, metadata, channel context.",
    output: "Creator research, hook study, lecture notes, agent citations.",
    limits: "Uoink never signs in to YouTube or uses browser cookies, so private and age-gated videos can't be captured. When YouTube's bot check blocks captions, the capture still finishes with local Whisper and says so.",
    logos: ["youtube"],
    href: "/sources/youtube",
  },
  {
    title: "X posts and video",
    status: "shipped",
    capture: "Right-click video posts, save long posts from the open tab, and save X Articles with Uoink this article.",
    corpus: "Transcript, full post text, quoted posts, post URL, author handle, media metadata, local citation.",
    output: "Credited threads, clip research, launch swipe files.",
    logos: ["x"],
    href: "/twitter",
  },
  {
    title: "Podcasts",
    status: "shipped",
    capture: "Add an RSS feed, an episode URL or an Apple Podcasts link and transcribe with local Whisper, or save a show's back catalog.",
    corpus: "Speaker labels, transcript, episode metadata, show context, entities.",
    output: "Interview notes, claim trails, guest research, agent search.",
    logos: ["apple-podcasts", "spotify"],
    href: "/sources/podcasts",
  },
  {
    title: "Reddit threads",
    status: "shipped",
    capture: "Save a thread and keep the comment tree as source material.",
    corpus: "Post body, nested comments, authors, score context, outbound links.",
    output: "Audience language, objection mining, product research.",
    logos: ["reddit"],
  },
  {
    title: "Hacker News discussions",
    status: "shipped",
    capture: "Paste or Uoink a thread. A comment link puts that reply first, and Save linked story captures the article or video.",
    corpus: "Story, nested replies with a link to each, outbound links.",
    output: "Launch feedback, developer opinion, product research.",
    logos: ["web"],
    href: "/features/hacker-news",
  },
  {
    title: "Web Articles & Pages",
    status: "shipped",
    capture: "Universal page extraction strips navigation, headers, ads, and trackers. Uoink this page saves the page in your tab, even behind a sign-in.",
    corpus: "Clean body markdown text, author details, metadata, outbound links.",
    output: "Writing anchors, source-backed essays, style study.",
    logos: ["web"],
  },
];

function statusClass(status: SourceStatus) {
  if (status === "shipped") return "shipped";
  if (status === "in flight") return "in-flight";
  return "planned";
}

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  keywords: page.keywords,
  alternates: { canonical: page.route },
  openGraph: { title: page.title, description: page.description, url: page.route, images: [{ url: "/og-cover.png", width: 1200, height: 630, alt: "The Uoink dashboard: a populated local corpus of saved videos ready to hand to your AI." }] },
  twitter: { title: page.title, description: page.description, images: ["/og-cover.png"] },
};

export default function Page() {
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Uoink supported and planned sources",
    itemListElement: sources.map((source, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: source.title,
      description: `${source.capture} ${source.corpus}`,
      url: source.href ? `https://uoink.app${source.href}` : "https://uoink.app/sources",
    })),
  };

  return (
    <PageShell page={page}>
      <section className="hero" data-screen-label="sources / hero">
        <div className="container">
          <div className="doc">
            <span className="eyebrow">sources</span>
            <h1 className="display-xl">
              One corpus.
              <br />
              Every <em>source.</em>
            </h1>
            <p className="lede">
              Uoink starts with video and podcasts.
              <br />
              Articles and threads join the same local library.
              <br />
              Same source card. Same citations.
            </p>
            <div className="ctas">
              <Link className="btn primary large" href="/install">
                Get Uoink
              </Link>
              <Link className="btn ghost large" href="/how-it-works">
                See the loop
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section flush" data-screen-label="sources / source grid">
        <div className="container">
          <div className="doc">
            <ul className="doc-list linked">
              {sources.map((source) => {
                const body = (
                  <>
                    <span className="row-meta">
                      <PlatformLogoStrip logos={source.logos} compact />
                      <span className={`feature-status ${statusClass(source.status)}`}>{source.status}</span>
                    </span>
                    <h2>{source.title}</h2>
                    <p>
                      <b>Capture:</b> {source.capture}
                    </p>
                    <p>
                      <b>Corpus:</b> {source.corpus}
                    </p>
                    <p>
                      <b>Best for:</b> {source.output}
                    </p>
                    {source.limits ? (
                      <p>
                        <b>Limits:</b> {source.limits}
                      </p>
                    ) : null}
                    <span className="arr-link">{source.href ? "Open source page ->" : "Tracked on roadmap ->"}</span>
                  </>
                );

                return (
                  <li key={source.title}>
                    {source.href ? (
                      <Link className="doc-row" href={source.href}>
                        {body}
                      </Link>
                    ) : (
                      <div className="doc-row">{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section className="section" data-screen-label="sources / local library">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">why source breadth matters</span>
              <h2 className="display-l">
                The source changes. The library <em>compounds.</em>
              </h2>
              <p className="body-l">
                A video, a podcast, and a newsletter issue can all mention the same person, tool, company, or idea. Uoink keeps those mentions on disk so your agent can search across the whole library later.
              </p>
            </div>
            <div className="ctas">
              <Link className="btn primary" href="/developers">
                See developer path
              </Link>
              <Link className="btn ghost" href="/features/memory-search">
                Local search
              </Link>
            </div>
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
    </PageShell>
  );
}
