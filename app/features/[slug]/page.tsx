import type { Metadata } from "next";
import { pageSocials, pageTitle } from "../../lib/structured-data";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "../../components/PageShell";
import { XSavesNotice } from "../../components/XSavesNotice";
import { getFeatureLogoKeys, PlatformLogoStrip } from "../../components/PlatformLogoStrip";
import { CANONICAL_URL, GITHUB_URL, SitePage, VERSION } from "../../content/pages";
import { Feature, featureBySlug, features, getRelatedFeatures } from "../feature-data";
import { toolPath } from "../../content/mcp-tool-pages";
import useCases from "../../content/use-cases.generated.json";
import { EmbedMode } from "./EmbedMode";

// Features that save X posts or videos, for the known-issue notice.
const X_FEATURES = ["twitter-video", "right-click-any-link", "import-saves"];

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return features.map((feature) => ({ slug: feature.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const feature = featureBySlug.get(slug);
  if (!feature) return {};

  const title = feature.metaTitle ?? feature.title;
  const description = feature.description ?? feature.summary;

  return {
    title: pageTitle(title),
    description,
    keywords: feature.keywords,
    alternates: { canonical: `/features/${feature.slug}` },
    ...pageSocials({ route: `/features/${feature.slug}`, title, description }),
  };
}

export default async function FeaturePage({ params }: Props) {
  const { slug } = await params;
  const feature = featureBySlug.get(slug);
  if (!feature) notFound();
  const installUrl = feature.slug === "headless-linux" ? "/install#linux" : "/install";

  const mcpHeading = feature.mcpNote ? "Using an AI assistant" : "MCP tools";
  const page: SitePage = {
    id: "features",
    route: `/features/${feature.slug}`,
    mode: "mode-light",
    title: feature.metaTitle ?? feature.title,
    description: feature.summary,
    keywords: feature.keywords,
    html: "",
  };

  return (
    <PageShell page={page}>
      <EmbedMode />
      <article className="feature-page" data-screen-label={`feature / ${feature.slug}`}>
        <section className="hero feature-hero">
          <div className="container hero-grid">
            <div className="copy">
              <p className="crumb">
                <Link href="/features">Features</Link> / {feature.category}
              </p>
              {feature.status !== "shipped" && (
                <span className="eyebrow">{feature.status === "in flight" ? "coming soon" : feature.status}</span>
              )}
              <h1 className="display-xl">{feature.title}</h1>
              <p className="lede">{feature.summary}</p>
              {X_FEATURES.includes(feature.slug) && <XSavesNotice />}
              <div className="ctas">
                <a className="btn primary large" href={installUrl}>
                  Install Uoink
                </a>
                <Link className="btn ghost large" href="/features">
                  Back to features
                </Link>
              </div>
            </div>
            <FeatureVisual feature={feature} />
          </div>
        </section>

        <section className="section flush">
          <div className="container feature-detail-grid">
            <div className="feature-copy">
              <section id="what-it-does" data-screen-label={`feature / ${feature.slug} / what it does`}>
                <h2 className="display-m">What you can do</h2>
                <p>{feature.whatItDoes}</p>
              </section>

              <section id="getting-started" data-screen-label={`feature / ${feature.slug} / getting started`}>
                <h2 className="display-m">Get started</h2>
                <ol className="feature-steps">
                  {feature.gettingStarted.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </section>

              <section id="behind-scenes" data-screen-label={`feature / ${feature.slug} / behind scenes`}>
                <h2 className="display-m">How it works</h2>
                <p>{feature.behindScenes}</p>
              </section>

              {feature.instructions && (
                <section id="commands">
                  <h2 className="display-m">From the command line</h2>
                  <pre className="code-block"><code>{feature.instructions.command}</code></pre>
                  <p>
                    <a href={`${GITHUB_URL}/blob/${VERSION}/docs/${feature.instructions.guide}`}>
                      {feature.instructions.guideText}
                    </a>
                  </p>
                </section>
              )}

              <section id="mcp-reference" data-screen-label={`feature / ${feature.slug} / mcp`}>
                <h2 className="display-m">{mcpHeading}</h2>
                {feature.mcpTools.length ? (
                  <div className="feature-tool-list">
                    {feature.mcpTools.map((tool) => (
                      <Link key={tool} href={toolPath(tool)} prefetch={false}><code>{tool}</code></Link>
                    ))}
                  </div>
                ) : (
                  <p>{feature.mcpNote ?? "This feature runs without a dedicated MCP tool. Your AI can still search what it saves."}</p>
                )}
                {feature.mcpExample ? (
                  <pre className="code-block">
                    <code>{feature.mcpExample}</code>
                  </pre>
                ) : null}
                <p>
                  See the <Link href="/mcp">connection guide</Link> or the{" "}
                  <a href="/mcp/manifest.json">MCP manifest</a>.
                </p>
              </section>

              <section id="try-it-now" data-screen-label={`feature / ${feature.slug} / try it`}>
                <h2 className="display-m">Try it in Uoink</h2>
                <p>{feature.cta}</p>
                <div className="ctas">
                  <a className="btn primary large" href={installUrl}>
                    Install Uoink
                  </a>
                </div>
              </section>
            </div>

            <div className="feature-side">
              <nav className="side-block feature-contents" aria-label="On this page">
                <span className="eyebrow">on this page</span>
                <div className="related-list">
                  <a href="#what-it-does">What you can do</a>
                  <a href="#getting-started">Get started</a>
                  <a href="#behind-scenes">How it works</a>
                  {feature.instructions && <a href="#commands">From the command line</a>}
                  <a href="#mcp-reference">{mcpHeading}</a>
                  <a href="#try-it-now">Try it in Uoink</a>
                </div>
              </nav>
              <div className="side-block">
                <span className="eyebrow">related</span>
                <div className="related-list">
                  {useCases.pages.filter(item => item.guide === feature.slug).map(item => (
                    <Link key={item.slug} href={item.route}>{item.title}</Link>
                  ))}
                  {getRelatedFeatures(feature).map((related) => (
                    <Link key={related.slug} href={`/features/${related.slug}`}>
                      {related.title}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="side-block">
                <span className="eyebrow">source</span>
                <a className="arr-link" href={GITHUB_URL}>
                  Read the source on GitHub →
                </a>
              </div>
            </div>
          </div>
        </section>
      </article>
      <FeatureJsonLd feature={feature} />
    </PageShell>
  );
}

// The release each screenshot was taken in, where we know it.
const SCREENSHOTS_FROM_3_20 = ["deep-research", "writing-studio", "memory-search", "youtube-shorts"];

// A real product screenshot, labelled with its category, version and platforms.
// Features without a screenshot use a text-only hero.
function FeatureVisual({ feature }: { feature: Feature }) {
  if (feature.facts) {
    return (
      <aside className="facts" aria-labelledby="feature-facts">
        <p id="feature-facts" className="facts-head"><span>{feature.facts.heading}</span></p>
        <dl className="facts-list">
          {feature.facts.rows.map(([term, detail]) => (
            <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>
          ))}
        </dl>
      </aside>
    );
  }
  if (!feature.screenshot?.src) return null;
  const { narrow } = feature.screenshot;
  const shownIn = feature.instructions ? "3.21" : SCREENSHOTS_FROM_3_20.includes(feature.slug) ? "3.20" : null;

  return (
    <figure className={`figure${feature.slug === "twitter-video" ? " tweet" : ""}`}>
      <div className="figure-label">
        <span>{feature.category}</span>
        {shownIn && <span>Screenshot from {shownIn}</span>}
        <PlatformLogoStrip logos={getFeatureLogoKeys(feature)} compact />
      </div>
      <div className={feature.slug === "in-page-button" ? "button-screenshot" : undefined}>
        <picture>
          {narrow && (
            <source
              media="(max-width: 700px)"
              srcSet={narrow.src2x ? `${narrow.src} 1x, ${narrow.src2x} 2x` : narrow.src}
              width={narrow.width}
              height={narrow.height}
            />
          )}
          <Image
            src={feature.screenshot.src}
            alt={feature.screenshot.alt}
            width={feature.screenshot.width ?? 1280}
            height={feature.screenshot.height ?? 800}
            priority={!feature.screenshot.narrow}
            loading={feature.screenshot.narrow ? "eager" : undefined}
            fetchPriority={feature.screenshot.narrow ? "high" : undefined}
          />
        </picture>
        {feature.slug === "in-page-button" && (
          <span className="button-detail" aria-hidden="true">
            <Image src={feature.screenshot.src} alt="" width={1280} height={800} />
          </span>
        )}
      </div>
      <figcaption>
        {feature.screenshot.title}{" "}
        {feature.slug === "in-page-button" && (
          <> Shown with <a href="https://www.youtube.com/watch?v=V9w3Fhh9BkM">The Origin of the Moon</a> and a thumbnail for <a href="https://www.youtube.com/watch?v=Gg7QsqdoZbg">Mercury</a>, OpenStax lectures by Introduction to Astronomy (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY</a>). Impact illustration by NASA/JPL-Caltech.</>
        )}
        {feature.slug === "deep-research" && (
          <> Compare the <a href="https://www.youtube.com/watch?v=noGJmYSxWd0&amp;t=44s">collision at 0:44</a> with the <a href="https://www.youtube.com/watch?v=noGJmYSxWd0&amp;t=161s">alternative at 2:41</a> in Astronomy with Mr Guerin’s <em>The Moon</em>.</>
        )}
        {feature.slug === "youtube-shorts" && (
          <> The link is <a href="https://www.youtube.com/shorts/bTC5IUiFNNM">Fernando Braga’s lunar eclipse Short</a>.</>
        )}
        <a href={feature.screenshot.src} className="feature-full">View full size</a>
      </figcaption>
    </figure>
  );
}

function FeatureJsonLd({ feature }: { feature: Feature }) {
  const url = `${CANONICAL_URL}/features/${feature.slug}`;
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: feature.instructions ? feature.title : `Use ${feature.title} in Uoink`,
      description: feature.summary,
      step: feature.gettingStarted.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: `Step ${index + 1}`,
        text: step,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: feature.metaTitle ?? feature.title,
      description: feature.summary,
      url,
      isPartOf: { "@type": "WebSite", name: "Uoink", url: CANONICAL_URL },
    },
  ];

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }} />;
}
