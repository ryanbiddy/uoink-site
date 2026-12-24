export const SUMMARY_ERRORS = ["blocked", "no_captions", "too_long", "not_found", "rate_limited", "server"] as const;

export type SummaryErrorCode = typeof SUMMARY_ERRORS[number];

export type VerifiedPoint = {
  point: string;
  quote: string;
  start: number;
  verified: true;
};

export type VideoSummary = {
  videoId: string;
  title: string;
  channel: string;
  durationSec: number;
  tldr: string;
  keyPoints: VerifiedPoint[];
  topics: string[];
  transcriptSource: "youtube" | "scrapecreators";
  model: string;
  generatedAt: string;
};
