import type { ReactNode } from "react";
import { fileUrl, type Photo } from "../../content/cookbook-openrouter";

export function Receipt({ rows, total, totalLabel = "Cost" }: {
  rows: [string, string][]; total?: string; totalLabel?: string;
}) {
  return (
    <dl className="ck-receipt">
      {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      {total && <div className="ck-receipt-total"><dt>{totalLabel}</dt><dd>{total}</dd></div>}
    </dl>
  );
}

export function Pre({ children }: { children: string }) {
  return <pre className="code-block" tabIndex={0}><code>{children}</code></pre>;
}

type Excerpt = { python: string; file: string; curl: string; curlFile: string };

export function Code({ example, compact = false }: { example: Excerpt; compact?: boolean }) {
  const content = (
    <>
      {compact && <Pre>{`python ${example.file}`}</Pre>}
      <Pre>{example.python}</Pre>
      <a href={fileUrl(example.file)}>{example.file}</a>
      <details className="ck-curl">
        <summary>{compact ? "See the curl request" : "Run one edit with curl"}</summary>
        <Pre>{`bash ${example.curlFile}`}</Pre>
        <Pre>{example.curl}</Pre>
        <p>The script’s <code>call</code> helper passes the key to curl on standard input.</p>
        <a href={fileUrl(example.curlFile)}>{example.curlFile}</a>
      </details>
    </>
  );
  return compact
    ? <details className="ck-code"><summary>Run this recipe</summary>{content}</details>
    : <div className="ck-code">{content}</div>;
}

export function Picture({ photo, alt, label, detail }: {
  photo: Photo; alt: string; label: string; detail?: string;
}) {
  return (
    <figure className="ck-picture">
      <a href={photo.src} aria-label={`Open full-size image: ${alt}`}>
        {/* Static export serves the sized run artifacts directly, without an image client component. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...photo} alt={alt} loading="lazy" decoding="async" />
      </a>
      <figcaption><strong>{label}</strong>{detail && <span>{detail}</span>}</figcaption>
    </figure>
  );
}

export function Audio({ src, label }: { src: string; label: string }) {
  return <audio src={src} aria-label={label} controls preload="none" />;
}

export function Film({ video, poster, captions, label }: {
  video: string; poster?: string; captions?: string; label: string;
}) {
  return (
    <video className="ck-film" controls playsInline preload="none" {...{ loading: "lazy" }} poster={poster} aria-label={label}>
      <source src={video} type="video/mp4" />
      {captions && <track kind="captions" srcLang="en" label="English" src={captions} default />}
    </video>
  );
}

export function Section({ id, title, children, wide = false }: {
  id: string; title: string; children: ReactNode; wide?: boolean;
}) {
  return (
    <section id={id} className={wide ? "ck-section ck-wide" : "ck-section"} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}
