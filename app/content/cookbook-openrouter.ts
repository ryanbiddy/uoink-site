import results from "../../content/cookbook-openrouter.json";
import { GITHUB_URL } from "./pages";

type LocalFilm = { video: string; poster?: string; captions?: string };
export const COOKBOOK: typeof results & { walkthrough?: LocalFilm | string | null } = results;
export const COOKBOOK_URL = `${GITHUB_URL}/tree/main/cookbook/openrouter`;
export const fileUrl = (name: string) => `${GITHUB_URL}/blob/main/cookbook/openrouter/${name}`;
export type Photo = typeof results.cover.frame;

// Keep the precision of the receipts, including prices per token.
const dollars = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 10,
});
export const usd = (value: number) => (value >= 0.01 ? `$${value.toFixed(3)}` : dollars.format(value));
export const receiptUsd = (value: number) => dollars.format(value);
const tenths = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
// At 9.95 the rounded time reaches 10 and uses whole seconds.
export const secs = (value: number) => `${value < 9.95 ? tenths.format(value) : Math.round(value)} s`;

export const SETUP = `git clone https://github.com/ryanbiddy/uoink
cd uoink/cookbook/openrouter
read -rsp 'OpenRouter key: ' OPENROUTER_API_KEY
echo
export OPENROUTER_API_KEY`;

// These are excerpts, with their surrounding variables set by the linked scripts.
export const CODE = {
  edits: {
    file: "06_edit_bench.py",
    python: `PREFIX = ("Edit the reference image. Change only what is asked "
          "and keep everything else the same. ")
payload = {
    "model": model, "prompt": PREFIX + task["instruction"],
    "input_references": [orkit.image_ref(i) for i in image],
    "response_format": "b64_json", **(extra or {}),
}
body, _, seconds = orkit.api("POST", "/images", payload, recipe="06",
                             output=path.parents[1] / "results.json", response_path=response)
row["cost"] = (body.get("usage") or {}).get("cost")`,
    curlFile: "curl/06_edit_bench.sh",
    curl: `if [[ $force == 1 || ! -s $reply ]]
then
  call --fail "$API/images" -H "Content-Type: application/json" \\
    --data-binary "@$out/edit.request.json" -o "$reply.tmp"
  mv "$reply.tmp" "$reply"
fi`,
  },
  transcript: {
    file: "01_transcript_check.py",
    python: `payload = {"model": args.model, "response_format": "json", "input_audio": {
    "format": audio.suffix[1:].lower(),
    "data": base64.b64encode(audio.read_bytes()).decode("ascii"),
}}
cloud, _, seconds = orkit.api("POST", "/audio/transcriptions", payload,
                              recipe="01", model=args.model, output=out / "cloud.json")`,
    curlFile: "curl/01_transcript_check.sh",
    curl: String.raw`call --fail-with-body "$API/audio/transcriptions" \
  -F "file=@\"$audio\"" \
  --form-string "model=$model" --form-string "response_format=json" \
  -o "$out/cloud.curl.json"`,
  },
  recap: {
    file: "02_cited_recap.py",
    python: `BUDGET = {"max_tokens": 8000, "reasoning": {"effort": "low"}}

chat, _, _ = orkit.api("POST", "/chat/completions",
                       {"model": args.model, "messages": messages, **BUDGET},
                       recipe="02", model=args.model, output=out / "recap.md")

# After checking the citations and saving the script:
audio = out / ("recap." + orkit.audio_format(args.tts_model))
_, cost = orkit.speech(args.tts_model, args.voice, script, audio, "02")`,
    curlFile: "curl/02_cited_recap.sh",
    curl: String.raw`call --fail-with-body "$API/chat/completions" \
  -H "Content-Type: application/json" --data-binary "@$out/chat.request.json" -o "$out/chat.curl.json"`,
  },
  cover: {
    file: "03_cover_art.py",
    python: `body = {"model": args.model, **cover_request(args)}
image, _, _ = orkit.api("POST", "/images", body, recipe="03",
                        model=args.model, output=out / "cover.png")
orkit.save(out / "cover.png", orkit.image_bytes(image))`,
    curlFile: "curl/03_cover_art.sh",
    curl: String.raw`call --fail-with-body "$API/images" \
  -H "Content-Type: application/json" --data-binary "@$out/image.request.json" -o "$out/image.curl.json"`,
  },
  video: {
    file: "04_teaser_clip.py",
    python: `body["frame_images"] = [{**orkit.image_ref(frame), "frame_type": "first_frame"}]
out = orkit.OUT / "04" / "job.json"
with video.submission_slot(args.yes_more_video):
    first, _, _ = orkit.api("POST", "/videos", body, model=args.model, recipe="04", output=out)`,
    curlFile: "curl/04_teaser_clip.sh",
    curl: String.raw`call --fail-with-body "$API/videos" \
  -H "Content-Type: application/json" --data-binary "@$out/video.request.json" -o "$out/submit.curl.json"`,
  },
  three: {
    file: "05_three_models.py",
    python: `if kind == "image":
    payload = {"model": model, "prompt": prompt, "input_references": [ref],
               "response_format": "b64_json"}
    body, _, seconds = orkit.api("POST", "/images", payload, recipe="05",
                                 model=model, output=path)
    row["cost"] = (body.get("usage") or {}).get("cost")
    orkit.save(path, orkit.image_bytes(body))
else:
    seconds, row["cost"] = orkit.speech(model, voice, line, path, "05")`,
    curlFile: "curl/05_three_models.sh",
    curl: String.raw`call "$API/audio/speech" -H "Content-Type: application/json" \
  --data-binary "@$out/speech.request.json" -o "$file" \
  -w "$model  HTTP %{http_code}  %{time_total}s  %{size_download} bytes\n"`,
  },
  agent: {
    prompt: `Make a spoken recap of my last saved podcast. Find the newest item in my Uoink
library with platform podcast, read its cues with uoink cues ITEM_ID, then run
python cookbook/openrouter/02_cited_recap.py --item ITEM_ID. Check recap.md against
the original cues and flag any line you cannot support. Report the files and the
chat and speech costs for this run.`,
    config: `{"mcpServers": {"uoink": {"command": "uoink", "args": ["mcp"]}}}`,
  },
};
