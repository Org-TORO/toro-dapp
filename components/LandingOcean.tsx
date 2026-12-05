"use client";

import { useCallback, useEffect, useState, type ComponentType } from "react";
import { useT } from "@/src/lib/i18n";
import styles from "./LandingOcean.module.css";

const SCENE_TIMEOUT_MS = 5000;

type Scene = ComponentType<{ onReady: (ready: boolean) => void }>;
type OceanState =
  | { mode: "loading"; Scene?: Scene }
  | { mode: "full"; Scene: Scene }
  | { mode: "lite" };

type DeviceHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string; downlink?: number; rtt?: number };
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
    const slowNetwork = connection?.saveData ||
      ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "") ||
      (connection?.downlink != null && connection.downlink <= 1.5) ||
      (connection?.rtt != null && connection.rtt >= 600);
    const lowPower = (deviceMemory != null && deviceMemory <= 4) ||
      (hardwareConcurrency > 0 && hardwareConcurrency <= 4);

    if (motion.matches || slowNetwork || lowPower) {
      onReady(false);
      return;
    }

    let active = true;
    const onMotionChange = () => {
      if (motion.matches) onReady(false);
    };
    motion.addEventListener("change", onMotionChange);
    void import("./LandingOceanScene")
      .then(({ default: Scene }) => {
        if (!active) return;
        setState((current) => current.mode === "loading" ? { mode: "loading", Scene } : current);
      })
      .catch(() => {
        if (active) onReady(false);
      });
    return () => {
      active = false;
      motion.removeEventListener("change", onMotionChange);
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

export function OceanLoadingScreen() {
  const { t } = useT();
  return (
    <>
      <div className={styles.loadingScreen} role="status">
        <span className="sr-only">{t.landing.controls.loadingOcean}</span>
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet="/landing-loader-still.png" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/landing-loader.gif" alt="" width={64} height={64} />
        </picture>
      </div>
      <noscript dangerouslySetInnerHTML={{
        __html: `<style>.${styles.loadingScreen}{display:none}</style>`,
      }} />
    </>
  );
}

export default function LandingOcean({ state, onReady }: {
  state: OceanState;
  onReady: (ready: boolean) => void;
}) {
  const Scene = state.mode === "lite" ? undefined : state.Scene;
  return (
    <div aria-hidden="true" className={styles.backdrop} data-ocean-mode={state.mode}>
      {Scene && <Scene onReady={onReady} />}
      {state.mode === "lite" && <div className={styles.liteSurface} />}
    </div>
  );
}
