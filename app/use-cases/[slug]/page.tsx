import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TopNav } from "../../components/TopNav";
import { SiteFooter } from "../../components/SiteFooter";
import data from "../../content/use-cases.generated.json";
import { toolPath } from "../../content/mcp-tool-pages";
import styles from "./use-case.module.css";
import { breadcrumbs, JsonLd, socialImages, softwareApplication } from "../../lib/structured-data";

export const dynamicParams = false;
export function generateStaticParams() { return data.pages.map(({ slug }) => ({ slug })); }
type Props = { params: Promise<{ slug: string }> };
async function findPage(params: Props["params"]) {
  const { slug } = await params;
  return data.pages.find(page => page.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await findPage(params);
  return { title: page.title, description: page.description, alternates: { canonical: page.route },
    openGraph: { ...socialImages.openGraph, title: page.title, description: page.description, url: page.route },
    twitter: { ...socialImages.twitter, title: page.title, description: page.description } };
}
export default async function Page({ params }: Props) {
  const page = await findPage(params);
  return <div className={`site-root mode-light ${styles.page}`}>
    <TopNav active="/how-it-works" />
    <main className="container">
      <article className="doc">
        <header className={styles.intro}>
          <Link className="arr-link" href="/how-it-works">How Uoink works</Link>
          <h1 className="display-xl">{page.title}</h1>
          <p className="lede">{page.intro}</p>
          <p>Uoink is a free desktop app that keeps searchable transcripts of what you save on your own computer. {page.sourceFact} {data.facts.storage}</p>
        </header>
        <section aria-labelledby="setup">
          <h2 id="setup">Start with a saved source</h2>
          <p>{page.setup}</p>
          <p><Link href={`/features/${page.guide}`}>{page.guideText}</Link> · <Link href="/mcp#server">Set up your AI client</Link></p>
          <h3>Ask your connected AI</h3>
          <blockquote className={styles.prompt}>{page.prompt}</blockquote>
        </section>
        <section aria-labelledby="flow">
          <h2 id="flow">Search, then get the evidence</h2>
          <ol className="doc-list numbered">
            {data.flow.map((call, index) => <li key={call.name} style={{ alignItems: "baseline" }}>
              <span className="num">{String(index + 1).padStart(2, "0")}</span>
              <h3 style={{ margin: 0 }}><Link href={toolPath(call.name)} prefetch={false}><code>{call.name}</code></Link></h3>
              <p style={{ margin: "4px 0 10px" }}>{index === 0 ? "Replace YOUR_TOPIC with what you want to find." : "Choose a source from the search results. Replace VIDEO_ID_FROM_SEARCH with its video_id."}</p>
              <pre className={`code-block ${styles.code}`} style={{ width: "100%" }}><code>{JSON.stringify(call, null, 2)}</code></pre>
            </li>)}
          </ol>
          <p>The full and core toolsets include both calls. If you use the search toolset, replace <code>get_evidence_card</code> in step 2 with <Link href={toolPath(data.searchCard.name)} prefetch={false}><code>{data.searchCard.name}</code></Link>. Keep the same <code>video_id</code>, even for a podcast episode.</p>
        </section>
        <section aria-labelledby="quote">
          <h2 id="quote">Check before quoting</h2>
          <p>{data.facts.search} If the passage is missing, check <code>citation_reason</code>. A match in a title alone gives you a lead but no words to quote.</p>
          <p><Link href="/llms.txt">Uoink facts</Link> · <Link href="/mcp/manifest.json">Tool schemas</Link></p>
        </section>
        <section className={styles.install} aria-labelledby="install">
          <h2 id="install">Try it with your library</h2>
          <p>{data.facts.platform} <Link href="/install">Follow the installation steps.</Link></p>
          <div className="ctas"><Link className="btn primary" href="/install">Install Uoink</Link></div>
        </section>
        <JsonLd data={breadcrumbs([["How it works", "/how-it-works"], [page.title, page.route]])} />
        <JsonLd data={softwareApplication()} />
      </article>
    </main>
    <SiteFooter />
  </div>;
}
