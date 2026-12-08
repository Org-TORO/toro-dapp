import { ArrowDown, Database, Factory, Fish, Monitor, Network, Package, PenLine, QrCode, Store, Truck } from "lucide-react";
import type { Dict } from "@/src/lib/i18n";
import styles from "./process-diagram.module.css";

type ProcessCopy = Dict["landing"]["process"];

const stops = [
  { id: "source", Icon: Fish },
  { id: "production", Icon: Factory },
  { id: "inbound", Icon: Truck },
  { id: "packaging", Icon: Package },
  { id: "outbound", Icon: Truck },
  { id: "distribution", Icon: Store },
] as const;

const routePath = "M50 18 C90 18 110 6 150 6 S210 18 250 18 S310 6 350 6 S410 18 450 18 S510 6 550 6";
const signingRoles = ["entry", "inspection", "manager"] as const;

export default function ProcessDiagram({ copy, inView }: { copy: ProcessCopy; inView: boolean }) {
  return (
    <figure className={styles.diagram} data-in-view={inView}>
      <figcaption className="sr-only">{copy.description}</figcaption>
      <div className={styles.route}>
        <svg aria-hidden="true" className={styles.routeLine} viewBox="0 0 600 24" preserveAspectRatio="none">
          <path d={routePath} />
          <path className={styles.routeLight} pathLength="100" d={routePath} />
        </svg>
        <ol role="list" className={styles.stops}>
          {stops.map(({ id, Icon }, index) => (
            <li key={id} className={styles.stop} data-stage={id}>
              <span aria-hidden="true" className={`${styles.number} font-mono-data`}>0{index + 1}</span>
              <span className={styles.medallion}><Icon aria-hidden="true" /></span>
              <h3 className={styles.stopName}>{copy.stages[id]}</h3>
              {id === "distribution" ? (
                <div className={`${styles.stopAction} ${styles.qrAction}`}>
                  <span><QrCode aria-hidden="true" size={16} />{copy.qr}</span>
                </div>
              ) : (
                <div className={styles.stopAction}>
                  <span className={styles.dots} aria-hidden="true">
                    {signingRoles.map((role) => <i key={role} data-role={role} />)}
                  </span>
                  <span><strong className="text-cyan-300">{copy.staff}</strong> {copy.log}</span>
                </div>
              )}
              <span className={styles.branch} aria-hidden="true" />
            </li>
          ))}
        </ol>
      </div>
      <div className={styles.records}>
        <div className={`${styles.record} ${styles.graph}`}>
          <Network aria-hidden="true" size={20} />
          <span>{copy.graph}</span>
        </div>
        <ArrowDown aria-hidden="true" className={styles.flowArrow} size={16} />
        <div className={`${styles.record} ${styles.database}`}>
          <Database aria-hidden="true" size={20} />
          <span>{copy.database}</span>
        </div>
      </div>
      <div className={styles.outcomes}>
        <div className={styles.monitoring}>
          <span className={styles.outcomeIcon}><Monitor aria-hidden="true" size={22} /></span>
          <div>
            <h3>{copy.monitoring}</h3>
            <p className={styles.admin}><i aria-hidden="true" />{copy.admin}</p>
            <p>{copy.risk}</p>
          </div>
        </div>
        <div className={styles.signature}>
          <span className={styles.outcomeIcon}><PenLine aria-hidden="true" size={22} /></span>
          <div>
            <h3>{copy.signing}</h3>
            <ul className={styles.roles} role="list">
              {signingRoles.map((role) => (
                <li key={role}><i aria-hidden="true" data-role={role} />{copy.roles[role]}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </figure>
  );
}
