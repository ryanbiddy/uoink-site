import { pageSocials, pageTitle } from "../../lib/structured-data";
import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "../../components/Doc";
import { PageShell } from "../../components/PageShell";
import { SitePage, FaqItem } from "../../content/pages";
import { PRODUCT_STATUS } from "../../content/product-status";
import "../compare.css";

const faq: FaqItem[] = [
  {
    question: "Is Uoink a local NotebookLM alternative?",
    answer:
      "Yes, for the video-and-research use case. Both let you ask questions grounded in sources instead of a model's guesses. The difference: NotebookLM runs in Google's cloud on your Google account; Uoink runs on your machine, saves sources to your own disk, needs no account, and is open source (MIT). Captures are stored locally. AI features, connected agents, exports and synced mirror folders can share content. If you pair computers over Tailscale, each receives a text copy of the other’s saves.",
  },
  {
    question: "What does NotebookLM do that Uoink doesn't?",
    answer:
      "NotebookLM is a polished cloud app with Audio Overviews (a generated podcast-style summary), a hosted chat UI, and no install. It runs on Gemini and works on any OS in a browser. If you want a zero-install, cross-platform, cloud notebook, NotebookLM is excellent.",
  },
  {
    question: "What does Uoink do that NotebookLM doesn't?",
    answer:
      "Uoink captures more than a YouTube URL: timestamped screenshots, top comments, channel context, and a JSON sidecar, all saved as Markdown you own. It exposes your corpus to Claude Desktop and Cursor as MCP tools, and to any agent via an OpenAPI bridge. The library stays on your disk without a Uoink account. Source requests, model downloads and dependency telemetry can still contact outside services.",
  },
  {
    question: "Which should I use?",
    answer:
      "Use NotebookLM if you want a hosted, cross-platform notebook with audio summaries and zero setup. Use Uoink if you want to own your sources on disk, feed them to your own AI agents over MCP, and keep a local copy of your sources. They're not mutually exclusive; Uoink's Markdown corpora import cleanly into other tools, including NotebookLM.",
  },
  {
    question: "Is Uoink free?",
    answer:
      "Yes, free and open source (MIT). Core capture needs no API key. Optional AI features use your own Anthropic key and are off by default. NotebookLM has a free tier with usage limits and a paid plan.",
  },
  {
    question: "Does Uoink work on Mac?",
    answer:
      `${PRODUCT_STATUS.mac.visible} NotebookLM, being browser-based, works on any OS now.`,
  },
];

const page: SitePage = {
  id: "features",
  route: "/compare/notebooklm",
  mode: "mode-light",
  title: "Uoink vs NotebookLM: Local, Video-Native, MCP",
  description:
    "Compare NotebookLM with Uoink, an open-source alternative that saves videos and podcasts on disk for Claude, Cursor or another MCP agent to search.",
  keywords: [
    "notebooklm alternative",
    "local notebooklm",
    "notebooklm vs uoink",
    "private notebooklm alternative",
    "open source notebooklm",
    "youtube ai research local",
  ],
  html: "",
  faq,
};

export const metadata: Metadata = {
  title: pageTitle(page.title),
  description: page.description,
  keywords: page.keywords,
  alternates: { canonical: page.route },
  ...pageSocials(page),
};

const rows: { feature: string; uoink: string; notebooklm: string }[] = [
  { feature: "Where it runs", uoink: "Your machine (local-first)", notebooklm: "Google cloud" },
  { feature: "Account required", uoink: "None", notebooklm: "Google account" },
  { feature: "Where sources live", uoink: "Your disk, as Markdown you own", notebooklm: "Google's servers" },
  { feature: "YouTube capture", uoink: "Transcript + screenshots + comments + metadata", notebooklm: "Transcript from a URL" },
  { feature: "Podcasts", uoink: "RSS + local Whisper, optional speaker labels", notebooklm: "Audio upload" },
  { feature: "Agent / MCP access", uoink: "Local MCP server + OpenAPI bridge", notebooklm: "No public MCP surface" },
  { feature: "Audio Overviews", uoink: "No", notebooklm: "Yes" },
  { feature: "Cost", uoink: "Free, open source (MIT)", notebooklm: "Free tier + paid plan" },
  { feature: "Platform", uoink: PRODUCT_STATUS.mac.visible, notebooklm: "Any OS (browser)" },
  { feature: "Telemetry", uoink: "Off by default; optional anonymous counts", notebooklm: "Standard Google product data" },
];

export default function Page() {
  return (
    <PageShell page={page}>
      <article className="comparison-page">
        <section className="hero" data-screen-label="compare notebooklm / hero">
          <div className="container">
            <div className="doc">
              <Link className="eyebrow" href="/compare">All comparisons</Link>
              <h1 className="display-xl">Uoink vs NotebookLM</h1>
              <p className="lede">
                NotebookLM is a great cloud notebook. Uoink is the local, open-source alternative: it saves your videos, podcasts and articles to your own disk and hands them to Claude, Cursor or any MCP agent, with no account and no cloud.
              </p>
              <div className="ctas">
                <Link className="btn primary large" href="/install">
                  Get Uoink
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="section flush" data-screen-label="compare notebooklm / table">
          <div className="container">
            <div className="doc comparison-prose">
              <section>
                <h2>Pick NotebookLM if</h2>
                <ul>
                  <li>You want zero setup. It’s a hosted notebook that works in a browser on any OS.</li>
                  <li>You want Audio Overviews, which are generated podcast-style summaries.</li>
                  <li>You want a polished cloud app with a hosted chat, running on Gemini.</li>
                </ul>
              </section>
              <h2>Pick Uoink if</h2>
              <ul>
                <li>You want to own your sources on disk, as Markdown, without an account.</li>
                <li>You want more than the transcript from a YouTube video: timestamped screenshots, top comments and channel context too.</li>
                <li>You want to feed your sources to your own AI agents over MCP.</li>
              </ul>
              <h2>Feature comparison</h2>
              <div className="table-wrap" role="region" aria-label="Uoink vs NotebookLM comparison" tabIndex={0}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Feature</th>
                      <th scope="col">Uoink</th>
                      <th scope="col">NotebookLM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.feature}>
                        <th scope="row">{row.feature}</th>
                        <td>{row.uoink}</td>
                        <td>{row.notebooklm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h2>Common questions</h2>
              <FaqList items={faq} />
            </div>
          </div>
        </section>
        <div className="container">
          <div className="doc">
            <Link className="btn ghost" href="/compare">All comparisons</Link>
          </div>
        </div>
      </article>
    </PageShell>
  );
}
