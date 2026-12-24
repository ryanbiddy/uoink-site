import assert from "node:assert/strict";
import test from "node:test";
import { ERROR_STATUS } from "../lib/errors";
import { getTranscript, parseJson3, pickCaptionTrack, playabilityError } from "../lib/transcript";

const videoId = "zjkBMFhNj_g";
const title = "Fixture title";
const author = "Fixture channel";
const track = { languageCode: "en", baseUrl: `https://www.youtube.com/api/timedtext?v=${videoId}&lang=en` };
const details = { videoId, title, author, lengthSeconds: "120" };
const player = {
  videoDetails: details,
  playabilityStatus: { status: "OK" },
  captions: { playerCaptionsTracklistRenderer: { captionTracks: [track] } },
};
const blocked = { playabilityStatus: { status: "LOGIN_REQUIRED", reason: "Sign in to confirm you’re not a bot" } };
const captions = { events: [{ tStartMs: 1520, segs: [{ utf8: "The transcript." }] }] };

function mockFetch(...steps: ((url: URL, init?: RequestInit) => Response)[]): typeof fetch {
  return async (input, init) => {
    const step = steps.shift();
    assert(step, "Unexpected outbound request");
    return step(new URL(input instanceof Request ? input.url : input), init);
  };
}

test("parses json3, joins fragments, normalizes spaces, and ignores empty and window events", () => {
  assert.deepEqual(parseJson3({ events: [
    { tStartMs: 2310, segs: [{ utf8: " last  caption\n" }] },
    { tStartMs: 120 },
    { tStartMs: 750, segs: [{ utf8: " A" }, { utf8: " caption\n" }, { utf8: "continued. " }] },
    { tStartMs: 800, segs: [{ utf8: "\n" }] },
    { tStartMs: -500, segs: [{ utf8: "Invalid cue" }] },
  ] }), [{ start: 0.75, text: "A caption continued." }, { start: 2.31, text: "last caption" }]);
});

test("prefers manual English, then English automatic captions, then the first track", () => {
  const french = { ...track, languageCode: "fr" };
  const englishAsr = { ...track, languageCode: "en-GB", kind: "asr" };
  assert.equal(pickCaptionTrack([french, englishAsr, track]), track);
  assert.equal(pickCaptionTrack([french, englishAsr]), englishAsr);
  assert.equal(pickCaptionTrack([french]), french);
  assert.equal(pickCaptionTrack([]), undefined);
});

test("uses the Android player and requests json3 for the selected same-video track", async () => {
  const fetcher = mockFetch(
    (url, init) => {
      assert.equal(url.href, "https://www.youtube.com/youtubei/v1/player");
      assert.equal(init?.method, "POST");
      const body = JSON.parse(String(init?.body));
      assert.equal(body.videoId, videoId);
      assert.equal(body.context.client.clientName, "ANDROID");
      assert.equal(body.context.client.clientVersion, "20.10.38");
      assert.equal(body.context.client.androidSdkVersion, 30);
      return Response.json(player);
    },
    url => {
      assert.equal(url.origin + url.pathname, "https://www.youtube.com/api/timedtext");
      assert.equal(url.searchParams.get("fmt"), "json3");
      return Response.json(captions);
    },
  );
  assert.deepEqual(await getTranscript(videoId, { fetcher, scrapeKey: "" }), {
    title, channel: author, durationSec: 120, source: "youtube", segments: [{ start: 1.52, text: "The transcript." }],
  });
});

test("maps the bot block apart from an unavailable video", () => {
  assert.equal(playabilityError("LOGIN_REQUIRED", "Sign in to confirm you're not a bot")?.code, "blocked");
  assert.equal(playabilityError("LOGIN_REQUIRED", "This video is private")?.code, "not_found");
  assert.equal(playabilityError("ERROR", "Video unavailable")?.code, "not_found");
  assert.equal(playabilityError("LIVE_STREAM_OFFLINE")?.code, "not_found");
  assert.equal(playabilityError("UNEXPECTED")?.code, "server");
  assert.equal(playabilityError("OK"), undefined);
  assert.deepEqual(ERROR_STATUS, { blocked: 502, no_captions: 422, too_long: 422, not_found: 404, rate_limited: 429, server: 502 });
});

test("returns blocked when no fallback key is available", async () => {
  await assert.rejects(getTranscript(videoId, { fetcher: mockFetch(() => Response.json(blocked)), scrapeKey: "" }), { code: "blocked" });
});

test("returns no_captions when a playable video supplies no tracks", async () => {
  const fetcher = mockFetch(() => Response.json({ ...player, captions: undefined }));
  await assert.rejects(getTranscript(videoId, { fetcher, scrapeKey: "" }), { code: "no_captions" });
});

test("maps empty timedtext from an advertised track to blocked", async () => {
  const fetcher = mockFetch(() => Response.json(player), () => new Response(""));
  await assert.rejects(getTranscript(videoId, { fetcher, scrapeKey: "" }), { code: "blocked" });
});

test("checks the cap before buying a transcript or calling the model", async () => {
  let calls = 0;
  const fetcher = mockFetch(() => {
    calls++;
    return Response.json({ ...player, videoDetails: { ...details, lengthSeconds: "10801" } });
  });
  await assert.rejects(getTranscript(videoId, { fetcher, scrapeKey: "fixture" }), { code: "too_long" });
  assert.equal(calls, 1);
});

test("accepts a video exactly three hours long", async () => {
  const fetcher = mockFetch(
    () => Response.json({ ...player, videoDetails: { ...details, lengthSeconds: "10800" } }),
    () => Response.json(captions),
  );
  assert.equal((await getTranscript(videoId, { fetcher, scrapeKey: "" })).durationSec, 10800);
});

test("rejects caption URLs outside the known origin or for another video", async () => {
  for (const baseUrl of [
    "https://elsewhere.example/api/timedtext?v=zjkBMFhNj_g",
    "https://www.youtube.com/api/timedtext?v=xBIVlM435Zg",
  ]) {
    const fetcher = mockFetch(() => Response.json({
      ...player,
      captions: { playerCaptionsTracklistRenderer: { captionTracks: [{ ...track, baseUrl }] } },
    }));
    await assert.rejects(getTranscript(videoId, { fetcher, scrapeKey: "" }), { code: "server" });
  }
});

test("checks fallback metadata and parses the documented ScrapeCreators transcript", async () => {
  const fetcher = mockFetch(
    () => Response.json(blocked),
    (url, init) => {
      assert.equal(url.origin + url.pathname, "https://api.scrapecreators.com/v1/youtube/video");
      assert.equal(url.searchParams.get("url"), `https://www.youtube.com/watch?v=${videoId}`);
      assert.equal(new Headers(init?.headers).get("x-api-key"), "fixture");
      return Response.json({ success: true, id: videoId, title, channel: { title: author }, durationMs: 120000 });
    },
    url => {
      assert.equal(url.origin + url.pathname, "https://api.scrapecreators.com/v1/youtube/video/transcript");
      assert.equal(url.searchParams.get("language"), "en");
      return Response.json({ success: true, videoId, transcript: [{ startMs: "1920", endMs: "3919", text: " Fallback captions\n" }] });
    },
  );
  assert.deepEqual(await getTranscript(videoId, { fetcher, scrapeKey: "fixture" }), {
    title, channel: author, durationSec: 120, source: "scrapecreators", segments: [{ start: 1.92, text: "Fallback captions" }],
  });
});

test("reuses YouTube metadata and tries automatic language after English captions miss", async () => {
  const fetcher = mockFetch(
    () => Response.json({ ...player, captions: undefined }),
    url => {
      assert.equal(url.searchParams.get("language"), "en");
      return new Response(null, { status: 404 });
    },
    url => {
      assert.equal(url.searchParams.has("language"), false);
      return Response.json({ success: true, videoId, transcript: [{ startMs: "0", text: "Les sous-titres" }] });
    },
  );
  assert.equal((await getTranscript(videoId, { fetcher, scrapeKey: "fixture" })).segments[0].text, "Les sous-titres");
});

test("enforces the runtime cap on ScrapeCreators metadata", async () => {
  const fetcher = mockFetch(
    () => Response.json(blocked),
    () => Response.json({ success: true, id: videoId, title, channel: { title: author }, durationMs: 10800001 }),
  );
  await assert.rejects(getTranscript(videoId, { fetcher, scrapeKey: "fixture" }), { code: "too_long" });
});

test("preserves the signal that YouTube blocked when the fallback service is unavailable", async () => {
  const fetcher = mockFetch(() => Response.json(blocked), () => new Response(null, { status: 502 }));
  await assert.rejects(getTranscript(videoId, { fetcher, scrapeKey: "fixture" }), { code: "blocked" });
});
