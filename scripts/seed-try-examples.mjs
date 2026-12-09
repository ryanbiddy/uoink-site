import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const read = path => new URL(path, import.meta.url);
const examples = JSON.parse(readFileSync(read("../content/try-examples.json"), "utf8"));
const api = fileURLToPath(read("../try-api/"));
const directory = read("../public/try/examples/");
mkdirSync(directory, { recursive: true });

for (const { id, label } of examples) {
  try {
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) throw new Error("Invalid example ID");
    process.stderr.write(`Seeding ${label} (${id})\n`);
    const output = execFileSync("npm", ["run", "--silent", "summarize", "--", id], {
      cwd: api,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "inherit"],
    });
    const summary = JSON.parse(output);
    if (summary.videoId !== id || !summary.keyPoints?.length || summary.keyPoints.some(point => point.verified !== true)) {
      throw new Error("The CLI did not return a verified summary for this example");
    }
    const temp = new URL(`.${id}.${process.pid}.tmp`, directory);
    writeFileSync(temp, JSON.stringify(summary, null, 2) + "\n", { flag: "wx" });
    renameSync(temp, new URL(`${id}.json`, directory));
  } catch (error) {
    console.error(`Could not seed ${id}: ${error.message}`);
    process.exitCode = 1;
  }
}
