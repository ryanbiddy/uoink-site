import { breadcrumbs, JsonLd, pageSocials, pageTitle, softwareApplication } from "../lib/structured-data";
import type { Metadata } from "next";
import Link from "next/link";
import labels from "../../public/media/hero/labels.json";
import { FamilyWordmark } from "../components/FamilyWordmark";
import { PhoneBlock } from "../components/PhoneBlock";
import { CHROME_STORE_URL, NPX_COMMAND } from "../content/phone";
import { GITHUB_URL, INSTALLER_SIZE_NOTE, MAC_MARK, VERSION_RELEASE_URL, VERSION, WINDOWS_GET_URL, WINDOWS_MARK } from "../content/pages";
import { MAC_DMG_GET_URL, MAC_MCPB_GET_URL, PRODUCT_STATUS } from "../content/product-status";
import "./get.css";

// /get: the one page to send people to. One screen: a short demo, the headline,
// one line on what Uoink is, then Windows / Mac tabs with the download and the
// one-line install commands. Both panels are server-rendered and work without
// JavaScript (stacked, with /get#windows and /get#mac anchors); the inline script
// only turns them into tabs, picks the visitor's OS and wires the copy buttons.
// Download URLs and the version come from content/release.json via pages.ts and
// product-status.ts, the same constants /install uses.

const title = "Get Uoink for Windows and Mac";
const description =
  "Download Uoink for Windows or Mac. Save YouTube videos, podcasts, X posts and articles. Search your library and cite a passage with Claude, Cursor or Codex.";

export const metadata: Metadata = {
  title: pageTitle(title),
  description,
  alternates: { canonical: "/get" },
  ...pageSocials({ route: "/get", title, description }),
};

// Tap and cask verified in github.com/ryanbiddy/homebrew-uoink (Casks/uoink.rb).
// The cask links the uoink command onto PATH, so `uoink connect` works right after.
const BREW_COMMAND = "brew install --cask ryanbiddy/uoink/uoink";
// Client ids come from uoink_connect.CLIENTS; `uoink connect --list` prints them all.
// Without --write the command only prints the steps; --write adds Uoink through the Claude CLI.
const CONNECT_COMMAND = "uoink connect claude-code --write";
// winget: the winget-pkgs submission is not merged yet. When it lands, add a
// "winget" row to the Windows panel with `winget install <PackageIdentifier>`
// (use the identifier from the merged manifest) and a copy button, like the
// Homebrew row in the Mac panel.

const verify = labels.sources.lesson.receipts.verify;

const COPY_ICON = (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
    <rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

function Command({ command, label }: { command: string; label: string }) {
  return (
    <span className="gp-cmd">
      <code tabIndex={0}>{command}</code>
      <button type="button" className="gp-copy" data-copy={command} aria-label={`Copy ${label}`} hidden>
        {COPY_ICON}
        <span className="gp-copy-text" aria-hidden="true">Copy</span>
      </button>
    </span>
  );
}

function Mark({ html }: { html: string }) {
  return <span className="gp-mark" dangerouslySetInnerHTML={{ __html: html }} />;
}

const script = `(function(){
var root=document.getElementById('gp');if(!root)return;
root.classList.add('gp-js');
var tabs=[].slice.call(root.querySelectorAll('[role=tab]'));
var list=root.querySelector('[role=tablist]');if(list)list.hidden=false;
function pick(os,focus){tabs.forEach(function(t){var on=t.getAttribute('data-os')===os;t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;var p=document.getElementById(t.getAttribute('aria-controls'));if(p)p.hidden=!on;if(on&&focus)t.focus();});}
var h=(location.hash||'').slice(1),os='windows';
if(h==='mac'||h==='windows'){os=h;}else{var d=navigator.userAgentData,pf=(d&&d.platform)||navigator.platform||navigator.userAgent||'';if(/mac/i.test(pf))os='mac';}
pick(os,false);
tabs.forEach(function(t,i){t.addEventListener('click',function(){pick(t.getAttribute('data-os'),false);});
t.addEventListener('keydown',function(e){var k=e.key,n=null;if(k==='ArrowRight')n=(i+1)%tabs.length;else if(k==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;else if(k==='Home')n=0;else if(k==='End')n=tabs.length-1;if(n!==null){e.preventDefault();pick(tabs[n].getAttribute('data-os'),true);}});});
var live=root.querySelector('.gp-live');
function done(b){var s=b.querySelector('.gp-copy-text');b.classList.add('is-copied');if(s)s.textContent='Copied';if(live)live.textContent='Copied to clipboard';clearTimeout(b._t);b._t=setTimeout(function(){b.classList.remove('is-copied');if(s)s.textContent='Copy';if(live)live.textContent='';},1800);}
function fallback(text){var a=document.createElement('textarea');a.value=text;a.setAttribute('readonly','');a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}document.body.removeChild(a);return ok;}
[].slice.call(root.querySelectorAll('.gp-copy')).forEach(function(b){b.hidden=false;b.addEventListener('click',function(){var t=b.getAttribute('data-copy');if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){done(b);},function(){if(fallback(t))done(b);});}else if(fallback(t)){done(b);}});});
var v=root.querySelector('.gp-video'),pb=root.querySelector('.gp-play');
if(v&&pb){v.removeAttribute('controls');pb.hidden=false;var hint=root.querySelector('.gp-hint');if(hint)hint.hidden=false;
function sync(){var playing=!v.paused;pb.setAttribute('aria-label',playing?'Pause the demo':'Play the demo');root.classList.toggle('gp-playing',playing);}
pb.addEventListener('click',function(){if(v.paused){var r=v.play();if(r&&r.catch)r.catch(function(){});}else{v.pause();}});
v.addEventListener('play',sync);v.addEventListener('pause',sync);sync();}
})();`;

export default function Page() {
  return (
    <div className="site-root gp" id="gp">
      <JsonLd data={[softwareApplication(), breadcrumbs([["Download Uoink", "/get"]])]} />
      <header className="gp-head">
        <Link href="/" className="gp-brand" aria-label="Uoink home">
          <FamilyWordmark cap={22} />
        </Link>
        <a className="gp-gh" href={GITHUB_URL}>
          <img src="/assets/brand-logos/github.svg" alt="" width="18" height="18" />
          GitHub
        </a>
      </header>

      <main className="gp-main">
        <h1 className="gp-title">Save it. Ask it.</h1>
        <p className="gp-line">
          Search your saved videos, podcasts and posts. Ask your AI for a quote and a link to the source.
        </p>
        <PhoneBlock />

        <figure className="gp-demo">
          <div className="gp-frame">
            <video
              className="gp-video"
              src="/media/hero/source-lesson.mp4"
              poster="/media/hero/source-lesson.jpg"
              width={640}
              height={360}
              controls
              muted
              loop
              playsInline
              preload="none"
              aria-label="Demo clip: a YouTube talk playing, the moment Uoink saves with its transcript"
            />
            <button type="button" className="gp-play" aria-label="Play the demo" hidden>
              <svg className="gp-play-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg>
              <svg className="gp-pause-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /></svg>
            </button>
          </div>
          <figcaption className="gp-saved">
            <span className="gp-pill" aria-hidden="true">
              <i className="gp-pill-dot" />
              <svg viewBox="0 0 100 100" width="10" height="13" focusable="false"><path d="M 0 0 L 32 0 L 32 60 L 68 60 L 68 0 L 100 0 L 100 80 Q 100 100 80 100 L 20 100 Q 0 100 0 80 Z" fill="currentColor" /><path d="M0 0H32V20H0ZM68 0H100V20H68Z" fill="#FFD23F" /></svg>
              Uoink
            </span>
            <span className="gp-saved-text">
              Saved with its transcript. <b>{verify.time}</b> “{verify.quote}”
            </span>
          </figcaption>
          <p className="gp-hint" hidden>Click to play</p>
        </figure>

        <section className="gp-install desktop-only" aria-label="Download Uoink">
          <div className="gp-tabs" role="tablist" aria-label="Choose your computer" hidden>
            <button type="button" role="tab" id="gp-tab-windows" data-os="windows" aria-controls="windows" aria-selected="true">
              <Mark html={WINDOWS_MARK} />Windows
            </button>
            <button type="button" role="tab" id="gp-tab-mac" data-os="mac" aria-controls="mac" aria-selected="false" tabIndex={-1}>
              <Mark html={MAC_MARK} />Mac
            </button>
          </div>

          {/* Native links preserve each /install fragment when the router would reuse the first one. */}
          <div className="gp-panel" id="windows" role="tabpanel" aria-labelledby="gp-tab-windows">
            <h2 className="gp-os"><Mark html={WINDOWS_MARK} />Windows</h2>
            <div className="gp-rows">
              <div className="gp-row">
                <span className="gp-label">Installer</span>
                <span className="gp-meta">{PRODUCT_STATUS.mac.windowsLabel} · <span className="gp-size">{INSTALLER_SIZE_NOTE}</span> · {VERSION}</span>
                <a className="btn primary gp-dl" href={WINDOWS_GET_URL}>
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  Download
                </a>
              </div>
              <p className="gp-links gp-note-links">
                <a href={VERSION_RELEASE_URL}>GitHub downloads and checksums</a>
                <a href="/install#windows-instructions">Step by step</a>
              </p>
            </div>
            <p className="gp-note">
              No admin rights needed. The installer is unsigned, so <a href="/install#windows-checksum">check its SHA-256</a> before you open it. Windows may say “Windows protected your PC”. If the check matched, click <b>More info</b>, then <b>Run anyway</b>. Stop if it didn’t match or Windows shows a different warning.
            </p>
          </div>

          <div className="gp-panel" id="mac" role="tabpanel" aria-labelledby="gp-tab-mac">
            <h2 className="gp-os"><Mark html={MAC_MARK} />Mac</h2>
            <div className="gp-rows">
              <div className="gp-row">
                <span className="gp-label">Disk image</span>
                <span className="gp-meta">{PRODUCT_STATUS.mac.aboutNote} · {VERSION}</span>
                <a className="btn primary gp-dl" href={MAC_DMG_GET_URL}>
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  Download
                </a>
              </div>
              <p className="gp-links gp-note-links">
                <a href={VERSION_RELEASE_URL}>GitHub downloads and checksums</a>
                <a href={MAC_MCPB_GET_URL}>Claude Desktop bundle</a>
                <a href="/install#mac-instructions">Step by step</a>
              </p>
              <details className="gp-brew">
                <summary>Install with Homebrew</summary>
                <p className="gp-meta">Homebrew updates separately and may install an older version. Use the disk image above for {VERSION}.</p>
                <Command command={BREW_COMMAND} label="Homebrew command" />
              </details>
            </div>
            <p className="gp-note">
              Apple Silicon only. The disk image is signed with a Developer ID and notarized by Apple. <a href="/install#mac-checksum">Check its SHA-256</a>.
            </p>
          </div>
        </section>

        <div className="gp-next desktop-only">
          {CHROME_STORE_URL ? (
            <p className="gp-next-line desktop-only" data-flag-chrome>
              <span>Requires the free desktop app. Use one copy. Skip this step if you already have the Chrome button.</span>
              <a className="btn ghost small" href={CHROME_STORE_URL}>Add to Chrome</a>
            </p>
          ) : (
            <p className="gp-next-line">
              <a href="/install#chrome-instructions">Set up the bundled extension in Chrome</a>
              <span>Use one copy at a time.</span>
            </p>
          )}
          {NPX_COMMAND ? (
            <p className="gp-next-line" data-flag-npx>
              <span>Install from your terminal:</span>
              <Command command={NPX_COMMAND} label="npx command" />
            </p>
          ) : null}
          <p className="gp-next-line">
            <span>Connect Claude Code</span>
            <Command command={CONNECT_COMMAND} label="connect command" />
          </p>
          <p className="gp-links">
            <Link href="/developers">Cursor, Codex and more</Link>
            <a href={GITHUB_URL}>GitHub</a>
            <a href="/install#extension">About the Chrome button</a>
          </p>
        </div>
        <p className="gp-live" aria-live="polite" />
      </main>

      <footer className="gp-foot">
        <p>
          Free and open source (MIT). No account, no Uoink cloud. <Link href="/">uoink.app</Link> · <Link href="/privacy">Privacy</Link>
        </p>
      </footer>
      <script dangerouslySetInnerHTML={{ __html: script }} />
    </div>
  );
}
