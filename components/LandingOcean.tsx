"use client";

import { useCallback, useEffect, useState, type ComponentType } from "react";
import { Moon, Sun } from "lucide-react";
import { useT } from "@/src/lib/i18n";
import styles from "./LandingOcean.module.css";

const SCENE_TIMEOUT_MS = 5000;

type Scene = ComponentType<{ onReady: (ready: boolean) => void; night: boolean }>;
type OceanState =
  | { mode: "loading"; Scene?: Scene }
  | { mode: "full"; Scene: Scene }
  | { mode: "lite" };

type DeviceHints = Navigator & {
  deviceMemory?: number;
  connection?: EventTarget & { saveData?: boolean; effectiveType?: string; downlink?: number; rtt?: number };
};

export function useLandingOcean() {
  const [state, setState] = useState<OceanState>({ mode: "loading" });
  const onReady = useCallback((ready: boolean) => {
    setState((current) => {
      if (!ready) return { mode: "lite" };
      if (current.mode !== "loading" || !current.Scene) return current;
      return { mode: "full", Scene: current.Scene };
    });
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const { connection, deviceMemory, hardwareConcurrency } = navigator as DeviceHints;
    const limited = () => motion.matches || connection?.saveData ||
      ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "") ||
      (connection?.downlink != null && connection.downlink <= 1.5) ||
      (connection?.rtt != null && connection.rtt >= 600) ||
      (deviceMemory != null && deviceMemory <= 4) ||
      (hardwareConcurrency > 0 && hardwareConcurrency <= 4);

    if (limited()) {
      onReady(false);
      return;
    }

    let active = true;
    const onPreferenceChange = () => {
      if (limited()) onReady(false);
    };
    motion.addEventListener("change", onPreferenceChange);
    connection?.addEventListener?.("change", onPreferenceChange);

    const startScene = () => {
      if (limited()) return onReady(false);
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
      motion.removeEventListener("change", onPreferenceChange);
      connection?.removeEventListener?.("change", onPreferenceChange);
    };
  }, [onReady]);

  const loading = state.mode === "loading";
  useEffect(() => {
    if (!loading) return;
    const timeout = window.setTimeout(() => {
      setState((current) => current.mode === "loading" ? { mode: "lite" } : current);
    }, SCENE_TIMEOUT_MS);
    return () => window.clearTimeout(timeout);
  }, [loading]);

  return { state, onReady };
}

export default function LandingOcean({ state, onReady }: {
  state: OceanState;
  onReady: (ready: boolean) => void;
}) {
  const { t } = useT();
  const [night, setNight] = useState(false);
  const Scene = state.mode === "lite" ? undefined : state.Scene;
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
            <div className={styles.liteSurface} />
            <div className={styles.liteNight} />
            <div className={styles.liteSky}>
              <span className={styles.liteSun} />
              <span className={styles.liteMoon} />
            </div>
          </>
        )}
      </div>
    </>
  );
}
