import { OG_IMAGE } from "../lib/structured-data";
import type { Metadata } from "next";
import { PageShell } from "../components/PageShell";
import { pages } from "../content/pages";
import { releases, withoutEmDashes } from "../content/seo-pages";

const index = `<nav aria-label="Releases"><ul>${releases.map(release => `<li><a href="${release.route}">Uoink ${release.version}</a>${release.date ? `: <time datetime="${release.date}">${release.date}</time>` : ": release date not recorded"}</li>`).join("")}</ul></nav><p><a href="/">Uoink home</a> / <a href="/facts">Uoink facts</a></p>`;
const page = {
  ...pages.changelog,
  html: withoutEmDashes(pages.changelog.html).replace(/(<p class="standfirst">[\s\S]*?<\/p>)/, `$1${index}`),
};

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: page.route },
  openGraph: { title: page.title, description: page.description, url: page.route, images: [OG_IMAGE] },
  twitter: { title: page.title, description: page.description, images: [OG_IMAGE] },
};

export default function Page() {
  return <PageShell page={page} />;
}
