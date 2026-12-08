"use client";

import { useEffect, useState } from "react";

type SplashPhase = "showing" | "hiding" | "done";

export default function StartupSplash({ logoSrc }: { logoSrc: string }) {
  const [phase, setPhase] = useState<SplashPhase>("showing");

  useEffect(() => {
    let hideTimer: number | undefined;
    let unmountTimer: number | undefined;
    let finished = false;

    const startHide = () => {
      if (finished) return;
      finished = true;
      setPhase("hiding");
      unmountTimer = window.setTimeout(() => {
        setPhase("done");
      }, 320);
    };

    hideTimer = window.setTimeout(startHide, 450);
    const hardFailsafe = window.setTimeout(startHide, 1500);

    return () => {
      if (hideTimer !== undefined) window.clearTimeout(hideTimer);
      if (unmountTimer !== undefined) window.clearTimeout(unmountTimer);
      window.clearTimeout(hardFailsafe);
    };
  }, []);

  if (phase === "done") {
    return null;
  }

  return (
    <div
      className={`app-startup-splash ${
        phase === "hiding" ? "app-startup-splash--hidden" : ""
      }`}
      aria-hidden="true"
    >
      <img
        src={logoSrc}
        alt="Muhammad Sa‘adi Valanchery app logo"
        className="app-startup-splash__logo"
        fetchPriority="high"
      />
    </div>
  );
}
