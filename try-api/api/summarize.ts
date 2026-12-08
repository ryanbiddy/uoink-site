import type { IncomingMessage, ServerResponse } from "node:http";
import { isIP } from "node:net";
import { isVideoId } from "../shared/youtube";
import type { SummaryErrorCode, VideoSummary } from "../shared/summary";
import { asSummaryError, ERROR_STATUS } from "../lib/errors";
import { cacheSummary, isSiteOrigin, rateLimit, readCachedSummary } from "../lib/request-controls";
import { summarizeVideo } from "../lib/summarize";

const SUCCESS_CACHE = "public, s-maxage=604800, stale-while-revalidate=86400";

type Dependencies = {
  read: typeof readCachedSummary;
  limit: typeof rateLimit;
  summarize: typeof summarizeVideo;
  save: typeof cacheSummary;
};

export function createHandler({ read, limit, summarize, save }: Dependencies) {
  return async function handler(req: IncomingMessage, res: ServerResponse) {
    function send(status: number, data: VideoSummary | { error: SummaryErrorCode }) {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", status === 200 ? SUCCESS_CACHE : "no-store");
      res.end(JSON.stringify(data));
    }

    const origin = req.headers.origin;
    res.setHeader("Vary", "Origin");
    if (origin) {
      if (!isSiteOrigin(origin)) return send(403, { error: "blocked" });
      res.setHeader("Access-Control-Allow-Origin", origin);
    }
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Expose-Headers", "Retry-After");
    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      res.setHeader("Cache-Control", "no-store");
      return res.end();
    }
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET, OPTIONS");
      return send(405, { error: "server" });
    }

    let videoId = "";
    try {
      const query = new URL(req.url ?? "/", "http://localhost").searchParams;
      if ([...query.keys()].length === 1) videoId = query.get("v") ?? "";
    } catch { /* The invalid video response also covers malformed request URLs. */ }
    if (!isVideoId(videoId)) return send(400, { error: "not_found" });

    try {
      const cached = await read(videoId);
      if (cached) return send(200, cached);

      const forwarded = process.env.VERCEL === "1" ? req.headers["x-forwarded-for"] : undefined;
      const client = typeof forwarded === "string" ? forwarded.split(",")[0].trim() : "";
      const reset = await limit(isIP(client) ? client : req.socket.remoteAddress ?? "unknown");
      if (reset !== null) {
        res.setHeader("Retry-After", Math.max(1, Math.ceil((reset - Date.now()) / 1000)));
        return send(429, { error: "rate_limited" });
      }

      const summary = await summarize(videoId);
      try {
        await save(summary);
      } catch {
        console.error("Could not cache YouTube summary");
      }
      return send(200, summary);
    } catch (error) {
      const { code } = asSummaryError(error);
      if (code === "server") console.error("YouTube summary request failed", error instanceof Error ? error.name : "unknown error");
      return send(ERROR_STATUS[code], { error: code });
    }
  };
}

export default createHandler({ read: readCachedSummary, limit: rateLimit, summarize: summarizeVideo, save: cacheSummary });
