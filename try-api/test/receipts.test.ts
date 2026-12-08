import assert from "node:assert/strict";
import test from "node:test";
import { chunkTranscript, preparePrompt, verifyCitations } from "../lib/receipts";

const chunks = [
  { number: 1, start: 5, text: "A small start. We can’t skip a step." },
  { number: 2, start: 35.8, text: "Only the original, correctly punctuated words count." },
  { number: 3, start: 66, text: "Measure twice before cutting once." },
  { number: 4, start: 97, text: "Save the part worth coming back to." },
];

test("groups captions into 30-second chunks using the first cue's real start", () => {
  assert.deepEqual(chunkTranscript([
    { start: 5, text: "A" },
    { start: 12, text: "B" },
    { start: 34.9, text: "C" },
    { start: 35, text: "D" },
    { start: 45, text: "E" },
    { start: 100, text: "F" },
  ]), [
    { number: 1, start: 5, text: "A B C" },
    { number: 2, start: 35, text: "D E" },
    { number: 3, start: 100, text: "F" },
  ]);
  assert.deepEqual(chunkTranscript([]), []);
});

test("the prompt budget counts UTF-8 bytes and keeps complete numbered chunks", () => {
  const prepared = preparePrompt(chunks, 60);
  assert.deepEqual(prepared.included, chunks.slice(0, 1));
  assert.equal(prepared.text, "[#1 00:05] A small start. We can’t skip a step.");
  assert.equal(prepared.truncated, true);
  assert.equal(preparePrompt(chunks).truncated, false);
  assert.equal(preparePrompt([{ number: 1, start: 3685.2, text: "Later" }]).text, "[#1 61:25] Later");
  assert.equal(preparePrompt([{ number: 1, start: 0, text: "😊".repeat(8) }], 40).included.length, 0);
});

test("verifies exact quotes and takes the timestamp from the source chunk", () => {
  assert.deepEqual(verifyCitations([{ chunk: 3, point: "Check your work.", quote: "Measure twice before cutting once" }], chunks), [
    { point: "Check your work.", quote: "Measure twice before cutting once", start: 66, verified: true },
  ]);
});

test("tolerates spacing, punctuation and case differences while returning verbatim source text", () => {
  const results = verifyCitations([
    { chunk: 2, point: "Quote precisely.", quote: " ONLY  the ORIGINAL correctly\npunctuated words count! " },
    { chunk: 1, point: "Work carefully.", quote: "WE CAN'T skip\na step" },
  ], chunks);
  assert.deepEqual(results.map(result => result.quote), [
    "Only the original, correctly punctuated words count", "We can’t skip a step",
  ]);
});

test("checks neighboring chunks before the remaining transcript", () => {
  const results = verifyCitations([
    { chunk: 1, point: "Neighbor", quote: "the original correctly punctuated words" },
    { chunk: 5, point: "Previous neighbor", quote: "the part worth coming back to" },
    { chunk: 1, point: "Far away", quote: "part worth coming back" },
  ], chunks);
  assert.deepEqual(results.map(result => result.start), [35.8, 97, 97]);
});

test("drops fabricated, cross-chunk, partial-word, empty and overlong quotes", () => {
  const results = verifyCitations([
    { chunk: 2, point: "Invented", quote: "An elegant made-up quotation" },
    { chunk: 1, point: "Splice", quote: "skip a step only the original" },
    { chunk: 1, point: "Partial word", quote: "kip a step" },
    { chunk: 1, point: "Punctuation only", quote: "..." },
    { chunk: 5, point: "Overlong", quote: "long ".repeat(26) },
  ], [...chunks, { number: 5, start: 125, text: "long ".repeat(26) }]);
  assert.deepEqual(results, []);
});

test("quotes under three words are dropped because they prove nothing", () => {
  const chunks = [{ number: 1, start: 0, text: "Neural networks learn from data." }];
  assert.deepEqual(verifyCitations([{ chunk: 1, point: "Too short", quote: "neural networks" }], chunks), []);
});
