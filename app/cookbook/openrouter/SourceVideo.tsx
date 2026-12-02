"use client";

import { useState } from "react";

export function SourceVideo({ id, start, label, title }: {
  id: string; start: number; label: string; title: string;
}) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="ck-source-video">
      {playing ? (
        <iframe
          ref={frame => { frame?.focus(); }}
          src={`https://www.youtube-nocookie.com/embed/${id}?start=${start}&autoplay=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${title} at ${label}`}>
          <span className="ck-play" aria-hidden="true" />
          <strong>{title}</strong>
          <span>Play from {label}</span>
        </button>
      )}
      <noscript><a href={`https://www.youtube.com/watch?v=${id}&t=${start}s`}>{title} at {label} on YouTube</a></noscript>
    </div>
  );
}
