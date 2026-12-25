import { OG_IMAGE } from "./lib/structured-data";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { AfterDownload } from "./components/AfterDownload";
import { DownloadAttribution } from "./components/DownloadAttribution";
import { PhoneGate } from "./components/PhoneGate";
import { VercelAnalytics } from "./components/VercelAnalytics";
import { CANONICAL_URL } from "./content/pages";
import { PHONE_CLASS_SCRIPT } from "./content/phone";
import "./globals.css";
import "./family-kit.css";
import "./phone.css";

const inter = localFont({ src: "./fonts/inter.woff", weight: "100 900", style: "normal", variable: "--font-inter", display: "swap" });
const italic = localFont({ src: "./fonts/inter-italic.woff", weight: "100 900", style: "italic", variable: "--font-inter-italic", display: "swap", preload: false });
const mono = localFont({ src: "./fonts/jetbrains-mono.woff", weight: "100 800", variable: "--font-mono", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_URL),
  title: { default: "Uoink | Save YouTube and podcast transcripts for your AI", template: "%s | Uoink" },
  description:
    "Save YouTube videos, podcasts and articles to your own disk. Your AI searches the library and cites the timestamp. Free and open source, for Windows and Mac.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/assets/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-180.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: "Uoink",
    title: "Uoink | Save YouTube and podcast transcripts for your AI",
    description: "Save YouTube videos, podcasts and articles to your own disk. Your AI searches the library and cites the timestamp. Free and open source, for Windows and Mac.",
    url: CANONICAL_URL,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Uoink | Save YouTube and podcast transcripts for your AI",
    description: "Save YouTube videos, podcasts and articles to your own disk. Your AI searches the library and cites the timestamp. Free and open source, for Windows and Mac.",
    images: [OG_IMAGE],
  },
};

export const viewport: Viewport = {
  colorScheme: "only light",
  themeColor: "#C2410C",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${italic.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PHONE_CLASS_SCRIPT }} />
        <link href="/assets/favicon.svg" rel="mask-icon" color="#C2410C" />
        <link rel="alternate" type="application/json" title="Uoink MCP manifest" href="/mcp/manifest.json" />
      </head>
      <body>
        {children}
        <VercelAnalytics />
        <DownloadAttribution />
        <AfterDownload />
        <PhoneGate />
        <Script src="/uoink-mark.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
