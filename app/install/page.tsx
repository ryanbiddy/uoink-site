import release from "../../content/release.json";
import { pageSocials, pageTitle } from "../lib/structured-data";
import type { Metadata } from "next";
import Link from "next/link";
import { X_SAVES_WORK } from "../content/known-issues";
import { PageShell } from "../components/PageShell";
import { PhoneBlock } from "../components/PhoneBlock";
import { CHROME_STORE_URL, NPX_COMMAND, PHONE_INBOX_ENABLED } from "../content/phone";
import {
  WINDOWS_GET_URL,
  WINDOWS_MCPB_GET_URL,
  GITHUB_URL,
  INSTALLER_SIZE_NOTE,
  MAC_MARK,
  VERSION_RELEASE_URL,
  VERSION,
  VERSION_NUMBER,
  WINDOWS_MARK,
  pages,
} from "../content/pages";
import { MAC_DMG_NAME, MAC_DMG_SIZE_NOTE, MAC_DMG_GET_URL, MAC_EXTENSION_PATH, MAC_MCPB_GET_URL, PRODUCT_STATUS } from "../content/product-status";
import { InstallHero, type HeroOption } from "./InstallHero";
import "./install.css";

// /install: the download page. An app-icon hero with one button that matches the
// visitor's OS, a framed look at the app, one card per platform, three setup
// steps, how to connect an AI, and the update and trust facts. Every version,
// size and link comes from content/release.json through pages.ts and
// product-status.ts, the same constants the rest of the site uses.

const page = pages.install;

export const metadata: Metadata = {
  title: pageTitle(page.title),
  description: page.description,
  alternates: { canonical: page.route },
  ...pageSocials(page),
};

const LINUX_DOCS_URL = `${GITHUB_URL}/blob/${VERSION}/docs/linux.md`;
const AGENT_INSTALL_URL = `${GITHUB_URL}/blob/main/llms-install.md`;

const heroOptions: Record<"windows" | "mac" | "linux", HeroOption> = {
  windows: {
    label: "Download for Windows",
    href: WINDOWS_GET_URL,
    markHtml: WINDOWS_MARK,
    meta: [VERSION, PRODUCT_STATUS.mac.windowsLabel, INSTALLER_SIZE_NOTE, "Unsigned installer", "No admin rights"],
  },
  mac: {
    label: "Download for Mac (preview)",
    href: MAC_DMG_GET_URL,
    markHtml: MAC_MARK,
    meta: [VERSION, "Apple Silicon", "macOS 15 or later", MAC_DMG_SIZE_NOTE, "Signed and notarized"],
  },
  linux: {
    label: "Set up on Linux",
    href: "#linux",
    meta: [VERSION, "Headless", "For agents and sandboxes"],
  },
};

function Mark({ html }: { html: string }) {
  return <span className="ip-mark" dangerouslySetInnerHTML={{ __html: html }} />;
}

const DOWNLOAD_ICON = (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
    <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function DownloadCheck({ platform }: { platform: "windows" | "mac" }) {
  const windows = platform === "windows";
  // Null until the release is published, so the type cannot come from the JSON.
  const receipt = (windows ? release.downloads.exe : release.downloads.dmg) as { bytes: number; sha256: string } | null;
  const command = windows
    ? `(Get-FileHash -Algorithm SHA256 -LiteralPath './Uoink-Setup-${VERSION_NUMBER}.exe').Hash`
    : `shasum -a 256 './${MAC_DMG_NAME}'`;
  return (
    <details className="ip-mini ip-check">
      <summary>Check the SHA-256</summary>
      <div id={`${platform}-checksum`}>
        <p>Open {windows ? "PowerShell" : "Terminal"} in the folder where you saved the file. Run this command with the original filename.</p>
        <pre className="code-block ip-cmd">{command}</pre>
        <p>Compare the 64 characters in the result with this release’s SHA-256.</p>
        {receipt && <code className="ip-digest">{windows ? receipt.sha256.toUpperCase() : receipt.sha256}</code>}
        <p>If the values differ, do not open the file.</p>
      </div>
    </details>
  );
}

export default function Page() {
  return (
    <PageShell page={page}>
      <div className="ip">
        {/* 1. Hero */}
        <section className="ip-hero" data-screen-label="install / hero" aria-labelledby="ip-title">
          <img className="ip-icon" src="/assets/icon-512.png" width={120} height={120} alt="" decoding="async" />
          <h1 id="ip-title" className="ip-title">Start with the free desktop app</h1>
          <p className="ip-lede">
            Paste a YouTube link into Uoink, then search the transcript for a line you remember.
          </p>
          <div className="desktop-only">
            <InstallHero options={heroOptions} />
          </div>
          <PhoneBlock />
          <p className="ip-other desktop-only">
            <a href="#platforms">Other platforms</a>
            <span aria-hidden="true">·</span>
            <a href={VERSION_RELEASE_URL}>GitHub downloads</a>
          </p>
          {NPX_COMMAND ? (
            <p className="flag-row desktop-only" data-flag-npx>
              <span>Install from your terminal:</span>
              <code>{NPX_COMMAND}</code>
            </p>
          ) : null}

          <p className="ip-returning desktop-only">
            <strong>Already added Uoink to Chrome?</strong> Keep your Chrome extension. Install and open the desktop app (Uoink {VERSION_NUMBER}) from this page, even if Chrome offers an older version. Go back to your video and click Uoink.
          </p>
          <figure className="ip-shot">
            <div className="ip-window">
              <div className="ip-titlebar" aria-hidden="true">
                <span className="ip-dots"><i /><i /><i /></span>
                <span className="ip-wintitle">Example from Uoink 3.20</span>
                <span className="ip-dots-spacer" />
              </div>
              <picture>
                <source media="(max-width: 700px)" srcSet="/product/tour/library-narrow.webp" width={780} height={1424} />
                <img
                  src="/product/tour/library-wide.webp"
                  width={2560}
                  height={1232}
                  decoding="async"
                  alt="Screenshot from Uoink 3.20. The Building with agents shelf has two saved videos with searchable transcripts."
                />
              </picture>
            </div>
          </figure>
        </section>

        {/* 2. Platforms */}
        <section className="ip-section desktop-only" id="platforms" data-screen-label="install / platforms" aria-labelledby="ip-platforms-title">
          <h2 id="ip-platforms-title" className="ip-h2">Pick your computer</h2>
          <p className="ip-sub">{PRODUCT_STATUS.mac.visible}</p>
          <div className="ip-cards">
            <article className="ip-card" id="windows">
              <header className="ip-card-head">
                <Mark html={WINDOWS_MARK} />
                <h3>Windows</h3>
              </header>
              <p className="ip-card-meta">{`${PRODUCT_STATUS.mac.windowsLabel} · ${INSTALLER_SIZE_NOTE}`}</p>
              <p className="ip-card-status">Unsigned installer, so Windows may say “Windows protected your PC”. Choose More info → Run anyway. Stop if Windows shows a different warning. You can check the SHA-256 first.</p>
              <div className="ip-card-actions">
                <a className="btn primary with-logo" href={WINDOWS_GET_URL}>{DOWNLOAD_ICON}Download for Windows</a>
                <a className="ip-sha" href={VERSION_RELEASE_URL}>Windows installer on GitHub</a>
              </div>
              <DownloadCheck platform="windows" />
            </article>

            <article className="ip-card" id="mac">
              <header className="ip-card-head">
                <Mark html={MAC_MARK} />
                <h3>Mac</h3>
                <span className="ip-badge">Preview</span>
              </header>
              <p className="ip-card-meta">Apple Silicon · macOS 15 or later</p>
              <p className="ip-card-status">{`Signed and notarized disk image, ${MAC_DMG_SIZE_NOTE}. Intel Macs are not supported.`}</p>
              <div className="ip-card-actions">
                <a className="btn primary with-logo" href={MAC_DMG_GET_URL}>{DOWNLOAD_ICON}Download for Mac</a>
                <a className="ip-sha" href={VERSION_RELEASE_URL}>Mac disk image on GitHub</a>
              </div>
              <DownloadCheck platform="mac" />
            </article>

            <article className="ip-card" id="linux">
              <header className="ip-card-head">
                <h3>Linux</h3>
                <span className="ip-badge ip-badge-quiet">Headless</span>
              </header>
              <p className="ip-card-meta">For agents in Docker, Codespaces and sandboxes</p>
              <pre className="code-block ip-cmd" tabIndex={0}>{`git clone --branch ${VERSION} --depth 1 https://github.com/ryanbiddy/uoink
sh uoink/scripts/linux/install.sh
export PATH="$HOME/.local/bin:$PATH"
uoink mcp`}</pre>
              <p className="ip-card-status">Needs Git, Python 3.11 or newer, ffmpeg and ffprobe.</p>
              <details className="ip-mini">
                <summary>More about Linux</summary>
                <p>You need Git, Python 3.11 or newer, venv support, ffmpeg and ffprobe. Linux has no tray, splash or dashboard window; the helper serves the dashboard at its local URL. The installer stages the pinned Whisper base model and the shelf model (about 30 MB) unless you pass <code>--no-model</code>. YouTube can block cloud IPs.</p>
              </details>
              <div className="ip-card-actions">
                <a className="btn ghost" href={LINUX_DOCS_URL}>Linux guide</a>
              </div>
            </article>
          </div>
        </section>

        {/* 3. Setup in three steps */}
        <section className="ip-section" id="setup" data-screen-label="install / setup" aria-labelledby="ip-setup-title">
          <h2 id="ip-setup-title" className="ip-h2">Set up in three steps</h2>
          <p className="ip-sub">You can paste a link right into the desktop app. The Chrome button is optional.</p>
          <ol className="ip-steps">
            <li className="ip-step">
              <div className="ip-art" aria-hidden="true">
                <span className="ip-art-icon"><img src="/assets/icon-192.png" width={44} height={44} alt="" /></span>
                <span className="ip-art-bar"><i /></span>
              </div>
              <h3>Install the app</h3>
              <p>On Windows, run the installer and press Install. On a Mac, open the disk image and drag Uoink to Applications. Then open Uoink.</p>
            </li>
            <li className="ip-step">
              <div className="ip-art" aria-hidden="true">
                <span className="ip-art-field">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" focusable="false">
                    <path d="M10 13a5 5 0 0 0 7 .2l3-3a5 5 0 0 0-7-7L11 5M14 11a5 5 0 0 0-7-.2l-3 3a5 5 0 0 0 7 7l2-2" />
                  </svg>
                  <span>youtube.com/watch…</span>
                  <kbd>↵</kbd>
                </span>
              </div>
              <h3>Save a video</h3>
              <p>Paste a YouTube link into Library. If you already have the Chrome button, click Uoink on the video instead.</p>
            </li>
            <li className="ip-step">
              <div className="ip-art" aria-hidden="true">
                <span className="ip-art-match">
                  <span>22:43</span>
                  <q>give it a way to <mark>verify</mark> the output of its work</q>
                </span>
              </div>
              <h3>Find a line</h3>
              <p>Search Library for a few words you heard. Click the timestamp in the result to read the passage. Click the time beside the line to hear it on YouTube.</p>
            </li>
          </ol>

          <p className="ip-sub">Uoink also saves <Link href="/sources">{X_SAVES_WORK ? "X posts and videos, " : ""}podcasts, Reddit threads and web articles</Link>.</p>

          <div className="ip-disclosures">
            <div className="ip-browser desktop-only">
              <h3>Want a button on YouTube?</h3>
              <p>Windows and Mac include the Chrome button. No command line needed.</p>
              <p>Keep the desktop app open while you save. Use one copy of the extension.</p>
              {CHROME_STORE_URL ? (
                <p className="desktop-only" data-flag-chrome>
                  <a className="btn ghost small" href={CHROME_STORE_URL}>Add to Chrome</a> <span>Requires the free desktop app. Already have the button? Skip this step.</span>
                </p>
              ) : (
                <p>See Advanced setup below to add the button to Chrome.</p>
              )}
            </div>
            <details className="ip-details desktop-only" id="windows-steps">
              <summary><Mark html={WINDOWS_MARK} />Windows steps</summary>
              <div className="ip-details-body" id="windows-instructions">
                <p>The helper installs to <code>%LOCALAPPDATA%\Uoink</code> and runs in user space. No admin rights needed. Along with Python, yt-dlp and ffmpeg, it includes SQLite, the local MCP server and the uoink command.</p>
                <ol>
                  <li>Download <a href={WINDOWS_GET_URL}>Uoink-Setup-{VERSION_NUMBER}.exe</a>. You can also find the installer and its SHA-256 on the <a href={VERSION_RELEASE_URL}>GitHub release page</a>.</li>
                  <li>The installer is unsigned. <a href="#windows-checksum">Check the file</a> before opening it. Windows SmartScreen may show a warning. Only choose <strong>More info → Run anyway</strong> if you trust the source and the file matches. Stop if Windows reports malware.</li>
                  <li>Setup opens on one screen. Press <strong>Install</strong>. To pick the install folder, the desktop shortcut or the PATH option for AI agents, tick <strong>Choose the install folder and shortcuts</strong> first.</li>
                  <li>Open Uoink from the finish screen or the Start menu. Setup starts with the Chrome button, which is optional. Choose <strong>Skip for now</strong> until you see <strong>Open dashboard</strong>, then paste a YouTube link there.</li>
                </ol>
              </div>
            </details>

            <details className="ip-details desktop-only" id="mac-steps">
              <summary><Mark html={MAC_MARK} />Mac steps</summary>
              <div className="ip-details-body" id="mac-instructions">
                <p>The Mac build runs on Apple Silicon Macs with macOS 15 or later. Intel Macs are not supported. The app and the DMG are signed with a Developer ID, notarized by Apple and stapled, so macOS asks only its standard question about apps downloaded from the internet. No security override is needed.</p>
                <ol>
                  <li>Download <a href={MAC_DMG_GET_URL}>{MAC_DMG_NAME}</a>. You can also find the disk image and its SHA-256 on the <a href={VERSION_RELEASE_URL}>GitHub release page</a>.</li>
                  <li>Open the DMG. A window shows Uoink, an arrow and Applications. Drag Uoink onto Applications.</li>
                  <li>Eject the disk, then open Uoink from Applications and confirm the &quot;downloaded from the internet&quot; prompt.</li>
                  <li>Keep Uoink open while you save.</li>
                </ol>
                <p>If macOS reports an unidentified developer, a damaged app or malware instead, don&apos;t open it. Report it with the DMG&apos;s SHA-256.</p>
                <p>On an older version than 3.15.1, install this DMG the usual way. Quit Uoink and close MCP clients before replacing the app. Library mirroring is unavailable. To read saved text on another device, follow the <Link href="/features/connected-library">connected library guide</Link>. macOS still credits Uoink&apos;s alerts to Script Editor.</p>
              </div>
            </details>

            <details className="ip-details desktop-only" id="advanced-setup">
              <summary>Advanced setup for the bundled Chrome extension</summary>
              <div className="ip-details-body" id="chrome-instructions">
                <p>If you already use the store version, skip these steps. Otherwise, open Uoink once, then follow the steps for your computer.</p>
                <h4>Windows</h4>
                <ol>
                  <li>In Chrome, open <code>chrome://extensions</code>, turn on <strong>Developer mode</strong> and click <strong>Load unpacked</strong>. Select the <code>%LOCALAPPDATA%\Uoink\extension</code> folder.</li>
                  <li>Click the puzzle-piece Extensions icon in the toolbar and pin Uoink so the Uoink button stays visible.</li>
                </ol>
                <h4>Mac</h4>
                <ol>
                  <li>In Chrome, open <code>chrome://extensions</code>, turn on <strong>Developer mode</strong> and click <strong>Load unpacked</strong>. The picker hides <code>~/Library</code>, so press ⌘⇧G, paste the path that the dashboard&apos;s <strong>Get the extension</strong> card copies (<code>{MAC_EXTENSION_PATH}</code>) and press Return.</li>
                  <li>Click the puzzle-piece Extensions icon in the toolbar and pin Uoink so the Uoink button stays visible.</li>
                </ol>
              </div>
            </details>
            <details className="ip-details">
              <summary>About the Chrome button</summary>
              <div className="ip-details-body" id="extension">
                <p>Chrome is tested. Other Chromium browsers such as Edge and Brave may work but are not tested. The extension adds capture buttons directly to supported web pages. It communicates locally with the helper and skips broad history permissions. The bundled version matches your desktop app. The Chrome Web Store updates separately. If it offers an older installer, <a href="#ip-title">get Uoink {VERSION_NUMBER} from this page</a>.</p>
                <p>Chrome updates the store version automatically. If you use the bundled version, reload the extension once at <code>chrome://extensions</code> after updating Uoink. Refresh any open video tabs. If its ID changes to the pinned <code>bkcapfidedhfcjpmjabeopfbcjcbmdmi</code>, reapply your extension preferences. Your saved captures are unaffected.</p>
              </div>
            </details>

            <details className="ip-details" id="terminal-check">
              <summary>Optional: check from a terminal</summary>
              <div className="ip-details-body">
                <p>You don&apos;t need a terminal to install or use Uoink. This check is for AI agents and troubleshooting. On Windows, the installer&apos;s <strong>Add the uoink command to PATH for AI agents</strong> option is checked by default. Leave it on, then open a new terminal and run:</p>
                <pre className="code-block" tabIndex={0}>uoink status</pre>
                <p>On a Mac, choose <strong>Install the uoink command</strong> in the menu bar. Agents can follow the <a href={AGENT_INSTALL_URL}>agent installation steps</a>.</p>
              </div>
            </details>
          </div>
        </section>

        {/* 4. Connect your AI */}
        <section className="ip-section" id="connect" data-screen-label="install / connect" aria-labelledby="ip-connect-title">
          <h2 id="ip-connect-title" className="ip-h2">Connect your AI</h2>
          <p className="ip-sub ip-sub-long">Your AI can search and cite your library over MCP. In setup, choose <strong>Connect</strong> beside Claude Desktop or ChatGPT desktop. After setup shows your first save and confirms the connection, choose <strong>Copy question</strong> and paste it into your chat.</p>
          <div className="ip-cards ip-cards-two">
            <article className="ip-card desktop-only">
              <header className="ip-card-head">
                <img src="/assets/brand-logos/claude.svg" width={24} height={24} alt="" />
                <h3>Claude Desktop</h3>
              </header>
              <p className="ip-card-meta">Open the .mcpb bundle for your computer.</p>
              <div className="ip-card-actions">
                <a className="btn ghost small with-logo" href={WINDOWS_MCPB_GET_URL}><Mark html={WINDOWS_MARK} />Windows bundle</a>
                <a className="btn ghost small with-logo" href={MAC_MCPB_GET_URL}><Mark html={MAC_MARK} />Mac bundle</a>
              </div>
              <p className="ip-card-status">On a Mac, use the Mac bundle, not the Windows bundle, and select the installed Uoink.app in its Uoink app setting.</p>
              <p className="ip-card-status"><a href={VERSION_RELEASE_URL}>Get either bundle from GitHub</a></p>
            </article>
            <article className="ip-card">
              <header className="ip-card-head">
                <img src="/assets/brand-logos/cursor.svg" width={24} height={24} alt="" />
                <h3>Claude Code, Cursor, Codex and more</h3>
              </header>
              <p className="ip-card-meta">Print a setup recipe for your client, or add <code>--write</code> to save it.</p>
              <pre className="code-block ip-cmd" tabIndex={0}>uoink connect &lt;client&gt;</pre>
              <div className="ip-card-actions">
                <Link className="btn ghost small" href="/developers">Agent setup</Link>
              </div>
            </article>
          </div>
        </section>

        {/* 4b. Phone inbox explainer. Shown while content/flags.json (phoneInbox) is on. */}
        {PHONE_INBOX_ENABLED ? (
          <section className="ip-section" id="phone-inbox" data-screen-label="install / phone inbox" aria-labelledby="ip-inbox-title">
            <h2 id="ip-inbox-title" className="ip-h2">Send links from your phone</h2>
            <p className="ip-sub">Share a link from your phone and it lands in your Uoink library on your computer.</p>
            <ol className="ip-inbox-steps">
              <li><strong>Make your relay.</strong> In Uoink, open Settings &gt; Capture &gt; Phone inbox and press Deploy to Render. The relay runs on your own free Render account.</li>
              <li><strong>Connect it.</strong> Paste the relay&apos;s address and pull token into Uoink. It says Connected, or Not connected and why.</li>
              <li><strong>Scan the QR code with your phone.</strong> It opens a page on your own relay. Paste links there, add Uoink to the Android share sheet, or follow the one-time iPhone Shortcut steps.</li>
            </ol>
            <p className="ip-sub ip-sub-long">Uoink draws the QR code on your computer, with no outside QR service. The key in it sits after the # in the link, so opening it never puts the key in a server log.</p>
            <p className="ip-sub ip-sub-long">The relay holds each link with an optional note, an ID and the time it arrived. It deletes each one after your computer picks it up, or after 7 days. No Uoink cloud is involved.</p>
            <p className="ip-sub ip-sub-long">Made your relay before 3.17.0? Open it in Render and choose Manual Deploy to get the phone page. Your existing Shortcut keeps working either way.</p>
          </section>
        ) : null}

        {/* 5. Questions */}
        <section className="ip-section" id="questions" data-screen-label="install / questions" aria-labelledby="ip-faq-title">
          <h2 id="ip-faq-title" className="ip-h2">Questions</h2>
          <div className="ip-disclosures">
            {(page.faq ?? []).map((item) => (
              <details className="ip-details" key={item.question}>
                <summary>{item.question}</summary>
                <div className="ip-details-body"><p>{item.answer}</p></div>
              </details>
            ))}
          </div>
        </section>

        {/* 6. Updates and trust */}
        <section className="ip-section ip-trust" id="trust" data-screen-label="install / trust" aria-label="Updates and trust">
          <div className="ip-trust-row">
            <div>
              <h3>Updates</h3>
              <p>From 3.15.1 or later, <strong>Update now</strong> (Windows) or <strong>Download update</strong> (Mac) in Settings, Updates checks each new download against the release&apos;s SHA256SUMS.txt. Nothing downloads until you press it.</p>
            </div>
            <div>
              <h3>Free and open source</h3>
              <p>Uoink uses the MIT license. You can save and search on your computer without a Uoink account. <Link href="/privacy#connected-library">Device sharing</Link> is off by default.</p>
            </div>
            <div>
              <h3>Release notes</h3>
              <p>Share the download link at <Link href="/get">uoink.app/get</Link>.</p>
              <p><Link href="/changelog">Changelog</Link> · <a href={`${GITHUB_URL}/releases`}>GitHub releases</a> · <a href={GITHUB_URL}>Source</a></p>
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
