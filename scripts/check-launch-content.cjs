const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

require.extensions[".ts"] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText, file);

const release = require("../content/release.json");
const { pages, HOME_MOVED_CONTENT, VERSION, VERSION_NUMBER, DOWNLOAD_URL, INSTALLER_SIZE, INSTALLER_SIZE_NOTE, GET_BASE, WINDOWS_GET_URL, WINDOWS_MCPB_GET_URL } = require("../app/content/pages.ts");
const { mcpTools, mcpStdioToolNames, MCP_TOOL_COUNT, MCP_STDIO_TOOL_COUNT } = require("../app/content/mcp-tools.ts");
const { CLAUDE_CODE_COMMAND, MCP_CURSOR_CONFIG, MCP_STDIO_CONFIG } = require("../app/content/mcp-config.ts");
const { features } = require("../app/features/feature-data.ts");
const { AGENT_SETUP_HTML } = require("../app/content/agent-setup.ts");
const { MAC_DMG_SIZE, MAC_DMG_SIZE_NOTE, PRODUCT_STATUS,MAC_PREVIEW_STATUS, MAC_DMG_NAME, MAC_DMG_URL, MAC_DMG_GET_URL, MAC_MCPB_NAME, MAC_MCPB_URL, MAC_MCPB_GET_URL, MAC_EXTENSION_PATH } = require("../app/content/product-status.ts");
const manifest = JSON.parse(fs.readFileSync("public/mcp/manifest.json", "utf8"));
const path = require("node:path");
// /install is a real page component (app/install/page.tsx), not an HTML string in pages.ts, so its
// facts are asserted against the exported page: scripts and JSON-LD removed, entities decoded.
const installPageFile = ["out/install.html", "out/install/index.html"].find(file => fs.existsSync(file));
assert(installPageFile, "install: run `npm run build` first; out/install.html is missing");
const decodeEntities = text => text.replace(/&(?:amp|quot|apos|lt|gt|#x27|#39);/g, value => ({ "&amp;": "&", "&quot;": '"', "&apos;": "'", "&lt;": "<", "&gt;": ">", "&#x27;": "'", "&#39;": "'" }[value]));
const installPageHtml = decodeEntities(fs.readFileSync(installPageFile, "utf8").replace(/<script[\s\S]*?<\/script>/g, ""));
function walk(dir) { return fs.readdirSync(dir, {withFileTypes:true}).flatMap(entry => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]); }

// Release numbers that are not known until the 3.22.0 release is published use
// __NAME__ placeholders (the Mac DMG size is DMG_BYTES_TBD and DMG_MB_TBD).
// The Agent Install 30 summary is __RECEIPT30__ until that receipt lands.
// Every other assertion runs first; the check then fails, listing each one.
const PLACEHOLDER = /__(?:EXE_SIZE|RELEASE_DATE|EXE_MB|EXE_SHA|MCPB_SHA|DMG_SIZE|DMG_SHA|MAC_MCPB_SHA|MACMCPB_SHA|MCPB_SIZE|MACMCPB_SIZE|RECEIPT30)__|DMG_BYTES_TBD|DMG_MB_TBD/g;
const pending = [];
const publishedOn = release.publishedOn;
if (publishedOn === null) {
  pending.push("content/release.json: publishedOn needs the release date");
} else {
  assert(typeof publishedOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(publishedOn) &&
    Number.isFinite(Date.parse(publishedOn)) && new Date(publishedOn).toISOString().slice(0, 10) === publishedOn &&
    publishedOn > "2026-12-15" && publishedOn <= new Date().toISOString().slice(0, 10),
    "publishedOn must be a calendar date after 3.21.0 and no later than today");
}
for (const name of fs.readdirSync("content/compare").filter(name => name.endsWith(".md"))) {
  const entry = fs.readFileSync(`content/compare/${name}`, "utf8");
  assert.doesNotMatch(entry, /(?:Windows installer|desktop app)[^\n|]{0,42}\d+\s*MB\b/i,
    "Use the download page for the installer size in comparison " + name);
}
const sizeKnown = release.installerSizeBytes > 0;
if (!sizeKnown) pending.push("content/release.json: installerSizeBytes is 0 (3.22.0 installer size in bytes)");
// Static copies say "about N MB". Once the size is known they must match release.json.
const sizeMatches = text => !sizeKnown || text.includes(`about ${INSTALLER_SIZE}`);

// The Mac preview ships from 3.11.2. A Mac download must be this release's DMG
// or its macOS Claude Desktop bundle; file names in prose are fine.
const MAC_DOWNLOADS = [MAC_DMG_URL, MAC_MCPB_URL, MAC_DMG_GET_URL, MAC_MCPB_GET_URL];
function checkMacDownloads(text, file) {
  for (const [, url] of text.matchAll(/["'(=]((?:https?:)?\/[^"'()\s<>\\]*\.(?:dmg|pkg))(?=[\\"'\s?#<)]|$)/gi)) {
    assert.equal(url, MAC_DMG_URL, `${file}: Mac installer URL ${url}`);
  }
  for (const [link, href, body] of [...text.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)].map(match => [match[0], match[1], match[2]])) {
    const label = body.replace(/<[^>]*>/g, " ");
    const mac = /\bmac\b|macos|darwin|apple silicon/i.test(`${href} ${label}`);
    const download = /\bdownload\b|releases\/download|installer|\.(?:zip|tar|gz)\b/i.test(link);
    assert(!(mac && download) || MAC_DOWNLOADS.includes(href), `${file}: Mac download outside this release: ${href}`);
  }
}
// Guard the guard: reject other installer files, other versions and download
// calls to action, even when a download endpoint has no file extension.
for (const unsafe of ['<a href="/build.dmg">Preview</a>', '<a href="/build.pkg">Preview</a>', '<a href="/download">Download for Mac</a>', '<a href="/mac-preview.zip">Get preview</a>', '<a href="https://github.com/ryanbiddy/uoink/releases/download/v3.11.1/Uoink-3.11.1-macos-arm64.dmg">Download for Mac</a>', '<a href="https://github.com/ryanbiddy/uoink/releases/download/v3.11.2/Uoink-3.11.2-macos-arm64.dmg">Download for Mac</a>', '<a href="https://uoink.app/get/mac?v=3.11.2">Download for Mac</a>', '<a href="https://uoink.app/get/mac">Download for Mac</a>']) {
  assert.throws(() => checkMacDownloads(unsafe, "regression fixture"));
}
for (const safe of [`<a href="${MAC_DMG_URL}">Download for Mac</a>`, `<a href="${MAC_DMG_GET_URL}">Download for Mac</a>`, `<a href="${MAC_MCPB_GET_URL}">${MAC_MCPB_NAME}</a>`, `<a href="${MAC_MCPB_URL}">${MAC_MCPB_NAME}</a>`, `[${MAC_DMG_NAME}](${MAC_DMG_URL})`, `<code>${MAC_DMG_NAME}</code>`]) {
  assert.doesNotThrow(() => checkMacDownloads(safe, "regression fixture"));
}
const STALE_MAC = /No Mac build scheduled|no scheduled Mac build|no Mac installer or scheduled Mac release|preview coming soon/i;
for (const file of walk("out").filter(file => /\.(?:html|txt|json)$/.test(file))) {
  const text = fs.readFileSync(file, "utf8");
  checkMacDownloads(text, file);
  assert(!STALE_MAC.test(text), `${file}: stale Mac status`);
  for (const [, os] of text.matchAll(/"operatingSystem"\s*:\s*"([^"]+)"/g)) assert.equal(os, PRODUCT_STATUS.mac.operatingSystem, `${file}: supported platforms`);
}
// 3.11.2 adds the Mac preview (Apple Silicon, macOS 15 or later). The removable
// <!-- 3.11: NAME --> blocks are resolved, so no marker may remain.
assert.equal(MAC_PREVIEW_STATUS, "Mac preview for Apple Silicon (macOS 15 or later)");
assert.equal(MAC_DMG_URL, `https://github.com/ryanbiddy/uoink/releases/download/v${release.version}/Uoink-${release.version}-macos-arm64.dmg`);
assert.equal(MAC_MCPB_URL, `https://github.com/ryanbiddy/uoink/releases/download/v${release.version}/uoink-${release.version}-macos.mcpb`);
const contentFiles = ["app/content/pages.ts", "app/content/agent-setup.ts", "app/content/product-status.ts", "app/features/feature-data.ts", "app/compare/notebooklm/page.tsx", "app/developers/page.tsx", "public/llms.txt", "public/llms-full.txt", "public/.well-known/mcp.json", "public/.well-known/mcp/server-card.json"];
for (const file of contentFiles) {
  const text = fs.readFileSync(file, "utf8");
  assert(!/<!-- \/?3\.11:/.test(text), `${file}: leftover 3.11 block marker`);
  assert(!STALE_MAC.test(text), `${file}: stale Mac status`);
}
assert.equal(PRODUCT_STATUS.mac.available, true, "3.22.0 keeps the Mac preview");
assert.equal(release.version, "3.22.0");
if (/^[0-9a-f]{40}$/.test(release.mcpSourceRef)) pending.push(`content/release.json: mcpSourceRef is the release commit sha; set it to v${release.version} after the tag is cut`);
else assert.equal(release.mcpSourceRef, `v${release.version}`);
assert(Number.isInteger(release.installerSizeBytes) && release.installerSizeBytes >= 0, "installerSizeBytes is a byte count");
assert.equal(INSTALLER_SIZE, sizeKnown ? `${Math.round(release.installerSizeBytes / 1_000_000)} MB` : "size pending");
assert.equal(INSTALLER_SIZE_NOTE, sizeKnown ? `about ${INSTALLER_SIZE}` : "size pending");
assert.equal(VERSION, `v${release.version}`);
assert.equal(VERSION_NUMBER, release.version);
assert.equal(DOWNLOAD_URL, `https://github.com/ryanbiddy/uoink/releases/download/${VERSION}/Uoink-Setup-${release.version}.exe`);
assert(installPageHtml.includes(`href="${WINDOWS_GET_URL}"`));
// A blocked download redirect must still leave the versioned GitHub page
// and a local file check on each platform card, without JavaScript.
for (const [platform, key, label, command] of [
  ["windows", "exe", "Windows installer on GitHub", `(Get-FileHash -Algorithm SHA256 -LiteralPath './Uoink-Setup-${release.version}.exe').Hash`],
  ["mac", "dmg", "Mac disk image on GitHub", `shasum -a 256 './Uoink-${release.version}-macos-arm64.dmg'`],
]) {
  const card = installPageHtml.split(`<article class="ip-card" id="${platform}">`)[1]?.split("</article>")[0];
  assert(card?.includes(`href="https://github.com/ryanbiddy/uoink/releases/tag/${VERSION}">${label}</a>`), `${platform}: GitHub download backup`);
  const receipt = release.downloads[key];
  assert(card.includes(`id="${platform}-checksum"`), `${platform}: checksum disclosure`);
  assert(card.includes(command), `${platform}: local checksum command`);
  assert(card.includes("If the values differ, do not open the file."), `${platform}: mismatch guidance`);
  if (receipt) {
    const digest = platform === "windows" ? receipt.sha256.toUpperCase() : receipt.sha256;
    assert(card.includes(`<code class="ip-digest">${digest}</code>`), `${platform}: exact SHA-256`);
  }
}
for (const fact of [
  "Anyone on your Tailscale network who has the invitation link can claim it.",
  "works once and expires after five minutes", "A new invitation cancels the previous one.",
  "Remember this phone", "Keep text offline", "Anyone using that browser can read it.", "8 MiB",
]) {
  assert(pages.privacy.html.includes(fact), `privacy: ${fact}`);
}
assert.equal(MCP_TOOL_COUNT, release.httpToolCount);
assert.equal(MCP_STDIO_TOOL_COUNT, release.stdioToolCount);
assert.equal(mcpTools.length, release.httpToolCount);
assert.equal(new Set(mcpTools.map(([name]) => name)).size, release.httpToolCount);
assert.equal(manifest.version, release.version);
assert.equal(manifest.tool_count, release.httpToolCount);
assert.equal(manifest.stdio_tool_count, release.stdioToolCount);
assert.deepEqual(manifest.tools.map(t => t.name), mcpTools.map(([name]) => name));
assert.deepEqual(manifest.tools.filter(t => t.transports.includes("stdio")).map(t => t.name).sort(), [...mcpStdioToolNames].sort());
assert(manifest.tools.every(t => t.description && t.inputSchema));
assert.equal(release.stdioToolCount, release.httpToolCount);
assert(manifest.tools.every(t => t.transports.includes("stdio") && t.transports.includes("http")));
for (const name of ["get_playbook_input", "discover_candidates", "queue_discovered"]) {
  assert(mcpStdioToolNames.includes(name), `Missing stdio tool: ${name}`);
  assert(manifest.tools.some(tool => tool.name === name), `Missing HTTP tool: ${name}`);
}
for (const name of ["uoink_video", "uoink_url"]) {
  const schema = manifest.tools.find(tool => tool.name === name).inputSchema;
  assert(schema.properties.detail.enum.includes("captions"), name + ": captions mode");
  for (const field of ["original_language", "highlights"]) {
    assert.equal(schema.properties[field].type, "boolean");
    assert(!schema.required.includes(field));
  }
}
for (const name of ["get_job_status", "get_uoink_corpus", "get_citation_map", "search_library", "search_uoinks", "search_clips"]) {
  const schema = manifest.tools.find(tool => tool.name === name).inputSchema;
  const field = name.startsWith("search_") ? "skip_sponsors" : "full";
  assert.equal(schema.properties[field].type, "boolean");
  assert.equal(schema.properties[field].default, false);
  assert(!schema.required.includes(field));
}
const playbookSchema = manifest.tools.find(tool => tool.name === "get_playbook_input").inputSchema;
assert.deepEqual(playbookSchema.properties.playbook.enum, ["outlier-posts", "transcript-intel", "comment-mining", "creator-teardown", "repurpose-pack", "thesis-check"]);
assert(fs.readFileSync("app/content/mcp-tools.ts", "utf8").startsWith(`// Generated for Uoink ${release.version} `));
for (const file of ["public/.well-known/mcp.json", "public/.well-known/mcp/server-card.json"]) {
  const card = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.equal(card.version, release.version);
  assert.equal(card.platform, PRODUCT_STATUS.mac.visible, `${file}: Windows support and Mac preview status`);
  assert.equal(card.name, "io.github.ryanbiddy/uoink");
  assert(sizeMatches(card.install.notes), `${file}: installer size should be about ${INSTALLER_SIZE}`);
  assert.equal(card.tool_count, release.httpToolCount);
  assert.equal(card.stdio_tool_count, release.stdioToolCount);
  assert.deepEqual(card.transports[0].tested_clients, ["Claude Desktop", "Claude Code", "Cursor", "Codex CLI"]);
  assert.deepEqual(JSON.parse(MCP_STDIO_CONFIG).mcpServers.uoink, {command:card.transports[0].command,args:card.transports[0].args,env:card.transports[0].env});
  assert.equal(card.install.mcpb_bundle, `https://github.com/ryanbiddy/uoink/releases/download/${VERSION}/uoink-${release.version}.mcpb`);
  assert.equal(card.install.macos, "https://uoink.app/install#mac", `${file}: Mac install page`);
  assert.equal(card.install.mcpb_bundle_macos, MAC_MCPB_URL, `${file}: macOS Claude Desktop bundle`);
  assert(card.install.notes.includes("Mac preview (Apple Silicon, macOS 15 or later)") && card.install.notes.includes("notarized"), `${file}: Mac install notes`);
  assert(card.transports[0].note.includes("uoink connect <client>"), `${file}: Mac stdio paths`);
}
assert.equal(fs.readFileSync("public/.well-known/mcp.json", "utf8"), fs.readFileSync("public/.well-known/mcp/server-card.json", "utf8"), "Both server cards match");
const cursorServer = JSON.parse(MCP_CURSOR_CONFIG).mcpServers.uoink;
assert.deepEqual(cursorServer, { ...JSON.parse(MCP_STDIO_CONFIG).mcpServers.uoink, env: { PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1", UOINK_MCP_TOOLSET: "core" } });
for (const page of [pages.mcp, pages.developers]) {
  for (const fact of ["Claude Code", "UOINK_MCP_TOOLSET=core", "42-tool core set", "stops at 40 tools", "without the Uoink helper running", "claude mcp add --scope user --transport stdio uoink"]) assert(page.html.includes(fact), `${page.id}: ${fact}`);
  assert(page.html.includes(AGENT_SETUP_HTML), `${page.id}: shared agent setup`);
}
for (const fact of ["official MCP Python SDK 2.3.0", "Claude Desktop, Claude Code, Cursor, and Codex", "2026-07-28 MCP protocol", "No action is needed", "Linux location where the client has a Linux setup", "Continue is set up by hand"]) assert(AGENT_SETUP_HTML.includes(fact), `Agent setup 3.11: ${fact}`);
for (const fact of ["no longer needs every word", "<code>match</code>", "<code>mode</code>", "<code>strict</code>", "<code>hybrid</code>", "All words", "A person turns it on in Uoink Settings", "Gemma terms", "about 330 MB", "passage_verified", "The tool list is unchanged"]) assert(AGENT_SETUP_HTML.includes(fact), `Agent setup smarter-search: ${fact}`);
assert(!AGENT_SETUP_HTML.includes("Exact words"), "agent setup uses the shipped Library labels");
// The Mac preview: facts from the product's docs/mac/INSTALL.md, skills/uoink/SKILL.md and CHANGELOG.md.
assert(AGENT_SETUP_HTML.includes(PRODUCT_STATUS.mac.agentSetup), "Agent setup: Mac section");
for (const fact of ["<h3>On a Mac</h3>", "Apple Silicon with macOS 15 or later", "Uoink.app/Contents/Helpers/uoink", "does not change your shell or PATH", 'ln -s /Applications/Uoink.app/Contents/Helpers/uoink "$HOME/.local/bin/uoink"', "uoink connect &lt;client&gt;", "uoink connect claude-code", "does not edit client files unless you add <code>--write</code>", "Claude Code gets Uoink through the Claude CLI", "~/Library/Application Support/Claude/claude_desktop_config.json", "~/.cursor/mcp.json", "~/.codex/config.toml", `href="${MAC_MCPB_GET_URL}"`, "not the Windows <code>.mcpb</code>", "plugin's MCP entry is still for Windows", "Library mirroring is unavailable on Mac", "100 tools, or 36 in core mode, 9 in search mode and 7 in research mode", "The 3.11.2 Mac acceptance check covered Claude Code"]) assert(AGENT_SETUP_HTML.includes(fact), `Agent setup Mac: ${fact}`);
// 3.11.2 has no tested claims (receipt 28 never landed). 3.12.0 cites Agent
// Install 30 ahead of the labeled 3.11.1 results.
assert(!AGENT_SETUP_HTML.includes("What was tested for 3.11.2"), "Agent setup: no 3.11.2 test claims");
assert(AGENT_SETUP_HTML.includes("<h3>What was tested for 3.12.0</h3>\n<p>Agent Install 30 tested the installed 3.12.0 build in an isolated profile:"), "Agent setup: 3.12.0 receipt 30");
assert(AGENT_SETUP_HTML.indexOf("What was tested for 3.12.0") < AGENT_SETUP_HTML.indexOf("What was tested for 3.11.1"), "Agent setup: newest receipt first");
assert(installPageHtml.includes("<h3>Mac</h3>") && installPageHtml.includes(">Preview</span>") && installPageHtml.includes(`${PRODUCT_STATUS.mac.windowsLabel} · ${INSTALLER_SIZE_NOTE}`), "install: Mac preview card and Windows support");
for (const fact of [`href="${MAC_DMG_GET_URL}"`, "Apple Silicon Macs with macOS 15 or later", "Intel Macs are not supported", "signed with a Developer ID, notarized by Apple and stapled", "No security override is needed", "A window shows Uoink, an arrow and Applications", "Drag Uoink onto Applications", "Eject the disk", "Choose the install folder and shortcuts", "check the SHA-256 before you open it", "Stop if it didn’t match or Windows shows a different warning.", "More info → Run anyway", "⌘⇧G", "<strong>Get the extension</strong> card copies", `<code>${MAC_EXTENSION_PATH}</code>`, `href="${MAC_MCPB_GET_URL}"`, "not the Windows bundle", "<strong>Download update</strong> (Mac) in Settings, Updates checks each new download", "Library mirroring is unavailable", "macOS still credits Uoink's alerts to Script Editor", "Download for Mac"]) assert(installPageHtml.includes(fact), `install Mac: ${fact}`);
assert(!/Until 3\.12/.test(installPageHtml), "install Mac: 3.12 shipped without its own notifier");
// The install block that moved off home is folded into /install itself, so no
// second copy renders under the FAQ. /install has its own Mac entry and hero link.
assert(pages.home.html.includes(`${PRODUCT_STATUS.mac.visible}</p>`) && !HOME_MOVED_CONTENT['/install'] && installPageHtml.includes('id="mac"') && installPageHtml.includes(`href="${MAC_DMG_GET_URL}"`), "home platform fact; install page carries the Mac entry");
// Install page: each step said once, with separate Windows and Mac paths.
const count = (text, needle) => text.split(needle).length - 1;
const installHtml = installPageHtml;
for (const [needle, times] of [["SmartScreen may show a warning", 1], ["<strong>Load unpacked</strong>", 2], ["pin Uoink so the Uoink button stays visible", 2], ["%LOCALAPPDATA%\\Uoink\\extension", 1], ["reload the extension once", 1], [`href="${WINDOWS_GET_URL}"`, 3]]) {
  assert.equal(count(installHtml, needle), times, `install: "${needle}" appears ${times} time(s)`);
}
for (const id of ["windows", "mac", "extension"]) assert.equal(count(installHtml, `id="${id}"`), 1, `install: one #${id} entry`);
// No command line for the normal install; the terminal check is optional and lives in one callout.
assert(installHtml.includes("No command line needed.") && installHtml.includes("Optional: check from a terminal</summary>"), "install: no command line, optional terminal check");
assert.equal(count(installHtml, "uoink status"), 1, "install: uoink status only in the optional check");
assert(installHtml.indexOf("uoink status") > installHtml.indexOf("Optional: check from a terminal"), "install: uoink status sits in the optional check");
// Supported sources match /sources. X posts and videos are listed only while saving them works.
const xSavesWork = /X_SAVES_WORK = true;/.test(fs.readFileSync("app/content/known-issues.ts", "utf8"));
// While X saves are down, no title, description or structured data may offer them, and no HowTo may include them.
if (!xSavesWork) {
  const offers = /\b(?:X|Twitter) (?:posts?|videos?|bookmarks|threads)\b|\b(?:posts?|videos?|threads) (?:from|on) (?:X|Twitter)\b|\bsav(?:e|ing) (?:a |the )?tweets?\b/i;
  const admits = /\b(?:is|are)n[’']t (?:working|saving|importing)\b|\bcan[’']t save X posts\b|\bNot Working Right Now\b/i;
  const decode = text => text.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
  const strings = value => typeof value === "string" ? (/^https?:\/\//.test(value) ? [] : [value]) : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];
  const howTos = value => value && typeof value === "object" ? [...(value["@type"] === "HowTo" ? [value] : []), ...Object.values(value).flatMap(howTos)] : [];
  // Each sentence that offers an X save has to say in that same sentence that it is down.
  const offered = html => {
    const tags = [...html.matchAll(/<meta\b[^>]*>/g)].map(match => match[0]).filter(tag => /\b(?:name|property)="(?:og:|twitter:)?(?:title|description)"/.test(tag));
    const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
    const texts = [...html.matchAll(/<title>([^<]*)<\/title>/g)].map(match => match[1]).concat(tags.map(tag => (tag.match(/\bcontent="([^"]*)"/) || [])[1] || "")).map(decode).concat(data.flatMap(strings));
    return [
      ...texts.flatMap(text => text.split(/(?<=[.!?])\s+/)).filter(sentence => offers.test(sentence) && !admits.test(sentence)),
      ...data.flatMap(howTos).flatMap(howTo => strings(howTo.step)).filter(text => offers.test(text)),
    ];
  };
  const ld = value => `<script type="application/ld+json">${JSON.stringify(value)}</script>`;
  for (const bad of ["<title>Save X posts</title>", '<meta content="Save videos from X" name="description"/>', '<meta name="description" content="Save X posts. Audio not working?"/>', ld({ "@type": "HowTo", step: [{ text: "Save a tweet" }] }), ld({ "@type": "ItemList", itemListElement: [{ item: { name: "Save X posts" } }] })]) assert(offered(bad).length, `the X outage check misses: ${bad}`);
  for (const file of fs.readdirSync("out", { recursive: true }).map(String).filter(name => name.endsWith(".html") && !/^(?:changelog|privacy)/.test(name))) {
    assert.deepEqual(offered(fs.readFileSync(`out/${file}`, "utf8")), [], `${file}: offers an X save while X_SAVES_WORK is false`);
  }
  for (const file of ["public/llms.txt", "public/llms-full.txt"]) assert(/Known issue: X saves/.test(fs.readFileSync(file, "utf8")), `${file}: names the X outage`);
}
assert(installHtml.includes("podcasts, Reddit threads and web articles") && installHtml.includes("X posts and videos, ") === xSavesWork && !/YouTube (?:and|or) Reddit/.test(installHtml), "install: full source list");
assert(pages.home.html.includes(`<li>YouTube, podcasts, ${xSavesWork ? "X posts and videos, " : ""}Reddit threads and web articles</li>`), "home: Save it lists every shipped source");
// The home hero offers both downloads: this release's Windows installer and the Mac preview DMG.
for (const [kind, href, label] of [["windows", WINDOWS_GET_URL, "Download for Windows"], ["mac", MAC_DMG_GET_URL, "Download for Mac (preview)"]]) {
  assert(new RegExp(`<a\\b[^>]*data-download="${kind}"[^>]*href="${href.replace(/[.?*+^$()[\]{}|\\/]/g, "\\$&")}"[^>]*>[\\s\\S]*?${label.replace(/[()]/g, "\\$&")}</a>`).test(pages.home.html), `home: ${label} links to ${href}`);
}
assert(pages.mcp.html.includes(`platform: ${PRODUCT_STATUS.mac.visible}</pre>`) && pages.mcp.html.includes("macos: https://uoink.app/install#mac"), "mcp: Mac preview status and install page");
assert(pages.about.html.includes(`${PRODUCT_STATUS.mac.aboutPlatform}<small>${PRODUCT_STATUS.mac.aboutNote}</small>`), "about: Mac preview status");
assert.equal(PRODUCT_STATUS.mac.visible, `Windows 10/11, a ${MAC_PREVIEW_STATUS}, and headless Linux for agents.`);
assert(fs.readFileSync("app/developers/page.tsx", "utf8").includes("__html: AGENT_SETUP_HTML"));
for (const fact of ["Use Uoink from any AI agent", "uoink connect --list", "48 clients and integrations", "10 of them new in 3.11.0", "45 recipes are checked", "verification status", "uoink connect claude-code", "uoink connect cursor", "uoink connect codex", "uoink connect vscode", "Without <code>--write</code>, it does not edit client settings", "<code>uoink connect claude-code --write</code> adds Uoink through the Claude CLI", "backs up existing settings before saving", "Add to Cursor", "Add to VS Code", "uoink skill install --to &lt;dir&gt;", "Claude Code, Codex, pi, Hermes Agent, and OpenClaw", "claude plugin marketplace add ryanbiddy/uoink-agent-kit", "claude plugin install uoink@uoink", 'uoink search "working memory" --limit 5', "uoink recent --limit 10", 'uoink note "A useful thought" --title "Research note"', "What was tested for 3.11.1", "Agent Install 27 passed 11/11 checks", "installed 3.11.1 build in an isolated profile", "Claude Code 2.1.310 (haiku)", "get_schema_version", "35 in core", "91 in modern", "migration 32", "no network sends observed in that check", "bundled ffprobe", "1400 and 1100 pixels wide", "Helper writes persisted across a restart", "Codex CLI was not re-tested in receipt 27", "Earlier 3.11.0 testing", "Claude Code 2.1.308 over MCP: all 91 tools listed; a tool called", "Codex CLI 0.153.4 over MCP: two tools called", "with no MCP server", "tool calls were not run end to end", "Not yet tested: Gemini CLI and pi", "every other recipe", "https://github.com/ryanbiddy/uoink/blob/main/llms-install.md", "Choose Connect beside ChatGPT desktop in setup"]) assert(AGENT_SETUP_HTML.includes(fact), `Agent setup: ${fact}`);
assert(!AGENT_SETUP_HTML.includes("38 clients"), "Agent setup: stale client count");
const catalog = JSON.parse(fs.readFileSync("out/api/features-manifest", "utf8"));
assert.equal(catalog.version, VERSION);
assert.match(catalog.generated, /^\d{4}-\d{2}-\d{2}$/);
assert.equal(new Date(catalog.generated).toISOString().slice(0, 10), catalog.generated);
assert(catalog.generated >= (publishedOn ?? manifest.generated) && catalog.generated <= new Date().toISOString().slice(0, 10),
  "Feature manifest date must fall between the release and the build");
assert.equal(catalog.featureCount, features.length);
assert.equal(catalog.features.length, features.length);
const bySlug = new Map(catalog.features.map(item => [item.slug, item]));
assert.equal(bySlug.size, features.length);
const grouped = catalog.categories.flatMap(category => category.features.map(item => item.slug));
assert.deepEqual(grouped.sort(), [...bySlug.keys()].sort());
for (const category of catalog.categories) {
  for (const item of category.features) {
    const { related, ...listing } = bySlug.get(item.slug);
    assert.equal(item.category, category.name);
    assert.deepEqual(item, listing, `Category entry differs for ${item.slug}`);
  }
}
for (const feature of features) {
  const entry = bySlug.get(feature.slug);
  assert.equal(entry?.url, "https://uoink.app/features/" + feature.slug);
  assert.equal(entry.embedUrl, entry.url + "?embed=true");
  assert.equal(entry.category, feature.category);
  assert.deepEqual(entry.related, feature.related);
  assert.equal(entry.name, feature.title);
  assert.equal(entry.summary, feature.summary);
  assert.equal(entry.status, feature.status);
  assert.deepEqual(entry.mcpTools, feature.mcpTools);
  for (const name of feature.mcpTools) assert(mcpTools.some(([tool]) => tool === name), `${feature.slug}: unknown tool ${name}`);
}
for (const text of ["Living Library and research", "Clip search + evidence cards", "Standing capture", "Library reach over MCP", "Cited range export", "Chapter navigation", "Five research playbooks", "ScrapeCreators", "25-credit daily cap", "Caption rate limits", "five-step strip"]) assert(HOME_MOVED_CONTENT['/changelog'].includes(text), `Relocated to changelog: ${text}`);
for (const text of ["unsigned", "SmartScreen may show a warning", "check the SHA-256 before you open it", "Stop if it didn’t match or Windows shows a different warning.", "More info → Run anyway", INSTALLER_SIZE, "No admin rights needed", "reload the extension once", "bkcapfidedhfcjpmjabeopfbcjcbmdmi", "reapply your extension preferences", "saved captures are unaffected"]) assert(installPageHtml.includes(text), text);
for (const text of ["Connected agents can start paid Anthropic calls", "even when automatic analysis is off", "ScrapeCreators", "credit confirmation", "separately enabled agent discovery", "typed handle, channel ID, or query", "request identity", "normalized candidates", "credit accounting", "partial and failed runs", "daily purge", "older than 90 days", "up to 30 days old"]) assert(pages.privacy.html.includes(text), text);
// Mac storage and uninstall, as in the product's docs/privacy-policy.md at the release commit.
for (const text of ["On a Mac (the Apple Silicon preview, from 3.11.2)", "<code>_yoink-trash</code> folder, in <code>~/Desktop/Uoink/</code>", "the library index, settings, helper state, discovery runs, optional usage counts and the extension copy in <code>~/Library/Application Support/Uoink/</code>", "the Anthropic and ScrapeCreators keys in the macOS Keychain, under the same service and usernames as on Windows", "login-startup logs in <code>~/Library/Logs/Uoink/</code>", "<h3>Uninstall on a Mac</h3>", "Close AI clients that use Uoink", "<code>bash /Applications/Uoink.app/Contents/Resources/scripts/mac/uninstall.sh /Applications/Uoink.app --remove</code>", "It removes the app and its login item and keeps your data", "the <code>Uoink</code> entries in Keychain Access"]) assert(pages.privacy.html.includes(text), `privacy Mac: ${text}`);
assert(pages.privacy.faq.some(item => item.answer.includes("On a Mac, it is stored in the macOS Keychain.")), "privacy: Mac key storage");
for (const text of ["ship Whisper's base model (OpenAI Whisper, MIT-licensed, in SYSTRAN's faster-whisper conversion)", "with no model download", "A model you downloaded yourself takes precedence", "Other sizes (tiny, small, medium and large) download only when you ask", "Uoink never downloads a model during a capture", "per-request download-approval flag"]) assert(pages.privacy.html.includes(text), `privacy Whisper: ${text}`);
assert(!pages.privacy.html.includes("A missing Whisper model requires"), "privacy: the base model ships with Uoink");
assert(pages.privacy.faq.some(item => item.answer.includes("The model is never bundled with Uoink.")), "privacy: EmbeddingGemma is still never bundled");
assert(HOME_MOVED_CONTENT['/changelog'].includes("Local transcription can fill in with the Whisper base model that ships with Uoink") && !HOME_MOVED_CONTENT['/changelog'].includes("already-downloaded"), "changelog Living Library: bundled Whisper model");
assert(pages.features.html.includes("Base ships with Uoink; other sizes download only when you ask."), "features: Whisper model selector");
const versions = [...pages.changelog.html.matchAll(/<h2>v(\d+\.\d+\.\d+)/g)].map(match => match[1]);
assert.deepEqual(versions, ["3.22.0", "3.21.0", "3.20.0", "3.19.0", "3.18.1", "3.18.0", "3.17.0", "3.16.3", "3.16.2", "3.16.1", "3.16.0", "3.15.1", "3.15.0", "3.14.1", "3.14.0", "3.13.0", "3.12.1", "3.12.0", "3.11.2", "3.11.1", "3.11.0", "3.10.0", "3.9.3", "3.9.2", "3.9.1", "3.9.0", "3.7.0", "3.6.0", "3.5.0", "3.4.1", "3.4.0"]);
assert.equal(versions[0], release.version);
// The patch dates come from the product changelog. Preserve the undated
// 3.9.0 entry and the five earlier published dates.
assert.deepEqual([...pages.changelog.html.matchAll(/<time datetime="([^"]+)"/g)].map(match => match[1]), [...(publishedOn ? [publishedOn] : []), "2026-12-15", "2026-12-13", "2026-12-05", "2026-11-27", "2026-11-22", "2026-11-12", "2026-11-10", "2026-11-09", "2026-11-08", "2026-11-08", "2026-11-07", "2026-11-06", "2026-11-05", "2026-11-04", "2026-11-01", "2026-11-01", "2026-10-30", "2026-10-25", "2026-10-25", "2026-10-22", "2026-10-19", "2026-10-19", "2026-10-18", "2026-10-18", "2026-07-24", "2026-07-08", "2026-07-08", "2026-07-07", "2026-07-07"]);
const entryList = [...pages.changelog.html.matchAll(/<h2>v(\d+\.\d+\.\d+)([\s\S]*?)(?=<h2>|$)/g)];
const entries = Object.fromEntries(entryList.map(match => [match[1], match[2]]));
const newest = entryList[0][2];
assert(newest.includes(publishedOn ? `<time datetime="${publishedOn}">${publishedOn}</time>` : "Release date pending"), "Newest changelog entry needs its release date");
assert(entries["3.15.1"].includes('<time datetime="2026-11-07">'), "3.15.1 keeps its release date");
for (const fact of ["uoink_has", "--batches", "--covered-by", "Use saved", "--under-subscribers", "Read at", "Pages agents save", "100 tools", "releases/tag/v3.20.0"]) assert(entries["3.20.0"].includes(fact), "3.20.0: " + fact);
for (const fact of ["paste a YouTube link", "19-second video", "You can skip either one", "X posts and videos save again", "By default each link saves one post", "two or more videos saves as one item with no transcript", "kept from X has no sound", "Transcription on Windows no longer gets stuck", "go back to 3.21.0", "Long videos open in the Reader", "captions stop early", "schema stays at version 46", "removes saved and cancelled queue rows 30 days after", "Pause sharing on the other computer", "100 tools", "Core now has 42", "releases/tag/v3.22.0"]) assert(newest.includes(fact), "3.22.0: " + fact);
for (const fact of ["Check coverage", "Compare channels", "Captions only", "Shorts", "connected library", "full=true", "44 to 46", "100 tools", "releases/tag/v3.21.0"]) assert(entries["3.21.0"].includes(fact), "3.21.0: " + fact);
for (const slug of ["check-video-quotes", "check-research-coverage", "compare-youtube-channels", "skip-sponsor-reads", "connected-library"]) {
  assert(entries["3.21.0"].includes(`href="/features/${slug}"`), "3.21.0 guide missing from the changelog: " + slug);
}
assert(!/npx uoink|Chrome Web Store|Add to Chrome/.test(entries["3.20.0"]), "No unverified install claims in 3.20.0");
// The one store sentence says its copy is behind, which is not an install claim.
const storeIsBehind = "The Chrome Web Store version gets both fixes in its next update.";
assert(newest.includes(storeIsBehind) && !/npx uoink|Chrome Web Store|Add to Chrome/.test(newest.replace(storeIsBehind, "")), "No unverified install claims in 3.22.0");
assert(!/keep syncing|no database changes/i.test(newest), "3.22.0: no claims the release notes dropped");
for (const file of ["public/llms.txt", "public/llms-full.txt"]) {
  const body = fs.readFileSync(file, "utf8");
  for (const phrase of ["--batches", "--covered-by", "Pages agents save", "--sources library", "uoink_has", "With long posts alone, FxTwitter sees", "With both switches on, every X post"]) assert(body.includes(phrase), file + " needs " + phrase);
  for (const phrase of ["uoink verify-script", "uoink coverage", "--captions-only", "--skip-sponsors", "privacy#connected-library"]) assert(body.includes(phrase), file + " needs " + phrase);
  assert(!/download\/v3\.(?:19|20|21)\.0\//.test(body), file + " has an old download");
}
// 3.21.0 facts from the release notes and changelog; older entries stay independently checked.
assert.equal(release.stdioToolCount, 100);
assert.equal(release.httpToolCount, 100);
// Placeholder commit until the tag exists: the integration build of the merged pull requests.
assert(manifest.source.includes("@4d8e6488d5b24e84b8ace648b6f00604386bee68:"), "3.22.0 source commit");
for (const fact of ["browser button", "Skip for now", "ChatGPT desktop", "Install the uoink command", "uoink queue", "--all", "X post", "99 tools", "The Claude Desktop bundle starts with the 36 core tools.", "releases/tag/v3.19.0"]) assert(entries["3.19.0"].includes(fact), "3.19.0: " + fact);
for (const fact of ["Pin the moment", "pins the moment you were watching", "two seconds before that moment", "up to 20 pins", "<code>uoink get</code>", "two seconds before the cited line", "Save Hacker News discussions", "nested replies, each with its own link", "puts that reply first", "<strong>Save linked story</strong>", "Cleaner transcripts", "“Thanks for watching!”", "<strong>Show them</strong>", "<code>uoink tidy-transcripts --dry-run</code>", "rolling lines", "<code>uoink repair-captions VIDEO_ID --apply</code>", "keeping the original", "Follow Apple Podcasts links", "an episode link to save just that episode", "same-titled episodes keep their own audio", "<code>uoink connect claude-code --write</code>", "through the Claude CLI", "backs up your settings before saving", "Microsoft Store", "One dashboard window on Windows", "instead of starting a second one", "Writing Studio draft", "20 newest interrupted captures", "Podcast episodes open in the dashboard reader again", "<strong>Transcribe again</strong>", "revision_unavailable", "dashboard approval for new capture sites", "HTTPX2", "Moment pins come from YouTube saves", "Update now", "Download update", "SHA256SUMS.txt", "No new tools: 99 over stdio and 99 in the HTTP registry", "36 in core mode, 9 in search mode and 7 in research mode", "0040 and 0041", "Reload the extension", "reinstall the 3.18.1 bundle", "restart Desktop", "releases/tag/v3.18.1"]) assert(entries["3.18.1"].includes(fact), `3.18.1: ${fact}`);
assert(entries["3.18.0"].includes('<time datetime="2026-11-22">'), "3.18.0 keeps its release date");
for (const fact of ["Finish old saves", "<strong>Settings &gt; Library and export &gt; Transcribe saves that have no words</strong>", "which it can download again and which sources are gone", "New captures go first", "picks up after a restart", "<strong>Finish</strong> reuses the files already on your computer", "<strong>Save a whole show</strong>", "up to 5,000 episodes", "the time and disk space it will take", "save captions and skip video, screenshots and comments", "opt into local transcription", "keep their audio by default", "one episode at a time", "<strong>Uoink this article</strong>", "<strong>Get full long posts and Articles through FxTwitter</strong>", "It’s off by default", "the post’s ID, your IP address and Uoink’s user agent", "<strong>Fix cut-off X posts</strong>", "<strong>Uoink this page</strong>", "Defuddle", "the text, title, author and date", "It needs no extra permissions", "offers <strong>Open page</strong>", "Short videos with little text go to Clips", "waits in Uncategorized", "<strong>Tidy Uncategorized</strong>", "a reason for each", "Undo still works after a reload", "potion-base-8M (about 30 MB, MIT)", "frees their memory after two idle minutes", "<strong>English, quick</strong> (336 MB)", "<strong>English, best</strong> (1.5 GB)", "download from Hugging Face on request", "pinned size and hash", "<strong>Re-transcribe with</strong>", "The old transcript stays if the new job fails", "<code>published_from</code> and <code>published_to</code> on <code>/memory/search</code>", "<code>GET /api/cues/v1/items</code>", "<code>uoink cues &lt;id&gt;</code>", "Nine fixes from the smoke tests", "yt-dlp 2026.10.26", "cryptography to 50.0.2, Starlette to 1.10.0 and python-multipart to 0.0.33", "drop unsafe links and raw HTML", "Update now", "Download update", "SHA256SUMS.txt", "No new tools: 99 over stdio and 99 in the HTTP registry", "36 in core mode, 9 in search mode and 7 in research mode", "three database migrations (0037, 0038 and 0039", "keeps your library and captures", "Reload the extension", "reinstall the 3.18.0 bundle", "restart Desktop", "releases/tag/v3.18.0"]) assert(entries["3.18.0"].includes(fact), `3.18.0: ${fact}`);
// The rolling-caption clean-up and the one-dashboard-window fix were cut from 3.18.0.
assert(!/rolling caption|repeated caption|one dashboard window|second dashboard window|tray menu opens/i.test(entries["3.18.0"]), "3.18.0: no cut items");
assert(entries["3.17.0"].includes('<time datetime="2026-11-12">'), "3.17.0 keeps its release date");
for (const fact of ["Saving stays out of your way", "no longer opens a Claude tab or overwrites your clipboard", "<strong>Copy for Claude</strong>", "<strong>Copy for ChatGPT</strong>", "“Saved. Copy for Claude”", "Nothing leaves your computer until you click one of those", "<strong>After a save</strong>", "Copy then open Claude, Copy then open ChatGPT and Copy only", "Stay on the page is the default", "Rediscover what you saved", "up to four saves each day", "about a week ago", "about a month ago", "on this day in an earlier year", "one you never opened", "<strong>Idea starters</strong>", "<strong>Write from these</strong>", "<strong>Copy prompt</strong>", "with no network and no AI calls", "One Settings switch turns both off", "<strong>Suggest podcasts</strong>", "without following the show", "<strong>Follow show</strong>", "<strong>Not interested</strong>", "It’s off until you turn it on", "a few topic words to Apple’s podcast search about once a day", "It never sends titles, links or transcripts", "the setting shows you the exact words", "With fewer than 5 saves it sends nothing", "three numbered steps", "Deploy to Render", "Connected, or Not connected", "scan a QR code", "Android share sheet", "one-time iPhone Shortcut", "Uoink draws the code on your computer", "never reaches a server log", "<strong>Manual Deploy</strong>", "Your existing Shortcut keeps working", "Titles longer than 300 characters", "never inside an emoji or accent", "first 200 paragraphs", "AI tool errors no longer show file paths", "<code>uoink serve --help</code>", "Keychain or Windows Credential Manager", "instead of freezing Uoink", "⌘V instead of Ctrl+V", "“Saved to your library.”", "tested in a desktop browser, not yet on real phones", "Update now", "Download update", "SHA256SUMS.txt", "No new tools: 99 over stdio and 99 in the HTTP registry", "36 in core mode, 9 in search mode and 7 in research mode", "Upgrading from 3.16.3 adds one database migration (0034", "keeps your library and captures", "Reload the extension", "reinstall the 3.17.0 bundle", "restart Desktop", "releases/tag/v3.17.0"]) assert(entries["3.17.0"].includes(fact), `3.17.0: ${fact}`);
// Keep the historical release entry as published. Current install options live on the install page.
assert(!/npx uoink|Chrome Web Store|Add to Chrome/.test(entries["3.19.0"]), "3.19.0: no npx or store listing");
// 3.16.3 keeps its own facts.
for (const fact of ["A one-screen Windows install", "Setup opens on one screen with the Uoink icon and an Install button", "Uoink is installed", "Choose the install folder and shortcuts", "the PATH option for AI agents", "Setup follows Windows light and dark mode", "Update Uoink", "The installer’s buttons read right again", "Next, Install and Finish buttons showed * instead of their names", "A real Mac install window", "Uoink on the left, Applications on the right and an arrow between them", "Drag Uoink across and you’re done", "The DMG is also smaller, from tighter compression", "The app inside is the same size", "The Mac app has its icon", "Finder, the Dock and Launchpad", "One icon everywhere", "the same icon as this download page", "Update now", "Download update", "SHA256SUMS.txt", "No new tools: 99 over stdio and 99 in the HTTP registry", "36 in core mode, 9 in search mode and 7 in research mode", "Upgrading from 3.16.2 adds no database migrations", "keeps your library and captures", "Reload the extension", "reinstall the 3.16.3 bundle", "restart Desktop", "releases/tag/v3.16.3"]) assert(entries["3.16.3"].includes(fact), `3.16.3: ${fact}`);
assert(!entries["3.16.3"].includes("Read Me"), "3.16.3: no Read Me mention");
assert(entries["3.16.3"].includes('<time datetime="2026-11-10">'), "3.16.3 keeps its release date");
// 3.16.2 keeps its own facts.
for (const fact of ["Deno ships inside the Mac app", "nothing to install", "Deno 2.9.8", "allow-jit", "No other file in the app gets any extra permission", "On Linux, yt-dlp still uses a Deno 2.3 or newer that is already on your PATH", "Diagnose checks that Deno can run JavaScript", "blocked by macOS code signing", "shows as a warning", "Security updates", "PyJWT 2.15.1", "aiohttp 3.14.5", "urllib3 2.8.0", "setuptools 84.2.1", "Mako 1.4.3", "multidict 6.9.1", "yarl 1.25.1", "OpenTelemetry packages 1.45.1", "NLTK moves from a locally patched build to upstream 3.10.4", "Uoink does not use NLTK itself; WhisperX does", "crawl4ai is no longer installed by default in source installs", "Neither installer ever shipped it", "only if you install it yourself", "built-in extractor", "Update now", "Download update", "SHA256SUMS.txt", "No new tools: 99 over stdio and 99 in the HTTP registry", "36 in core mode, 9 in search mode and 7 in research mode", "Upgrading from 3.16.1 adds no database migrations", "keeps your library and captures", "Reload the extension", "reinstall the 3.16.2 bundle", "restart Desktop", "releases/tag/v3.16.2"]) assert(entries["3.16.2"].includes(fact), `3.16.2: ${fact}`);
assert(entries["3.16.2"].includes('<time datetime="2026-11-09">'), "3.16.2 keeps its release date");
// 3.16.1 keeps its own facts.
for (const fact of ["Deno ships with the Windows installer", "Deno 2.9.8", "yt-dlp-ejs 0.8.0", "in its sandbox, with no file or network access", "downloads nothing at runtime", "turns off Deno’s own update check", "cache in the Uoink data folder", "On a Mac or Linux, yt-dlp uses a Deno 2.3 or newer that is already on your PATH", "Thesis check, the sixth research playbook", "a cited packet of the clips that match the claim", "the opening of each source and the top comments", "what your library does not cover", "Clip citations carry the timestamp", "get_playbook_input", "Generate research list", "A bot check pauses a capture", "30 minutes, then 1 hour, then 4 hours", "never inside the caption cooldown", "Paused", "bot-check wording instead of “HTTP 429”", "usually clears within an hour", "ignores a personal yt-dlp config file", "Retry with cookies is gone", "use_cookies", "2026.10.21", "mapped network drive", "drive-letter path", "stay dismissed after a reload", "Update now", "Download update", "SHA256SUMS.txt", "No new tools: 99 over stdio and 99 in the HTTP registry", "36 in core mode, 9 in search mode and 7 in research mode", "Upgrading from 3.16.0 adds no database migrations", "keeps your library and captures", "Reload the extension", "reinstall the 3.16.1 bundle", "restart Desktop", "releases/tag/v3.16.1"]) assert(entries["3.16.1"].includes(fact), `3.16.1: ${fact}`);
assert(entries["3.16.1"].includes('<time datetime="2026-11-08">'), "3.16.1 keeps its release date");
// 3.16.0 keeps its own facts.
for (const fact of ["Make a Short with Zing", "Zing", "Nothing shows if Zing is not installed", "Uoink keeps media for short videos only", "only after you click <strong>Download</strong> for that item", "shows progress", "Nothing downloads on its own", "only on your machine, through the local helper", "which Zing fetches from the video’s own site", "uoink.capture/1", "never recaptures a link that is already saved", "page allowlist and the podcast consent", "captions_skipped_reason", "three bot checks in 15 minutes", "30 minutes", "youtube_bot_check", "never adds browser cookies", "Update now", "Download update", "SHA256SUMS.txt", "only happens when you press the button", "No new tools: 99 over stdio and 99 in the HTTP registry", "36 in core mode, 9 in search mode and 7 in research mode", "Upgrading from 3.15.1 adds no database migrations", "keeps your library and captures", "Reload the extension", "reinstall the 3.16.0 bundle", "restart Desktop", "releases/tag/v3.16.0"]) assert(entries["3.16.0"].includes(fact), `3.16.0: ${fact}`);
assert(entries["3.16.0"].includes('href="https://myzing.app"'), "3.16.0 links Zing");
for (const fact of ["Check for new versions once a day", "off by default", "Check now", "Update available", "api.github.com", "sends nothing else", "Update now", "SHA256SUMS.txt", "Download update", "Nothing downloads unless you press the button", "first with the button", "install 3.15.1 the usual way", "2 minutes", "Whisper also gets a short hint", "Inbound request exceeds protocol limits", "64 KiB", "uoink_x", "one best MP4 per video", "keyword or meaning search", "Use saved", "1 channel cited", "0 enrolled", "Copy as Markdown leaves out unknown fields", "No new tools: 99 over stdio and 99 in the HTTP registry", "36 in core mode, 9 in search mode and 7 in research mode", "Upgrading from 3.15.0 adds no database migrations", "keeps your library and captures", "Reload the extension", "reinstall the 3.15.1 bundle", "restart Desktop", "releases/tag/v3.15.1"]) assert(entries["3.15.1"].includes(fact), `3.15.1: ${fact}`);
for (const fact of ["Library search matches all your words by default", "sorts by relevance while you type", "the line that matched with its timestamp", "Any words", "Black frames", "time order", "Copy as Markdown", "Getting transcript", "Saving screenshots", "private or unavailable in your region", "Details", "one Activity row", "Use saved", "Capture new", "paste box comes first", "feed’s title", "Untitled podcast", "Check now", "Running on this PC", "Connect Claude first", "No new tools: 99 over stdio and 99 in the HTTP registry", "36 in core mode, 9 in search mode and 7 in research mode", "Upgrading from 3.14.1 adds no database migrations", "keeps your library and captures", "Reload the extension", "reinstall the 3.15.0 bundle", "restart Desktop", "releases/tag/v3.15.0"]) assert(entries["3.15.0"].includes(fact), `3.15.0: ${fact}`);
assert(entries["3.15.0"].includes('<time datetime="2026-11-06">'), "3.15.0 keeps its release date");
for (const fact of ["videos captured outside a research run", "after checking their transcript and saved files", "--text", "search", "recent", "research", "m:ss", "normal quotes", "source and a verified quote", "date, kind and source", "--explain", "full score breakdown", "JSON output is unchanged", "report.md", "Markdown escapes instead of HTML entities", "1 claim", "1 source", "run_id", "research_start", "matching source labels", "list titles once", "filelock", "4.2.1", "No new tools: 99 over stdio and 99 in the HTTP registry", "36 in core mode, 9 in search mode and 7 in research mode", "Upgrading from 3.14.0 adds no database migrations", "keeps your library and captures", "Reload the extension", "reinstall the 3.14.1 bundle", "restart Desktop", "releases/tag/v3.14.1"]) assert(entries["3.14.1"].includes(fact), `3.14.1: ${fact}`);
assert(entries["3.14.1"].includes('<time datetime="2026-11-05">'), "3.14.1 keeps its release date");
assert(entries["3.14.0"].includes('<time datetime="2026-11-04">'), "3.14.0 keeps its release date");
assert(AGENT_SETUP_HTML.includes("<h3>New in 3.14.0</h3>") && !AGENT_SETUP_HTML.includes("New in 3.15.0") && !AGENT_SETUP_HTML.includes("New in 3.15.1") && !AGENT_SETUP_HTML.includes("New in 3.16.0") && !AGENT_SETUP_HTML.includes("New in 3.16.1") && !AGENT_SETUP_HTML.includes("New in 3.16.2") && !AGENT_SETUP_HTML.includes("New in 3.16.3") && !AGENT_SETUP_HTML.includes("New in 3.17.0") && !AGENT_SETUP_HTML.includes("New in 3.18.0") && !AGENT_SETUP_HTML.includes("New in 3.18.1") && !AGENT_SETUP_HTML.includes("New in 3.19.0"), "Agent setup keeps the 3.14.0 feature history");
for (const name of ["get_transcript", "research_start", "research_discover", "research_capture", "research_status", "research_evidence", "research_publish"]) assert(mcpStdioToolNames.includes(name), `3.14.0 tool: ${name}`);
for (const fact of ["Deep research", "quote and timestamp", "Network discovery is off", "get_transcript", "saved copy first, then captions", "local Whisper", "Import your saves", "YouTube Watch Later", "X bookmarks", "Reddit saved posts", "Import a saves file", "have not yet been tried in a real browser", "Gone from the web", "Check if saved sources go offline", "Linux (headless)", "Docker, Codespaces", "scripts/linux/install.sh", "docker/capture.Dockerfile", "ffmpeg and ffprobe", "99 tools", "36 in core mode, 9 in search mode and 7 in research mode", "519,322,824 bytes", "unsigned", "Developer ID signed and notarized", "0033_source_availability.sql", "reinstall the 3.14.0 bundle", "does not yet capture newly discovered podcast episodes or search Reddit"]) assert(entries["3.14.0"].includes(fact), `3.14.0: ${fact}`);
for (const fact of ["Deep research", "get_transcript", "YouTube Watch Later", ...(xSavesWork ? ["X bookmarks"] : []), "Reddit saves", "Gone from the web", "Linux"]) assert(pages.home.html.includes(fact), `home 3.14.0: ${fact}`);
for (const slug of ["deep-research", "get-transcript", "import-saves", "source-availability", "headless-linux"]) assert(features.some(feature => feature.slug === slug && feature.status === "shipped"), `3.14.0 feature: ${slug}`);
for (const fact of ["UOINK_MCP_TOOLSET=search", "UOINK_MCP_TOOLSET=research", "Full mode has 100 tools", "36", "9", "7 total", "On Linux (headless)"]) assert(AGENT_SETUP_HTML.includes(fact), `agent setup 3.14.0: ${fact}`);
for (const fact of ['id="linux"', "v3.22.0 --depth 1", "scripts/linux/install.sh", "ffmpeg and ffprobe", "YouTube can block cloud IPs"]) assert(installPageHtml.includes(fact), `Linux install: ${fact}`);
assert(fs.readFileSync("app/sample/page.tsx", "utf8").includes("Uoink 3.13.0 and later can import a list"), "sample: list import shipped in 3.13.0");
assert(entries["3.13.0"].includes('<time datetime="2026-11-01">'), "3.13.0 keeps its release date");
// 3.13.0: Import a list, the import_list tool, mid-video card images and silent-update restarts. Facts from the product's CHANGELOG.md [3.13.0] and RELEASE-NOTES-3.13.0.md.
for (const fact of ["<strong>Import a list.</strong>", "Sources &gt; <strong>Import a list</strong>", "HackerTube playlist, category, area or the whole collection", "a Hacker News thread, a Reddit thread or a YouTube playlist", "“Found 37 videos, 5 already in your library”", "Imports go 50 videos at a time", "<strong>Next 50</strong>", "Videos you already have are skipped", "captures one video at a time", "<code>uoink import-list &lt;url&gt; --preview</code>", "<code>--offset</code>", "new <code>import_list</code> MCP tool", "Andrej Karpathy", "open-index/hacker-news", "ODC-By 1.0", "bundles none of it", "<strong>From lists you imported</strong>", "ranked by your own taste", "<strong>Card image</strong>", "Settings &gt; Library and export", "nothing is downloaded again", "<code>winget upgrade</code>", "starts Uoink again if it was running before", "it stays quit", "empty library before it serves MCP", "92 tools, or 35 with <code>UOINK_MCP_TOOLSET=core</code>", "needs the network when you import", "about 519 MB", "about 716 MB", "Windows installer is still unsigned", "still a preview for Apple Silicon on macOS 15 or later", "reinstall the 3.13.0 bundle"]) assert(entries["3.13.0"].includes(fact), `3.13.0: ${fact}`);
// 3.13.0 cites Agent Install 32, ahead of the update note, and never claims the full silent-installer run.
assert(entries["3.13.0"].includes("<h3>What was tested for 3.13.0</h3>\n<p>Agent Install 32 tested the installed 3.13.0 build in an isolated profile: 26/26 PASS."), "3.13.0: receipt 32");
assert(entries["3.13.0"].includes("The full silent installer over a running copy was not run"), "3.13.0: receipt 32 skipped scope");
assert(AGENT_SETUP_HTML.indexOf("What was tested for 3.13.0") > -1 && AGENT_SETUP_HTML.indexOf("What was tested for 3.13.0") < AGENT_SETUP_HTML.indexOf("What was tested for 3.12.1"), "Agent setup: receipt 32 ahead of receipt 31");
{ const full = fs.readFileSync("public/llms-full.txt", "utf8"); assert(full.indexOf("Agent Install 32 tested") > -1 && full.indexOf("Agent Install 32 tested") < full.indexOf("Agent Install 31 tested"), "llms-full.txt: receipt 32 ahead of receipt 31"); }
assert(entries["3.12.1"].includes('<time datetime="2026-11-01">'), "3.12.1 keeps its release date");
// 3.12.1: phone inbox, uoink mcp, Wikipedia capture and one button style. Facts from the product's CHANGELOG.md [3.12.1].
for (const fact of ["<strong>Phone inbox</strong> (Uoink Relay) is off by default", "your own Render account", "iOS Shortcut or an Android share target", "deletes it from the relay", "saved as a note", "7-day expiry", "Settings &gt; Capture &gt; <strong>Phone inbox</strong>", "<code>uoink mcp</code> starts the stdio MCP server", "<code>cmd /c uoink mcp</code>", "<code>UOINK_MCP_TOOLSET</code>", "Wikipedia articles capture instead of failing", "titled with the article name", "<code>og:image</code>", "Buttons share one style", "Newest first now sorts", "Topic keywords match whole words", "None is in its store yet", "91 tools, or 35 with <code>UOINK_MCP_TOOLSET=core</code>", "about 519 MB", "about 711 MB", "Windows installer is still unsigned", "still a preview for Apple Silicon on macOS 15 or later", "reinstall the 3.12.1 bundle"]) assert(entries["3.12.1"].includes(fact), `3.12.1: ${fact}`);
// 3.12.1 cites Agent Install 31.
assert(entries["3.12.1"].includes("<h3>What was tested for 3.12.1</h3>\n<p>Agent Install 31 tested the installed 3.12.1 build in an isolated profile: 24/24 PASS."), "3.12.1: receipt 31");
assert(AGENT_SETUP_HTML.indexOf("What was tested for 3.12.1") < AGENT_SETUP_HTML.indexOf("What was tested for 3.12.0"), "Agent setup: receipt 31 ahead of receipt 30");
{ const full = fs.readFileSync("public/llms-full.txt", "utf8"); assert(full.indexOf("Agent Install 31 tested") > -1 && full.indexOf("Agent Install 31 tested") < full.indexOf("Agent Install 30 tested"), "llms-full.txt: receipt 31 ahead of receipt 30"); }
const v3120 = entries["3.12.0"];
assert(v3120.includes('<time datetime="2026-10-30">'), "3.12.0 keeps its release date");
// 3.12.0: the Whisper base model ships in every download. Facts from the product's CHANGELOG.md [3.12.0].
for (const fact of ["Every download now ships Whisper's base transcription model", "with no download step", "OpenAI Whisper's base model (MIT) in SYSTRAN's faster-whisper conversion", "pinned to one Hugging Face revision and SHA-256 checked", "A model you downloaded yourself still takes precedence", "(tiny, small, medium and large) still download only when you ask", "Uoink never downloads a model during a capture", "Podcast transcription uses the same copy", "<code>No transcript</code>", "<code>Comments failed</code>", "<strong>Re-uoink</strong>", "refreshes the item in place", "X and Reddit posts with a video keep their transcript and screenshot checks", "with no re-capture", "A row reads <strong>Done</strong> only when nothing is outstanding", "<strong>Saved</strong>", "<strong>Done · no speech found</strong>", "<strong>Allow &lt;site&gt;</strong>", "<strong>Appearance</strong>", "Match Windows (Match system on a Mac), Light or Dark", "Esc closes the reader", "Back returns to the same place in the Library", "Screenshots are taken at the times their labels say", "Short clips now get a screenshot", "fetched fresh on every load", "<code>./uoink status</code>", "91 tools, or 35 with <code>UOINK_MCP_TOOLSET=core</code>", "about 519 MB (390 MB in 3.11.2)", "about 709 MB (580 MB)", "Windows installer is still unsigned", "still a preview for Apple Silicon on macOS 15 or later", "<h3>What was tested for 3.12.0</h3>", "Agent Install 30 tested the installed 3.12.0 build in an isolated profile", "reinstall the 3.12.0 bundle"]) assert(v3120.includes(fact), `3.12.0: ${fact}`);
assert(!/already[- ]downloaded/.test(v3120), "3.12.0: the base model needs no download");
assert(!entries["3.11.2"].includes("planned for 3.12"), "3.11.2: no stale notifier roadmap");
assert(entries["3.11.2"].includes("For the current release, download"), "3.11.2: distinguish current downloads from the archived release");
assert(entries["3.11.2"].includes(PRODUCT_STATUS.mac.changelog), "3.11.2: Mac preview paragraphs");
for (const fact of ["Mac preview for Apple Silicon on macOS 15 or later", `href="${MAC_DMG_GET_URL}"`, `href="${MAC_MCPB_GET_URL}"`, "signed with a Developer ID and notarized by Apple", "no security override", "Intel Macs are not supported", 'href="/install#mac"', "⌘⇧G", "<strong>Get the extension</strong>", "Uoink doesn't update itself", "library mirroring is unavailable", "Script Editor", "A failed index write no longer wedges the helper", "the other 22 older write paths now roll back their own failures", "<code>uoink doctor</code>", "64 KiB", "its own request ID", "<code>helper-output.log</code>", "no longer say Windows-only things on a Mac", "youtu.be, mobile.twitter.com and localhost:5179", "91 tools, or 35 with <code>UOINK_MCP_TOOLSET=core</code>", "Windows installer is still unsigned", "Chrome Web Store listing is not live yet", "reinstall the 3.11.2 bundle"]) assert(entries["3.11.2"].includes(fact), `3.11.2: ${fact}`);
// 3.11.2 has no test results; receipt 28 never landed.
assert(!/What was tested for 3\.11\.2|Agent Install 28/.test(entries["3.11.2"]), "3.11.2: no test claims");
assert(entries["3.11.1"].includes('The Mac preview followed in <a href="/changelog/3-11-2">3.11.2</a>'), "3.11.1: Mac preview pointer");
for (const fact of ["Caption-less X videos", "Whisper model you have already downloaded in Settings", "No transcript:", "Paywalls, login walls", "complete, truncated or unknown", "22 helper write paths", "per-user scheduled task", "Quit stays quit", "127.0.0.1:5179", "91 tools over stdio and 91 in the HTTP registry", "35 in core mode", "Agent Install 27 passed 11/11 checks", "Claude Code 2.1.310 (haiku)", "get_schema_version", "migration 32", "91 full, 35 core and 91 modern", "no network sends observed in that check", "bundled ffprobe audio probe", "no isolated startup entries", "1400 and 1100 pixels wide", "clean uninstall", "helper writes persisted across a restart", "Codex CLI was not re-tested in receipt 27"]) assert(entries["3.11.1"].includes(fact), `3.11.1: ${fact}`);
for (const fact of ["MCP SDK 2.3.0", "official MCP Python SDK 2.3.0", "Claude Desktop, Claude Code, Cursor, and Codex keep connecting as before", "2026-07-28 MCP protocol", "No action is needed", "Linux location where the client has a Linux setup", "Continue is set up by hand", "keeps a backup", "48 clients and integrations, 10 more than 3.10.0", "45 are checked", "verification status", "not yet tested in the client itself", "installed 3.11.0 build in an isolated profile", "Claude Code 2.1.308 listed all 91 tools and called one", "Codex CLI 0.153.4 called two tools", "Installing over the previous release keeps your library and saved captures"]) assert(entries["3.11.0"].includes(fact), `3.11.0: ${fact}`);
for (const fact of ["Smarter search", "no longer requires every word", "30 questions over 693 saved sources", "top 5 for 24 questions", "found it for 10", "27 of 30", "found 28", "Semantic search", "Gemma terms", "about 330 MB", "works offline after setup", "never bundled with Uoink", "Exact words", 'match: "strict"', "passage_verified", "<code>find_mentions</code> takes <code>match</code>", "91 tools, or 35", "Updating rebuilds the local keyword search index once"]) assert(entries["3.11.0"].includes(fact), `3.11.0 smarter-search: ${fact}`);
for (const fact of ["Anonymous usage counts are off by default", "Share anonymous usage counts", "never sends content", "Settings shows the exact report before it is sent"]) assert(entries["3.11.0"].includes(fact), `3.11.0 usage-counts: ${fact}`);
assert(pages.about.html.includes("none from Uoink unless you opt in"), "about: opt-in usage counts");
for (const fact of ['uoink search "working memory" --limit 5', "uoink recent --limit 10", 'uoink note "A useful thought" --title "Research note"', "Local reads work without the helper running", "Capture and paid tools keep their existing gates", "Add the uoink command to PATH for AI agents", "uoink status", "Claude Code, Codex, pi, Hermes Agent, and OpenClaw", "uoink skill install --to &lt;dir&gt;", "claude plugin marketplace add ryanbiddy/uoink-agent-kit", "claude plugin install uoink@uoink", "uoink connect --list", "38 clients and integrations", "does not edit client settings", "Add to Cursor", "Add to VS Code", "91 tools by default", "Consent gates are unchanged", "no data or settings changes besides the optional PATH entry", "no new index or migration", "keeps your library and saved captures", "Claude Code 2.1.302 over MCP", "skill and CLI only", "Codex CLI 0.153.4 over MCP", "tool calls were not run end to end", "Not yet tested: Gemini CLI and pi", "every other recipe"]) assert(entries["3.10.0"].includes(fact), `3.10.0: ${fact}`);
for (const text of ["official MCP registry", "io.github.ryanbiddy/uoink", "Clients and directories that read the registry can find it", "HTTP MCP now uses the same flattened tool schemas as stdio", "HTTP clients no longer drop Uoink", "server still checks the exact schema for every call", "Activity reads are faster", "461 to 286 ms", "10,000 items in local runs", "no data or settings changes", "Installing over 3.9.2 keeps your library and saved captures"]) assert(entries["3.9.3"].includes(text), `3.9.3: ${text}`);
for (const text of ["Every Uoink tool", "standard stdio connection", "Claude Desktop (.mcpb), Claude Code, and Cursor", "91 tools over stdio and 91 in the HTTP registry", "pages, X posts, Reddit threads, notes, and images", "writing, script, and workspace tools", "Library queue", "UOINK_MCP_TOOLSET=core", "previous 35-tool set", "Consent gates are unchanged", "no data or settings changes", "Installing over 3.9.1 keeps your library and saved captures"]) assert(entries["3.9.2"].includes(text), `3.9.2: ${text}`);
for (const text of ["canned-phrase warnings", "Voice DNA remains the voice spec", "reliability and test fixes", "no data or settings changes", "Installing over 3.9.0 keeps your library and saved captures"]) assert(entries["3.9.1"].includes(text), `3.9.1: ${text}`);
for (const text of ["First public release since v3.7.0", "3.8.x work was not published separately", "five steps", "cancellation request is refused once publication has started", "inside yt-dlp and the browser renderer", "_exports", "35 stdio tools and 91 HTTP tools"]) assert(entries["3.9.0"].includes(text), `3.9.0: ${text}`);
for (const file of ["public/llms.txt", "public/llms-full.txt"]) {
  const text = fs.readFileSync(file, "utf8");
  assert(sizeMatches(text), `${file}: installer size should be about ${INSTALLER_SIZE}`);
  for (const fact of [`Mac preview: Apple Silicon, macOS 15 or later; Intel Macs are not supported.`, `(${MAC_DMG_URL})`, `(${MAC_MCPB_URL})`, "notarized by Apple", "drag Uoink onto Applications", "eject the disk", "⌘⇧G", "~/Library/Application Support/Uoink/extension", "Get the extension card copies it", "/Applications/Uoink.app/Contents/Helpers/uoink", "uoink connect <client>", "not the Windows bundle", "The 3.11.2 Mac acceptance check covered Claude Code", "Claude Desktop on Windows", "on the computer holding the library"]) assert(text.includes(fact), `${file} Mac: ${fact}`);
  for (const fact of [VERSION, `${release.stdioToolCount} tools over stdio`, `${release.httpToolCount} in the HTTP registry`, DOWNLOAD_URL, "Official MCP registry: io.github.ryanbiddy/uoink", "unsigned", "off by default", "six local research playbooks", "25-credit daily cap", "older than 90 days", "reload the extension once", "Anonymous usage counts are off by default", "SDK 2.3.0", "2026-07-28 MCP protocol", "Linux location where the client has a Linux setup", "Continue is set up by hand"]) assert(text.toLowerCase().includes(fact.toLowerCase()), `${file}: ${fact}`);
  assert(text.includes(`${PRODUCT_STATUS.mac.visible} Uoink ${VERSION} is free`), `${file}: Windows setup and Mac preview line`);
  for (const fact of ["no longer requires", "`match`", "`mode`", '"strict"', '"hybrid"', "find_mentions takes `match`", "passage_verified", "a person", "Uoink Settings", "Gemma terms", "EmbeddingGemma", "about 330 MB", "works offline after setup"]) assert(text.toLowerCase().includes(fact.toLowerCase()), `${file} smarter-search: ${fact}`);
  for (const fact of ["Chrome (tested); other Chromium browsers such as Edge and Brave may work but are not tested", "Click the puzzle-piece Extensions icon in the toolbar and pin Uoink so the Uoink button stays visible.", CLAUDE_CODE_COMMAND, "Get-FileHash -Algorithm SHA256", "'/VERYSILENT','/SUPPRESSMSGBOXES','/NORESTART'", `${VERSION}/SHA256SUMS.txt`, '"UOINK_MCP_TOOLSET": "core"', "stops at 40 tools", "Choose Connect beside ChatGPT desktop in setup"]) assert(text.includes(fact), `${file}: ${fact}`);
  assert(!text.includes("Do not claim"), `${file}: internal writer note`);
  for (const fact of ["uoink connect --list", "48 clients and integrations", "10 of them new in 3.11.0", "uoink connect codex", "uoink connect vscode", "uoink skill install --to <dir>", "Hermes Agent", "OpenClaw", "claude plugin marketplace add ryanbiddy/uoink-agent-kit", "claude plugin install uoink@uoink", 'uoink search "working memory" --limit 5', "uoink recent --limit 10", 'uoink note "A useful thought" --title "Research note"', "Add the uoink command to PATH for AI agents checked by default", "rebuilds the local keyword search index once", "Agent Install 27", "11/11", "Claude Code 2.1.310 (haiku)", "get_schema_version", "91 full / 35 core / 91 modern", "Codex CLI was not re-tested in receipt 27", "Agent Install 30", "Uoink never downloads a model during a capture", "installed 3.11.0 build in an isolated profile", "Claude Code 2.1.308 over MCP (all 91 tools listed; a tool called)", "Codex CLI 0.153.4 over MCP (two tools called)", "skill and CLI only", "tool calls were not run end to end", "Not yet tested: Gemini CLI and pi", "https://github.com/ryanbiddy/uoink/blob/main/llms-install.md", `releases/tag/${VERSION}`]) assert(text.includes(fact), `${file}: ${fact}`);
  assert(!text.includes("38 clients"), `${file}: stale client count`);
  assert(!/v3\.(?:10\.0|11\.[012]|12\.[01]|13\.0|14\.[01])\/|Uoink-Setup-3\.(?:10\.0|11\.[012]|12\.[01]|13\.0|14\.[01])|uoink-3\.(?:10\.0|11\.[012]|12\.[01]|13\.0|14\.[01])|Uoink-3\.(?:10\.0|11\.[012]|12\.[01]|13\.0|14\.[01])-macos/.test(text), `${file}: stale download link`);
  assert(!/Until 3\.12|can use an already-downloaded model|Missing Whisper-model downloads require/.test(text), `${file}: stale Whisper or Mac notifier claim`);
  assert(text.toLowerCase().includes("whisper's base model"), `${file}: the Whisper base model ships with Uoink`);
}
assert(fs.readFileSync("public/llms.txt", "utf8").split(/\r?\n/).includes("Official MCP registry: io.github.ryanbiddy/uoink"));
assert(pages.mcp.html.includes("Official MCP registry: <code>io.github.ryanbiddy/uoink</code>"));
assert(fs.readFileSync("app/developers/page.tsx", "utf8").includes("Official MCP registry: <code>io.github.ryanbiddy/uoink</code>"));
assert(fs.readFileSync("public/llms.txt", "utf8").trimEnd().split(/\r?\n/).length < 100);
// Opt-in usage counts: no page or crawler text may promise "no telemetry".
const telemetryText = [...Object.values(pages).map(page => [page.html, page.description, ...page.keywords].join("\n")), JSON.stringify(features), ...["public/llms.txt", "public/llms-full.txt", "app/compare/notebooklm/page.tsx", "app/developers/page.tsx"].map(file => fs.readFileSync(file, "utf8"))];
for (const text of telemetryText) assert(!/\bno[- ]telemetry\b|none in the app/i.test(text), `"no telemetry" without the opt-in exception: ${text.slice(0, 80)}`);
assert(features.find(feature => feature.slug === "no-cloud").whatItDoes.includes("Anonymous usage counts are off by default"), "no-cloud: opt-in usage counts");
const searchGuide = features.find(feature => feature.slug === "memory-search").whatItDoes;
for (const label of ["All words", "Any words", "semantic search", "runs on your computer"]) {
  assert(searchGuide.includes(label), "memory-search: " + label);
}
assert(!searchGuide.includes("Exact words"), "memory-search: obsolete menu label");
assert(HOME_MOVED_CONTENT['/changelog'].includes("Smarter search"), "changelog: relocated smarter search");
assert(pages.privacy.faq.some(item => item.question === "Does semantic search send my library anywhere?"), "privacy: semantic search FAQ");
const llmsFull = fs.readFileSync("public/llms-full.txt", "utf8");
// 3.11 shipped "Exact words". A current instruction must name the control a user sees now.
assert(HOME_MOVED_CONTENT['/changelog'].includes("Choose All words"), "current search directions on the changelog");
assert(entries["3.11.0"].includes("<strong>All words</strong>"), "old release note points to today's Library setting");
assert(llmsFull.includes("All words in the Library") && !llmsFull.includes("Exact words in the dashboard"), "agent reference uses current control names");
const heroSource = fs.readFileSync("app/content/hero.ts", "utf8");
assert(heroSource.includes("Open this talk’s transcript") && !heroSource.includes("transcript included"),
  "show the saved example without guaranteeing a transcript for every save");
assert(heroSource.includes("when available") && heroSource.includes("Whisper can transcribe audio on your computer"),
  "the save section distinguishes availability from local transcription");
const [llmsFullUpdated, llmsFullTitle] = llmsFull.split(/\r?\n/);
assert.equal(llmsFullUpdated, `<!-- updated: ${publishedOn ?? "__RELEASE_DATE__"} / uoink ${VERSION} -->`, "llms-full.txt release date");
assert(llmsFullTitle.startsWith(`# Uoink ${VERSION_NUMBER}: `) && llmsFull.includes(`## What's new in ${VERSION_NUMBER}`), "llms-full.txt: header and what's new");
for (const text of ["captures (including `_yoink-trash`) are in `~/Desktop/Uoink/`", "`~/Library/Logs/Uoink/`", "uninstall.sh /Applications/Uoink.app --remove", "macOS still credits Uoink's alerts to Script Editor"]) assert(llmsFull.includes(text), `llms-full.txt Mac: ${text}`);
assert(llmsFull.includes("Agent Install 30 tested the installed 3.12.0 build in an isolated profile:") && llmsFull.indexOf("Agent Install 30") < llmsFull.indexOf("Agent Install 27 passed"), "llms-full.txt: receipt 30 ahead of the labeled 3.11.1 receipt");
assert(llmsFull.includes("inventories are 100 and 42, as on Windows."), "Mac tool counts must match Windows");
// Release checksums: the size and SHA-256 of each 3.22.0 download. Placeholders
// are reported below; real values must have the right shape.
const checksumLines = {
  exe: new RegExp(`^- Uoink-Setup-${VERSION_NUMBER.replaceAll(".", "\\.")}\\.exe: (\\S+) bytes \\(about (\\d+|__EXE_MB__) MB\\)\\. SHA-256: \`(\\S+)\`\\.\\r?$`, "m"),
  mcpb: new RegExp(`^- uoink-${VERSION_NUMBER.replaceAll(".", "\\.")}\\.mcpb: (\\S+) bytes\\. SHA-256: \`(\\S+)\`\\.\\r?$`, "m"),
  dmg: new RegExp(`^- ${MAC_DMG_NAME.replaceAll(".", "\\.")} \\(Mac preview\\): (\\S+) bytes\\. SHA-256: \`(\\S+)\`\\.\\r?$`, "m"),
  macMcpb: new RegExp(`^- ${MAC_MCPB_NAME.replaceAll(".", "\\.")}: (\\S+) bytes\\. SHA-256: \`(\\S+)\`\\.\\r?$`, "m"),
};
const sums = Object.fromEntries(Object.entries(checksumLines).map(([key, pattern]) => [key, llmsFull.match(pattern)]));
for (const [key, match] of Object.entries(sums)) assert(match, `llms-full.txt checksums: ${key} line`);
const isPlaceholder = value => /^(?:__[A-Z_]+__|DMG_BYTES_TBD)$/.test(value);
const checkValue = (value, shape, label) => { if (isPlaceholder(value)) return; assert(shape.test(value), `llms-full.txt checksums: ${label} ${value}`); };
checkValue(sums.exe[1], /^\d{1,3}(?:,\d{3})+$/, "installer bytes");
checkValue(sums.dmg[1], /^\d{1,3}(?:,\d{3})+$/, "DMG bytes");
checkValue(sums.mcpb[1], /^\d{1,3}(?:,\d{3})+$/, "bundle bytes");
checkValue(sums.macMcpb[1], /^\d{1,3}(?:,\d{3})+$/, "macOS bundle bytes");
for (const [value, label] of [[sums.exe[3], "installer SHA-256"], [sums.mcpb[2], "bundle SHA-256"], [sums.dmg[2], "DMG SHA-256"], [sums.macMcpb[2], "macOS bundle SHA-256"]]) checkValue(value, /^[0-9a-f]{64}$/, label);
if (sizeKnown) {
  assert.equal(sums.exe[2], String(Math.round(release.installerSizeBytes / 1_000_000)), "llms-full.txt: installer MB");
  if (!isPlaceholder(sums.exe[1])) assert.equal(sums.exe[1], release.installerSizeBytes.toLocaleString("en-US"), "llms-full.txt: installer bytes match content/release.json");
}
// 3.22.0 release numbers, from the release's SHA256SUMS.txt.
// Keep the pins separate from the displayed checksum text. Each pin
// comes from the published file and its SHA256SUMS.txt entry.
assert.deepEqual(Object.keys(release.downloads).sort(), Object.keys(checksumLines).sort());
for (const [key, match] of Object.entries(sums)) {
  const receipt = release.downloads[key];
  if (receipt === null) {
    pending.push(`content/release.json: verify the ${key} download size and SHA-256`);
    continue;
  }
  assert(Number.isSafeInteger(receipt.bytes) && receipt.bytes > 0, key + " download size");
  assert.match(receipt.sha256, /^[0-9a-f]{64}$/, key + " digest");
  assert.equal(match[1], receipt.bytes.toLocaleString("en-US"), key + " release byte count");
  assert.equal(match[key === "exe" ? 3 : 2], receipt.sha256, key + " release digest");
  if (key === "exe") assert.equal(release.installerSizeBytes, receipt.bytes, 'release.installerSizeBytes must match the verified EXE');
  if (key === "dmg") assert.equal(release.macDmgSizeBytes, receipt.bytes, 'release.macDmgSizeBytes must match the verified DMG');
}
// The Mac DMG byte count in content/release.json is the single source for the "about N MB" on /install.
{
  const dmgLine = fs.readFileSync("public/llms-full.txt", "utf8").split(/\r?\n/).find(line => line.startsWith(`- Uoink-${release.version}-macos-arm64.dmg (Mac preview):`));
  assert(dmgLine, "llms-full.txt: DMG checksum line");
  const dmgBytes = dmgLine.match(/:\s*(\S+) bytes/)[1];
  if (isPlaceholder(dmgBytes)) pending.push("content/release.json: macDmgSizeBytes (3.22.0 DMG bytes; set with the llms-full.txt DMG line)");
  else assert.equal(Number(dmgBytes.replace(/,/g, "")), release.macDmgSizeBytes, "llms-full.txt: DMG bytes match content/release.json macDmgSizeBytes");
  assert.equal(MAC_DMG_SIZE, release.macDmgSizeBytes ? `${Math.round(release.macDmgSizeBytes / 1_000_000)} MB` : "size pending");
  assert.equal(MAC_DMG_SIZE_NOTE, release.macDmgSizeBytes ? `about ${MAC_DMG_SIZE}` : "size pending");
  assert(installPageHtml.includes(MAC_DMG_SIZE_NOTE), "install: Mac card and hero show the DMG size");
}
assert(!/3\.(?:11\.2|12\.[01]|13\.0|14\.[01]|15\.[01]|16\.[0-3]|17\.0|18\.[01]|19\.0|20\.0|21\.0)\.exe:|3\.(?:11\.2|12\.[01]|13\.0|14\.[01]|15\.[01]|16\.[0-3]|17\.0|18\.[01]|19\.0|20\.0|21\.0)-macos-arm64\.dmg \(Mac preview\):/.test(llmsFull), "llms-full.txt checksums: no older release lines");
// The tool inventory line names the commit the manifest was generated from.
const manifestCommit = manifest.source.match(/@([0-9a-f]{40}):/)[1];
assert(llmsFull.includes(`Source: ${VERSION}, commit ${manifestCommit}.`), `llms-full.txt: tool inventory commit should be ${manifestCommit}`);
assert(fs.readFileSync("README.md", "utf8").includes(CLAUDE_CODE_COMMAND));
// Report every placeholder that still needs a release number.
for (const file of [...contentFiles, "README.md", ...fs.readdirSync("content/compare").map(name => `content/compare/${name}`)]) {
  fs.readFileSync(file, "utf8").split(/\r?\n/).forEach((line, index) => {
    for (const [name] of line.matchAll(PLACEHOLDER)) pending.push(`${file}:${index + 1}: ${name}`);
  });
}
const summary = `${VERSION}, ${MCP_TOOL_COUNT} registry schemas, ${MCP_STDIO_TOOL_COUNT} stdio names, discovery cards, config, ${features.length} feature tool lists, Living Library, research, privacy (with Mac storage and uninstall), installer, agent setup, release plus ${versions.length - 1} earlier releases, crawler text, and checksums. Windows 10/11, the Mac preview and headless Linux; Mac downloads point at the ${VERSION} DMG and macOS bundle.`;
// Tracked download links (uoink.app/get): people click these, so every one must carry this release's version.
// Machine-readable places keep the direct GitHub file so agents and crawlers get the real asset.
assert.equal(GET_BASE, "https://uoink.app/get");
assert.equal(WINDOWS_GET_URL, `${GET_BASE}/windows?v=${release.version}`);
assert.equal(WINDOWS_MCPB_GET_URL, `${GET_BASE}/mcpb?v=${release.version}`);
assert.equal(MAC_DMG_GET_URL, `${GET_BASE}/mac?v=${release.version}`);
assert.equal(MAC_MCPB_GET_URL, `${GET_BASE}/mcpb-mac?v=${release.version}`);
{
  const TRACKED = /https:\/\/uoink\.app\/get\/([a-z-]+)\?([^"'<>\s\\]*)/g;
  let tracked = 0;
  let humanDownloads = 0;
  for (const file of walk("out").filter(file => /\.(?:html|txt)$/.test(file))) {
    const text = fs.readFileSync(file, "utf8").replaceAll("&amp;", "&");
    for (const [, platform, query] of text.matchAll(TRACKED)) {
      tracked += 1;
      assert(["windows", "mac", "mcpb", "mcpb-mac"].includes(platform), `${file}: unknown tracked platform ${platform}`);
      assert.equal(new URLSearchParams(query).get("v"), release.version, `${file}: tracked link ${platform} needs v=${release.version}`);
    }
    for (const [anchor] of text.matchAll(/<a\b[^>]*>/gi)) {
      if (anchor.includes(GET_BASE + "/")) humanDownloads += 1;
      assert(!/href=["']https:\/\/github\.com\/ryanbiddy\/uoink\/releases\/download\//i.test(anchor), `${file}: human download anchor links straight to GitHub: ${anchor.slice(0, 160)}`);
    }
  }
  assert(humanDownloads >= 20, `download anchors found in the exported HTML (${humanDownloads})`);
  assert(tracked >= 20, `tracked download links exist across the export (${tracked})`);
  const direct = {
    "public/.well-known/mcp.json": [MAC_MCPB_URL, `releases/download/${VERSION}/uoink-${release.version}.mcpb`],
    "public/.well-known/mcp/server-card.json": [MAC_MCPB_URL, `releases/download/${VERSION}/uoink-${release.version}.mcpb`],
    "public/llms.txt": [DOWNLOAD_URL, MAC_DMG_URL, MAC_MCPB_URL],
    "public/llms-full.txt": [DOWNLOAD_URL, MAC_DMG_URL, MAC_MCPB_URL],
  };
  for (const [file, needles] of Object.entries(direct)) {
    const text = fs.readFileSync(file, "utf8");
    for (const needle of needles) assert(text.includes(needle), `${file}: keeps the direct GitHub file ${needle}`);
    assert(!text.includes(GET_BASE + "/") && !text.includes("usage.uoink.app/get/"), `${file}: machine-readable file must not use the tracked link`);
  }
  assert(fs.readFileSync("app/lib/structured-data.tsx", "utf8").includes("downloadUrl: [DOWNLOAD_URL, MAC_DMG_URL]"), "JSON-LD downloadUrl keeps the direct GitHub files");
  for (const file of walk("out").filter(file => /\.(?:html)$/.test(file))) {
    for (const [, json] of fs.readFileSync(file, "utf8").matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) assert(!json.includes(GET_BASE + "/") && !json.includes("usage.uoink.app/get/"), `${file}: JSON-LD stays on the direct GitHub file`);
  }
}
if (pending.length) {
  console.error(`PENDING: every other check passed (${summary}) but ${pending.length} release placeholder(s) need real values:\n${pending.map(item => `  - ${item}`).join("\n")}`);
  process.exitCode = 1;
} else {
  console.log(`PASS: ${summary}`);
}
