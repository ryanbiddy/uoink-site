import { pageSocials, pageTitle } from "../lib/structured-data";
import type { Metadata } from "next";
import { PageShell } from "../components/PageShell";
import { humanDate, pages } from "../content/pages";
import { releases, withoutEmDashes } from "../content/seo-pages";

// pages.changelog.html holds every release in full: the release pages, the sitemap
// and the build checks read it. This page shows the newest few and lists the rest.
const FULL_RELEASES = 3;
const recent = releases.slice(0, FULL_RELEASES);
const earlier = releases.slice(FULL_RELEASES);
const anchor = (slug: string) => `v${slug}`;

function changelogHtml() {
  let html = withoutEmDashes(pages.changelog.html);
  const cut = html.indexOf(`<h2>v${earlier[0].version}`);
  const end = html.indexOf('<div class="ctas">', cut);
  if (cut < 0 || end < 0) throw new Error("pages.changelog.html: earlier releases not found");
  html = html.slice(0, cut) + html.slice(end);
  for (const release of recent) {
    html = html.replace(`<h2>v${release.version}`, `<h2 id="${anchor(release.slug)}">v${release.version}`)
      .replace(release.date ? `<time datetime="${release.date}">${release.date}</time>` : "Release date pending", `$& <a href="${release.route}">Open this release</a>`);
  }
  return html
    .replace(/<time datetime="([^"]+)">\1<\/time>( <a [^>]*>[^<]*<\/a>)?(?: UTC)?/g, (_, iso, link = "") => `<time datetime="${iso}">${humanDate(iso)}</time>${link}`)
    .replace(/<p class="standfirst">[\s\S]*?<\/p>/, '$&<p><a href="#earlier-releases">See earlier releases</a></p>');
}

const earlierHtml = `
<section class="section" id="earlier-releases"><div class="container"><div class="doc">
<div class="doc-head"><h2 class="display-l">Earlier releases</h2></div>
<ul class="doc-list linked">${earlier.map(release => `<li id="${anchor(release.slug)}"><a class="doc-row" style="padding:14px 0 16px" href="${release.route}"><h3>${release.heading.replace(/^Uoink /, "")}</h3><span class="doc-meta">${release.date ? `<time datetime="${release.date}">${humanDate(release.date)}</time>` : "Release date not recorded"}</span></a></li>`).join("")}</ul>
<p class="doc-links"><a class="arr-link" href="/facts">Uoink facts</a> <a class="arr-link" href="/">Uoink home</a></p>
</div></div></section>`;

const page = { ...pages.changelog, html: changelogHtml() + earlierHtml };

export const metadata: Metadata = {
  title: pageTitle(page.title),
  description: page.description,
  alternates: { canonical: page.route },
  ...pageSocials(page),
};

export default function Page() {
  return <PageShell page={page} />;
}
