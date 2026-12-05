import { geoNaturalEarth1, geoPath } from "d3";

interface Port {
  coords: [number, number];
  label: string;
  anchor: "start" | "end";
  offset: [number, number];
}

const HOME: Port = {
  coords: [109.22, 13.78], label: "Quy Nhơn", anchor: "end", offset: [-12, 23],
};

const DESTINATIONS: Port[] = [
  { coords: [4.48, 51.92], label: "Rotterdam", anchor: "end", offset: [-12, 6] },
  { coords: [129.07, 35.18], label: "Busan", anchor: "end", offset: [-10, -12] },
  { coords: [139.69, 35.68], label: "Tokyo", anchor: "start", offset: [12, 6] },
];

// The coastline artwork uses this Natural Earth projection at 1000 × 520.
const projection = geoNaturalEarth1().fitExtent([[8, 8], [992, 512]], { type: "Sphere" });
const path = geoPath(projection);
const frame = { x: 363, y: 48, width: 575, height: 246 };

function PortLabel({ port, home = false }: { port: Port; home?: boolean }) {
  const [x, y] = projection(port.coords) ?? [0, 0];
  const [dx, dy] = port.offset;
  const color = home ? "var(--color-gold)" : "#e4edf3";

  return (
    <g fill={color}>
      {home && <circle cx={x} cy={y} r={9} fill="none" stroke={color} strokeWidth={0.8} opacity={0.55} />}
      <circle cx={x} cy={y} r={home ? 4.5 : 3.5} />
      <text
        className="font-display"
        x={x + dx}
        y={y + dy}
        textAnchor={port.anchor}
        stroke="var(--color-deep)"
        strokeWidth={2.5}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {port.label}
      </text>
    </g>
  );
}

export default function ExpansionMap() {
  return (
    <svg
      viewBox={`${frame.x} ${frame.y} ${frame.width} ${frame.height}`}
      width={frame.width}
      height={frame.height}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="expansion-fade-sides">
          <stop stopColor="white" stopOpacity={0} />
          <stop offset="15%" stopColor="white" />
          <stop offset="88%" stopColor="white" />
          <stop offset="100%" stopColor="white" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="expansion-fade-vertical" x2="0" y2="1">
          <stop stopColor="white" stopOpacity={0} />
          <stop offset="22%" stopColor="white" />
          <stop offset="74%" stopColor="white" />
          <stop offset="100%" stopColor="white" stopOpacity={0} />
        </linearGradient>
        <mask id="expansion-sides" maskUnits="userSpaceOnUse" {...frame}>
          <rect {...frame} fill="url(#expansion-fade-sides)" />
        </mask>
        <mask id="expansion-vertical" maskUnits="userSpaceOnUse" {...frame}>
          <rect {...frame} fill="url(#expansion-fade-vertical)" />
        </mask>
      </defs>
      <g mask="url(#expansion-sides)">
        <image href="/maps/expansion-chart.svg" width={1000} height={520} mask="url(#expansion-vertical)" />
      </g>
      <g fill="none" stroke="#aabfce" strokeWidth={1.4} strokeDasharray="3 4" strokeLinecap="round">
        {DESTINATIONS.map((port) => (
          <path key={port.label} d={path({ type: "LineString", coordinates: [HOME.coords, port.coords] }) ?? undefined} />
        ))}
      </g>
      {DESTINATIONS.map((port) => <PortLabel key={port.label} port={port} />)}
      <PortLabel port={HOME} home />
    </svg>
  );
}
