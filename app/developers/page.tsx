import { pageSocials, pageTitle } from "../lib/structured-data";
import { AGENT_SETUP_HTML } from "../content/agent-setup";
import type { Metadata } from "next";
import Link from "next/link";
import { DocRule } from "../components/Doc";
import { PageShell } from "../components/PageShell";
import { GITHUB_URL, VERSION_NUMBER, WINDOWS_MCPB_GET_URL, SitePage } from "../content/pages";
import { CLAUDE_CODE_COMMAND, MCP_CURSOR_CONFIG, MCP_STDIO_CONFIG } from "../content/mcp-config";
import { X_SAVES_WORK } from "../content/known-issues";
import { mcpStdioToolNames, mcpTools, MCP_TOOL_COUNT, MCP_STDIO_TOOL_COUNT } from "../content/mcp-tools";

const page: SitePage = {
  id: "agents",
  route: "/developers",
  mode: "mode-light",
  title: "Use Uoink from Any AI Agent: MCP, Skill, and CLI",
  description:
    "Use MCP, the Uoink skill, or the uoink command to search saved sources, cite evidence, and capture from a local agent.",
  keywords: [
    "mcp source research",
    "mcp youtube server",
    "claude desktop mcp config",
    "cursor mcp corpus",
    "local ai agent tools",
  ],
  html: "",
};

const configs = [
  { name: "Cursor config with the core toolset", body: MCP_CURSOR_CONFIG },
  { name: "Other stdio clients and manual Claude Desktop config", body: MCP_STDIO_CONFIG },
];

const toolGroups = [
  {
    title: "All tools over stdio and HTTP",
    dek: "Capture, search, citations, research, writing, scripts, workspaces, sources, and the Library queue. Consent gates are unchanged. The Librarian proposes; applying is off by default and its quality gate has not passed.",
    names: [...mcpStdioToolNames],
  },
];

export const metadata: Metadata = {
  title: pageTitle(page.title),
  description: page.description,
  keywords: page.keywords,
  alternates: { canonical: page.route },
  ...pageSocials(page),
  other: {
    "mcp-manifest": "https://uoink.app/mcp/manifest.json",
  },
};

// uoink_x stays in the tool list, so it has to say that it fails for now.
function toolDescription(name: string, description: string) {
  return name === "uoink_x" && !X_SAVES_WORK
    ? `${description.replace(/\.$/, "")} (it isn’t working right now, because X blocked the way Uoink reads public posts).`
    : description;
}

export default function Page() {
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Uoink local MCP tools",
    itemListElement: mcpTools.map(([name, description], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      description: toolDescription(name, description),
    })),
  };

  return (
    <PageShell page={page}>
      <section className="hero" data-screen-label="developers / hero">
        <div className="container">
          <div className="hero-grid">
            <div className="copy">
              <span className="eyebrow">for developers</span>
              <h1 className="display-xl">
                Use Uoink from any <em>AI agent.</em>
              </h1>
              <p className="lede">
                Uoink is a free desktop app that keeps transcripts of the videos and podcasts you save on your own computer. Connect over MCP, install the Uoink skill, or use the uoink command to search and cite that library. MCP exposes {MCP_STDIO_TOOL_COUNT} tools over stdio and {MCP_TOOL_COUNT} in the HTTP registry.
              </p>
              <p>Official MCP registry: <code>io.github.ryanbiddy/uoink</code>. Clients and directories that read the registry can find Uoink.</p>
              <p>
                Also listed on{" "}
                <a href="https://mcpservers.org/servers/ryanbiddy/uoink">mcpservers.org</a> and{" "}
                <a href="https://mcpmarket.com/server/uoink">MCP Market</a>.
              </p>
              <div className="ctas">
                <a className="btn primary large" href="#configs">
                  Set up your agent
                </a>
                <Link className="btn ghost large" href="/mcp">
                  Raw manifest
                </Link>
              </div>
              <div className="brand-strip" aria-label="Developer clients">
                {/* Claude logo source: https://www.anthropic.com/ and https://claude.ai/favicon.svg; official Claude site mark, unmodified integration callout. */}
                <span className="logo-chip brand-mark-pill logo-mark">
                  <img src="/assets/brand-logos/claude.svg" alt="" width="30" height="30" loading="lazy" decoding="async" />
                  Claude
                </span>
                {/* Cursor logo source: https://cursor.com/; official Cursor site asset, unmodified integration callout. */}
                <span className="logo-chip brand-mark-pill logo-mark">
                  <img src="/assets/brand-logos/cursor.svg" alt="" width="30" height="30" loading="lazy" decoding="async" />
                  Cursor
                </span>
                {/* GitHub logo source: https://github.com/logos; official GitHub mark, unmodified integration callout under GitHub logo guidelines. */}
                <span className="logo-chip brand-mark-pill logo-mark">
                  <img src="/assets/brand-logos/github.svg" alt="" width="30" height="30" loading="lazy" decoding="async" />
                  GitHub
                </span>
              </div>
            </div>
            <aside className="facts" aria-label="Local MCP trace">
              <p className="facts-head">
                <span>local MCP trace</span>
                <span>stdio</span>
              </p>
              <ol className="facts-list">
                <li>
                  <pre className="code-block">uoink_video(url)</pre>
                  <span>capture one source into the local library</span>
                </li>
                <li>
                  <pre className="code-block">search_uoinks(&quot;Karpathy&quot;)</pre>
                  <span>query transcript, comments, titles, metadata</span>
                </li>
                <li className="is-hl">
                  <pre className="code-block">search_clips(query)</pre>
                  <span>find timestamped excerpts with source links</span>
                </li>
              </ol>
            </aside>
          </div>
        </div>
      </section>

      <section className="section" data-screen-label="developers / configs" id="configs">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">agent setup</span>
              <h2 className="display-l">
                Stdio and HTTP <em>transports.</em>
              </h2>
              <p className="lede">
                Install Uoink before connecting your client. Choose a setup below, then check the testing notes for your agent.
              </p>
              <p className="body-l">
                Stdio connects as a local subprocess with all {MCP_STDIO_TOOL_COUNT} tools. It works without the Uoink helper running. Start Uoink from the Start menu for the dashboard, browser button, and monitored-playlist polling. HTTP exposes the same {MCP_TOOL_COUNT} tools through the running helper.
              </p>
            </div>
            <div className="docs-main" dangerouslySetInnerHTML={{ __html: AGENT_SETUP_HTML }} />
            <div className="callout">
              <h3>HTTP JSON-RPC Transport Details</h3>
              <p><strong>Endpoint URL:</strong> <code>http://localhost:5179/mcp/v1</code></p>
              <p><strong>Authentication:</strong> Include the header <code>X-Uoink-Token</code> on every request.</p>
              <p><strong>Token Location:</strong> Read the token string from the local file <code>%LOCALAPPDATA%\Uoink\token.txt</code>.</p>
            </div>
            <div className="docs-main">
              <h3>One-click Claude Desktop setup</h3>
              <p>Download and open <a href={WINDOWS_MCPB_GET_URL}>uoink-{VERSION_NUMBER}.mcpb</a>. Claude Desktop installs it as an extension and asks for the Uoink folder. Enter the full path to <code>%LOCALAPPDATA%\Uoink</code>; Desktop does not expand that variable. The Claude Desktop bundle starts with the 42 core tools. Restart Claude Desktop after installing it. After a Uoink update, reopen the apps listed in the dashboard.</p>
              <h3>Claude Code</h3>
              <p>Run this in PowerShell. It expands the paths to your local install. Verified with Claude Code 2.1.302, including tool listing, saving a note, and reading recent captures.</p>
              <pre className="code-block">{CLAUDE_CODE_COMMAND}</pre>
              <h3>Cursor and other stdio clients</h3>
              <p>Add <code>UOINK_MCP_TOOLSET=core</code> to the server environment for the 42-tool core set. Cursor loads tool descriptions on demand. If an older Cursor stops at 40 tools, use <code>search</code> instead. The Cursor config below includes it. Omit that setting for the full toolset.</p>
              <p>For manual setup, use the README JSON below. Claude Desktop does not expand <code>%LOCALAPPDATA%</code>: replace it in both paths with your full app-data directory, or copy the generated config from the extension’s Settings page. Restart the client after saving.</p>
              <p>Cline and Continue are standard-stdio compatibility paths; they were not individually smoke-tested. Choose Connect beside ChatGPT desktop in setup. ChatGPT Classic and browser chats use copy and paste.</p>
              {configs.map((config) => (
                <section key={config.name}>
                  <h3>
                    <span className="anchor">{config.name}</span>
                  </h3>
                  <pre className="code-block">{config.body}</pre>
                </section>
              ))}
            </div>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="developers / sample run">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">sample agent run</span>
              <h2 className="display-l">
                Ask Cursor to research a launch video from <em>source.</em>
              </h2>
            </div>
            <div className="exchange">
              <div className="mini-heading">prompt</div>
              <p className="chat-bubble user">Search my saved videos for the launch announcement and give me timestamped excerpts I can cite.</p>
              <div className="mini-heading">result</div>
              <p className="chat-bubble assistant">The agent searches the local library, reads matching items, and retrieves evidence cards with timestamped source links.</p>
              <div className="mini-heading">tool sequence</div>
              <pre className="code-block">{`search_library({ query: "launch announcement" })
get_library_item({ video_id })
search_clips({ query: "launch announcement" })
get_evidence_card({ video_id })`}</pre>
            </div>
          </div>
          <figure className="figure">
            <div className="figure-label">
              <span className="verbatim">search_uoinks</span>
              <span>local sqlite fts</span>
            </div>
            <img
              src="/product/library-search.webp"
              width="1280"
              height="800"
              loading="lazy"
              decoding="async"
              alt="A Library search for “orbit” finds five saves across videos and web pages. The sidebar lists “Moon and tides” and “Photosynthesis”."
            />
            <figcaption>What <code>search_uoinks</code> reaches: a local SQLite full-text index over every transcript, comment, and title on disk.</figcaption>
          </figure>
          <div className="doc">
            <div className="ctas">
              <Link className="btn primary" href="/install">
                Install Uoink
              </Link>
              <a className="btn ghost" href={GITHUB_URL}>
                GitHub
              </a>
            </div>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="developers / suite contracts" id="suite">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">for sibling apps</span>
              <h2 className="display-l">
                Suite <em>contracts.</em>
              </h2>
              <p className="body-l">
                Uoink lists what it offers sibling apps at <code>/.well-known/suite-service.json</code>. One entry is <code>uoink.capture/1</code>, which lets a local app save one link into the library.
              </p>
            </div>
            <div className="docs-main">
              <p>
                Send <code>POST /api/suite/v1/capture</code> with <code>{`{"url": "...", "source_hint": optional}`}</code> and the <code>X-Uoink-Token</code> header. It answers on loopback only. A missing or wrong token gets 403.
              </p>
              <p>
                The response has <code>status</code> of <code>saved</code> or <code>exists</code> (200) or <code>queued</code> (202), with <code>item_id</code>, <code>job_id</code> and <code>item_uri</code>. While queued, <code>item_id</code> and <code>item_uri</code> are null. Poll <code>GET /api/suite/v1/capture/&lt;job_id&gt;</code> for <code>queued</code>, <code>saved</code> or <code>error</code> with a <code>message</code>. A link already in the library returns <code>exists</code> and is never recaptured. The page allowlist and podcast consent still apply.
              </p>
              <p>
                Errors come back as <code>{`{"ok": false, "error": code, "message"}`}</code>: <code>bad_request</code> 400, <code>unsupported_url</code> 400, <code>consent_required</code> 409 (site not on the page allowlist, or a podcast feed), <code>media_unavailable</code> 501, <code>busy</code> 429, <code>not_found</code> 404, <code>capture_failed</code> 502.
              </p>
            </div>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="developers / timed cues" id="cues">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">for clip tools</span>
              <h2 className="display-l">
                Timed cues and <em>publish dates.</em>
              </h2>
              <p className="body-l">
                Since 3.18, <code>uoink.cues.read</code> v1 gives a local clip tool every transcript cue for one save, with where its timings came from, the original publish date, the duration and the source link.
              </p>
            </div>
            <div className="docs-main">
              <p>
                <code>GET /api/cues/v1/items/&lt;id&gt;</code> returns cues as start, end and text in seconds, with word timings where available. Narrow it with <code>start</code> and <code>end</code>, page with <code>limit</code> and <code>offset</code>, and pass <code>include_words=0</code> when cue timings are enough. <code>GET /api/cues/v1/items</code> lists saves by words, show and publish date. Both need the <code>X-Uoink-Token</code> header and appear in the helper&apos;s OpenAPI document. From a terminal, run <code>uoink cues &lt;id&gt;</code>.
              </p>
              <p>
                Saves now keep the original publish date apart from the day you saved them. Pass <code>published_from</code> and <code>published_to</code> to <code>/memory/search</code> to search by publish date. Library rows include <code>published_at</code>. No MCP tools were added, and corpus read v1 is unchanged.
              </p>
              <p>
                Check the sources in a report with <code>uoink coverage</code>. Compare quotes with timed text using <code>uoink verify-script draft.md</code>. To save YouTube captions without downloading audio or video, use <code>uoink capture URL --captions-only</code>. That save stops if captions are unavailable.
              </p>
              <p>
                With no saved preference, agents and the CLI use light video saves. An existing full setting still applies. Use <code>detail=&quot;captions&quot;</code> with <code>uoink_video</code> or <code>uoink_url</code> for a captions-only YouTube save. Set <code>skip_sponsors</code> on a supported search to omit tagged passages. The corpus API keeps its default fields. Add <code>search_details=true</code> for completeness and passage details.
              </p>
              <p>
                If <code>get_uoink_corpus</code> or <code>get_citation_map</code> reports <code>full_required</code>, read a passage first. For a whole read over 48 KiB, pass <code>full=true</code>. A job with a large combined Markdown result may also need this option on <code>get_job_status</code>. The stdio reply limit is 60 KiB. A shortened reply does not require another capture.
              </p>
              <p>
                Other terminal commands include <code>uoink backfill status|start|pause|resume</code> for saves with no words, <code>uoink shelves tidy|apply|move|undo</code> and <code>uoink capture --shelf NAME</code> for shelves, <code>uoink models list|download|delete|use</code> for transcription models, and <code>uoink --text get &lt;id&gt;</code> to print a save, its shelf and any transcript. See <a href={`${GITHUB_URL}/blob/v${VERSION_NUMBER}/docs/integrations/timed-cues.md`}>the timed cues guide</a>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="developers / connect and transcripts" id="connect-write">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">since 3.18.1</span>
              <h2 className="display-l">
                Connect in one step. <em>Review held lines.</em>
              </h2>
              <p className="body-l">
                <code>uoink connect claude-code --write</code> adds Uoink through the Claude CLI. For Claude Desktop, Cursor, Cline and other clients with a known JSON file, <code>--write</code> previews the edit and backs up existing settings before saving. Use <code>--yes</code> in scripts, or leave out <code>--write</code> to print the recipe.
              </p>
            </div>
            <div className="docs-main">
              <p>
                Uoink holds likely Whisper inventions and non-speech labels back from search, citations and transcript exports. <code>get_transcript</code> takes <code>include_held</code> to show them for review. <code>uoink tidy-transcripts --dry-run</code> checks older saves, <code>--apply</code> updates them and <code>--restore ITEM LINE</code> puts a line back. <code>uoink repair-captions VIDEO_ID --dry-run</code> checks an older YouTube auto-caption save and <code>--apply</code> rewrites it, keeping the original in the save folder.
              </p>
              <p>
                Transcript links in search, research reports and copied quotes open two seconds before the cited line. <code>uoink --text get &lt;id&gt;</code> also shows the original publish date and the save&apos;s folder. <code>/health</code> adds <code>whisper_model_downloaded</code>, which says whether the selected transcription model is on this computer. Agents can list the 20 newest unfinished captures and ask whether Finish can reuse the local video.
              </p>
            </div>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="developers / tool catalog">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">tool catalog</span>
              <h2 className="display-l">
                Names stay visible. Details stay <em>folded.</em>
              </h2>
              <p className="lede">
                HTTP MCP uses the same flattened tool schemas as stdio, so HTTP clients no longer drop Uoink&apos;s tools because of their schema shape. The server still checks the exact schema for every call. The manifest includes those exact registry schemas and transport labels.
              </p>
              <p className="body-l">
                Start with <code>uoink_video</code>, <code>search_uoinks</code>, <code>get_uoink_corpus</code>, <code>classify_hook</code>, and <code>find_mentions</code>. Open a bucket when you need the rest.
              </p>
            </div>
            <div className="tool-accordion" aria-label="Uoink MCP tool groups">
              {toolGroups.map((group) => (
                <ToolGroup key={group.title} group={group} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <DocRule />

      <section className="section" data-screen-label="developers / docs split">
        <div className="container">
          <div className="doc">
            <div className="doc-head">
              <span className="eyebrow">docs split</span>
              <h2 className="display-l">
                Humans read this page. Agents read the <em>manifest.</em>
              </h2>
            </div>
            <ol className="doc-list numbered linked">
              <li>
                <Link className="doc-row" href="/mcp">
                  <span className="num">01</span>
                  <h3>MCP page.</h3>
                  <p>Human-readable server metadata, transport notes, config reminders, and tool list.</p>
                  <span className="arr-link">Open /mcp {"->"}</span>
                </Link>
              </li>
              <li>
                <a className="doc-row" href="/mcp/manifest.json">
                  <span className="num">02</span>
                  <h3>Manifest JSON.</h3>
                  <p>Machine-readable tool surface for agent crawlers and registry submissions.</p>
                  <span className="arr-link">Open JSON {"->"}</span>
                </a>
              </li>
              <li>
                <a className="doc-row" href="/llms.txt">
                  <span className="num">03</span>
                  <h3>llms.txt.</h3>
                  <p>Short product summary, install links, source pages, and agent docs in crawler-friendly text.</p>
                  <span className="arr-link">Open llms.txt {"->"}</span>
                </a>
              </li>
              <li>
                <Link className="doc-row" href="/cookbook/openrouter">
                  <span className="num">04</span>
                  <h3>Image editing costs on OpenRouter</h3>
                  <p>Compare MAI-Image-2.7 and GPT Image on the same prompts and source images.</p>
                  <span className="arr-link">See the results {"→"}</span>
                </Link>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
    </PageShell>
  );
}

function ToolGroup({ group }: { group: (typeof toolGroups)[number] }) {
  const tools = group.names.map((name) => {
    const tool = mcpTools.find(([toolName]) => toolName === name);
    if (!tool) throw new Error(`Missing MCP tool ${name}`);
    return tool;
  });

  return (
    <details className="tool-group">
      <summary>
        <span>
          <strong>{group.title}</strong>
          <em>{group.dek}</em>
        </span>
        <span className="tool-count">{tools.length} tools</span>
      </summary>
      <div className="tool-group-body">
        {tools.map(([name, description]) => (
          <div className="tool-row compact" key={name}>
            <div className="name">
              {name}
              <span className="args">local MCP tool</span>
            </div>
            <div className="desc">
              {toolDescription(name, description)}
              <span className="ex">Schema lives in /mcp/manifest.json.</span>
            </div>
          </div>
        ))}
      </div>
    </details>
  );
}
