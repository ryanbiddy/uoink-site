"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// Owner opt-out: open any page once with ?va-disable=1 to stop counting this
// browser's visits (?va-disable=0 turns counting back on). Vercel's documented
// pattern: https://vercel.com/docs/analytics/redacting-sensitive-data
const OPT_OUT_KEY = "va-disable";

function applyOptOutFlag(search: string): void {
  try {
    const flag = new URLSearchParams(search).get(OPT_OUT_KEY);
    if (flag === "1") window.localStorage.setItem(OPT_OUT_KEY, "true");
    else if (flag === "0") window.localStorage.removeItem(OPT_OUT_KEY);
  } catch {
    // Storage can be blocked (private mode); then visits are counted as usual.
  }
}

function optedOut(): boolean {
  try {
    return window.localStorage.getItem(OPT_OUT_KEY) !== null;
  } catch {
    return false;
  }
}

function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  // Also honors the flag on client-side navigations, where the effect below does not rerun.
  // window.location is used because event.url may carry only the path.
  applyOptOutFlag(window.location.search);
  return optedOut() ? null : event;
}

export function VercelAnalytics() {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    applyOptOutFlag(window.location.search);
    // Static previews do not serve Vercel's hosting-specific insights endpoint.
    setEnabled(!["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname));
  }, []);

  return enabled ? <Analytics path={pathname} route={pathname} beforeSend={beforeSend} /> : null;
}
