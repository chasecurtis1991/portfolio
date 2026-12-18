"use client";
import { motion } from "framer-motion";

// Isometric rooftop skyline that sits behind the portrait. Original line-art, no copied assets.
type Tower = { x: number; y: number; w: number; d: number; h: number; tone?: "signal" | "sky" };

// Towers are placed by screen column (u = x - y) and depth (v = x + y) so they frame the figure
// on both sides and leave the middle low.
const T = (u: number, v: number, w: number, d: number, h: number, tone?: Tower["tone"]): Tower => ({
  x: (u + v) / 2, y: (v - u) / 2, w, d, h, tone,
});

const TOWERS: Tower[] = [
  // back row
  T(-190, -190, 34, 34, 330),
  T(-120, -200, 30, 30, 260, "sky"),
  T(120, -200, 30, 34, 300),
  T(185, -185, 36, 32, 360, "sky"),
  T(0, -210, 40, 40, 200),
  // middle row
  T(-215, -120, 40, 36, 230),
  T(-150, -110, 36, 40, 170),
  T(150, -115, 40, 36, 210),
  T(215, -110, 34, 40, 150, "signal"),
  // front row
  T(-230, -40, 46, 40, 120),
  T(-165, -30, 40, 44, 80),
  T(160, -35, 44, 40, 110),
  T(225, -30, 40, 44, 70),
];

const OX = 200, OY = 520;
const iso = (x: number, y: number, z: number): [number, number] => [OX + (x - y) * 0.87, OY + (x + y) * 0.5 - z];
const pts = (p: [number, number][]) => p.map((q) => q.join(",")).join(" ");
const center = (t: Tower) => iso(t.x + t.w / 2, t.y + t.d / 2, t.h);

export function Skyline({ ready }: { ready: boolean }) {
  const order = [...TOWERS].sort((a, b) => a.x + a.y - (b.x + b.y));
  const hops = [TOWERS[10], TOWERS[5], TOWERS[0], TOWERS[1], TOWERS[2], TOWERS[3], TOWERS[7], TOWERS[8]].map(center);
  // arc between rooftops, like a jump
  const route =
    `M${hops[0].join(",")}` +
    hops.slice(1).map((p, i) => {
      const a = hops[i];
      const cx = (a[0] + p[0]) / 2, cy = Math.min(a[1], p[1]) - (Math.abs(p[0] - a[0]) > 150 ? 90 : 40);
      return ` Q${cx},${cy} ${p.join(",")}`;
    }).join("");

  return (
    <svg aria-hidden viewBox="0 0 400 533" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="sky-fade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.15" />
          <stop offset="0.35" stopColor="white" stopOpacity="1" />
        </linearGradient>
        <mask id="sky-mask"><rect width="400" height="533" fill="url(#sky-fade)" /></mask>
      </defs>
      <g mask="url(#sky-mask)">
        {order.map((t, i) => {
          const { x, y, w, d, h } = t;
          const top = [iso(x, y, h), iso(x + w, y, h), iso(x + w, y + d, h), iso(x, y + d, h)];
          const left = [iso(x, y + d, h), iso(x + w, y + d, h), iso(x + w, y + d, 0), iso(x, y + d, 0)];
          const right = [iso(x + w, y, h), iso(x + w, y + d, h), iso(x + w, y + d, 0), iso(x + w, y, 0)];
          const f = t.tone === "signal" ? ["#e04a4a", "#d42a2a", "#a91e1e"] : t.tone === "sky" ? ["#eef6fb", "#cfe3f1", "#a9cbe3"] : ["#ffffff", "#eef1f4", "#dde2e7"];
          // window lines on the lit face
          const rows = Math.floor(h / 22);
          return (
            <motion.g
              key={i}
              initial={{ opacity: 0, y: 80 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.3 + i * 0.05, duration: 1, ease: [0.16, 1, 0.3, 1] }}
            >
              <polygon points={pts(left)} fill={f[1]} stroke="rgba(20,23,26,0.10)" strokeWidth="0.6" />
              <polygon points={pts(right)} fill={f[2]} stroke="rgba(20,23,26,0.10)" strokeWidth="0.6" />
              {!t.tone &&
                Array.from({ length: rows }, (_, r) => {
                  const z = h - 14 - r * 22;
                  const a = iso(x + 4, y + d, z), b = iso(x + w - 4, y + d, z);
                  return <line key={r} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(20,23,26,0.07)" strokeWidth="0.8" />;
                })}
              <polygon points={pts(top)} fill={f[0]} stroke="rgba(20,23,26,0.12)" strokeWidth="0.6" />
            </motion.g>
          );
        })}
      </g>
      <motion.path
        id="skyline-route"
        d={route}
        fill="none"
        stroke="#d42a2a"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="6 5"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={ready ? { pathLength: 1, opacity: 0.9 } : {}}
        transition={{ delay: 1.2, duration: 2.2, ease: "easeInOut" }}
      />
      {hops.map((p, i) => (
        <motion.circle
          key={i}
          cx={p[0]}
          cy={p[1]}
          r="3"
          fill="#fff"
          stroke="#d42a2a"
          strokeWidth="1.5"
          initial={{ scale: 0 }}
          animate={ready ? { scale: 1 } : {}}
          transition={{ delay: 1.2 + i * 0.3, duration: 0.4 }}
        />
      ))}
      {ready && (
        <g>
          <rect x="-4" y="-4" width="8" height="8" fill="#d42a2a" transform="rotate(45)" />
          <animateMotion dur="6s" repeatCount="indefinite" begin="3.4s" rotate="0">
            <mpath href="#skyline-route" />
          </animateMotion>
        </g>
      )}
    </svg>
  );
}
