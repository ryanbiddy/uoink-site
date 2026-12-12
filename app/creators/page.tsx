import { OG_IMAGE } from "../lib/structured-data";
import type { Metadata } from "next";
import Link from "next/link";
import { DocRule } from "../components/Doc";
import { PageShell } from "../components/PageShell";
import { SitePage } from "../content/pages";

const page: SitePage = {
  id: "creators",
  route: "/creators",
  mode: "mode-dark",
  title: "Write a post from a saved video",
  description:
    "Find a line in a video you saved, check it against the transcript and write a post that links back to the right minute.",
  keywords: [
    "creator research tool",
    "youtube hook analysis",
    "ai writing from videos",
    "content strategy corpus",
    "write threads from sources",
  ],
  html: "",
};

const prompts = [
  "How does each speaker open the talk? Quote the first sentence.",
  "Where does the demo actually start? Give me the timestamp.",
  "Which claims have a number I can check? Show me the source for each one.",
  "What did people ask in the comments that the video left out?",
  "Find a second source that disagrees with this one. Link to both passages.",
  "Which saved frame shows the result of the test?",
];

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  keywords: page.keywords,
  alternates: { canonical: page.route },
  openGraph: { title: page.title, description: page.description, url: page.route, images: [OG_IMAGE] },
  twitter: { title: page.title, description: page.description, images: [OG_IMAGE] },
};

export default function Page() {
  return (
    <PageShell page={page}>
      <section className="hero" data-screen-label="creators / hero">
        <div className="container">
          <div className="hero-grid">
            <div className="copy">
              <span className="eyebrow">for creators</span>
              <h1 className="display-xl">
                Turn one good line into a <em>post.</em>
              </h1>
              <p className="lede">
                You remember the bit about checking an agent’s work. Which talk was that? Search a few words in Uoink, check the transcript and write with the source open.
              </p>
              <div className="ctas">
                <a className="btn primary large" href="#manual-draft">See the draft</a>
                <Link className="btn ghost large" href="/how-it-works#inside-uoink">
                  Take the tour
                </Link>
              </div>
            </div>
            <aside className="facts" aria-label="Writing source">
              <p className="facts-head">
                <span>Building with agents</span>
                <span>6 saves</span>
              </p>
              <dl className="facts-list">
                <div>
                  <dt>search</dt>
                  <dd>verify the output</dd>
                </div>
                <div>
                  <dt>speaker</dt>
                  <dd>Boris Cherny at YC Startup School</dd>
                </div>
                <div className="is-hl">
                  <dt>match</dt>
                  <dd><a href="https://www.youtube.com/watch?v=qyPCVqFUyDo&amp;t=1363s">22:43 in the talk</a></dd>
                </div>
                <div>
                  <dt>first line</dt>
                  <dd>What would convince you the agent got it right?</dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </section>

      <section className="section" data-screen-label="creators / flow">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">from the talk to the post</span>
              <h2 className="display-l">Start with the <em>question.</em></h2>
            </div>
            <ol className="doc-list numbered">
              <li>
                <span className="num">01</span>
                <span className="eyebrow">save</span>
                <h3>Save a talk you want to write about.</h3>
                <p>Click Uoink under the video or paste its link into Sources.</p>
              </li>
              <li>
                <span className="num">02</span>
                <span className="eyebrow">check</span>
                <h3>Search for “verify the output”.</h3>
                <p>Open the match at 22:43. Read the lines on either side before you quote the speaker.</p>
              </li>
              <li>
                <span className="num">03</span>
                <span className="eyebrow">write</span>
                <h3>Give the reader an example.</h3>
                <p>Choose <strong>Write from this</strong>. Here the post asks how you’d check a bug fix, then suggests running the test that caught the bug.</p>
              </li>
              <li>
                <span className="num">04</span>
                <span className="eyebrow">credit</span>
                <h3>Link to the minute.</h3>
                <p>Put the speaker’s name or channel and the link in the draft. Check the preview before you copy it into your editor.</p>
              </li>
            </ol>
          </div>
          <figure className="figure">
            <div className="figure-label">
              <span>hooks</span>
              <span>read the source</span>
            </div>
            <picture>
              <source media="(max-width: 700px)" srcSet="/product/hooks-explainer-narrow.webp" width={1188} height={2364} />
              <img
                src="/product/hooks-explainer.webp"
                width={2880}
                height={1800}
                loading="lazy"
                decoding="async"
                alt="The Hooks guide in Uoink explains how questions, stories and other openings work."
              />
            </picture>
            <figcaption>Uoink 3.20 preview. Open the Hooks guide to compare nine ways to start. This post opens with a question.</figcaption>
          </figure>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="creators / prompt library">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">starter prompts</span>
              <h2 className="display-l">
                What did the talk <em>leave out?</em>
              </h2>
              <p className="lede">
                Try one of these questions with a connected AI. For questions about comments or screenshots, check that the video saved them first.
              </p>
            </div>
            <ol className="doc-list numbered">
              {prompts.map((prompt, index) => (
                <li key={prompt}>
                  <span className="num">{String(index + 1).padStart(2, "0")}</span>
                  <p className="prompt">{prompt}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <DocRule />

      <section id="manual-draft" className="section" data-screen-label="creators / writing studio">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">writing studio</span>
              <h2 className="display-l">
                Here’s the <em>draft.</em>
              </h2>
              <p className="body-l">
                Choose <strong>Write or paste a draft</strong> to start on your own. If you prefer a first pass from an AI, connect a writing agent in Settings.
              </p>
            </div>
          </div>
          <figure className="figure">
            <div className="figure-label">
              <span>writing studio</span>
              <span>manual draft</span>
            </div>
            <picture>
              <source media="(max-width: 700px)" srcSet="/product/writing-studio-narrow.webp" width={1188} height={1500} />
              <img
                src="/product/writing-studio.webp"
                width={2880}
                height={1380}
                loading="lazy"
                decoding="async"
                alt="A manual draft about testing a bug fix, with the saved YC talk and a link to 22:43 in the preview."
              />
            </picture>
            <figcaption>This manual draft includes a link to 22:43. In the 3.20 preview, Copy puts everything you see in the draft on your clipboard.</figcaption>
          </figure>
          <div className="doc">
            <div className="ctas">
              <Link className="btn primary" href="/features/writing-studio">
                Writing Studio
              </Link>
              <Link className="btn ghost" href="/twitter">
                X video capture
              </Link>
            </div>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="creators / shorts">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">shorts</span>
              <h2 className="display-l">
                Cut a Short from what you <em>saved.</em>
              </h2>
              <p className="body-l">
                When <a href="https://myzing.app">Zing</a> is installed, the reader has a <strong>Make a Short with Zing</strong> button. It hands the open item to Zing and opens Zing&apos;s review page. Zing uses the video Uoink kept, or downloads it only after you click Download for that item.
              </p>
            </div>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="creators / privacy">
        <div className="container">
          <div className="doc">
            <div className="exchange">
              <div className="mini-heading">local by default</div>
              <p className="chat-bubble user">I am studying a competitor channel. Where does that research go?</p>
              <p className="chat-bubble assistant">Uoink stores the library on your computer. It uses the network to fetch sources and download models. A connected AI service can receive the material you share with it.</p>
            </div>
            <div className="ctas">
              <Link className="btn primary" href="/install">
                Install Uoink
              </Link>
              <Link className="btn ghost" href="/privacy">
                Read privacy
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
