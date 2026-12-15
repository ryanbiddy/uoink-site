import { pageSocials } from "./lib/structured-data";
import type { Metadata } from "next";
import { PageShell } from "./components/PageShell";
import { pages } from "./content/pages";
import "./home.css";

const page = pages.home;

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: page.route },
  ...pageSocials(page),
};

export default function Page() {
  return <PageShell page={page} />;
}
