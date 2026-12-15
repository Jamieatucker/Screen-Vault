"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isIosSafari(): boolean {
  if (typeof navigator === "undefined") {
    return false;
  }
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const safari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Chrome/.test(ua);
  return ios && safari;
}

function isStandaloneDisplay(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (isStandaloneDisplay()) {
      return;
    }
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    if (isIosSafari()) {
      setIosHint(true);
    }
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  if (dismissed || isStandaloneDisplay()) {
    return null;
  }
  if (!deferred && !iosHint) {
    return null;
  }

  return (
    <div
      className="mx-auto mb-4 max-w-5xl px-4"
      role="region"
      aria-label="Install Screen Vault"
    >
      <div className="flex flex-col gap-3 rounded-xl border border-lions-silver/40 bg-lions-panel px-4 py-3 sm:flex-row sm:items-center">
        <p className="flex-1 text-sm text-lions-silver">
          {deferred
            ? "Install Screen Vault for a home-screen app with offline shelves."
            : "On iPhone: tap Share, then Add to Home Screen."}
        </p>
        <div className="flex gap-2">
          {deferred ? (
            <button
              type="button"
              className="vault-press min-h-11 rounded-lg border border-transparent bg-lions-blue px-3 text-sm font-semibold text-[color:var(--theme-on-accent)]"
              onClick={() => {
                void deferred.prompt().then(() => {
                  setDeferred(null);
                  setDismissed(true);
                });
              }}
            >
              Install
            </button>
          ) : null}
          <button
            type="button"
            className="vault-press min-h-11 rounded-lg border border-lions-silver px-3 text-sm font-semibold text-lions-silver"
            onClick={() => setDismissed(true)}
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
