import { asSummaryError } from "./lib/errors";
import { summarizeVideo } from "./lib/summarize";
import { parseVideoId } from "./shared/youtube";

const id = parseVideoId(process.argv[2] ?? "");

if (!id) {
  console.error("Usage: npm run summarize -- <youtube-url-or-id>");
  process.exitCode = 1;
} else {
  try {
    const result = await summarizeVideo(id, ({ segmentCount, chunkCount, truncated, source }) => {
      console.error(`Transcript from ${source}: ${segmentCount} segments, ${chunkCount} chunks${truncated ? " within the summary budget" : ""}.`);
    });
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    const failure = asSummaryError(error);
    // Keep provider request headers and raw error bodies out of terminal output.
    console.error(`${failure.code}: ${failure.message}`);
    process.exitCode = 1;
  }
}
