"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import examples from "../../content/try-examples.json";
import { SUMMARY_ERRORS, type SummaryErrorCode, type VideoSummary } from "../../try-api/shared/summary";
import { formatTimestamp, parseVideoId, watchUrl } from "../../try-api/shared/youtube";

const YOUTUBE_EMBED = "https://www.youtube-nocookie.com";
const EXAMPLE_IDS = new Set(examples.map(example => example.id));

type Problem = "invalid" | "example_missing" | SummaryErrorCode;
type State = { kind: "idle" }
  | { kind: "loading"; id: string; example: boolean }
  | { kind: "error"; problem: Problem; dailyLimit?: boolean }
  | { kind: "result"; summary: VideoSummary };

const ERROR_COPY: Record<Problem, { text: string; install?: boolean }> = {
  invalid: { text: "Paste a YouTube video link. You can also pick an example below." },
  example_missing: { text: "This example isn’t available yet. Try another example.", install: true },
  blocked: { text: "YouTube blocked our web server for this video. Uoink uses your own connection, so the web server block doesn’t apply.", install: true },
  no_captions: { text: "We couldn’t find captions for this video. Uoink can transcribe it on your computer with Whisper.", install: true },
  too_long: { text: "This video is longer than three hours. Try a shorter video." },
  not_found: { text: "We couldn’t open this video. It may be private, unavailable, or still live." },
  rate_limited: { text: "Try again in an hour, or get Uoink to summarize without the web limits.", install: true },
  server: { text: "We couldn’t finish this summary. Try again or pick an example." },
};

function isSummary(value: unknown, id: string): value is VideoSummary {
  if (!value || typeof value !== "object") return false;
  const summary = value as Partial<VideoSummary>;
  const duration = summary.durationSec;
  return summary.videoId === id && typeof summary.title === "string" && typeof summary.channel === "string"
    && typeof duration === "number" && Number.isFinite(duration) && duration > 0
    && typeof summary.tldr === "string"
    && Array.isArray(summary.topics) && summary.topics.every(topic => typeof topic === "string")
    && Array.isArray(summary.keyPoints) && summary.keyPoints.length > 0
    && summary.keyPoints.every(item => item?.verified === true && typeof item.point === "string" && typeof item.quote === "string"
      && typeof item.start === "number" && Number.isFinite(item.start) && item.start >= 0 && item.start < duration);
}

function markdownText(text: string): string {
  return text.replace(/\s+/g, " ").replace(/[\\\`*_{}\[\]()<>!|&]/g, "\\$&");
}

function asMarkdown(summary: VideoSummary): string {
  return [
    `# ${markdownText(summary.title)}`,
    `[${markdownText(summary.channel)}](${watchUrl(summary.videoId)})`,
    `## TL;DR\n\n${markdownText(summary.tldr)}`,
    `## Key points\n\n${summary.keyPoints.map(({ point, quote, start }) =>
      `- [${formatTimestamp(start)}](${watchUrl(summary.videoId, start)}) ${markdownText(point)}\n  > ${markdownText(quote)}`).join("\n\n")}`,
    `## Topics\n\n${summary.topics.map(markdownText).join(", ")}`,
  ].join("\n\n") + "\n";
}

function Result({ summary }: { summary: VideoSummary }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const [copyStatus, setCopyStatus] = useState("");
  const playerUrl = `${YOUTUBE_EMBED}/embed/${summary.videoId}?enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`;

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
    ready.current = false;

    function receive(event: MessageEvent) {
      if (event.origin !== YOUTUBE_EMBED || event.source !== iframe.current?.contentWindow || typeof event.data !== "string") return;
      try {
        const data = JSON.parse(event.data);
        if (["onReady", "initialDelivery", "infoDelivery"].includes(data?.event)) ready.current = true;
        if (data?.event === "onError") ready.current = false;
      } catch { /* Ignore messages outside YouTube's player protocol. */ }
    }

    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  function tellPlayer(event: object) {
    iframe.current?.contentWindow?.postMessage(JSON.stringify(event), YOUTUBE_EMBED);
  }

  function connectPlayer() {
    // Request the IFrame API handshake. A real player message enables seeking.
    tellPlayer({ event: "listening" });
    tellPlayer({ event: "command", func: "addEventListener", args: ["onError"] });
  }

  function seek(event: MouseEvent<HTMLAnchorElement>, seconds: number) {
    if (!ready.current || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    tellPlayer({ event: "command", func: "seekTo", args: [seconds, true] });
    tellPlayer({ event: "command", func: "playVideo", args: [] });
    iframe.current?.scrollIntoView({ block: "center" });
    iframe.current?.focus({ preventScroll: true });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(asMarkdown(summary));
      setCopyStatus("Copied to clipboard.");
    } catch {
      setCopyStatus("Couldn’t copy. You can select the summary text to copy it.");
    }
  }

  return (
    <article className="yt-result" aria-labelledby="yt-result-title">
      <header className="yt-result-head">
        <div>
          <h2 ref={heading} tabIndex={-1} id="yt-result-title">{summary.title}</h2>
          <p>{summary.channel} <span aria-hidden="true">·</span> {formatTimestamp(summary.durationSec)}</p>
        </div>
        <div className="yt-copy">
          <button className="btn ghost" type="button" onClick={copy}>Copy as Markdown</button>
          <span role="status">{copyStatus}</span>
        </div>
      </header>
      <div className="yt-overview">
        <div className="yt-video">
          <iframe
            ref={iframe}
            title={`YouTube video: ${summary.title}`}
            src={playerUrl}
            onLoad={connectPlayer}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
          <a href={watchUrl(summary.videoId)} target="_blank" rel="noreferrer">Watch on YouTube</a>
        </div>
        <section className="yt-tldr" aria-labelledby="yt-tldr-title">
          <h3 id="yt-tldr-title">TL;DR</h3>
          <p>{summary.tldr}</p>
        </section>
      </div>
      <section className="yt-points" aria-labelledby="yt-points-title">
        <h3 id="yt-points-title">Key points</h3>
        <p className="yt-context">The links start at the beginning of each section, about 30 seconds of transcript.</p>
        <ul>
          {summary.keyPoints.map(({ point, quote, start }, index) => (
            <li key={`${index}:${start}`}>
              <a className="yt-timestamp" href={watchUrl(summary.videoId, start)} target="_blank" rel="noreferrer"
                onClick={event => seek(event, start)} aria-label={`Jump to ${formatTimestamp(start)}`}>
                {formatTimestamp(start)}
              </a>
              <div>
                <p>{point}</p>
                <blockquote>“{quote}”</blockquote>
                <small><span aria-hidden="true">✓</span> Quote checked against the transcript</small>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="yt-topics" aria-labelledby="yt-topics-title">
        <h3 id="yt-topics-title">Topics</h3>
        <ul>{summary.topics.map((topic, index) => <li key={`${index}:${topic}`}>{topic}</li>)}</ul>
      </section>
    </article>
  );
}

export function Summarizer({ apiBase }: { apiBase: string }) {
  const [input, setInput] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const pending = useRef<AbortController | null>(null);

  useEffect(() => () => pending.current?.abort(), []);

  async function load(value: string) {
    pending.current?.abort();
    const id = parseVideoId(value);
    if (!id) {
      setState(apiBase ? { kind: "error", problem: "invalid" } : { kind: "idle" });
      return;
    }

    const example = EXAMPLE_IDS.has(id);
    if (!example && !apiBase) {
      setState({ kind: "idle" });
      return;
    }

    const controller = new AbortController();
    pending.current = controller;
    const { signal } = controller;
    setState({ kind: "loading", id, example });

    let problem: Problem = "server";
    let dailyLimit = false;
    try {
      if (example) {
        try {
          const response = await fetch(`/try/examples/${id}.json`, { signal });
          const body: unknown = response.ok ? await response.json() : null;
          if (isSummary(body, id) && !signal.aborted) {
            setState({ kind: "result", summary: body });
            return;
          }
        } catch {
          if (signal.aborted) return;
        }
        problem = "example_missing";
      }
      if (signal.aborted) return;
      if (apiBase) {
        setState({ kind: "loading", id, example: false });
        const url = new URL("/api/summarize", apiBase);
        url.searchParams.set("v", id);
        const response = await fetch(url, { signal, credentials: "omit" });
        const body = await response.json();
        if (signal.aborted) return;
        if (response.ok && isSummary(body, id)) {
          setState({ kind: "result", summary: body });
          return;
        }
        problem = SUMMARY_ERRORS.find(code => code === body?.error) ?? "server";
        dailyLimit = Number(response.headers.get("Retry-After")) > 3600;
      }
    } catch {
      problem = "server";
    }
    if (!signal.aborted) setState({ kind: "error", problem, dailyLimit });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void load(input);
  }

  const error = state.kind === "error" ? ERROR_COPY[state.problem] : null;
  const selectedId = state.kind === "loading" ? state.id : state.kind === "result" ? state.summary.videoId : null;

  return (
    <>
      <div className="yt-request" data-try-api={apiBase ? "on" : "off"}>
        {apiBase && <form onSubmit={submit}>
          <label htmlFor="yt-url">YouTube link</label>
          <div className="yt-form-row">
            <input id="yt-url" type="text" inputMode="url" autoComplete="off" spellCheck="false" maxLength={2048}
              aria-invalid={state.kind === "error" && state.problem === "invalid"}
              placeholder="https://www.youtube.com/watch?v=…" value={input} onChange={event => setInput(event.target.value)} />
            <button className="btn primary" type="submit" disabled={state.kind === "loading"}>Summarize</button>
          </div>
        </form>}
        <section className="yt-examples" aria-labelledby="yt-examples-title">
          <h2 id="yt-examples-title">Try an example</h2>
          <div className="yt-example-list">
            {examples.map(({ id, slug, label, channel }) => (
              <div key={id} className="yt-example-card">
                <button type="button" className="yt-example" aria-pressed={selectedId === id}
                  onClick={() => { setInput(watchUrl(id)); void load(id); }}>
                  <span>{label}</span>
                  <small>{channel}</small>
                </button>
                <Link href={`/youtube-summarizer/${slug}`} prefetch={false} aria-label={`Read summary of ${label}`}>
                  Read summary <span aria-hidden="true">→</span>
                </Link>
              </div>
            ))}
          </div>
        </section>
        <div className="yt-status" role="status">
          {state.kind === "loading" && (state.example
            ? <p>Opening the saved summary…</p>
            : <p>Getting the transcript <span aria-hidden="true">→</span> Reading it <span aria-hidden="true">→</span> Checking every quote</p>)}
        </div>
        {error && (
          <div className="yt-error">
            <p role="alert">{state.kind === "error" && state.problem === "rate_limited" && state.dailyLimit
              ? "We’ve reached today’s limit. Try again tomorrow or get Uoink to summarize without the web limits."
              : error.text}</p>
            {error.install && <Link className="btn ghost" href="/install">Get Uoink</Link>}
          </div>
        )}
      </div>
      {state.kind === "result" && <Result key={state.summary.videoId} summary={state.summary} />}
    </>
  );
}
