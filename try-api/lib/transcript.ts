import { z } from "zod";
import { watchUrl } from "../shared/youtube";
import { asSummaryError, SummaryError } from "./errors";

export type Segment = { start: number; text: string };
type VideoDetails = { title: string; channel: string; durationSec: number };
type Transcript = VideoDetails & { segments: Segment[]; source: "youtube" | "scrapecreators" };

const MAX_DURATION = 3 * 60 * 60;
const PLAYER_URL = "https://www.youtube.com/youtubei/v1/player";
const CLIENT_VERSION = "20.10.38";
const ANDROID_HEADERS = {
  "user-agent": `com.google.android.youtube/${CLIENT_VERSION} (Linux; U; Android 11) gzip`,
  "x-youtube-client-name": "3",
  "x-youtube-client-version": CLIENT_VERSION,
};
const TIMEOUT_MS = 8_000;
const trackSchema = z.object({ baseUrl: z.string(), languageCode: z.string(), kind: z.string().optional() });
type Track = z.infer<typeof trackSchema>;

const playerSchema = z.object({
  playabilityStatus: z.object({ status: z.string(), reason: z.string().optional() }),
  videoDetails: z.object({
    videoId: z.string(),
    title: z.string(),
    author: z.string(),
    lengthSeconds: z.string(),
    isLive: z.boolean().optional(),
    isPrivate: z.boolean().optional(),
  }).optional(),
  captions: z.object({
    playerCaptionsTracklistRenderer: z.object({ captionTracks: z.array(trackSchema).optional() }).optional(),
  }).optional(),
});

const captionEvent = z.object({
  tStartMs: z.number().nonnegative(),
  segs: z.array(z.object({ utf8: z.string() })).optional(),
});
const json3Schema = z.object({ events: z.array(z.unknown()) });

const scrapeDetailsSchema = z.object({
  success: z.literal(true),
  id: z.string(),
  title: z.string(),
  channel: z.object({ title: z.string() }),
  durationMs: z.number().positive(),
});
const scrapeTranscriptSchema = z.object({
  success: z.literal(true),
  videoId: z.string(),
  transcript: z.array(z.object({ startMs: z.string().regex(/^\d+(?:\.\d+)?$/), text: z.string() })).nullish(),
});

function captionText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function sortSegments(segments: Segment[]): Segment[] {
  return segments.filter(segment => Number.isFinite(segment.start) && segment.text).sort((a, b) => a.start - b.start);
}

export function parseJson3(value: unknown): Segment[] {
  const { events } = json3Schema.parse(value);
  return sortSegments(events.flatMap(event => {
    const parsed = captionEvent.safeParse(event);
    if (!parsed.success || !parsed.data.segs) return [];
    return [{
      start: parsed.data.tStartMs / 1000,
      text: captionText(parsed.data.segs.map(segment => segment.utf8).join("")),
    }];
  }));
}

export function pickCaptionTrack(tracks: Track[]): Track | undefined {
  const english = tracks.filter(track => /^en(?:-|$)/i.test(track.languageCode));
  return english.find(track => track.kind !== "asr") ?? english[0] ?? tracks[0];
}

export function playabilityError(status: string, reason = ""): SummaryError | undefined {
  if (status === "OK") return undefined;
  if (/confirm (?:that )?you(?:['’]re| are) not a bot|too many requests/i.test(reason)) {
    return new SummaryError("blocked", "YouTube blocked transcript access for this connection.");
  }
  if (/private|unavailable|removed|age-restrict|confirm your age|members.only|does not exist|sign in/i.test(reason)
      || ["ERROR", "UNPLAYABLE", "LOGIN_REQUIRED", "AGE_CHECK_REQUIRED", "LIVE_STREAM_OFFLINE"].includes(status)) {
    return new SummaryError("not_found", "The video is private, unavailable, restricted, or still live.");
  }
  return new SummaryError("server", "YouTube returned an unexpected playback status.");
}

function checkDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) throw new SummaryError("server", "Could not confirm the video duration.");
  if (seconds > MAX_DURATION) throw new SummaryError("too_long", "The video is over three hours long.");
}

async function json(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text.trim()) return null;
  return JSON.parse(text);
}

function requireSegments(segments: Segment[], details: VideoDetails): Segment[] {
  const withinVideo = segments.filter(segment => segment.start < details.durationSec);
  if (!withinVideo.length) throw new SummaryError("no_captions", "No usable transcript was returned.");
  return withinVideo;
}

function checkYoutubeResponse(response: Response, captions = false) {
  if ([401, 403, 429].includes(response.status)) throw new SummaryError("blocked", "YouTube blocked transcript access for this connection.");
  if (response.status === 404 && captions) throw new SummaryError("no_captions", "YouTube could not find the caption track.");
  if (!response.ok) throw new SummaryError("server", "YouTube could not serve the transcript.");
}

async function fetchYouTube(videoId: string, fetcher: typeof fetch, onDetails: (details: VideoDetails) => void): Promise<Transcript> {
  const player = await fetcher(PLAYER_URL, {
    method: "POST",
    headers: { ...ANDROID_HEADERS, "content-type": "application/json" },
    body: JSON.stringify({
      videoId,
      context: { client: { clientName: "ANDROID", clientVersion: CLIENT_VERSION, androidSdkVersion: 30, hl: "en", gl: "US" } },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  checkYoutubeResponse(player);
  const data = playerSchema.parse(await json(player));
  const failure = playabilityError(data.playabilityStatus.status, data.playabilityStatus.reason);
  if (failure) throw failure;

  const video = data.videoDetails;
  if (!video || video.isLive || video.isPrivate) throw new SummaryError("not_found", "The video is unavailable or still live.");
  if (video.videoId !== videoId) throw new SummaryError("server", "YouTube returned details for a different video.");
  const details = { title: video.title, channel: video.author, durationSec: Number(video.lengthSeconds) };
  checkDuration(details.durationSec);
  onDetails(details);

  const tracks = data.captions?.playerCaptionsTracklistRenderer?.captionTracks ?? [];
  const track = pickCaptionTrack(tracks);
  if (!track) throw new SummaryError("no_captions", "YouTube has no caption track for this video.");

  const url = new URL(track.baseUrl);
  if (url.origin !== "https://www.youtube.com" || url.pathname !== "/api/timedtext" || url.searchParams.get("v") !== videoId) {
    throw new SummaryError("server", "YouTube returned an unexpected caption URL.");
  }
  url.searchParams.set("fmt", "json3");
  const response = await fetcher(url, {
    headers: ANDROID_HEADERS,
    redirect: "error",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  checkYoutubeResponse(response, true);
  const payload = await json(response);
  if (!payload) throw new SummaryError("blocked", "YouTube returned a caption track but did not serve its contents.");
  return { ...details, source: "youtube", segments: requireSegments(parseJson3(payload), details) };
}

async function fetchScrapeCreators(videoId: string, key: string, fetcher: typeof fetch, knownDetails?: VideoDetails): Promise<Transcript> {
  async function request(path: string, language?: string): Promise<unknown> {
    const url = new URL(path, "https://api.scrapecreators.com");
    url.searchParams.set("url", watchUrl(videoId));
    url.searchParams.set("cache_max_age", "7d");
    if (language) url.searchParams.set("language", language);
    const response = await fetcher(url, {
      headers: { "x-api-key": key },
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status === 404) {
      throw path.endsWith("/transcript")
        ? new SummaryError("no_captions", "The transcript provider did not find captions.")
        : new SummaryError("not_found", "The transcript provider did not find the video.");
    }
    if (!response.ok) throw new SummaryError("server", "The fallback transcript provider is unavailable.");
    return json(response);
  }

  let details = knownDetails;
  if (!details) {
    const data = scrapeDetailsSchema.parse(await request("/v1/youtube/video"));
    if (data.id !== videoId) throw new SummaryError("server", "The fallback returned details for a different video.");
    checkDuration(data.durationMs / 1000);
    details = { title: data.title, channel: data.channel.title, durationSec: Math.ceil(data.durationMs / 1000) };
  }

  async function getSegments(language?: string): Promise<Segment[]> {
    const payload = await request("/v1/youtube/video/transcript", language);
    if (payload === null) return [];
    const data = scrapeTranscriptSchema.parse(payload);
    if (data.videoId !== videoId) throw new SummaryError("server", "The fallback returned captions for a different video.");
    return sortSegments((data.transcript ?? []).map(segment => ({
      start: Number(segment.startMs) / 1000,
      text: captionText(segment.text),
    })));
  }

  const english = await getSegments("en").catch(error => {
    if (asSummaryError(error).code === "no_captions") return [];
    throw error;
  });
  const segments = english.length ? english : await getSegments();
  return { ...details, source: "scrapecreators", segments: requireSegments(segments, details) };
}

export async function getTranscript(videoId: string, {
  fetcher = fetch,
  scrapeKey = process.env.SCRAPECREATORS_API_KEY,
}: { fetcher?: typeof fetch; scrapeKey?: string } = {}): Promise<Transcript> {
  let details: VideoDetails | undefined;
  try {
    return await fetchYouTube(videoId, fetcher, value => { details = value; });
  } catch (error) {
    const primary = asSummaryError(error);
    if (!scrapeKey || primary.code === "too_long" || primary.code === "not_found") throw primary;
    try {
      return await fetchScrapeCreators(videoId, scrapeKey, fetcher, details);
    } catch (fallbackError) {
      const fallback = asSummaryError(fallbackError);
      if (fallback.code === "server" && primary.code !== "server") throw primary;
      throw fallback;
    }
  }
}
