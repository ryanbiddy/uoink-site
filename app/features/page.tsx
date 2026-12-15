import type { Metadata } from "next";
import { pageSocials, pageTitle } from "../lib/structured-data";
import Link from "next/link";
import { PageShell } from "../components/PageShell";
import { getFeatureLogoKeys, PlatformLogoStrip } from "../components/PlatformLogoStrip";
import { CANONICAL_URL, SitePage, pages } from "../content/pages";
import { featureCategories, features, featuresByCategory } from "./feature-data";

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
      <span class="eyebrow">feature inventory</span>
      <h1 class="display-xl">Everything Uoink does.</h1>
      <p class="lede">Capture the source, build the library, assemble workspaces, verify claims, then hand the evidence to Claude, ChatGPT, Cursor, or an MCP agent.</p>
      <div class="ctas"><a class="btn primary large" href="/install">Install Uoink</a><a class="btn ghost large" href="/api/features-manifest">Manifest JSON</a></div>
    </div>
    <figure class="figure">
      <div class="figure-label"><span>topics</span><span>local library</span></div>
      <img src="/product/topics-overview.webp" width="1280" height="800" loading="eager" fetchpriority="high" decoding="async" alt="The Library shows eight saves. The two topics in the sidebar are “Moon and tides” and “Photosynthesis”." />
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
            </nav>
            {featureCategories.map((category) => {
              const categoryFeatures = featuresByCategory(category.name);
              const id = category.name.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and");

              return (
                <section key={category.name} id={id} className="feature-category" data-screen-label={`features / ${id}`}>
                  <div className="doc-head">
                    <span className="eyebrow">{category.name}</span>
                    <h2 className="display-l">{category.name}</h2>
                    <p className="lede">{category.deck}</p>
                  </div>
                  <ul className="doc-list linked">
                    {categoryFeatures.map((feature) => (
                      <li key={feature.slug}>
                        <Link href={`/features/${feature.slug}`} className="doc-row">
                          <span className="row-meta">
                            <PlatformLogoStrip logos={getFeatureLogoKeys(feature)} compact />
                            <span className={`feature-status ${feature.status.replaceAll(" ", "-")}`}>{feature.status}</span>
                          </span>
                          <h3>{feature.title}</h3>
                          <p>{feature.summary}</p>
                          <span className="arr-link">Open feature -&gt;</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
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
