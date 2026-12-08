import assert from "node:assert/strict";
import test from "node:test";
import { formatTimestamp, isVideoId, parseVideoId, watchUrl } from "../shared/youtube";

const id = "aB23Cde_4-F";

test("parses all supported YouTube URL forms and bare IDs", () => {
  for (const url of [
    id,
    ` https://www.youtube.com/watch?v=${id}&t=42 `,
    `https://m.youtube.com/watch?v=${id}`,
    `youtube.com/watch?v=${id}`,
    `https://youtu.be/${id}?si=share`,
    `https://www.youtube.com/shorts/${id}`,
    `https://www.youtube.com/live/${id}`,
    `https://www.youtube.com/embed/${id}`,
    `https://www.youtube-nocookie.com/embed/${id}`,
  ]) assert.equal(parseVideoId(url), id, url);
});

test("rejects wrong hosts, protocols, paths and ambiguous IDs", () => {
  for (const url of [
    "",
    "aaaaaaaaaa",
    "aaaaaaaaaaaa",
    "aaaaaaaaaa!",
    `https://www.youtube.com.evil.test/watch?v=${id}`,
    `https://youtube.example/youtu.be/${id}`,
    `https://other@www.youtube.com/watch?v=${id}`,
    `http://www.youtube.com:8000/watch?v=${id}`,
    `ftp://youtube.com/watch?v=${id}`,
    `https://www.youtube.com/watch?v=${id}&v=${id}`,
    `https://www.youtube.com/playlist?list=${id}`,
    `https://youtu.be/${id}/more`,
  ]) assert.equal(parseVideoId(url), null, url);
  assert.equal(isVideoId(id + "\n"), false);
});

test("renders timestamps and constructs a watch URL that seeks to the correct second", () => {
  assert.equal(formatTimestamp(75.9), "1:15");
  assert.equal(formatTimestamp(3669), "1:01:09");
  assert.equal(watchUrl(id, 75.9), `https://www.youtube.com/watch?v=${id}&t=75s`);
});
