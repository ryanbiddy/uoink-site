import { OG_IMAGE } from "../lib/structured-data";
import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { DocRule } from "../components/Doc";
import { PageShell } from "../components/PageShell";
import { SitePage } from "../content/pages";
import useCases from "../content/use-cases.generated.json";
import "./tour.css";

const page: SitePage = {
  id: "how",
  route: "/how-it-works",
  mode: "mode-light",
  title: "How Uoink Works | Search a video by the words you remember",
  description:
    "See how to find a line in a saved YouTube transcript, check the original minute and copy the quote with its source.",
  keywords: [
    "how uoink works",
    "local corpus workflow",
    "youtube to ai workflow",
    "ai writing from sources",
    "mcp research workflow",
  ],
  html: "",
};

const tour = [
  {
    key: "library",
    label: "Library",
    alt: "Uoink Library with the Building with agents shelf open and six saved sources.",
    caption: "Start with the shelf where you saved a talk, an episode of How I AI, an X post and three articles.",
  },
  {
    key: "find",
    label: "Search",
    alt: "A search for verify the output finds a line in the YC talk at 22:43.",
    caption: "You remember “verify the output.” Search those words and one video comes up at 22:43.",
  },
  {
    key: "quote",
    label: "Quote",
    alt: "The transcript opens on the highlighted words at 22:43 with a Copy quote button.",
    caption: "Open 22:43 to check the context. Copy quote takes the title, time and link with it.",
  },
];

const steps = [
  {
    label: "Save a link.",
    body: "Click Uoink on YouTube or paste a link into the Library. Uoink saves the captions when it can get them. For a full capture, it can also transcribe audio on your computer.",
  },
  {
    label: "Put related sources together.",
    body: "Give the shelf a name you’ll remember. The video can sit next to a podcast, an X post and the article that sent you looking in the first place.",
  },
  {
    label: "Search for a few words.",
    body: "Try the phrase that stuck with you. Narrow the search to a shelf or pick Videos if you know you heard it in a talk.",
  },
  {
    label: "Check the minute.",
    body: "Open the time beside the result. Read the lines before and after it. The time in the transcript takes you back to the original video.",
  },
  {
    label: "Take the source with you.",
    body: "Copy the passage into your notes, or start a draft in Writing Studio. Keep the link so a reader can check the same moment.",
  },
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
  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to find and cite a line from a saved video with Uoink",
    description: page.description,
    step: steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.label,
      text: step.body,
    })),
  };

  return (
    <PageShell page={page}>
      <section className="product-tour" id="inside-uoink" aria-labelledby="tour-title">
        <div className="container">
          <header className="tour-intro">
            <h1 id="tour-title">Which video was that line in?</h1>
          </header>
          <fieldset className="tour-steps">
            <legend>Uoink 3.20 preview on Windows</legend>
            {tour.map((step, i) => (
              <Fragment key={step.key}>
                <input type="radio" name="tour" id={`tour-${step.key}`} aria-controls={`screen-${step.key}`}
                  aria-describedby={`caption-${step.key}`} defaultChecked={i === 0} />
                <label htmlFor={`tour-${step.key}`}><span aria-hidden="true">{i + 1}</span>{step.label}</label>
                <figure id={`screen-${step.key}`}>
                  <figcaption id={`caption-${step.key}`}>{step.caption}</figcaption>
                  <picture>
                    <source media="(max-width: 700px)" width={780} height={1424} srcSet={`/product/tour/${step.key}-narrow.webp`} />
                    <img width={2560} height={1232} alt={step.alt} src={`/product/tour/${step.key}-wide.webp`}
                      loading={i === 0 ? "eager" : "lazy"} decoding="async" />
                  </picture>
                </figure>
              </Fragment>
            ))}
          </fieldset>
        </div>
      </section>

      <section className="section" aria-labelledby="steps-title">
        <div className="container">
          <div className="tour-watch">
            <div className="doc">
              <div className="doc-head">
                <h2 className="display-l" id="steps-title">From a saved video to a quote you can <em>check.</em></h2>
              </div>
              <ol className="doc-list numbered">
                {steps.map((step, index) => (
                  <li key={step.label}>
                    <span className="num">{String(index + 1).padStart(2, "0")}</span>
                    <h3>{step.label}</h3>
                    <p>{step.body}</p>
                  </li>
                ))}
              </ol>
              <div className="ctas">
                <Link className="btn primary" href="/install">Get Uoink</Link>
                <Link className="btn ghost" href="/sources">What you can save</Link>
              </div>
            </div>
            <figure className="tour-film">
              <video controls playsInline preload="none" width={648} height={1152}
                poster="/product/tour/three-words.webp" aria-label="Find a line in a saved lecture in 24 seconds"
                aria-describedby="film-caption">
                <source src="/product/tour/three-words.mp4" type="video/mp4" />
                <track kind="captions" label="English" srcLang="en" src="/product/tour/three-words.vtt" />
                <a href="/product/tour/three-words.mp4">Watch the 24-second demo</a>
              </video>
              <figcaption id="film-caption">
                <strong>Watch the search in 24 seconds</strong>
                <span>Uoink 3.20 preview · Music only</span>
                <details>
                  <summary>What happens in the video</summary>
                  <p>
                    A search for “size of Mars” finds two saved lectures. Open 3:50 in the first one,
                    copy the passage and paste it into a note. The quote comes with a link that starts
                    just before the line.
                  </p>
                  <p>
                    Caption excerpts from <a href="https://www.youtube.com/watch?v=V9w3Fhh9BkM">Introduction to Astronomy</a> and{" "}
                    <a href="https://www.youtube.com/watch?v=noGJmYSxWd0">Astronomy with Mr Guerin</a>, both{" "}
                    <a href="https://creativecommons.org/licenses/by/4.0/">CC BY</a>. The video shows the search results and the highlighted text.
                  </p>
                </details>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" aria-labelledby="agent-title">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">Working with AI</span>
              <h2 className="display-l" id="agent-title">Ask about the whole <em>shelf.</em></h2>
              <p className="body-l">
                Try this in a connected chat after you save a few sources.
              </p>
            </div>
            <blockquote className="tour-prompt">
              Which of these talks give an example of an agent checking its own work? Show me the exact words and link to the minute in each talk.
            </blockquote>
            <p className="body-l">
              Your saved files stay on your computer. When you connect an AI client or paste a passage into a chat,
              that service can receive the material you share. You can also search and read in Uoink without connecting an AI.
            </p>
            <div className="ctas">
              <Link className="btn primary" href="/developers">Connect your AI</Link>
              <Link className="btn ghost" href="/creators">Write from your saves</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="use-cases">
        <div className="container"><div className="doc">
          <h2 id="use-cases" className="display-l">Search and cite your sources</h2>
          <ul className="doc-list">
            {useCases.pages.map(item => <li key={item.slug}><Link className="arr-link" href={item.route}>{item.title}</Link></li>)}
          </ul>
        </div></div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo) }} />
    </PageShell>
  );
}
