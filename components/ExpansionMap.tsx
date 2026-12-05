import { geoNaturalEarth1 } from "d3";

type Coordinate = [number, number];

interface Port {
  coords: Coordinate;
  name: string;
  labelOffset: Coordinate;
  anchor: "start" | "end";
}

const HOME: Port = {
  coords: [109.22, 13.78], name: "Quy Nhơn", labelOffset: [16, 21], anchor: "start",
};

const DESTINATIONS: Port[] = [
  { coords: [129.07, 35.18], name: "Busan", labelOffset: [-13, -12], anchor: "end" },
  { coords: [139.69, 35.68], name: "Tokyo", labelOffset: [15, 6], anchor: "start" },
  { coords: [4.48, 51.92], name: "Rotterdam", labelOffset: [-14, 5], anchor: "end" },
];

// Use the base artwork's projection before cropping to the pilot markets.
const projection = geoNaturalEarth1().fitExtent([[8, 8], [992, 512]], { type: "Sphere" });

function PortNode({ port, home = false }: { port: Port; home?: boolean }) {
  const [x, y] = projection(port.coords) ?? [0, 0];
  const [dx, dy] = port.labelOffset;

  return (
    <g transform={`translate(${x} ${y})`}>
      {home && <circle r={12} fill="none" stroke="var(--color-gold)" opacity={0.6} />}
      <circle
        r={home ? 7 : 5.5}
        fill={home ? "var(--color-gold)" : "currentColor"}
        stroke="var(--color-deep)"
        strokeWidth={2}
      />
      <text
        x={dx}
        y={dy}
        textAnchor={port.anchor}
        fontWeight={550}
        fill={home ? "var(--color-gold)" : "white"}
        stroke="var(--color-deep)"
        strokeWidth={5}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {port.name}
      </text>
    </g>
  );
}

export default function ExpansionMap() {
  const [homeX, homeY] = projection(HOME.coords) ?? [0, 0];

  return (
    <svg viewBox="335 39 620 265" width={620} height={265} aria-hidden="true">
      <defs>
        <radialGradient id="expansion-map-fade">
          <stop offset="65%" stopColor="white" />
          <stop offset="100%" stopColor="white" stopOpacity={0} />
        </radialGradient>
        <mask id="expansion-map-land">
          <rect x={335} y={39} width={620} height={265} fill="url(#expansion-map-fade)" />
        </mask>
      </defs>
      <image href="/maps/expansion-chart.svg" width={1000} height={520} mask="url(#expansion-map-land)" />
      <g fill="none" stroke="var(--color-gold)" strokeWidth={2.8} strokeDasharray="5 6" strokeLinecap="round" opacity={0.9}>
        {DESTINATIONS.map((port) => {
          const [x, y] = projection(port.coords) ?? [0, 0];
          const centerX = (homeX + x) / 2;
          const crestY = Math.min(homeY, y) - Math.abs(x - homeX) * 0.27;
          // Draw a direct connection between markets, without implying a shipping itinerary.
          return <path key={port.name} d={`M${homeX},${homeY} Q${centerX},${crestY} ${x},${y}`} />;
        })}
      </g>
      {DESTINATIONS.map((port) => <PortNode key={port.name} port={port} />)}
      <PortNode port={HOME} home />
    </svg>
  );
}
