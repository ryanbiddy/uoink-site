import { createHmac, randomBytes } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import type { VideoSummary } from "../shared/summary";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const IP_LIMIT = 6;
const GLOBAL_LIMIT = 400;
const CACHE_SECONDS = 7 * 24 * 60 * 60;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken, retry: false, signal: () => AbortSignal.timeout(1_500) }) : undefined;
const ipSecret = redis && redisToken ? redisToken : randomBytes(32);
const prefix = "uoink:try:v1";

const limits = redis && {
  ip: new Ratelimit({ redis, limiter: Ratelimit.fixedWindow(IP_LIMIT, "1 h"), prefix: `${prefix}:ip`, ephemeralCache: false, timeout: 0 }),
  global: new Ratelimit({ redis, limiter: Ratelimit.fixedWindow(GLOBAL_LIMIT, "1 d"), prefix: `${prefix}:global`, timeout: 0 }),
};

let hour = -1;
let day = -1;
let dailyCount = 0;
let hourlyExpiry: ReturnType<typeof setTimeout> | undefined;
const hourlyCounts = new Map<string, number>();

// The local fallback is per process. Reset the per-IP map when the hour changes.
function localLimit(ipKey: string, now: number): number | null {
  const thisHour = Math.floor(now / HOUR);
  const thisDay = Math.floor(now / DAY);
  if (thisHour !== hour) {
    hour = thisHour;
    hourlyCounts.clear();
    clearTimeout(hourlyExpiry);
    hourlyExpiry = setTimeout(() => hourlyCounts.clear(), HOUR - now % HOUR).unref();
  }
  if (thisDay !== day) {
    day = thisDay;
    dailyCount = 0;
  }
  if (dailyCount >= GLOBAL_LIMIT) return (day + 1) * DAY;
  const count = hourlyCounts.get(ipKey) ?? 0;
  if (count >= IP_LIMIT) return (hour + 1) * HOUR;
  hourlyCounts.set(ipKey, count + 1);
  dailyCount++;
  return null;
}

export async function rateLimit(ip: string, now = Date.now()): Promise<number | null> {
  const ipKey = createHmac("sha256", ipSecret).update(`${Math.floor(now / HOUR)}:${ip}`).digest("hex");
  if (!limits) return localLimit(ipKey, now);
  const hourly = await limits.ip.limit(ipKey);
  if (!hourly.success) return hourly.reset;
  const daily = await limits.global.limit("all");
  return daily.success ? null : daily.reset;
}

export async function readCachedSummary(videoId: string) {
  return redis?.get<VideoSummary>(`${prefix}:summary:${videoId}`);
}

export async function cacheSummary(summary: VideoSummary) {
  await redis?.set(`${prefix}:summary:${summary.videoId}`, summary, { ex: CACHE_SECONDS });
}

const SITE_ORIGINS = new Set([
  "https://uoink.app",
  "https://www.uoink.app",
  "http://localhost:3000",
  "http://127.0.0.1:4173",
]);

// Generated commit and branch aliases for this specific project and Vercel scope.
const SITE_PREVIEW = /^https:\/\/uoink-site-(?:[a-z0-9]{9}|git-[a-z0-9-]+)-ryanbiddys-projects\.vercel\.app$/;
export const isSiteOrigin = (origin: string) => SITE_ORIGINS.has(origin) || SITE_PREVIEW.test(origin);
