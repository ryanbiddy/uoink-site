import type { VerifiedPoint } from "../shared/summary";
import type { Segment } from "./transcript";

export type Chunk = Segment & { number: number };
type DraftPoint = Pick<VerifiedPoint, "point" | "quote"> & { chunk: number };

export function chunkTranscript(segments: Segment[]): Chunk[] {
  const chunks: Chunk[] = [];
  for (const segment of segments) {
    const current = chunks.at(-1);
    if (!current || segment.start - current.start >= 30) {
      chunks.push({ ...segment, number: chunks.length + 1 });
    } else {
      current.text += ` ${segment.text}`;
    }
  }
  return chunks;
}

// A byte budget is conservative even for captions that do not use spaces between words.
const PROMPT_BYTE_BUDGET = 240_000;

export function preparePrompt(chunks: Chunk[], budget = PROMPT_BYTE_BUDGET) {
  const lines: string[] = [];
  let bytes = 0;
  for (const chunk of chunks) {
    const seconds = Math.floor(chunk.start);
    const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    const line = `[#${chunk.number} ${time}] ${chunk.text}`;
    bytes += Buffer.byteLength(line, "utf8") + 1;
    if (bytes > budget) break;
    lines.push(line);
  }
  return {
    text: lines.join("\n"),
    included: chunks.slice(0, lines.length),
    truncated: lines.length < chunks.length,
  };
}

function words(text: string) {
  return Array.from(text.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’ʼ][\p{L}\p{M}\p{N}]+)*/gu), match => ({
    value: match[0].normalize("NFKC").toLowerCase().replace(/['’ʼ]/g, ""),
    start: match.index,
    end: match.index + match[0].length,
  }));
}

export function verifyCitations(points: DraftPoint[], chunks: Chunk[]): VerifiedPoint[] {
  const indexed = chunks.map(chunk => ({ chunk, tokens: words(chunk.text) }));
  const verified: VerifiedPoint[] = [];

  for (const point of points) {
    const phrase = words(point.quote);
    // Under 3 words a quote can match almost anywhere, so it proves nothing.
    if (phrase.length < 3 || phrase.length > 25) continue;
    const candidates = [
      indexed[point.chunk - 1], indexed[point.chunk - 2], indexed[point.chunk],
      ...indexed.filter(({ chunk }) => Math.abs(chunk.number - point.chunk) > 1),
    ];

    for (const candidate of candidates) {
      if (!candidate) continue;
      const { chunk, tokens } = candidate;
      const first = tokens.findIndex((_, index) => phrase.every((word, offset) => word.value === tokens[index + offset]?.value));
      if (first < 0) continue;
      const quote = chunk.text.slice(tokens[first].start, tokens[first + phrase.length - 1].end);
      verified.push({ point: point.point, quote, start: chunk.start, verified: true });
      break;
    }
  }
  return verified;
}
