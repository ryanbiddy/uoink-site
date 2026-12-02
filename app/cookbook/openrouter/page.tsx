import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "../../components/PageShell";
import { CODE, COOKBOOK as R, COOKBOOK_URL, SETUP, fileUrl, secs, usd } from "../../content/cookbook-openrouter";
import { CANONICAL_URL, type SitePage } from "../../content/pages";
import { Code, Film, Picture, Audio, Pre, Receipt, Section } from "./Evidence";
import { OtherRecipes } from "./OtherRecipes";
import { SourceVideo } from "./SourceVideo";
import "./cookbook.css";

const modelName = R.launch.name.split(": ").pop()!;
const headline = `Does ${modelName} cost a fifth as much per edit?`;
const page: SitePage = {
  id: "developers",
  route: "/cookbook/openrouter",
  mode: "mode-light",
  title: headline,
  description: `We ran the same ${R.edits.tasks.length} edits through ${R.edits.models.length} image models on OpenRouter. Compare the photos, prices and times, then run the Python or curl scripts.`,
  keywords: ["OpenRouter image edit cost", modelName, "image editing benchmark", "OpenRouter cookbook"],
  html: "",
};

const preview = R.edits.tasks[0].results[0] as { model: string; image: { src: string; width: number; height: number } };
const shareImage = {
  url: preview.image.src, width: preview.image.width, height: preview.image.height,
  alt: `A rover placed on the rim of Tycho crater, composited by ${preview.model}.`,
};
export const metadata: Metadata = {
  title: headline, description: page.description, keywords: page.keywords,
  alternates: { canonical: page.route },
  openGraph: { type: "article", title: headline, description: page.description, url: page.route, images: [shareImage] },
  twitter: { card: "summary_large_image", title: headline, description: page.description, images: [shareImage] },
};
const article = {
  "@context": "https://schema.org", "@type": "TechArticle",
  headline, datePublished: R.ranOn, description: page.description,
  author: { "@type": "Person", name: "Ryan Biddy", url: "https://ryanbiddy.com" },
  mainEntityOfPage: `${CANONICAL_URL}${page.route}`,
  about: R.edits.models.map(({ model }) => ({ "@type": "Thing", name: model })),
};

const sections = [
  ["uoink", "What Uoink does here"], ["edits", "The marketing jobs"], ["claim", "Where the claim comes from"], ["setup", "Run it yourself"],
  ["new-model", "Test a new model"], ["explainer", "One video from the pieces"], ["other-recipes", "The other recipes"],
  ["agent", "Hand it to an agent"], ["rough-edges", "Rough edges we hit"], ["method", "Method and limits"],
];

function CostChart() {
  const maximum = Math.max(...R.edits.models.map(row => row.mean));
  return (
    <figure className="ck-chart">
      <h2>How much does an image edit cost on OpenRouter?</h2>
      <table>
        <caption>Mean cost per edit · {modelName} = 1×</caption>
        <thead><tr><th scope="col">Model</th><th scope="col">Mean USD</th><th scope="col">Ratio</th></tr></thead>
        <tbody>
          {R.edits.models.map(row => (
            <tr key={row.model}>
              <th scope="row">{row.model}<span className="ck-track" aria-hidden="true">
                <span style={{ width: `${100 * row.mean / maximum}%` }} />
              </span></th>
              <td>{usd(row.mean)}</td><td>{row.ratio}×</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Receipt rows={[]} totalLabel="Whole cookbook run" total={usd(R.totalCost)} />
    </figure>
  );
}

function Hero() {
  const baseline = R.edits.models.find(row => row.model === R.launch.model)!;
  const openai = R.edits.models.find(row => row.model.startsWith("openai/"))!;
  const flash = R.edits.models.find(row => row.model === baseline.model + "-flash")!;
  const priceShare = new Intl.NumberFormat("en", { style: "percent" }).format(baseline.mean / openai.mean);
  const flashDenominator = Math.round(openai.mean / flash.mean);
  return (
    <header className="ck-hero ck-wide">
      <p className="ck-kicker"><Link href="/developers">Developers</Link> / OpenRouter cookbook</p>
      <div className="ck-hero-grid">
        <div className="ck-intro">
          <h1>Does <span className="ck-model-name">{modelName}</span> cost a fifth as much per edit?</h1>
          <p className="ck-lede">Microsoft called it “{R.claim.quote}”. We saved the launch demo with Uoink, then gave {R.edits.models.length} image models the same marketing jobs on OpenRouter and kept the receipts.</p>
        </div>
        <CostChart />
        <p className="ck-finding">Across {R.edits.calls / R.edits.models.length} edits, {modelName} cost about <strong>{priceShare}</strong> of the OpenAI model, not a fifth. MAI flash cost about <strong>1/{flashDenominator}</strong>. No model won every job. MAI made the best headshot, GPT Image and FLUX 3 followed instructions most closely, and Gemini changed the face twice.</p>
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
  const quote = R.edits.tasks.find(task => task.source)!;
  return (
    <Section id="uoink" title="What does Uoink do here?">
      <p>An image model cannot watch a video. Uoink saved the launch demo on this computer and gave the recipes three things: every spoken line with its timestamp, real frames, and a link back to each moment.</p>
      <ol className="ck-steps">
        <li><strong>The claim to test.</strong> The line “{R.claim.quote}” comes from the keynote captions at {R.claim.keynote.label}.</li>
        <li><strong>The quote on the card.</strong> “{quote.source!.cue}” is the saved line at <a href={quote.source!.href}>{quote.source!.label}</a>. The recipe passes it to the image model word for word.</li>
        <li><strong>The spoken recap.</strong> A chat model wrote {R.recap.demo.lines.length} sentences from the transcript. Each one ends in a timestamp, and a sentence with a made-up timestamp is dropped before it is read aloud.</li>
      </ol>
      <Audio src={R.recap.demo.audio} label="Cited recap of the demo, read by a speech model" />
    </Section>
  );
}

function Edits() {
  const count = R.edits.tasks.length;
  return (
    <Section id="edits" title={`${count} jobs, five models each`} wide>
      <p>We judged quality by eye. The table measures cost and time. The cost table at the top covers all {R.edits.calls / R.edits.models.length} edits we ran, including five easier ones left off this page. Open any photo at full size to see what changed.<span className="ck-swipe-hint"> Swipe across each set to see the other models.</span></p>
      {R.edits.tasks.map(task => (
        <section className="ck-task" key={task.id} aria-labelledby={`prompt-${task.id}`}>
          <h3 id={`prompt-${task.id}`}>{task.title}</h3>
          <p className="ck-instruction"><span>Instruction</span> {task.instruction}</p>
          {task.aspectRatio && <p className="ck-param">Sent with <code>{`aspect_ratio: "${task.aspectRatio}"`}</code> where the model lists it.</p>}
          {task.source && <p className="ck-param">Quote from <a href={task.source.href}>{task.source.label}</a>, saved with Uoink.</p>}
          <p className="ck-saw"><strong>What we saw.</strong> {task.saw}</p>
          <div className="ck-gallery" role="group" aria-labelledby={`prompt-${task.id}`}>
            {task.originals.map((original, index) => (
              <Picture key={original.photo.src} photo={original.photo} detail={original.credit}
                label={task.originals.length > 1 ? `Original photo ${index + 1}` : "Original photo"}
                alt={`Original photo ${index + 1} for the instruction: ${task.instruction}`} />
            ))}
            {task.results.map(row => row.image ? (
              <Picture key={row.model} photo={row.image} label={row.model}
                alt={`Result from ${row.model} for the instruction: ${task.instruction}`}
                detail={`${usd(row.cost!)} · ${secs(row.seconds)}`} />
            ) : (
              <figure className="ck-picture ck-failed" key={row.model}>
                <p>No image returned.<br />{row.error}</p>
                <figcaption><strong>{row.model}</strong><span>failed · {secs(row.seconds)}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
      <Receipt rows={[["Edit calls", String(R.edits.calls)], ["Images returned", String(R.edits.images)]]} total={usd(R.edits.cost)} />
    </Section>
  );
}

function RunIt() {
  return (
    <Section id="setup" title="Run it yourself">
      <p>Clone the cookbook and set your OpenRouter key in Bash. The edit script uses Python’s standard library and includes the photos.</p>
      <Pre>{SETUP}</Pre>
      <p>The dry run is free. It prints the number of edits planned and looks up live prices for the selected models.</p>
      <Pre>python 06_edit_bench.py --dry-run</Pre>
      <p>Run the edits with the same script. It skips pairs with saved results.</p>
      <Pre>python 06_edit_bench.py</Pre>
      <p>Each model gets the instruction and the reference photo. The script checks which options the model accepts before asking for PNG output.</p>
      <Code example={CODE.edits} />
    </Section>
  );
}

function NewModel() {
  const launch = R.launch;
  return (
    <Section id="new-model" title="Test a new model the day it lands">
      <p>List the newest image models, then pass an ID to the script. {modelName} drew a rover from a text prompt and turned the crater photo into a pencil drawing.</p>
      <Pre>{`python 07_new_model.py --newest image\npython 07_new_model.py ${launch.model}`}</Pre>
      <p>The receipt puts this run {launch.daysAfterListing} days after listing, counting both dates. The same command works on day one.</p>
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
        <NewModel />
        <Section id="explainer" title="One video from the pieces">
          <p>ffmpeg joins the generated clip, the edited images and the recap audio into a single video ({secs(R.explainer.seconds)}, {R.explainer.apiCalls} API calls).</p>
          <Film {...R.explainer} label="Narrated recap over the lunar clip and edited images" />
          <Pre>python 08_explainer.py</Pre>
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
          <ul className="ck-edges">{R.roughEdges.map(edge => <li key={edge.title}><h3>{edge.title}</h3><p>{edge.detail}</p>{edge.image && <Picture photo={edge.image} label="Prompt only" detail="Asked for 16:9, returned portrait" alt="A portrait image returned by microsoft/mai-image-2.7 when a 16:9 thumbnail was requested in the prompt only." />}</li>)}</ul>
        </Section>
        <Section id="method" title="Method and limits">
          <p>Each model got the same photos and instructions, with one run per model and job. The portraits are the author’s own photos and the rover and crater photos are public-domain NASA images. The prices are what OpenRouter charged on {R.claim.testedOn}.</p>
          <p>We judged the edits by eye. The results cover these scenes and prompts only. We generated no people’s faces.</p>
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
