import { pageSocials, pageTitle } from "../lib/structured-data";
import type { Metadata } from "next";
import { PageShell } from "../components/PageShell";
import { CANONICAL_URL, pages } from "../content/pages";
import { MCP_TOOL_COUNT, MCP_STDIO_TOOL_COUNT } from "../content/mcp-tools";

const page = pages.mcp;

export const metadata: Metadata = {
  title: pageTitle(page.title),
  description: `${MCP_STDIO_TOOL_COUNT} tools over stdio and ${MCP_TOOL_COUNT} in the HTTP registry. Every Uoink tool is available on both transports.`,
  keywords: page.keywords,
  alternates: { canonical: page.route },
  ...pageSocials(page),
  other: {
    "mcp-manifest": `${CANONICAL_URL}/mcp/manifest.json`,
  },
};

export default function Page() {
  return <PageShell page={page} />;
}
