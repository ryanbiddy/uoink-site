import { pageSocials, pageTitle } from "../lib/structured-data";
import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "../components/PageShell";
import { PlatformLogoStrip } from "../components/PlatformLogoStrip";
import type { PlatformLogoKey } from "../components/PlatformLogoStrip";
import { SitePage } from "../content/pages";
import { X_SAVES_ISSUE, X_SAVES_WORK } from "../content/known-issues";
import "../features/row-list.css";

type SourceStatus = "shipped" | "in flight" | "planned";

const page: SitePage = {
  id: "features",
  route: "/sources",
  mode: "mode-light",
  title: "What Uoink Saves: YouTube, Podcasts, Reddit, Articles",
  description:
    `Browse the source types Uoink captures into a local corpus: YouTube, ${X_SAVES_WORK ? "X posts and videos, " : ""}podcasts, Reddit threads, and web articles.`,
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
    limits: "Uoink never signs in to YouTube or uses browser cookies, so private and age-gated videos can't be captured. When YouTube's bot check blocks captions, a full save tries local Whisper. If the audio is blocked too, the save waits in the queue or is refused.",
    logos: ["youtube"],
    href: "/sources/youtube",
  },
  X_SAVES_WORK ? {
    title: "X posts and videos",
    status: "shipped",
    capture: "Paste a post's link, right-click it in Chrome, or save an X Article with “Uoink this article.”",
    corpus: "The post's text, its author and link, and a transcript if the video has speech.",
    output: "Quotes you can credit, clip research, launch examples.",
    limits: "Public posts, one per link. A post with several videos gets no transcript. X shortens long posts. Saving from the Uoink extension with the post open can get the full text.",
    logos: ["x"],
    href: "/twitter",
  } : {
    title: "X Articles",
    status: "shipped",
    capture: "Open the Article in Chrome and click “Uoink this article.”",
    corpus: "The Article's text, headings, links, code and images.",
    output: "Long reads you want to search or cite later.",
    limits: `${X_SAVES_ISSUE.title}. X blocked the way Uoink reads public posts, and a fix isn't in the download yet.`,
    logos: ["x"],
    href: "/twitter",
  },
  {
    title: "Podcasts",
    status: "shipped",
    capture: "Paste an Apple Podcasts episode link to transcribe it on your computer, or save a show's back catalog. Following a feed only lists episodes until you turn on standing capture, which starts with up to 25 recent ones.",
    corpus: "Timestamped transcript, episode details and show context. Speaker labels are optional.",
    output: "Interview notes, guest research, finding a line you half remember.",
    logos: ["apple-podcasts"],
    href: "/sources/podcasts",
  },
  {
    title: "Reddit threads",
    status: "shipped",
    capture: "Save a thread and keep the comment tree as source material.",
    corpus: "Post body, nested comments, authors, score context, outbound links.",
    output: "The words people use, common objections, product research.",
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
    title: "Web articles and pages",
    status: "shipped",
    capture: "Universal page extraction strips navigation, headers, ads, and trackers. Uoink this page saves the page in your tab, even behind a sign-in.",
    corpus: "Clean body markdown text, author details, metadata, outbound links.",
    output: "Essays with sources, research notes, style study.",
    logos: ["web"],
  },
];

export const metadata: Metadata = {
  title: pageTitle(page.title),
  description: page.description,
  keywords: page.keywords,
  alternates: { canonical: page.route },
  ...pageSocials(page),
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
      description: `${source.capture} ${source.corpus}${source.href === "/twitter" && source.limits ? ` ${source.limits}` : ""}`,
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
              What Uoink can <em>save.</em>
            </h1>
            <p className="lede">
              Uoink is a free desktop app that saves what you watch, hear and read as text files on your own computer. YouTube videos and podcasts sit next to articles and threads, and each save keeps a link back to where it came from.
            </p>
            <div className="ctas">
              <Link className="btn primary large" href="/install">
                Get Uoink
              </Link>
              <Link className="btn ghost large" href="/how-it-works">
                See how it works
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section flush" data-screen-label="sources / source grid">
        <div className="container">
          <div className="doc">
            <ul className="doc-list row-list">
              {sources.map((source) => {
                return (
                  <li key={source.title}>
                    <span className="row-meta">
                      <PlatformLogoStrip logos={source.logos} compact />
                      {source.status !== "shipped" && (
                        <span className={`feature-status ${source.status.replaceAll(" ", "-")}`}>
                          {source.status === "in flight" ? "coming soon" : source.status}
                        </span>
                      )}
                    </span>
                    <h2>
                      {source.href ? (
                        <Link className="row-link" href={source.href}>
                          {source.title} <span aria-hidden="true">→</span>
                        </Link>
                      ) : source.title}
                    </h2>
                    <p>
                      <b>How it works:</b> {source.capture}
                    </p>
                    <p>
                      <b>What you get:</b> {source.corpus}
                    </p>
                    <p>
                      <b>Best for:</b> {source.output}
                    </p>
                    {source.limits ? (
                      <p>
                        <b>Limits:</b> {source.limits}
                      </p>
                    ) : null}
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
              <span className="eyebrow">why keep them together</span>
              <h2 className="display-l">
                One search covers all of <em>it.</em>
              </h2>
              <p className="body-l">
                A video, a podcast, and a newsletter issue can all mention the same person, tool, company, or idea. Uoink keeps those mentions on disk so your agent can search across the whole library later.
              </p>
            </div>
            <div className="ctas">
              <Link className="btn primary" href="/features/memory-search">
                Search your library
              </Link>
              <Link className="btn ghost" href="/developers">
                For developers
              </Link>
            </div>
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
    </PageShell>
  );
}
