import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import examples from "../../../content/try-examples.json";
import type { VideoSummary } from "../../../try-api/shared/summary";
import { formatTimestamp, watchUrl } from "../../../try-api/shared/youtube";
import { PageShell } from "../../components/PageShell";
import { CANONICAL_URL, type SitePage } from "../../content/pages";
import { JsonLd, pageSocials } from "../../lib/structured-data";
import "../summarizer.css";
import "./notes.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return examples.map(({ slug }) => ({ slug }));
}

function exampleFor(slug: string) {
  const example = examples.find(item => item.slug === slug);
  if (!example) notFound();
  return { ...example, route: `/youtube-summarizer/${example.slug}` };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const example = exampleFor((await params).slug);
  return {
    title: example.title,
    description: example.description,
    alternates: { canonical: example.route },
    ...pageSocials(example),
  };
}

export default async function SummaryPage({ params }: Props) {
  const example = exampleFor((await params).slug);
  // Only the checked-in catalog determines filenames. No request to YouTube on page load.
  const file = join(process.cwd(), "public", "try", "examples", example.id + ".json");
  const video: VideoSummary = JSON.parse(readFileSync(file, "utf8"));
  if (video.videoId !== example.id || !video.keyPoints.length ||
      !video.keyPoints.every(p => p.verified && p.quote.trim() && p.start >= 0 && p.start < video.durationSec)) {
    throw new Error(`Invalid timestamped example: ${example.slug}`);
  }
  const page: SitePage = {
    id: "youtubeSummarizer", mode: "mode-light", route: example.route,
    title: example.title, description: example.description, keywords: video.topics, html: "",
  };
  const source = watchUrl(example.id);
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: example.label + " summary",
    description: example.description,
    mainEntityOfPage: CANONICAL_URL + page.route,
    inLanguage: "en",
    isBasedOn: { "@type": "CreativeWork", name: video.title, url: source },
  };

  return (
    <PageShell page={page}>
      <JsonLd data={article} />
      <article className="yt-tool yt-notes container">
        <header className="yt-hero">
          <Link className="yt-back" href="/youtube-summarizer">← All video summaries</Link>
          <p className="yt-byline">{example.channel} · {formatTimestamp(video.durationSec)} · Video summary</p>
          <h1>{example.label}</h1>
          <p className="yt-intro">
            {example.intro.map(({ point, text }, i) => {
              const time = formatTimestamp(video.keyPoints[point - 1].start);
              return (
                <span key={point}>{i > 0 && " "}{text}{" "}
                  <a href={`#point-${point}`} aria-label={`Read the transcript quote at ${time}`}>{time}</a>
                </span>
              );
            })}
          </p>
          <a className="yt-source" href={source}>Watch the full video on YouTube <span aria-hidden="true">↗</span></a>
        </header>
        <section className="yt-result yt-points" aria-labelledby="points-heading">
          <h2 id="points-heading">Key points and timestamps</h2>
          <p className="yt-context">Each timestamp opens YouTube at the start of a transcript section. Each section covers about 30 seconds, so you may hear some context first.</p>
          <ol>
            {video.keyPoints.map(({ point, quote, start }, index) => (
              <li key={index} id={`point-${index + 1}`}>
                <a className="yt-timestamp" href={watchUrl(example.id, start)}
                  aria-label={`Play the section for point ${index + 1} from ${formatTimestamp(start)} on YouTube`}>
                  {formatTimestamp(start)}
                </a>
                <div>
                  <p>{point}</p>
                  <blockquote cite={watchUrl(example.id, start)}>“{quote}”</blockquote>
                  <a className="yt-permalink" href={`#point-${index + 1}`}>Link to point {index + 1}</a>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="yt-desktop" aria-labelledby="own-video">
          <div>
            <h2 id="own-video">Find a quote in your own videos</h2>
            <p>Save a YouTube link in the desktop app. Search the transcript and open the video at the line you remember.</p>
          </div>
          <Link className="btn primary" href="/get">Get Uoink</Link>
        </section>
        <nav className="yt-related" aria-label="More video summaries">
          <h2>More video summaries</h2>
          <ul>
            {examples.filter(item => item.id !== example.id).map(item => (
              <li key={item.id}>
                <Link href={`/youtube-summarizer/${item.slug}`}>{item.label} <span>{item.channel}</span></Link>
              </li>
            ))}
          </ul>
        </nav>
      </article>
    </PageShell>
  );
}
