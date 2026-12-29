"use client";

import { ArrowUpRight, Play, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Dict } from "@/src/lib/i18n";
import styles from "./process-diagram.module.css";

export const TORO_DEMO_VIDEO_ID = "qQQoK-IuPGw";

const demos = ["app", "web"] as const;
type Demo = (typeof demos)[number];
const demoVideoIds: Record<Demo, string> = {
  app: "bBWvGp1m-vI",
  web: "W02IJgLcsIk",
};

export default function ProcessDemos({ copy }: { copy: Dict["landing"]["process"]["demos"] }) {
  const [selected, setSelected] = useState<Demo | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const title = selected ? copy[selected] : "";

  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);

  function closeDemo() {
    dialog.current?.close();
    setSelected(null);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <div className={styles.demoActions}>
        {demos.map((demo) => (
          <button key={demo} type="button" className="drift" aria-haspopup="dialog" onClick={(event) => {
            trigger.current = event.currentTarget;
            setSelected(demo);
          }}>
            <Play className={styles.demoPlay} size={13} aria-hidden="true" />
            <span>{copy[demo]}</span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className={styles.demoDialog}
        onCancel={(event) => {
          event.preventDefault();
          closeDemo();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDemo();
        }}
        onWheel={(event) => event.stopPropagation()}
      >
        <div>
          <header className={styles.demoHeader}>
            <h3 id={titleId} className="font-display">{title}</h3>
            <button type="button" aria-label={copy.close} onClick={closeDemo}>
              <X size={22} aria-hidden="true" />
            </button>
          </header>
          {selected && (
            <>
              <iframe
                className={styles.demoPlayer}
                src={`https://www.youtube-nocookie.com/embed/${demoVideoIds[selected]}?rel=0`}
                title={title}
                allow="encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
              <a className={`${styles.demoLink} drift`} href={`https://www.youtube.com/watch?v=${demoVideoIds[selected]}`}
                target="_blank" rel="noopener noreferrer">
                {copy.youtube}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
