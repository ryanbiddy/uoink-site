import { CODE, COOKBOOK as R, secs, usd } from "../../content/cookbook-openrouter";
import { Audio, Code, Film, Picture, Receipt, Section } from "./Evidence";

function Transcript() {
  const { model, sample, full, finding } = R.transcript;
  return (
    <section id="transcript-check" className="ck-recipe">
      <h3>What did the cloud transcript change?</h3>
      <p>Uoink supplied the local transcript. We sent the same audio to {model} and compared the words.</p>
      <Audio src={sample.audio} label="Original podcast sample for the transcript check" />
      <table>
        <caption>Differences in the sample</caption>
        <thead><tr><th scope="col">Uoink transcript</th><th scope="col">Cloud transcript</th></tr></thead>
        <tbody>{sample.diffs.map(row => <tr key={row.uoink}><td>{row.uoink}</td><td>{row.cloud}</td></tr>)}</tbody>
      </table>
      <table className="ck-numbers">
        <caption>Cloud transcription receipts</caption>
        <thead><tr><th scope="col">Audio</th><th scope="col">WER</th><th scope="col">Time</th><th scope="col">Cost</th></tr></thead>
        <tbody>
          <tr><th scope="row">Sample<br />{secs(sample.audioSeconds)}</th><td>{sample.wer}%</td><td>{secs(sample.seconds)}</td><td>{usd(sample.cost)}</td></tr>
          <tr><th scope="row">Episode<br />{full.audioMinutes} min</th><td>{full.wer}%</td><td>{secs(full.seconds)}</td><td>{usd(full.cost)}</td></tr>
        </tbody>
      </table>
      <p>Word error rate (WER) counts the word edits between transcripts using the local version as the reference. Either transcript can be wrong.</p>
      <p>{finding}</p>
      <Code example={CODE.transcript} compact />
    </section>
  );
}

function Recap() {
  const { chatModel, ttsModel, voice, demo, episode } = R.recap;
  return (
    <section id="cited-recap" className="ck-recipe">
      <h3>Can you trace a spoken recap to the source?</h3>
      <p>{chatModel} wrote these lines from Uoink’s transcript of {demo.source}. The script checked the timestamps, then sent the lines to {ttsModel} to read aloud. Each timestamp opens the original demo.</p>
      <Audio src={demo.audio} label={`Spoken recap of ${demo.source}`} />
      <ol className="ck-recap">
        {demo.lines.map(line => (
          <li key={line.href}><a href={line.href} aria-label={`Play the source at ${line.label}`}>{line.label}</a><span>{line.text}</span></li>
        ))}
      </ol>
      <Receipt rows={[
        ["Writing", usd(demo.chatCost)], [`Speech · ${voice}`, usd(demo.speechCost)],
        ["Lines dropped", String(demo.dropped)],
      ]} total={usd(demo.chatCost + demo.speechCost)} />
      <p>The same recipe kept {episode.lines.length} cited lines from {episode.source}. Writing cost {usd(episode.chatCost)} and speech cost {usd(episode.speechCost)}.</p>
      <Audio src={episode.audio} label={`Spoken recap of ${episode.source}`} />
      <Code example={CODE.recap} compact />
    </section>
  );
}

function Cover() {
  const cover = R.cover;
  return (
    <section id="cover-art" className="ck-recipe">
      <h3>Cover art from a pinned frame</h3>
      <p>Uoink saved the frame and the words spoken over it. The image model received both.</p>
      <blockquote>“{cover.quote}” <a href={cover.pinHref}>Pinned at {cover.pin}</a></blockquote>
      <div className="ck-pair">
        <Picture photo={cover.frame} alt="NASA frame showing the central peak and shadowed floor of Tycho crater." label="Saved frame" />
        <Picture photo={cover.image} alt={`A view across Tycho crater toward the Moon’s curved horizon, made by ${cover.model}.`} label="Generated cover" />
      </div>
      <Receipt rows={[["Model", cover.model], ["Time", secs(cover.seconds)]]} total={usd(cover.cost)} />
      <Code example={CODE.cover} compact />
    </section>
  );
}

function Teaser() {
  const video = R.video;
  return (
    <section id="teaser-clip" className="ck-recipe">
      <h3>What happens when you animate the frame?</h3>
      <p>{video.model} turned the lunar landscape into a silent {video.duration}-second clip.</p>
      <Film video={video.video} poster={video.poster} label="Generated camera move over Tycho crater" />
      <Receipt rows={[["Resolution", video.resolution], ["Submit to completion", secs(video.seconds)]]} total={usd(video.cost)} />
      <details>
        <summary>Read the poll log</summary>
        <ol className="ck-log" aria-label="Status of the clip over time">
          {video.log.map(row => <li key={row.t}><span>{row.t}</span><span>{row.status}</span><span>{row.detail}</span></li>)}
        </ol>
      </details>
      <h4>The first try</h4>
      <p>{video.firstTry.note} That run took {secs(video.firstTry.seconds)}.</p>
      <Film video={video.firstTry.video} label="First clip showing the extra scale label" />
      <p>Both video runs together cost {usd(R.costByRecipe["04"])}.</p>
      <Code example={CODE.video} compact />
    </section>
  );
}

const coverViews: Record<string, string> = {
  "google/gemini-3.1-flash-image": "Sunlit central peaks rising from the crater floor",
  "openai/gpt-image-2.6-flare": "A sharp central peak casting a shadow inside a round crater",
  "black-forest-labs/flux-3-image-klein": "An overhead view of Tycho crater surrounded by smaller craters",
};

function ThreeModels() {
  return (
    <section id="three-models" className="ck-recipe">
      <h3>Three models for the same task</h3>
      <p>The image models got the same frame and cover prompt. Compare the crater’s central peak in each cover.</p>
      <div className="ck-three">
        {R.three.map(row => row.image && (
          <Picture key={row.model} photo={row.image} label={row.model}
            alt={`${coverViews[row.model] ?? "Lunar crater cover"} by ${row.model}.`}
            detail={`${usd(row.cost)} · ${secs(row.seconds)}`} />
        ))}
      </div>
      <p>Each speech model read the same words from the pin. The caption above each player lists the audio format the model returned.</p>
      <div className="ck-voices">
        {R.three.map(row => row.audio && (
          <figure key={row.model}>
            <figcaption><strong>{row.model}</strong><span>{row.voice} · {row.format} from the API · {usd(row.cost)} · {secs(row.seconds)}</span></figcaption>
            <Audio src={row.audio} label={`${row.voice} reading the line with ${row.model}`} />
          </figure>
        ))}
      </div>
      <Receipt rows={[]} totalLabel={`All ${R.three.length} outputs`} total={usd(R.costByRecipe["05"])} />
      <Code example={CODE.three} compact />
    </section>
  );
}

export function OtherRecipes() {
  return (
    <Section id="other-recipes" title="The other recipes">
      <Transcript />
      <Recap />
      <Cover />
      <Teaser />
      <ThreeModels />
    </Section>
  );
}
