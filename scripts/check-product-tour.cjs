// Run on the static export. The tour must work without JS or external embeds.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createHash } = require("node:crypto");
const out = path.resolve(__dirname, "../out");
const read = file => fs.readFileSync(path.join(out, file), "utf8").replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
const home = read("index.html");
const how = read("how-it-works.html");
const approved = require("../app/content/family-media.json").approvedAssets;
const verify = require("../public/media/hero/labels.json").sources.lesson.receipts.verify;
test("feature guides show reader instructions and give small screens a full-size view", () => {
  const dir = path.join(out, "features");
  const pages = fs.readdirSync(dir).filter(f => f.endsWith(".html"));
  assert(pages.length > 0);
  for (const page of pages) {
    const html = read("features/" + page);
    assert.doesNotMatch(html, /Dashboard embed ready|The user-facing part|Run the loop\.|Agent-readable surface\./, page);
    for (const id of ["what-it-does", "getting-started", "behind-scenes", "mcp-reference", "try-it-now"]) {
      assert(html.includes('id="' + id + '"'), page + " #" + id);
    }
    const image = html.match(/<figure[^>]*>[\s\S]*?<img[^>]*?src="(\/(?:screenshots|product)\/[^"]+)"/);
    if (image) assert(html.includes('href="' + image[1] + '"') && html.includes("View full size"), page);
  }
});
test("3.21 guides keep their CLI examples and use a single responsive screenshot", () => {
  const guides = ["check-video-quotes", "check-research-coverage", "compare-youtube-channels", "skip-sponsor-reads", "connected-library"];
  for (const slug of guides) {
    const html = read("features/" + slug + ".html");
    const wide = "/product/3.21/" + slug + ".png";
    const narrow = "/product/3.21/" + slug + "-narrow.png";
    const picture = html.match(/<picture>[\s\S]*?<\/picture>/)?.[0];
    assert(picture?.includes('src="' + wide + '"'), slug + ": full screenshot");
    const retina = narrow.replace("-narrow.png", "-narrow-2x.png");
    const source = picture.match(/<source\b[^>]+>/)?.[0];
    assert(source?.includes('media="(max-width: 700px)"'), slug + ": mobile screenshot");
    assert.equal(source.match(/srcset="([^"]+)"/i)?.[1], narrow + " 1x, " + retina + " 2x", slug + ": phone pixel densities");
    for (const file of [wide, narrow, retina]) assert(fs.existsSync(path.join(out, file)), file);
    const dimensions = file => {
      const data = fs.readFileSync(path.join(out, file));
      assert.equal(data.toString("ascii", 12, 16), "IHDR", file);
      return [data.readUInt32BE(16), data.readUInt32BE(20)];
    };
    const [width, height] = dimensions(narrow);
    assert(source.includes('width="' + width + '"') && source.includes('height="' + height + '"'), slug + ": intrinsic dimensions");
    assert.deepEqual(dimensions(retina), [width * 2, height * 2], slug + ": native double resolution");
    // An unconditional preload bypasses <picture> selection and downloads both files on phones.
    const preloads = html.match(/<link [^>]*rel="preload"[^>]*>/g) || [];
    assert(!preloads.some(tag => [wide, narrow, retina].some(file => tag.includes(file)) && !tag.includes("media=")), slug + ": unconditional image preload");
    assert(html.includes('href="#commands"') && html.includes('id="commands"'), slug + ": CLI navigation");
    assert.match(html, /<section id="commands">[\s\S]*?<code>uoink [\s\S]*?github\.com\/ryanbiddy\/uoink\/blob\/v[.\d]+\/docs\//);
  }
});
test("no launch page or archived screenshot still needs a replacement", () => {
  const media = require("../app/content/family-media.json");
  assert.equal(media.legacyAssets.length, 0);
  assert.equal(media.pendingReshootSha256.length, 0);
  for (const asset of media.approvedAssets) assert(!media.blockedMediaSha256.includes(asset.sha256), asset.path);
});
test("phone visitors can distinguish sharing from composing an email", () => {
  for (const file of ["index.html", "install.html", "get.html"]) {
    const html = read(file);
    const block = html.match(/<div class="phone-block"[\s\S]*?phone-block-status/)?.[0] || "";
    const onHome = file === "index.html";
    assert((onHome ? /data-phone-share[^>]*hidden[^>]*>Send this to my computer/ : /data-phone-share[^>]*hidden[^>]*>Share install link/).test(block), file + " share");
    assert((onHome ? /data-phone-mail[^>]*>Email it</ : /data-phone-mail[^>]*>Email install link/).test(block), file + " email");
    assert(block.includes("https%3A%2F%2Fuoink.app%2Finstall") && block.includes("mailto:?subject="));
    assert(!block.includes("your AI reads it there"));
  }
});
test("phone visitors on the home page see an example before the install link", () => {
  const first = home.slice(home.indexOf('id="u-opening"'), home.indexOf('id="u-flow"'));
  const example = first.search(/<a class="btn primary phone-first" href="\/youtube-summarizer">See an example</);
  assert(example > 0 && example < first.indexOf("data-phone-block"), "example button first");
  assert(first.includes("Uoink runs on a Windows PC or Mac"));
});
test("the example uses the current library word for a finished save", () => {
  const row = home.match(/class="hm-step[^"]*hm-step-save[^]*?class="hm-row-state"[^]*?<\/li>/)?.[0];
  assert(row && row.includes(">Ready</span>") && row.includes("YouTube captions"));
});
test("visitor pages use reviewed product images and describe the action shown", () => {
  const sources = {
    "creators": ["writing-studio.webp"],
    "install": ["tour/library-wide.webp"],
    "features/deep-research": ["report.webp"],
    "features/writing-studio": ["writing-studio.webp"],
    "features/memory-search": ["tour/find-wide.webp"],
    "features/in-page-button": ["button-on-youtube.webp"],
    "features/youtube-shorts": ["paste-a-link.webp"],
  };
  for (const [route, files] of Object.entries(sources)) {
    const html = read(route + ".html");
    for (const file of files) {
      const src = "/product/" + file;
      const img = (html.match(/<img [^>]+>/g) || []).find(tag => tag.includes(src));
      assert(img && /alt="[^"]{24,}"/.test(img), route + " needs its own image and text alternative");
      const record = approved.find(asset => asset.path === "public" + src);
      assert(record, "Unreviewed " + src);
      assert.equal(createHash("sha256").update(fs.readFileSync(path.join(out, src))).digest("hex"), record.sha256, src);
    }
    assert(!html.includes("youtube-video-capture-clean.png"));
  }
  assert(!read("features/writing-studio.html").includes("Every draft includes a citation"));
  assert(!read("features/memory-search.html").includes("Click any card to open the markdown file"));
  assert.match(read("creators.html"), /manual draft|draft by hand|wrote this draft/i);
  assert.match(read("features/in-page-button.html"), /Introduction to Astronomy/);
});
test("small screens use native Library and report takes, and the extension button has a close-up", () => {
  for (const [page, url, width] of [["install", "tour/library", 780], ["features/deep-research", "report", 1188]]) {
    const html = read(page + ".html");
    const narrow = "/product/" + url + "-narrow.webp";
    const tag = (html.match(/<source [^>]+>/g) || []).find(t => t.includes(narrow));
    assert(tag && tag.includes("max-width: 700px") && tag.includes('width="' + width + '"'), page);
    assert(approved.some(asset => asset.path === "public" + narrow), narrow);
  }
  const article = read("features/deep-research.html");
  assert.match(article, /Read at 00:44/);
  assert.match(article, /3\.20\b/);
  assert.doesNotMatch(article, /3\.20 preview/i);
  assert.match(article, /noGJmYSxWd0/);
  const screen = read("features/in-page-button.html");
  assert.match(screen, /class="button-detail"/);
  assert.match(screen, /next to Share/i);
});
const area = (html, start, end) => {
  const i = html.indexOf(start);
  const j = html.indexOf(end, i + start.length);
  assert(i >= 0 && j > i, "Missing section starting with " + start);
  return html.slice(i, j);
};
test("the header goes from brand to navigation to the live product tour link in reading order", () => {
  const header = area(home, 'class="site-header-top"', 'class="family-nav-row"');
  assert.match(header, /class="brand-link"[^]*<nav class="family-nav"[^]*href="\/how-it-works#inside-uoink"/);
  assert.match(area(how, 'class="site-header-top"', 'class="family-nav-row"'), /href="\/install"/);
});
test("small screens have a cited line before phone setup and the example has a label", () => {
  const first = area(home, 'id="u-opening"', 'id="u-flow"');
  const proof = area(first, 'class="hm-proof"', 'data-phone-block');
  assert(proof.includes(verify.quote) && proof.includes(verify.time));
  assert(proof.includes(verify.link.replaceAll("&", "&amp;")) || proof.includes(verify.link));
  assert.doesNotMatch(first, /headless Linux/);
  assert.match(home, /Example answer/);
});
test("the tour is static, keyboard-operated and identifies the recorded release", () => {
  const tour = area(how, 'id="inside-uoink"', "</fieldset>");
  assert.match(tour, /<legend[^>]*>[^<]+<\/legend>/);
  assert.match(tour, /3\.20 on Windows/i);
  assert.doesNotMatch(tour, /3\.20 preview/i);
  assert.doesNotMatch(tour, /<(?:iframe|video|audio)|onclick|autoplay/i);
  assert.equal((tour.match(/type="radio"/g) || []).length, 3);
  assert.equal((tour.match(/\bchecked\b/g) || []).length, 1);
  for (const step of ["library", "find", "quote"]) {
    const radio = (tour.match(/<input\b[^>]*>/g) || []).find(tag => tag.includes('id="tour-' + step + '"'));
    assert(radio?.includes('name="tour"') && radio.includes('type="radio"'));
    assert(radio.includes('aria-controls="screen-' + step + '"'));
    assert(radio.includes('aria-describedby="caption-' + step + '"'));
    assert(tour.includes('id="caption-' + step + '"'));
    assert(tour.includes('for="tour-' + step + '"'));
    assert(tour.includes('id="screen-' + step + '"'));
  }
  assert(!how.includes("all on your machine") && !how.includes("appends creator credit automatically"));
  assert.match(how, /connected|send|share/i);
});
test("each tour view serves an approved wide and narrow screenshot with text alternatives", () => {
  const tour = area(how, 'id="inside-uoink"', "</fieldset>");
  assert.equal((tour.match(/<img [^>]*alt="[^"]{20,}"/g) || []).length, 3);
  for (const step of ["library", "find", "quote"]) {
    for (const size of ["wide", "narrow"]) {
      const src = "/product/tour/" + step + "-" + size + ".webp";
      assert(tour.includes(src), src);
      const file = fs.readFileSync(path.join(out, src));
      const record = approved.find(asset => asset.path === "public" + src);
      assert.equal(createHash("sha256").update(file).digest("hex"), record?.sha256, src);
      assert(file.length < 750000, src + " must fit the page budget");
    }
  }
});
test("shared previews describe the quoted passage and match the reviewed files", () => {
  for (const file of ["index", "how-it-works", "creators", "mcp", "install", "sources/youtube", "compare/notebooklm"]) {
    const html = read(file + ".html");
    for (const tag of ["og:image:alt", "twitter:image:alt"]) {
      assert(html.includes(`${tag}" content="Uoink finds “verify the output” at 22:43`), file + " " + tag);
    }
  }
  for (const file of ["og-cover.png", "og-image.png", "assets/og-image.png", "assets/github-social-preview.png"]) {
    const data = fs.readFileSync(path.join(out, file));
    const github = file.includes("github");
    assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], github ? [1280, 640] : [1200, 630]);
    const approvedArt = approved.find(entry => entry.path === "public/" + file);
    assert.equal(createHash("sha256").update(data).digest("hex"), approvedArt?.sha256, file);
  }
});
test("the short walkthrough plays on request with local captions and source credit", () => {
  const video = how.match(/<video\b[^>]*>[\s\S]*?<\/video>/)?.[0];
  assert(video, "Offer the short demonstration after the keyboard tour");
  assert(/ controls(?:=""|\s|>)/.test(video) && /playsinline/i.test(video));
  assert(!/autoplay/i.test(video) && /preload="none"/.test(video));
  assert(video.includes('poster="/product/tour/three-words.webp"'));
  assert(video.includes('src="/product/tour/three-words.mp4"'));
  assert(video.includes('src="/product/tour/three-words.vtt"') && video.includes('kind="captions"'));
  assert(how.includes('watch?v=V9w3Fhh9BkM') && how.includes('Introduction to Astronomy'));
  for (const suffix of ["mp4", "webp", "vtt"]) {
    const file = "product/tour/three-words." + suffix;
    const data = fs.readFileSync(path.join(out, file));
    const hash = createHash("sha256").update(data).digest("hex");
    assert.equal(hash, approved.find(entry => entry.path === "public/" + file)?.sha256);
    if (suffix === "vtt") assert(data.toString("utf8").startsWith("WEBVTT"));
    if (suffix === "mp4") assert(data.length < 3000000);
  }
});
test("the local preview serves caption files as WebVTT", () => {
  const server = fs.readFileSync(path.join(__dirname, "preview.cjs"), "utf8");
  assert.match(server, /['"]\.vtt['"]:\s*['"]text\/vtt/);
});

test("Save it distinguishes transcribed media from text saves", () => {
  const save = home.split('id="save"')[1].split("</section>")[0];
  assert(save.includes("when available"), "the lead qualifies transcripts");
  assert(save.includes("text of a post or article"));
});
test("home distinguishes writing by hand from asking a connected agent", () => {
  const write = home.split('id="write"')[1].split("</section>")[0];
  assert(write.includes("your own draft") && write.includes("connected agent"));
  assert(!write.includes("and cites the sources it drew on"));
});
test("the local files guide explains which extras are optional", () => {
  const guide = how.split('id="corpus"')[1].split("</section>")[0];
  assert(guide.includes("settings") && guide.includes("comments") && guide.includes("screenshots"));
  assert(!guide.includes("comments in one markdown file"));
});
test("the install image announces the app version even without its title bar", () => {
  assert(/alt="[^"]*3\.20\b[^"]*Building with agents/.test(read("install.html")));
  assert.doesNotMatch(read("install.html"), /3\.20 preview/i);
  const install = read("install.html").replace(/<!-- -->/g, "");
  const { version } = require("../content/release.json");
  const returning = install.match(/<p class="ip-returning [^"]*">([\s\S]*?)<\/p>/)?.[1];
  assert(returning?.includes(`Uoink ${version}`), "Show the current download version to Chrome users");
  assert.match(install, /class="ip-wintitle">Example from Uoink 3\.20<\/span>/);
  assert.match(install, /alt="Screenshot from Uoink 3\.20\. [^"]*Building with agents/);
});

test("a blocked download counter still leaves a GitHub path for every desktop", () => {
  const { version } = require("../content/release.json");
  const releases = "https://github.com/ryanbiddy/uoink/releases/";
  const tag = releases + "tag/v" + version;
  for (const page of ["index", "install"]) {
    const html = read(page + ".html");
    assert(html.includes('href="' + tag + '">GitHub downloads</a>'), page);
  }
  const get = read("get.html");
  const install = read("install.html");
  for (const os of ["windows", "mac"]) {
    const panel = area(get, 'id="' + os + '" role="tabpanel"', os === "mac" ? "</section>" : 'id="mac" role="tabpanel"');
    const steps = area(install, 'id="' + os + '-steps"', '</details>');
    const primary = 'href="https://uoink.app/get/' + os + '?v=' + version + '"';
    const backup = 'href="' + tag + '"';
    if (os === "mac") {
      assert(panel.indexOf(backup) < panel.indexOf('<details class="gp-brew"'),
        "offer the current GitHub disk image before the Homebrew command");
    }
    for (const part of [panel, steps]) {
      assert(part.includes(primary), os + " primary download");
      assert(part.includes(backup), os + " GitHub release");
      assert(!part.includes(releases + "download/"), os + " direct file link would lose attribution");
    }
  }
  assert.doesNotMatch(get, /web pages with their transcripts/i);
});

test("Mac visitors see which download is current before copying the Homebrew command", () => {
  const { version } = require("../content/release.json");
  const get = read("get.html");
  const brew = area(get, '<details class="gp-brew"', '</details>');
  assert.match(brew, /<summary>Install with Homebrew<\/summary>/);
  assert.match(brew, /Homebrew updates separately[\s\S]+brew install --cask ryanbiddy\/uoink\/uoink/);
  assert(brew.includes("v" + version), "the alternative names the current disk image version");
});

test("the Chrome link follows the verified version and the bundled button remains available", () => {
  const store = require("../content/flags.json").addToChrome;
  const { version } = require("../content/release.json");
  assert.match(store.verifiedVersion, /^\d+\.\d+\.\d+$/);
  if (store.enabled) assert.equal(store.verifiedVersion, version, "the store setup links must request the current desktop version");
  const listing = "https://chromewebstore.google.com/detail/uoink/jfboebelijdejhffkiklkfpikonmkfhi";
  assert.equal(store.url, store.enabled ? listing : "");
  for (const page of ["get", "install"]) {
    const html = read(page + ".html");
    assert.equal(html.includes('href="' + listing + '">Add to Chrome</a>'), store.enabled, page);
    if (store.enabled) assert.match(html, /[Oo]nly one copy|[Uu]se one copy/, page);
  }
  const install = fs.readFileSync(path.join(out, "install.html"), "utf8");
  const stale = /Chrome Web Store (?:approval|listing) (?:is )?pending|because the Chrome Web Store listing|button is sideloaded in Chrome/i;
  assert.doesNotMatch(install, stale, "including structured install steps");
  assert.match(install, /Already added Uoink to Chrome\?/);
  assert.match(install, /Keep your Chrome extension\. Install and open the desktop app/);
  assert.match(install, /class="ip-art-field"[\s\S]+youtube\.com\/watch/);
  assert.match(install, /class="ip-art-match"[\s\S]+22:43[\s\S]+<mark>verify<\/mark>/);
  const advanced = area(install, 'id="advanced-setup"', '</details>');
  assert.equal((advanced.match(/<strong>Load unpacked<\/strong>/g) || []).length, 2);
  assert(install.indexOf("Paste a YouTube link") < install.indexOf('id="advanced-setup"'));
  assert.doesNotMatch(read("llms-full.txt"), stale);
  for (const file of fs.readdirSync(path.join(out, "compare")).filter(f => f.endsWith(".html"))) {
    assert.doesNotMatch(read("compare/" + file), stale, file);
  }
  if (store.enabled) {
    assert.match(install, /Chrome updates the store version automatically/);
    assert.match(install, /Already have the button\? Skip this step\./);
    assert.match(read("get.html"), /Skip this step if you already have the Chrome button/);
    assert.match(install, /[Ss]tore version/);
    assert.match(install, /[Bb]undled (?:copy|version)/);
  } else {
    const get = read("get.html");
    for (const page of [get, install, read("llms.txt"), read("llms-full.txt")]) {
      assert(!page.includes("chromewebstore.google.com/detail/"), "no link to an older installer");
      assert.match(page, /bundled (?:button|extension|version)/i);
      assert.match(page, /[Uu]se one copy/i);
    }
    assert.match(get, /href="\/install#chrome-instructions">Set up the bundled extension in Chrome/);
    const help = area(read("install.html"), 'id="extension"', '</details>');
    assert.match(help, /older installer/i);
    // React separates text and the interpolated version with empty comments.
    assert(help.replaceAll("<!-- -->", "").includes('<a href="#ip-title">get Uoink ' + version + ' from this page</a>'),
      "direct existing store users to the current desktop version");
    const steps = [...install.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .flatMap(match => JSON.parse(match[1])).find(data => data["@type"] === "HowTo");
    assert(steps, "HowTo is present");
    assert.match(steps.step[1].text, /Paste a YouTube link/);
    assert.doesNotMatch(steps.step[1].text, /from the Chrome Web Store/);
    assert.match(steps.step[2].text, /Click the timestamp/);
  }
});
