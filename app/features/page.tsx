import type { Metadata } from "next";
import { pageSocials, pageTitle } from "../lib/structured-data";
import Link from "next/link";
import { PageShell } from "../components/PageShell";
import { XSavesNotice } from "../components/XSavesNotice";
import { CANONICAL_URL, SitePage, pages } from "../content/pages";
import { Feature, featureCategories, features, featuresByCategory } from "./feature-data";
import "./row-list.css";

const page: SitePage = {
  ...pages.features,
  route: "/features",
  mode: "mode-light",
  title: "Uoink Features: Capture, Library, Writing and MCP",
  description:
    "Learn how to save YouTube videos and podcasts, find a quote by timestamp and search your local library with an AI assistant.",
  keywords: [
    "youtube transcript tool features",
    "local video corpus database",
    "mcp youtube server",
    "youtube hook classification",
  ],
  html: `
<section class="hero" data-screen-label="features / hero">
  <div class="container">
    <div class="doc">
      <span class="eyebrow">features</span>
      <h1 class="display-xl">Everything Uoink does.</h1>
      <p class="lede">Save a video, podcast or page. Find the line you remember and check the quote. Then use it in a draft, or ask Claude, ChatGPT or Cursor about it.</p>
      <div class="ctas"><a class="btn primary large" href="/install">Install Uoink</a><a class="btn ghost large" href="/how-it-works">See how it works</a></div>
    </div>
    <figure class="figure features-shot">
      <div class="figure-label"><span>topics</span><span>local library</span></div>
      <picture><source media="(max-width: 600px)" srcset="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" /><img src="/product/topics-overview.webp" width="1280" height="800" loading="eager" fetchpriority="high" decoding="async" alt="The Library shows eight saves. The two topics in the sidebar are “Moon and tides” and “Photosynthesis”." /></picture>
      <figcaption>Browse the sources saved in your local library. New saves land on a shelf, and you can move them.</figcaption>
    </figure>
  </div>
</section>`,
};

export const metadata: Metadata = {
  title: pageTitle(page.title),
  description: page.description,
  keywords: page.keywords,
  alternates: { canonical: "/features" },
  ...pageSocials(page),
};

// The list follows each feature's status, and the section goes away when everything has shipped.
const comingNext = features.filter((feature) => feature.status !== "shipped");

function FeatureRows({ items }: { items: Feature[] }) {
  return (
    <ul className="doc-list row-list compact">
      {items.map((feature) => (
        <li key={feature.slug}>
          <h3>
            <Link href={`/features/${feature.slug}`} className="row-link">
              {feature.title} <span aria-hidden="true">→</span>
            </Link>
          </h3>
          <p>{feature.summary}</p>
        </li>
      ))}
    </ul>
  );
}

export default function Page() {
  return (
    <PageShell page={page}>
      <section className="section" data-screen-label="features / grouped index">
        <div className="container">
          <div className="doc">
            <nav className="doc-links feature-jump" aria-label="Feature category links">
              {featureCategories.map((category) => (
                <a className="arr-link" key={category.name} href={`#${category.name.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and")}`}>
                  {category.name}
                </a>
              ))}
              {comingNext.length > 0 && <a className="arr-link" href="#coming-next">Coming next</a>}
            </nav>
            {featureCategories.map((category) => {
              const categoryFeatures = featuresByCategory(category.name).filter((feature) => feature.status === "shipped");
              const id = category.name.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and");

              return (
                <section key={category.name} id={id} className="feature-category" data-screen-label={`features / ${id}`}>
                  <div className="doc-head">
                    <h2 className="display-l">{category.name}</h2>
                    <p className="lede">{category.deck}</p>
                  </div>
                  {categoryFeatures.some((feature) => feature.slug === "twitter-video") && <XSavesNotice />}
                  <FeatureRows items={categoryFeatures} />
                </section>
              );
            })}
            {comingNext.length > 0 && (
              <section id="coming-next" className="feature-category" data-screen-label="features / coming-next">
                <div className="doc-head">
                  <h2 className="display-l">Coming next</h2>
                  <p className="lede">On the way, but not finished yet.</p>
                </div>
                <FeatureRows items={comingNext} />
              </section>
            )}
          </div>
        </div>
      </section>
      <FeatureIndexJsonLd />
    </PageShell>
  );
}

function FeatureIndexJsonLd() {
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Uoink feature inventory",
      url: `${CANONICAL_URL}/features`,
      numberOfItems: features.length,
      itemListElement: features.map((feature, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: feature.title,
        url: `${CANONICAL_URL}/features/${feature.slug}`,
      })),
    },
  ];

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}
