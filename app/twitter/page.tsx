import type { Metadata } from "next";
import { pageSocials } from "../lib/structured-data";
import Image from "next/image";
import Link from "next/link";
import { DocRule } from "../components/Doc";
import { PageShell } from "../components/PageShell";
import { XSavesNotice } from "../components/XSavesNotice";
import { X_SAVES_WORK } from "../content/known-issues";
import { CANONICAL_URL, SitePage } from "../content/pages";

const page: SitePage = {
  id: "twitter",
  route: "/twitter",
  mode: "mode-light",
  title: "Twitter Video Transcripts: Save X Videos for AI",
  description: X_SAVES_WORK
    ? "Save an X video as a transcript you can search on your computer, with the creator’s handle and a link back to the post. Uoink is free and open source."
    : "Saving X posts and videos with Uoink isn’t working right now, because X blocked public lookups. See what still saves, including X Articles from their open tab.",
  keywords: [
    "twitter video to ai",
    "x video transcript",
    "save twitter video context",
    "twitter video to claude",
    "uoink twitter video",
  ],
  html: "",
};

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  keywords: page.keywords,
  alternates: { canonical: "/twitter" },
  ...pageSocials(page),
};

export default function TwitterPage() {
  return (
    <PageShell page={page}>
      <section className="hero" data-screen-label="twitter / hero">
        <div className="container hero-grid">
          <div className="copy">
            <span className="eyebrow">twitter video</span>
            <h1 className="display-xl">Turn an X video into a source you can cite.</h1>
            <p className="lede">
              Uoink is a free desktop app that keeps what you watch as searchable text on your computer. Right-click a video on X and save it. You get a transcript you can search, with a link back to the person who posted it.
            </p>
            <XSavesNotice />
            <div className="ctas">
              <Link className="btn primary large" href="/install">
                Get Uoink
              </Link>
              <Link className="btn ghost large" href="/features/twitter-video">
                How X videos are saved
              </Link>
            </div>
          </div>
          <figure className="figure tweet">
            <Image
              src="/screenshots/twitter-video/micky-personal-agents-tweet.png"
              alt="X post with a video about personal agents"
              width={596}
              height={471}
              priority
            />
            <figcaption>A post on X with a video you can save.</figcaption>
          </figure>
        </div>
      </section>

      <section className="section" data-screen-label="twitter / flow">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">how it works</span>
              <h2 className="display-l">Right-click. Save. Write with credit.</h2>
              <p className="lede">Save the video while you’re looking at it, then come back when you’re ready to write.</p>
            </div>
            <ol className="doc-list numbered">
              {[
                ["01", "Save the video", "On X, right-click the video or its link and choose Uoink video. Uoink transcribes it on your computer."],
                ["02", "Keep the credit", "The creator’s handle and the link to the post are saved with the transcript."],
                ["03", "Write from what they said", "Start a post, thread or blog draft from the save in Writing Studio, and credit the person who said it."],
              ].map(([num, title, body]) => (
                <li key={num}>
                  <span className="num">{num}</span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="twitter / long posts">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">long posts and articles</span>
              <h2 className="display-m">Keep the whole post.</h2>
              <p className="body-l">
                X&apos;s public endpoint cuts long posts short and leaves out Article bodies. Save a long post from its open tab and the extension expands &ldquo;Show more&rdquo;, keeping quoted posts and full links. On an X Article, click <strong>Uoink this article</strong> to save its headings, lists, quotes, links, code and images.
              </p>
              <p className="body-l">
                For pasted links, <strong>Get full long posts and Articles through FxTwitter</strong> in Capture settings is off by default. When it&apos;s on, FxTwitter, a free community service, sees the post&apos;s ID and your IP address. <strong>Fix cut-off X posts</strong> in Library and export then repairs older saves, one post at a time. Read more on the <Link href="/privacy">privacy page</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="twitter / agent examples">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">with a connected AI</span>
              <h2 className="display-l">Let your AI save the video.</h2>
              <p className="body-l">
                If your AI app is connected to Uoink over MCP, you can give it the link. It can save the video, read the transcript and write a draft that credits the creator.
              </p>
            </div>
            <pre className="code-block">
              <code>{`uoink_page({
  url: "https://x.com/creator/status/...",
  mode: "video"
})`}</code>
            </pre>
            <pre className="code-block">
              <code>{`write_tweet({
  source_uoink_id: "x-video-2026-05-30",
  angle: "what technical creators should steal"
})`}</code>
            </pre>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="twitter / creator credit">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">creator credit</span>
              <h2 className="display-m">The source stays attached.</h2>
              <p className="body-l">
                Every video you save from X keeps the creator’s handle and the link to their post, so what you write can point back to the person who made it.
              </p>
            </div>
            <div className="ctas">
              <Link className="btn primary" href="/blog/tweet-what-you-learned-from-a-youtube-video">
                From a video to a post
              </Link>
              <Link className="btn ghost" href="/features/writing-studio">
                Writing Studio
              </Link>
            </div>
          </div>
        </div>
      </section>
      <TwitterJsonLd />
    </PageShell>
  );
}

function TwitterJsonLd() {
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: page.title,
      description: page.description,
      url: `${CANONICAL_URL}/twitter`,
      isPartOf: { "@type": "WebSite", name: "Uoink", url: CANONICAL_URL },
      about: ["Twitter video", "X video", "local corpus", "MCP", "creator credit"],
    },
    ...(!X_SAVES_WORK ? [] : [{
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "Capture a Twitter video with Uoink",
      step: [
        { "@type": "HowToStep", name: "Right-click", text: "Use the browser context menu on a Twitter or X video link." },
        { "@type": "HowToStep", name: "Capture", text: "Uoink sends the URL to the local helper and saves a corpus." },
        { "@type": "HowToStep", name: "Write", text: "Use Writing Studio or MCP to draft with creator credit attached." },
      ],
    }]),
  ];

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}
