import { ArrowDown, Database, FileCheck, Monitor, Network, QrCode } from "lucide-react";
import type { CSSProperties } from "react";
import type { Dict } from "@/src/lib/i18n";
import styles from "./process-diagram.module.css";

type ProcessCopy = Dict["landing"]["process"];

const stationMarks = {
  fish: "M1 13c3-3.8 7.8-5.7 13-5.7L19 3l-.2 4.6c3 .4 5.3 1.4 7.2 3L32 7l-1.4 6 1.4 6-6-3.6c-3.6 2.6-9.9 3.5-14.6 2.8L7 21l1.1-3.8C5.1 16.3 2.8 15 1 13ZM8 11.2a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z",
  factory: "M3 21V11l7-4v4l7-4v4l5-2 1-6h4l2 18H3Zm5-6v2.5h3V15H8Zm6.5 0v2.5h3V15h-3Zm6.5 0v2.5h3V15h-3Z",
  truck: "M2 5h18v11h2V8h5l4 5v5h-3.2a3 3 0 0 1-5.8 0H11a3 3 0 0 1-5.8 0H2V5Zm22 5v3h4l-2.4-3H24ZM8.1 17a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Zm16.8 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z",
  can: "M5 6c0-2.2 4.9-4 11-4s11 1.8 11 4v12c0 2.2-4.9 4-11 4S5 20.2 5 18V6Zm2 0c0 .8 3.3 2.2 9 2.2S25 6.8 25 6s-3.3-2.2-9-2.2S7 5.2 7 6Zm0 5v5.5c2.1 1.3 5.6 2.1 9 2.1s6.9-.8 9-2.1V11c-2.2 1-5.6 1.5-9 1.5S9.2 12 7 11Z",
  shop: "M5 4h22l3 6H2l3-6ZM4 12h24v9H4v-9Zm3 2v4h8v-4H7Zm12 0v7h6v-7h-6Z",
};

const stops = [
  { id: "source", mark: "fish" },
  { id: "production", mark: "factory" },
  { id: "inbound", mark: "truck" },
  { id: "packaging", mark: "can" },
  { id: "outbound", mark: "truck" },
  { id: "distribution", mark: "shop" },
] as const;

function StationMark({ mark }: { mark: keyof typeof stationMarks }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 24" width="30" height="23">
      <path fill="currentColor" fillRule="evenodd" d={stationMarks[mark]} />
    </svg>
  );
}

const signingRoles = ["entry", "inspection", "manager"] as const;

export default function ProcessDiagram({ copy, inView }: { copy: ProcessCopy; inView: boolean }) {
  return (
    <figure className={styles.diagram} data-in-view={inView}>
      <figcaption className="sr-only">{copy.description}</figcaption>
      <div className={styles.route}>
        <div className={styles.routeLine} aria-hidden="true"><span /></div>
        <ol role="list" className={styles.stops}>
          {stops.map(({ id, mark }, index) => (
            <li key={id} className={styles.stop} data-stage={id}
              style={{ "--stage-index": index } as CSSProperties}>
              <span aria-hidden="true" className={`${styles.number} font-mono-data`}>0{index + 1}</span>
              <span className={styles.stageMark}><StationMark mark={mark} /></span>
              <div className={styles.stopDetails}>
                <h3>{copy.stages[id]}</h3>
                {id === "distribution" ? (
                  <p className={styles.qrAction}>
                    <QrCode aria-hidden="true" size={16} strokeWidth={1.5} />{copy.qr}
                  </p>
                ) : (
                  <p>{copy.log}</p>
                )}
              </div>
              <span className={styles.branch} aria-hidden="true" />
            </li>
          ))}
        </ol>
      </div>
      <div className={styles.records}>
        <div className={`${styles.record} ${styles.graph}`}>
          <Network aria-hidden="true" size={16} strokeWidth={1.5} />
          <span>{copy.graph}</span>
        </div>
        <ArrowDown aria-hidden="true" className={styles.flowArrow} size={16} strokeWidth={1.5} />
        <div className={`${styles.record} ${styles.database}`}>
          <Database aria-hidden="true" size={16} strokeWidth={1.5} />
          <span>{copy.database}</span>
        </div>
      </div>
      <div className={styles.outcomes}>
        <div className={styles.monitoring}>
          <Monitor aria-hidden="true" size={16} strokeWidth={1.5} />
          <div>
            <h3>{copy.monitoring}</h3>
            <p>{copy.admin}</p>
            <p>{copy.risk}</p>
          </div>
        </div>
        <div>
          <FileCheck aria-hidden="true" size={16} strokeWidth={1.5} />
          <div>
            <h3>{copy.signing}</h3>
            <ul className={styles.roles} role="list">
              {signingRoles.map((role) => (
                <li key={role}>{copy.roles[role]}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </figure>
  );
}
