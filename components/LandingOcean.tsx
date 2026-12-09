"use client";

import { useCallback, useEffect, useState, type ComponentType } from "react";
import { Moon, Sun } from "lucide-react";
import { useT } from "@/src/lib/i18n";
import styles from "./LandingOcean.module.css";

type Scene = ComponentType<{ onReady: (ready: boolean) => void; night: boolean }>;
type OceanState =
  | { mode: "loading"; Scene?: Scene }
  | { mode: "full"; Scene: Scene }
  | { mode: "fallback" };

export function useLandingOcean() {
  const [state, setState] = useState<OceanState>({ mode: "loading" });
  const onReady = useCallback((ready: boolean) => {
    setState((current) => {
      if (!ready) return { mode: "fallback" };
      if (current.mode !== "loading" || !current.Scene) return current;
      return { mode: "full", Scene: current.Scene };
    });
  }, []);

  useEffect(() => {
    let active = true;
    const startScene = () => {
      void import("./LandingOceanScene")
        .then(({ default: Scene }) => {
          if (!active) return;
          setState((current) => current.mode === "loading" ? { mode: "loading", Scene } : current);
        })
        .catch(() => {
          if (active) onReady(false);
        });
    };
    const idle = window.requestIdleCallback?.(startScene, { timeout: 1500 });
    const timer = idle == null ? window.setTimeout(startScene, 200) : undefined;

    return () => {
      active = false;
      if (idle != null) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, [onReady]);

  return { state, onReady };
}

export default function LandingOcean({ state, onReady }: {
  state: OceanState;
  onReady: (ready: boolean) => void;
}) {
  const { t } = useT();
  const [night, setNight] = useState(false);
  const Scene = state.mode === "fallback" ? undefined : state.Scene;
  return (
    <>
      <button
        type="button"
        className={styles.nightToggle}
        data-active={night}
        aria-label={night ? t.landing.controls.dayMode : t.landing.controls.nightMode}
        onClick={() => setNight((active) => !active)}
      >
        {night ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
        <span>{night ? t.landing.controls.dayMode : t.landing.controls.nightMode}</span>
      </button>
      <div aria-hidden="true" className={styles.backdrop} data-ocean-mode={state.mode} data-night={night}>
        {Scene && <Scene onReady={onReady} night={night} />}
        {state.mode !== "full" && (
          <>
            <div className={styles.fallbackSurface} />
            <div className={styles.fallbackNight} />
            <div className={styles.fallbackSky}>
              <span className={styles.fallbackSun} />
              <span className={styles.fallbackMoon} />
            </div>
          </>
        )}
      </div>
    </>
  );
}
