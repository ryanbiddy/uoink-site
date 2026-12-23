import Link from "next/link";
import { PageShell } from "./components/PageShell";
import { SitePage } from "./content/pages";

const page: SitePage = {
  id: "home",
  route: "/404",
  mode: "mode-light",
  title: "Uoink page not found",
  description: "Find the download, sample library or documentation.",
  keywords: ["uoink 404", "uoink site"],
  html: "",
};

export const metadata = {
  title: { absolute: "Page not found | Uoink" },
  description: page.description,
};

export default function NotFound() {
  return (
    <PageShell page={page}>
      <section className="hero" data-screen-label="404 / hero">
        <div className="container">
          <div className="doc">
            <span className="eyebrow">404</span>
            <h1 className="display-xl">We couldn’t find that page.</h1>
            <p className="lede">The link might be out of date. Head home, or look around a sample library.</p>
            <div className="ctas">
              <Link className="btn primary large" href="/">
                Back to home
              </Link>
              <Link className="btn ghost large" href="/sample">
                See a sample library
              </Link>
              <Link className="btn ghost large" href="/install">
                Get Uoink
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
