import { existsSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "../../components/PageShell";
import { CODE, COOKBOOK as R, COOKBOOK_URL, SETUP, fileUrl, receiptUsd, secs, usd } from "../../content/cookbook-openrouter";
import { CANONICAL_URL, type SitePage } from "../../content/pages";
import { Code, Film, Picture, Audio, Pre, Receipt, Section } from "./Evidence";
import { OtherRecipes } from "./OtherRecipes";
import { SourceVideo } from "./SourceVideo";
import "./cookbook.css";

const modelName = R.launch.name.split(": ").pop()!;
const edits = R.edits;
const featured = edits.tasks.slice(0, edits.shown);
const more = edits.tasks.slice(edits.shown);
const moreTitle = `${more.length} more edits`;
const baseline = edits.models.find(row => row.model === R.launch.model)!;
const openai = edits.models.find(row => row.model.startsWith("openai/"))!;
const flux = edits.models.find(row => row.model === "black-forest-labs/flux-3-image");
const gemini = edits.models.find(row => row.model.startsWith("google/gemini-"))!;
const percent = new Intl.NumberFormat("en-US", { style: "percent" });
const allShare = percent.format(baseline.mean / openai.mean);
const featuredDiff = baseline.shownMean / openai.shownMean - 1;
const featuredChange = percent.format(Math.abs(featuredDiff));
const featuredPrice = featuredChange === "0%" ? "about the same" : `about ${featuredChange} ${featuredDiff > 0 ? "more" : "less"}`;
const priceSummary = `Across ${edits.tasks.length} edits, ${modelName} averaged ${allShare} of what OpenAI’s GPT Image cost on OpenRouter. On the ${featured.length} featured edits, it cost ${featuredPrice}.`;
const headline = `Does ${modelName} cost a fifth as much per edit?`;
const page: SitePage = {
  id: "developers",
  route: "/cookbook/openrouter",
  mode: "mode-light",
  title: headline,
  description: priceSummary,
  keywords: ["OpenRouter image edit cost", modelName, "image editing benchmark", "OpenRouter cookbook"],
  html: "",
};

const previewTask = edits.tasks.find(task => task.results.some(row => row.image));
const preview = previewTask?.results.find(row => row.image);
const shareImages = preview?.image && previewTask ? [{
  url: preview.image.src, width: preview.image.width, height: preview.image.height,
  alt: `${previewTask.title} by ${preview.model}.`,
}] : [];
export const metadata: Metadata = {
  title: headline, description: page.description, keywords: page.keywords,
  alternates: { canonical: page.route },
  openGraph: { siteName: "Uoink", type: "article", title: headline, description: page.description, url: page.route, images: shareImages },
  twitter: { card: "summary_large_image", title: headline, description: page.description, images: shareImages },
};
const article = {
  "@context": "https://schema.org", "@type": "TechArticle",
  headline, datePublished: R.ranOn, description: page.description,
  author: { "@type": "Person", name: "Ryan Biddy", url: "https://ryanbiddy.com" },
  mainEntityOfPage: `${CANONICAL_URL}${page.route}`,
  about: R.edits.models.map(({ model }) => ({ "@type": "Thing", name: model })),
};

const sections = [
  ["uoink", "What Uoink does here"], ["edits", "Featured edits"], ["more-edits", moreTitle], ["edit-receipt", "Edit receipt"],
  ["claim", "Where the claim comes from"], ["setup", "Run it yourself"], ["notebook", "Open it as a notebook"],
  ["new-model", "Test a new model"], ["explainer", "One video from the pieces"], ["other-recipes", "The other recipes"],
  ["agent", "Hand it to an agent"], ["rough-edges", "Rough edges we hit"], ["method", "Method and limits"],
];

function CostChart() {
  const { kit, ...recipes } = R.costByRecipe;
  const recipeSubtotal = Object.values(recipes).reduce((sum, cost) => sum + cost, 0);
  const roundingDifference = Number((R.totalCost - recipeSubtotal - kit).toFixed(4));
  const runCosts: [string, string][] = [
    ["Recipe subtotals (rounded)", receiptUsd(recipeSubtotal)],
    ["Notebook test runs", receiptUsd(kit)],
  ];
  if (roundingDifference) runCosts.push(["Rounding difference", receiptUsd(roundingDifference)]);
  return (
    <figure className="ck-chart">
      <h2>How much does an image edit cost on OpenRouter?</h2>
      <table>
        <caption>Mean cost per image in USD. Mean time covers all edits that returned an image.</caption>
        <thead><tr><th scope="col">Model</th><th scope="col">Featured {featured.length}</th><th scope="col">All {edits.tasks.length}</th><th scope="col">Mean time</th></tr></thead>
        <tbody>
          {edits.models.map(row => {
            const featuredImages = featured.filter(task => task.results.some(result => result.model === row.model && result.image)).length;
            return (
              <tr key={row.model}>
                <th scope="row">{row.model}</th>
                <td>{usd(row.shownMean)}{featuredImages < featured.length && <small> {featuredImages} of {featured.length} images</small>}</td>
                <td>{usd(row.mean)}{row.calls < row.attempts && <small> {row.calls} of {row.attempts} images</small>}</td>
                <td>{secs(row.meanSeconds)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Receipt rows={runCosts} totalLabel="Whole cookbook run" total={receiptUsd(R.totalCost)} />
    </figure>
  );
}

function Hero() {
  return (
    <header className="ck-hero ck-wide">
      <p className="ck-kicker"><Link href="/developers">Developers</Link> / OpenRouter cookbook</p>
      <div className="ck-hero-grid">
        <div className="ck-intro">
          <h1>Does <span className="ck-model-name">{modelName}</span> cost a fifth as much per edit?</h1>
          <p className="ck-lede">{priceSummary} {flux && flux.mean < baseline.mean && `FLUX 3 averaged ${usd(flux.mean)} per image across all ${edits.tasks.length}, less than ${modelName}.`}</p>
        </div>
        <CostChart />
        <p className="ck-finding">Both MAI models kept the speaker’s face when they moved the headshot to eye level. {modelName} also put the rover on the crater rim and placed every diagram label correctly. GPT Image and FLUX 3 got the thumbnail shape from the prompt alone and followed the stage photo instructions.</p>
        <p className="ck-dates">Listed on OpenRouter <time>{R.claim.listedOnOpenRouter}</time> · Tested <time>{R.claim.testedOn}</time></p>
        <div className="ctas"><a className="btn primary" href={COOKBOOK_URL}>Cookbook on GitHub</a><a className="btn ghost" href="#setup">Run it yourself</a></div>
      </div>
      <nav className="ck-toc" aria-label="On this page"><ul>
        {R.walkthrough && <li><a href="#walkthrough">Walkthrough</a></li>}
        {sections.map(([id, title]) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}
      </ul></nav>
    </header>
  );
}

function Uoink() {
  const source = edits.tasks.find(task => task.id === "quote")?.source;
  return (
    <Section id="uoink" title="What does Uoink do here?">
      <p>Uoink saved the launch demo on this computer. The recipes can use its transcript, frames and links to the original moments.</p>
      <ol className="ck-steps">
        <li><strong>The claim to test.</strong> The line “{R.claim.quote}” comes from the keynote captions at {R.claim.keynote.label}.</li>
        {source && <li><strong>The quote on the card.</strong> The card uses the clause “Where it really stands out is for image editing.” The full line Uoink saved was <a href={source.href}>“{source.cue}”</a></li>}
        <li><strong>The spoken recap.</strong> A chat model wrote {R.recap.demo.lines.length} sentences from the transcript. Each line starts with its timestamp. The script drops lines with unknown timestamps before reading them aloud.</li>
      </ol>
      <p>Recap and pin links start up to two seconds early so you hear the whole line.</p>
      <Audio src={R.recap.demo.audio} label="Cited recap of the demo, read by a speech model" />
    </Section>
  );
}

function EditTask({ task }: { task: (typeof edits.tasks)[number] }) {
  const titleId = `prompt-${task.id}`;
  const finding = task.saw.replace("The quote is a line Uoink captured from the demo video, with its timestamp. ", "");
  return (
    <section className="ck-task" aria-labelledby={titleId}>
      <h3 id={titleId}>{task.title}</h3>
      <p className="ck-instruction"><span>Requested edit</span> {task.instruction}</p>
      {task.aspectRatio && task.aspectSentTo && (
        <p className="ck-param">We sent <code>{`aspect_ratio="${task.aspectRatio}"`}</code> to {new Intl.ListFormat("en").format(task.aspectSentTo)}.
          {task.aspectSentTo.length < task.results.length && " The other models followed the prompt alone."}</p>
      )}
      {task.source && <p className="ck-param">Quote from <a href={task.source.href}>{task.source.label}</a>, saved with Uoink.</p>}
      <p className="ck-saw"><strong>What we saw.</strong> {finding}</p>
      <div className="ck-gallery" role="group" aria-labelledby={titleId}>
        {task.originals.map((original, index) => {
          const label = task.originals.length > 1 ? `Original photo ${index + 1}` : "Original photo";
          return <Picture key={original.photo.src} photo={original.photo} detail={original.credit}
            label={label} alt={`${task.title}, ${label.toLowerCase()}`} />;
        })}
        {task.results.map(row => row.image ? (
          <Picture key={row.model} photo={row.image} label={row.model} alt={`${task.title} by ${row.model}`}
            detail={`${row.cost == null ? "Cost unreported" : usd(row.cost)} · ${secs(row.seconds)} · ${row.size}`} />
        ) : (
          <figure className="ck-picture ck-failed" key={row.model}>
            <p>{row.error || "The model returned no image."}</p>
            <figcaption><strong>{row.model}</strong><span>Failed · {secs(row.seconds)}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Edits() {
  return (
    <Section id="edits" title={`${featured.length} featured edits`} wide>
      <p>Compare each original with the results from {edits.models.length} models. Open a photo to see the full image.<span className="ck-swipe-hint"> Swipe across each set to see the other models.</span></p>
      {featured.map(task => <EditTask key={task.id} task={task} />)}
      <details className="ck-more" id="more-edits">
        <summary>{moreTitle}</summary>
        {more.map(task => <EditTask key={task.id} task={task} />)}
      </details>
      <h3 id="edit-receipt">Edit receipt</h3>
      <Receipt rows={[
        [`Benchmark subtotal (rounded) · ${edits.calls} calls, ${edits.images} images`, receiptUsd(edits.cost)],
        [`${edits.retries.calls} calls excluded from the means (the prompt-only MAI thumbnails and quote cards, plus the last set of quote cards before the timestamp fix)`, receiptUsd(edits.retries.cost)],
      ]} totalLabel="Total from these subtotals" total={receiptUsd(edits.cost + edits.retries.cost)} />
      <details><summary>Why we ran the edits again</summary><p>{edits.retries.why}</p></details>
    </Section>
  );
}

function RunIt() {
  return (
    <Section id="setup" title="Run it yourself">
      <p>Clone the cookbook and set your OpenRouter key in Bash. The edit script uses Python’s standard library and comes with the NASA sample photos.</p>
      <Pre>{SETUP}</Pre>
      <p>The dry run is free. It prints the number of calls planned and looks up prices for the selected models.</p>
      <Pre>python 06_edit_bench.py --dry-run</Pre>
      <p>Run the edits with the same script. It skips pairs with saved results.</p>
      <Pre>python 06_edit_bench.py</Pre>
      <p>Each model gets the instruction and the reference photos. The script checks which options the model accepts before asking for PNG output.</p>
      <Code example={CODE.edits} />
    </Section>
  );
}

function Notebook() {
  const src = "/cookbook/openrouter/notebook.jpg";
  return (
    <Section id="notebook" title="Open it as a notebook">
      <p>Pick a line Uoink saved. Choose a quote card, thumbnail or story card and add your photo. The marimo notebook shows each model’s image and cost side by side.</p>
      <p>Run these commands from the cookbook folder.</p>
      <Pre>{`pip install marimo\nmarimo run launch_kit.py`}</Pre>
      {existsSync(path.join(process.cwd(), "public", src)) && (
        <div className="ck-notebook">
          <Picture photo={{ src, width: 1376, height: 1724 }}
            alt="A Moon tour transcript line selected above the model outputs and prices"
            label="Quote cards made from the same line in NASA’s Moon tour." />
        </div>
      )}
    </Section>
  );
}

function NewModel() {
  const launch = R.launch;
  const daysSinceListing = (Date.parse(launch.ranOn) - Date.parse(launch.listed)) / 86_400_000;
  return (
    <Section id="new-model" title="Test a new model the day it lands">
      <p>List the newest image models, then pass an ID to the script. {modelName} drew a rover from a text prompt and turned the crater photo into a pencil drawing.</p>
      <Pre>{`python 07_new_model.py --newest image\npython 07_new_model.py ${launch.model}`}</Pre>
      <p>We ran this test {daysSinceListing} days after OpenRouter listed the model.</p>
      <Receipt rows={[
        ["Model", launch.model], ["Listed on OpenRouter", launch.listed], ["Tested", launch.ranOn],
        ...launch.calls.map(({ output, seconds, cost }): [string, string] => [output, `${secs(seconds)} · ${usd(cost)}`]),
      ]} total={usd(launch.cost)} />
      <table className="ck-numbers">
        <caption>Live prices returned on {launch.ranOn}</caption>
        <thead><tr><th scope="col">Billable input or output</th><th scope="col">Unit</th><th scope="col">Price</th></tr></thead>
        <tbody>{launch.pricing.map(row => <tr key={row.billable}><th scope="row">{row.billable}</th><td>{row.unit}</td><td>{usd(row.usd)}</td></tr>)}</tbody>
      </table>
      <div className="ck-pair">
        <Picture photo={launch.image} alt={`A lunar rover in low sunlight beside a crater, generated by ${launch.model}.`} label="From text" detail={launch.prompts.image} />
        <Picture photo={launch.reference} alt={`A pencil drawing of Tycho crater and the shadows across its floor, made by ${launch.model}.`} label="From the reference frame" detail={launch.prompts.reference} />
      </div>
      <a href={fileUrl("07_new_model.py")}>Read the new-model script</a>
    </Section>
  );
}

export default function Page() {
  const walkthrough = R.walkthrough;
  return (
    <PageShell page={page}>
      <article className="ck">
        <Hero />
        {walkthrough && (
          <Section id="walkthrough" title="Walkthrough">
            <Film {...(typeof walkthrough === "string" ? { video: walkthrough } : walkthrough)} label="Cookbook walkthrough" />
          </Section>
        )}
        <Uoink />
        <Edits />
        <Section id="claim" title="Where does the claim come from?">
          <p>Hear the price claim in the keynote, then watch {R.claim.demo.by} change the metal on a helmet in the editing demo.</p>
          <div className="ck-pair">
            <SourceVideo {...R.claim.keynote} title={R.claim.saidAt} />
            <SourceVideo {...R.claim.demo} title={`${R.claim.demo.by}’s editing examples`} />
          </div>
        </Section>
        <RunIt />
        <Notebook />
        <NewModel />
        <Section id="explainer" title="One video from the pieces">
          <p>ffmpeg joined the edited images and narration into a {R.explainer.seconds}-second video. The narration cost {receiptUsd(R.costByRecipe["08"])}. Joining the files took {R.explainer.apiCalls} API calls.</p>
          <Film {...R.explainer} label="The findings, narrated over the edited images" />
          <Pre>python 08_explainer.py --no-clip --audio narration.mp3 --captions script.txt --images out/06/thumb/*.png</Pre>
          <a href={fileUrl("08_explainer.py")}>Read the ffmpeg recipe</a>
        </Section>
        <OtherRecipes />
        <Section id="agent" title="Hand it to an agent">
          <p>Connect Uoink over MCP and open a shell in the checkout. The agent can find the latest saved podcast and check its recap against the original cues.</p>
          <h3>Prompt</h3><div className="ck-prompt"><Pre>{CODE.agent.prompt}</Pre></div>
          <h3>MCP config</h3><Pre>{CODE.agent.config}</Pre>
          <div className="ck-links">
            <a href={fileUrl("agent/PROMPT.md")}>Full agent prompt</a><a href={fileUrl("agent/SKILL.md")}>Agent skill</a><Link href="/developers">Client setup</Link>
          </div>
        </Section>
        <Section id="rough-edges" title="Rough edges we hit">
          <ul className="ck-edges">{R.roughEdges.map(edge => (
            <li key={edge.title}>
              <h3>{edge.title}</h3><p>{edge.detail}</p>
              {edge.image && (edge.title === "Some models only follow a shape sent as a parameter"
                ? <Picture photo={edge.image} label="Prompt only" detail="Asked for 16:9, returned portrait" alt="MAI-Image-2.7 put the thumbnail headline and selfie in a portrait frame." />
                : <Picture photo={edge.image} label={edge.title} alt={edge.title} />)}
            </li>
          ))}</ul>
        </Section>
        <Section id="method" title="Method and limits">
          <p>The keynote didn’t name a competitor or price tier for “the competition.” We compared {modelName} with OpenAI’s <code>{openai.model}</code> at the prices OpenRouter charged on {R.claim.testedOn}.</p>
          <p>Each model got the same photos and instructions. The means use only the images shown in the galleries. These include the MAI thumbnails with the shape set and the quote cards with the corrected timestamp. Gemini’s mean covers {gemini.calls} images because its labeled diagram call failed.</p>
          <p>When we left the size open, the models chose different output sizes. Models that bill by output tokens charge more for bigger images. Size accounts for part of the price gap.</p>
          <p>Every portrait edit started from the author’s own photos. We never made a face from text alone or edited anyone else’s likeness. The space photos are public-domain NASA images. We judged the results by eye.</p>
          <a href={fileUrl("README.md#costs-and-video-limits")}>How to read a runs.jsonl receipt</a>
        </Section>
        <section className="ck-section ck-end">
          <h2>Run these on your own library</h2>
          <p>Save a podcast or video in Uoink, then pass its item ID to the recap or cover recipe.</p>
          <div className="ctas"><Link className="btn primary" href="/install">Install Uoink</Link><a className="btn ghost" href={COOKBOOK_URL}>Cookbook on GitHub</a></div>
        </section>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, "\\u003c") }} />
    </PageShell>
  );
}
