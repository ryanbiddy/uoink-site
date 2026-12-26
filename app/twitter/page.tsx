import type { Metadata } from "next";
import { pageSocials } from "../lib/structured-data";
import Image from "next/image";
import Link from "next/link";
import { DocRule } from "../components/Doc";
import { PageShell } from "../components/PageShell";
import { X_ARTICLE_STEPS, X_SAVES_WORK } from "../content/known-issues";
import { CANONICAL_URL, SitePage } from "../content/pages";

const page: SitePage = {
  id: "twitter",
  route: "/twitter",
  mode: "mode-light",
  title: X_SAVES_WORK ? "Save X (Twitter) Posts and Video Transcripts" : "Saving X Posts and Videos: Not Working Right Now",
  description: X_SAVES_WORK
    ? "Save public X posts and videos on your own computer. You get the words from a video as text, with the link to the person who posted it, and your AI can search it."
    : "Uoink can’t save X posts or videos right now, because X blocked public lookups. See how to save an X Article from its open tab, and what else still saves.",
  keywords: !X_SAVES_WORK ? ["save x article", "uoink x saves"] : [
    "save x posts",
    "x video transcript",
    "twitter video transcript",
    "x returned http 403",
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
  return X_SAVES_WORK ? <SavingFromX /> : <SavingFromXIsDown />;
}

// Shown while X_SAVES_WORK is false.
function SavingFromXIsDown() {
  return (
    <PageShell page={page}>
      <section className="hero" data-screen-label="twitter / known issue">
        <div className="container">
          <div className="doc" data-known-issue="x-saves">
            <span className="eyebrow">saving from X</span>
            <h1 className="display-xl">Saving X posts and videos isn’t working right now.</h1>
            <p className="lede">
              X blocked the way Uoink reads public posts, so saving one stops with an error such as “X returned HTTP 403.” A fix is being tested and isn’t in the download yet.
            </p>
            <p className="body-l">
              The same block stops long posts saved from an open tab, posts saved through FxTwitter, <strong>Fix cut-off X posts</strong>, imported X bookmarks, and X links your AI tries to save.
            </p>
          </div>
        </div>
      </section>

      <section className="section" data-screen-label="twitter / still works">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">what you can still do</span>
              <h2 className="display-l">Save an X Article from its open tab.</h2>
              <p className="lede">Articles are X’s long-form pages. The Uoink button reads the one you have open, so it doesn’t need X’s blocked lookup.</p>
            </div>
            <ol className="doc-list numbered">
              {X_ARTICLE_STEPS.map((step, index) => (
                <li key={step}>
                  <span className="num">{`0${index + 1}`}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
            <p className="body-l">
              X posts and videos you saved earlier stay in your library, and you can still search them. Saving YouTube videos, podcasts, Reddit threads and web pages doesn’t depend on X.
            </p>
            <div className="ctas">
              <Link className="btn primary large" href="/sources">
                See what Uoink saves
              </Link>
              <Link className="btn ghost large" href="/install">
                Get Uoink
              </Link>
            </div>
          </div>
        </div>
      </section>
      <TwitterJsonLd />
    </PageShell>
  );
}

function SavingFromX() {
  return (
    <PageShell page={page}>
      <section className="hero" data-screen-label="twitter / hero">
        <div className="container hero-grid">
          <div className="copy">
            <span className="eyebrow">saving from X</span>
            <h1 className="display-xl">Save an X post or video as text you can search.</h1>
            <p className="lede">
              Paste the post&rsquo;s link into Uoink. If someone speaks in the video, you get their words as text, with the link to their post.
            </p>
            <div className="ctas">
              <Link className="btn primary large" href="/install">
                Get Uoink
              </Link>
              <Link className="btn ghost large" href="/features/twitter-video">
                What gets saved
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
              <h2 className="display-l">From a link to a quote you can credit.</h2>
              <p className="lede">Save it while you’re looking at it, then come back when you’re ready to write.</p>
            </div>
            <ol className="doc-list numbered">
              {[
                ["01", "Save the post", "Paste its link in the Uoink dashboard. With the Chrome extension, you can also open the post, right-click its video and choose Uoink video. Uoink uses X’s captions when there are any, and otherwise transcribes the speech on your computer."],
                ["02", "Keep the credit", "The author’s handle and the link to the post are saved with the text."],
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
                By default, Uoink reads one public post per link from X&rsquo;s own embed service, plus the post it quotes when X shows it. That service shortens long posts and leaves out Article text, and the save tells you when something was cut or when the rest of a thread wasn&rsquo;t checked. For a long post, open the post itself in Chrome, click the Uoink extension&rsquo;s icon and save it from there. Uoink then tries to read the full text from the page. Right-clicking sends the link and doesn&rsquo;t do that. On an X Article, click <strong>Uoink this article</strong> to save its headings, lists, quotes, links, code and images.
              </p>
              <p className="body-l">
                For pasted links to posts, <strong>Get full long posts and Articles through FxTwitter</strong> in Capture settings is off by default. When it&apos;s on, FxTwitter, a free community service, sees the post&apos;s ID and your IP address. A second switch looks for more posts in the author&rsquo;s thread. To repair older saves, open <strong>Settings</strong>, then <strong>Library and export</strong>, find <strong>Fix cut-off X posts</strong> and press <strong>Start</strong>. For some posts that quote another post, Uoink still keeps X&rsquo;s shorter text and says so. Read more on the <Link href="/privacy">privacy page</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="twitter / 403">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">if a save fails</span>
              <h2 className="display-m">Seeing &ldquo;X returned HTTP 403&rdquo;?</h2>
              <p className="body-l">
                You probably have Uoink 3.21.0 or earlier. X closed the lookup those versions used in December 2026. <Link href="/install">Update to 3.22.0 or later</Link> and save the link again. If a post still won&rsquo;t save, it may be deleted, protected or from a suspended account.
              </p>
              <p className="body-l">
                A post with two or more videos saves as one item with no transcript. A GIF post saves its words only. A pasted link to an X Article is refused, even with FxTwitter on, so open the Article in Chrome and use the Uoink button there.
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
              <h2 className="display-l">Let your AI save the post.</h2>
              <p className="body-l">
                If your AI app is connected to Uoink over MCP, you can give it the link. With the full set of tools it can save the post and its video, read the transcript and write a draft that credits the creator. The smaller core set saves the post&rsquo;s text with <code>uoink_x</code>.
              </p>
            </div>
            <pre className="code-block">
              <code>{`uoink_url({
  url: "https://x.com/creator/status/..."
})`}</code>
            </pre>
            <pre className="code-block">
              <code>{`write_tweet({
  source_yoink_id: "the ID the save returned",
  angle: "what technical creators can learn from this"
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
                Every save from X keeps the author’s handle and the link to their post, so what you write can point back to the person who made it.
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
      about: X_SAVES_WORK ? ["X posts", "X video transcripts", "X Articles"] : ["X Articles"],
    },
    ...(!X_SAVES_WORK ? [] : [{
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "Save an X post or video with Uoink",
      step: [
        { "@type": "HowToStep", name: "Save the post", text: "Paste the post's link in the Uoink dashboard, or open the post in Chrome with the Uoink extension installed, right-click its video and choose Uoink video." },
        { "@type": "HowToStep", name: "Read it", text: "Open Library in Uoink to read the post and the transcript of any speech." },
        { "@type": "HowToStep", name: "Credit it", text: "Use the saved handle and link to credit the person who posted it." },
      ],
    }]),
  ];

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}
