import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import type Tracker from "@openreplay/tracker";

// Project keys are public browser identifiers, not administrator credentials.
const PROJECT_KEY = "CSOFzisSRSJeOyX1FgOs";
const INGEST_POINT = "https://openreplay.assessorly.com/ingest";
const PUBLIC_HOSTS = new Set([
  "nikkidodgephotography.com",
  "www.nikkidodgephotography.com",
]);

let tracker: Tracker | undefined;
let starting: Promise<void> | undefined;
let recordingWanted = false;

function updateRecording(publicPage: boolean) {
  recordingWanted =
    // Docker installs build dependencies with NODE_ENV=development; Vite's
    // build mode still identifies the production bundle correctly.
    import.meta.env.MODE === "production" &&
    PUBLIC_HOSTS.has(window.location.hostname) &&
    publicPage &&
    !(navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl;

  if (!recordingWanted) {
    tracker?.stop();
    return;
  }
  if (tracker?.isActive() || starting) return;

  starting = (async () => {
    const { default: OpenReplay, SanitizeLevel } = await import(
      "@openreplay/tracker"
    );
    if (!recordingWanted) return;

    tracker ??= new OpenReplay({
      projectKey: PROJECT_KEY,
      ingestPoint: INGEST_POINT,
      respectDoNotTrack: true,
      defaultInputMode: 2,
      obscureInputEmails: true,
      obscureInputNumbers: true,
      obscureInputDates: true,
      obscureTextEmails: true,
      consoleMethods: [],
      network: {
        disabled: true,
        sessionTokenHeader: false,
        failuresOnly: true,
        ignoreHeaders: true,
        capturePayload: false,
        captureInIframes: false,
      },
      captureResourceTimings: false,
      domSanitizer: (node) => {
        // Also protects admin DOM during client-side route transitions.
        if (/^\/admin(?:\/|$)/i.test(window.location.pathname)) {
          return SanitizeLevel.Hidden;
        }
        return node.matches("input, textarea, [contenteditable]")
          ? SanitizeLevel.Obscured
          : SanitizeLevel.Plain;
      },
    });
    await tracker.start();
    if (!recordingWanted) tracker.stop();
  })()
    // Recording failures must never prevent visitors from using the website.
    .catch(() => undefined)
    .finally(() => {
      starting = undefined;
    });
}

export default function SessionReplay() {
  const { pathname } = useLocation();
  const publicPage = !/^\/admin(?:\/|$)/i.test(pathname);

  useLayoutEffect(() => {
    updateRecording(publicPage);
  }, [publicPage]);

  return null;
}
