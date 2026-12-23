import type { Metadata } from "next";
import { pageSocials } from "../lib/structured-data";
import Link from "next/link";
import { DocRule } from "../components/Doc";
import { PageShell } from "../components/PageShell";
import { CANONICAL_URL, SitePage } from "../content/pages";
import { BlogIndexClient } from "./BlogIndexClient";
import { blogArticles, blogTags } from "./blog-data";

const page: SitePage = {
  id: "blog",
  route: "/blog",
  mode: "mode-light",
  title: "YouTube Research and AI Agents: Field Notes",
  description:
    "Study how creators open YouTube videos, check an AI quote against the transcript, and search saved sources from your editor with MCP.",
  keywords: [
    "youtube hook types",
    "youtube research workflow",
    "local-first AI tools",
    "MCP YouTube agent",
    "creator research blog",
  ],
  html: `
<section class="hero" data-screen-label="blog / hero">
  <div class="container">
    <div class="doc">
      <span class="eyebrow">field notes</span>
      <h1 class="display-xl">The working notes behind Uoink.</h1>
      <p class="lede">See how creators open a video, how to find a quote you half remember and how to check what an AI agent wrote against the source.</p>
      <div class="ctas"><a class="btn primary large" href="/install">Get Uoink</a></div>
      <p class="doc-links"><a class="arr-link" href="/blog/rss.xml">Follow by RSS</a></p>
    </div>
  </div>
</section>`,
};

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  keywords: page.keywords,
  alternates: {
    canonical: "/blog",
    types: { "application/rss+xml": "/blog/rss.xml" },
  },
  ...pageSocials(page),
};

export default function BlogPage() {
  return (
    <PageShell page={page}>
      <BlogIndexClient articles={blogArticles} tags={blogTags} />
      <DocRule />
      <section className="section" data-screen-label="blog / agent ingest">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">keep going</span>
              <h2 className="display-m">More about Uoink.</h2>
            </div>
            <nav className="doc-links" aria-label="More about Uoink">
              <Link className="arr-link" href="/features">Features</Link>
              <Link className="arr-link" href="/mcp">For AI agents</Link>
              <a className="arr-link" href="/llms-full.txt">Plain text for AI (llms-full.txt)</a>
              <a className="arr-link" href="/blog/rss.xml">RSS feed</a>
            </nav>
          </div>
        </div>
      </section>
      <BlogIndexJsonLd />
    </PageShell>
  );
}

function BlogIndexJsonLd() {
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: "Uoink Field Notes",
      description: page.description,
      url: `${CANONICAL_URL}/blog`,
      blogPost: blogArticles.map((article) => ({
        "@type": "BlogPosting",
        headline: article.title,
        description: article.dek,
        datePublished: article.publishedAt,
        url: `${CANONICAL_URL}/blog/${article.slug}`,
        keywords: article.tags.join(", "),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Uoink launch article cluster",
      numberOfItems: blogArticles.length,
      itemListElement: blogArticles.map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: article.title,
        url: `${CANONICAL_URL}/blog/${article.slug}`,
      })),
    },
  ];

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}
