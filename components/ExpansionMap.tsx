import { geoNaturalEarth1, geoInterpolate } from "d3";
import type { GeoProjection } from "d3";

interface Port {
  id: string;
  coords: [number, number];
  label: string;
  anchor: "start" | "middle" | "end";
  dx: number;
  dy: number;
}

const HOME_PORT: Port = {
  id: "home",
  coords: [109.22, 13.78], // Quy Nhơn
  label: "Quy Nhơn",
  anchor: "end",
  dx: -14,
  dy: 23,
};

const DESTINATIONS: Port[] = [
  { id: "busan", coords: [129.07, 35.18], label: "Busan", anchor: "end", dx: -14, dy: -10 },
  { id: "tokyo", coords: [139.69, 35.68], label: "Tokyo", anchor: "start", dx: 14, dy: 6 },
  { id: "rotterdam", coords: [4.48, 51.92], label: "Rotterdam", anchor: "start", dx: 14, dy: -12 },
];

/* Dotted great-circle lane, dots flowing toward the destination. */
function RouteArc({
  from,
  to,
  projection,
}: {
  from: [number, number];
  to: [number, number];
  projection: GeoProjection;
}) {
  const interpolate = geoInterpolate(from, to);
  const parts: string[] = [];
  for (let i = 0; i <= 96; i++) {
    const pt = projection(interpolate(i / 96));
    if (!pt) continue;
    parts.push(`${i === 0 ? "M" : "L"}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`);
  }
  const d = parts.join("");

  return (
    <path
      d={d}
      fill="none"
      stroke="#92d5f2"
      strokeWidth={2.8}
      strokeDasharray="1 7"
      strokeLinecap="round"
      className="map-route-flow"
    />
  );
}

function PortNode({
  port,
  projection,
  home = false,
}: {
  port: Port;
  projection: GeoProjection;
  home?: boolean;
}) {
  const [x, y] = projection(port.coords) ?? [0, 0];

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      {home && (
        <circle
          r={9}
          fill="none"
          stroke="#ffc354"
          strokeWidth={1}
          className="map-port-ping"
          opacity={0.6}
        />
      )}
      <circle
        r={home ? 8 : 6}
        fill={home ? "#ffc354" : "#c1ebff"}
        stroke="#08101f"
        strokeWidth={1.5}
      />

      <text
        x={port.dx}
        y={port.dy}
        textAnchor={port.anchor}
        fontSize={20}
        fontWeight={650}
        fill={home ? "#ffc354" : "#f1f9ff"}
        stroke="#0a1526"
        strokeWidth={4}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {port.label}
      </text>
    </g>
  );
}

export default function ExpansionMap() {
  const projection = geoNaturalEarth1().fitExtent(
    [[8, 8], [992, 512]],
    { type: "Sphere" },
  );

  return (
    <svg viewBox="0 0 1000 520" aria-hidden="true">
      {DESTINATIONS.map((dest) => (
        <RouteArc
          key={dest.label}
          from={HOME_PORT.coords}
          to={dest.coords}
          projection={projection}
        />
      ))}

      {DESTINATIONS.map((dest) => (
        <PortNode
          key={dest.id}
          port={dest}
          projection={projection}
        />
      ))}
      <PortNode
        port={HOME_PORT}
        projection={projection}
        home
      />
    </svg>
  );
}
