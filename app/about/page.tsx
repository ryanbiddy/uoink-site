import { pageSocials, pageTitle } from "../lib/structured-data";
import type { Metadata } from "next";
import { PageShell } from "../components/PageShell";
import { pages } from "../content/pages";

const page = pages.about;

export const metadata: Metadata = {
  title: pageTitle(page.title),
  description: page.description,
  keywords: page.keywords,
  alternates: { canonical: page.route },
  ...pageSocials(page),
};

export default function Page() {
  return (
    <PageShell page={page} />
  );
}
