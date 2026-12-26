"use client";

import { useEffect, useRef, useState } from "react";
import release from "../../content/release.json";
import { MAC_DMG_NAME, MAC_DMG_SIZE_NOTE } from "../content/product-status";
import { INSTALLER_SIZE_NOTE, VERSION_NUMBER } from "../content/pages";
import "./after-download.css";

// A download link starts the file and leaves the visitor on the same page, with
// nothing about the Windows warning or what to do once the app is open. This
// shows the next three steps the moment a Windows or Mac app download starts.
// It listens for clicks only: it never delays, changes or counts the download.

type Os = "windows" | "mac";
const PATHS: Record<string, Os> = { "/get/windows": "windows", "/get/mac": "mac" };

// Uoink 3.21.0 opens setup on the browser button. The next desktop release opens
// it on a box to paste a link. Turn this on in the pull request that puts that
// release in content/release.json.
const SETUP_STARTS_WITH_A_LINK = true;

function downloadFor(event: MouseEvent): Os | null {
  const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!anchor || event.defaultPrevented) return null;
  const url = new URL(anchor.href, window.location.href);
  return url.hostname === "uoink.app" ? PATHS[url.pathname] ?? null : null;
}

export function AfterDownload() {
  const [os, setOs] = useState<Os>("windows");
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const next = downloadFor(event);
      if (!next || document.documentElement.classList.contains("is-phone")) return;
      setOs(next);
      if (!dialog.current?.open) dialog.current?.showModal();
      // Start readers at the heading, not at the first link inside the steps.
      title.current?.focus();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const windows = os === "windows";
  return (
    <dialog
      ref={dialog}
      className="ad"
      aria-labelledby="ad-title"
      data-after-download={os}
      onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}
    >
      <div className="ad-body">
        <h2 id="ad-title" ref={title} tabIndex={-1}>Your download is starting</h2>
        <p className="ad-lede">{windows ? INSTALLER_SIZE_NOTE : MAC_DMG_SIZE_NOTE}, so it can take a few minutes. Then:</p>
        <ol>
          {windows ? (
            <>
              <li><strong>Open Uoink-Setup-{VERSION_NUMBER}.exe</strong> from your downloads.</li>
              <li>
                <strong>Get past the blue Windows box.</strong> It says “Windows protected your PC” because the
                installer isn’t code-signed.{" "}
                <a href="/install#windows-checksum">Check the file</a> first. If it matches, click <b>More info</b>, then <b>Run anyway</b>. If it doesn’t match, or Windows shows a different warning, stop.
              </li>
            </>
          ) : (
            <>
              <li><strong>Open {MAC_DMG_NAME}</strong> and drag Uoink to Applications.</li>
              <li><strong>Open Uoink</strong> from Applications and confirm that you downloaded it.</li>
            </>
          )}
          <li>
            <strong>{windows ? "Press Install, then paste a YouTube link." : "Paste a YouTube link."}</strong>{" "}
            {SETUP_STARTS_WITH_A_LINK
              ? "Uoink asks for one as soon as it opens."
              : <>Setup starts with a Chrome button, which is optional. Choose <b>Skip for now</b> until you see <b>Open dashboard</b>, and paste the link there.</>}
          </li>
        </ol>
        <p className="ad-foot">
          <button type="button" className="btn primary" onClick={() => dialog.current?.close()}>Got it</button>
          <a href={`https://github.com/ryanbiddy/uoink/releases/tag/v${release.version}`}>Download didn’t start?</a>
        </p>
      </div>
    </dialog>
  );
}
