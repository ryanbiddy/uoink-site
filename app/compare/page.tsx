import type { Metadata } from "next";
import { pageSocials, pageTitle } from "../lib/structured-data";
import Link from "next/link";
import { PageShell } from "../components/PageShell";
import type { SitePage } from "../content/pages";
import { comparisonSlugs, getComparison } from "./comparison-data";
import "../features/row-list.css";
import "./compare.css";

const page: SitePage = {
  id: "features", route: "/compare", mode: "mode-light",
  title: "Uoink vs Recall, Snipd, Reader and NotebookLM",
  description: "Compare Uoink with Readwise Reader, Obsidian Web Clipper, NotebookLM, Recall, Snipd, Pocket and YouTube transcript MCP servers. See what each saves.",
  keywords: [], html: "",
};
export const metadata: Metadata = {
  title: pageTitle(page.title),
  description: page.description,
  alternates: { canonical: page.route },
  ...pageSocials(page),
};

const rows = [
  ...comparisonSlugs.map(getComparison),
  { slug: "notebooklm", heading: "Uoink vs NotebookLM", description: "NotebookLM keeps your notebook in Google's cloud. Uoink keeps transcripts on your computer for the AI you already use." },
];

export default function Page() {
  return <PageShell page={page}>
    <section className="hero"><div className="container"><div className="doc">
      <span className="eyebrow">compare</span><h1 className="display-xl">Compare Uoink.</h1>
      <p className="lede">Choose a tool for what you save, where you read and how your AI reaches your sources.</p>
    </div></div></section>
    <section className="section flush"><div className="container"><div className="doc">
      <ul className="doc-list row-list">
        {rows.map(({ slug, heading, description }) => <li key={slug}>
          <h2><Link className="row-link" href={`/compare/${slug}`}>{heading} <span aria-hidden="true">→</span></Link></h2>
          <p>{description}</p>
        </li>)}
      </ul>
    </div></div></section>
  </PageShell>;
}
