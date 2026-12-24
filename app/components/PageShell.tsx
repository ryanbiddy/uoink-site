import { CANONICAL_URL, HOME_MOVED_CONTENT, SitePage } from "../content/pages";
import { breadcrumbs, JsonLd, organization, softwareApplication, website } from "../lib/structured-data";
import { applySiteLinks } from "../lib/links";
import { SiteFooter } from "./SiteFooter";
import { TopNav } from "./TopNav";

export function PageShell({ page, children }: { page: SitePage; children?: React.ReactNode }) {
  return (
    <div className={`site-root ${page.mode}`}>
      <TopNav active={page.route} />
      <main>
        <div dangerouslySetInnerHTML={{ __html: applySiteLinks(page.html) }} />
        {children}
        {HOME_MOVED_CONTENT[page.route] && <div dangerouslySetInnerHTML={{ __html: applySiteLinks(HOME_MOVED_CONTENT[page.route]) }} />}
      </main>
      {page.route !== "/404" && <PageData page={page} />}
      <SiteFooter home={page.id === "home"} />
    </div>
  );
}

const SECTION_NAMES: Record<string, string> = { sources: "Sources", compare: "Compare", features: "Features", mcp: "MCP", "youtube-summarizer": "YouTube summarizer" };

function PageData({ page }: { page: SitePage }) {
  const pageUrl = `${CANONICAL_URL}${page.route === "/" ? "" : page.route}`;
  const schemas: object[] = [
    organization,
    website,
    softwareApplication(),
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: page.title,
      description: page.description,
      url: pageUrl,
      keywords: page.keywords.join(", "),
      isPartOf: { "@type": "WebSite", name: "Uoink", url: CANONICAL_URL },
    },
  ];

  const [section, leaf] = page.route.split("/").filter(Boolean);
  const label = page.title.replace(/ \| Uoink$/, "");
  if (leaf && SECTION_NAMES[section]) {
    schemas.push(breadcrumbs([[SECTION_NAMES[section], `/${section}`], [label, page.route]]));
  } else if (section === "cookbook") {
    schemas.push(breadcrumbs([["Field notes", "/blog"], [label, page.route]]));
  } else if (section && !leaf) {
    schemas.push(breadcrumbs([[label, page.route]]));
  }

  if (page.faq?.length) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
  }

  if (page.id === "install") {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "Install Uoink",
      description: "Install Uoink, save a YouTube link and find a line in the transcript.",
      step: [
        { "@type": "HowToStep", name: "Install the app", text: "Run the Windows installer or drag Uoink to Applications on an Apple silicon Mac. Open Uoink." },
        { "@type": "HowToStep", name: "Save a video", text: "Paste a YouTube link into Uoink. You can also use the Chrome button if you already have it." },
        { "@type": "HowToStep", name: "Find a line", text: "When the transcript is ready, search Library for a few words you remember. Click the timestamp to read the passage." },
      ],
    });
  }

  return <JsonLd data={schemas} />;
}
