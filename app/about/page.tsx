import { OG_IMAGE } from "../lib/structured-data";
import type { Metadata } from "next";
import { PageShell } from "../components/PageShell";
import { pages } from "../content/pages";

const page = pages.about;

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  keywords: page.keywords,
  alternates: { canonical: page.route },
  openGraph: { title: page.title, description: page.description, url: page.route, images: [OG_IMAGE] },
  twitter: { title: page.title, description: page.description, images: [OG_IMAGE] },
};

export default function Page() {
  return (
    <PageShell page={page} />
  );
}
