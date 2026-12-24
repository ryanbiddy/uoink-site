const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com"]);

export function isVideoId(value: string): boolean {
  return value.length === 11 && VIDEO_ID.test(value);
}

export function parseVideoId(input: string): string | null {
  const value = input.trim();
  if (isVideoId(value)) return value;
  if (!value || value.length > 2048) return null;

  let url: URL;
  try {
    url = new URL(value.includes("://") ? value : `https://${value}`);
  } catch {
    return null;
  }
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.port) return null;

  let id: string | null = null;
  if (url.hostname === "youtu.be") {
    id = url.pathname.match(/^\/([^/]+)\/?$/)?.[1] ?? null;
  } else if (YOUTUBE_HOSTS.has(url.hostname) && url.pathname === "/watch") {
    if (url.searchParams.getAll("v").length === 1) id = url.searchParams.get("v");
  } else if (YOUTUBE_HOSTS.has(url.hostname)) {
    id = url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)\/?$/)?.[1] ?? null;
  } else if (["youtube-nocookie.com", "www.youtube-nocookie.com"].includes(url.hostname)) {
    id = url.pathname.match(/^\/embed\/([^/]+)\/?$/)?.[1] ?? null;
  }
  return id && isVideoId(id) ? id : null;
}

export function watchUrl(id: string, start?: number): string {
  const url = new URL("https://www.youtube.com/watch");
  url.searchParams.set("v", id);
  if (start !== undefined) url.searchParams.set("t", `${Math.floor(start)}s`);
  return url.href;
}

export function formatTimestamp(seconds: number): string {
  const time = Math.floor(seconds);
  const minutes = Math.floor(time / 60);
  const rest = String(time % 60).padStart(2, "0");
  return minutes >= 60
    ? `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}:${rest}`
    : `${minutes}:${rest}`;
}
