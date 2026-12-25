import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const ROAD_PATH =
  "M 0 180 C 250 70, 500 290, 750 180 C 1000 70, 1150 290, 1200 180";
const FLAG_PERCENTAGES = [0.17, 0.5, 0.83];
const FLAG_COLORS = ["#1E88E5", "#16A34A", "#D97706"];

interface Pt {
  x: number;
  y: number;
  angle: number;
  flagX: number;
  flagY: number;
  topY: number;
}

export const RoadUnitsSection: React.FC<{
  units: {
    id: number;
    title: string;
    subtitle: string;
    description: string;
    coverImage: string | null;
  }[];
}> = ({ units }) => {
  const roadPathRef = useRef<SVGPathElement>(null);
  const [points, setPoints] = useState<Pt[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const activeUnit = units?.[activeIdx];

  useEffect(() => {
    if (!roadPathRef.current || !units?.length) return;
    const path = roadPathRef.current;
    const len = path.getTotalLength();
    const pts = FLAG_PERCENTAGES.map((p) => {
      const dist = len * p;
      const pt = path.getPointAtLength(dist);
      const before = path.getPointAtLength(Math.max(0, dist - 3));
      const after = path.getPointAtLength(Math.min(len, dist + 3));
      const angle =
        (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI;
      const rad = (angle * Math.PI) / 180;
      // Bendera di ATAS jalan (tegak lurus)
      const flagX = pt.x - Math.sin(rad) * 58;
      const flagY = pt.y - Math.cos(rad) * 58;
      return { x: pt.x, y: pt.y, angle, flagX, flagY, topY: flagY - 52 };
    });
    setPoints(pts);
  }, [units]);

  const carPos = points[activeIdx];
  const anchor = points[activeIdx];

  // Kalkulasi posisi bubble (dalam %)
  const bubbleLeft = anchor ? (anchor.flagX / 1200) * 100 : 50;
  const bubbleTop = anchor ? Math.min(82, Math.max(12, (anchor.topY / 360) * 100)) : 50;

  // Tentukan sisi: bendera kiri → bubble kanan, bendera kanan → bubble kiri
  const side = anchor
    ? anchor.flagX < 400
      ? "right"
      : anchor.flagX > 800
        ? "left"
        : "top"
    : "right";

  return (
    <section className="bg-white py-24 sm:py-32">
      <div className="max-w-6xl mx-auto px-6 sm:px-10 mb-10">
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F2342] text-balance">
          Jalur Pembelajaran Bertahap
        </h2>
        <p className="mt-4 text-base sm:text-lg text-[#475569] leading-relaxed max-w-2xl">
          Klik bendera untuk melihat detail setiap unit.
        </p>
      </div>

      {/* CONTAINER RELATIVE — ini yang penting */}
      <div className="relative w-full max-w-[1440px] mx-auto overflow-hidden" style={{ aspectRatio: "1200 / 360" }}>
        {/* SVG JALAN */}
        <svg
          viewBox="0 0 1200 360"
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 w-full h-full"
        >
          {/* Bayangan jalan */}
          <path
            d={ROAD_PATH}
            stroke="rgba(0,0,0,0.08)"
            strokeWidth="88"
            fill="none"
            strokeLinecap="round"
            transform="translate(0,6)"
          />
          {/* Aspal */}
          <path
            ref={roadPathRef}
            d={ROAD_PATH}
            stroke="#4b5563"
            strokeWidth="80"
            fill="none"
            strokeLinecap="round"
          />
          {/* Tekstur */}
          <path
            d={ROAD_PATH}
            stroke="#374151"
            strokeWidth="80"
            fill="none"
            strokeLinecap="round"
            opacity="0.3"
            strokeDasharray="2 4"
          />
          {/* Garis tepi */}
          <path
            d={ROAD_PATH}
            stroke="white"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
            opacity="0.9"
          />
          {/* Marka kuning */}
          <path
            d={ROAD_PATH}
            stroke="#facc15"
            strokeWidth="5"
            strokeDasharray="28 18"
            fill="none"
            strokeLinecap="round"
          />

          {/* BENDERAS */}
          {points.map((pt, i) => {
            const isActive = activeIdx === i;
            const s = isActive ? 1.18 : 1;
            return (
              <g
                key={i}
                onClick={() => setActiveIdx(i)}
                className="cursor-pointer"
                opacity={isActive ? 1 : 0.5}
                style={{ transition: "opacity .3s" }}
                transform={`translate(${pt.x},${pt.y}) scale(${s}) translate(${-pt.x},${-pt.y})`}
              >
                {isActive && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="34"
                    fill="none"
                    stroke={FLAG_COLORS[i]}
                    strokeWidth="3"
                    opacity="0.35"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 22 : 16}
                  fill={FLAG_COLORS[i]}
                  stroke="white"
                  strokeWidth="4"
                  style={{ transition: "all .3s" }}
                />
                <text
                  x={pt.x}
                  y={pt.y + 7}
                  textAnchor="middle"
                  fill="white"
                  fontSize="18"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {i + 1}
                </text>
                <rect
                  x={pt.flagX - 3}
                  y={pt.topY}
                  width="6"
                  height="70"
                  fill="#6b7280"
                  rx="2"
                />
                <circle cx={pt.flagX} cy={pt.topY - 2} r="5" fill="#facc15" />
                <path
                  d={`M ${pt.flagX + 3} ${pt.topY + 4}
                      C ${pt.flagX + 25} ${pt.topY - 3}, ${pt.flagX + 45} ${pt.topY + 7}, ${pt.flagX + 60} ${pt.topY + 4}
                      L ${pt.flagX + 58} ${pt.topY + 27}
                      C ${pt.flagX + 42} ${pt.topY + 30}, ${pt.flagX + 22} ${pt.topY + 22}, ${pt.flagX + 3} ${pt.topY + 27} Z`}
                  fill={FLAG_COLORS[i]}
                  stroke="rgba(0,0,0,0.15)"
                  strokeWidth="1"
                />
                <path
                  d={`M ${pt.flagX + 20} ${pt.topY + 4} Q ${pt.flagX + 22} ${pt.topY + 16} ${pt.flagX + 20} ${pt.topY + 26}`}
                  stroke="rgba(0,0,0,0.2)"
                  strokeWidth="1"
                  fill="none"
                />
                <text
                  x={pt.flagX + 30}
                  y={pt.topY + 20}
                  textAnchor="middle"
                  fill="white"
                  fontSize="16"
                  fontWeight="bold"
                >
                  {i + 1}
                </text>
              </g>
            );
          })}

          {/* MOBIL */}
          {carPos && (
          <g
            transform={`translate(${carPos.x},${carPos.y}) rotate(${carPos.angle})`}
            style={{ transition: "all .8s cubic-bezier(.22,1,.36,1)" }}
          >
            <ellipse cx="0" cy="18" rx="38" ry="6" fill="rgba(0,0,0,0.15)" />
            <rect x="-40" y="-10" width="80" height="22" rx="6" fill="#ef4444" />
            <rect x="35" y="-6" width="8" height="14" rx="2" fill="#991b1b" />
            <rect x="-43" y="-6" width="8" height="14" rx="2" fill="#991b1b" />
            <path d="M -22 -10 L -14 -26 L 18 -26 L 26 -10 Z" fill="#dc2626" />
            <path
              d="M 2 -24 L 16 -24 L 22 -12 L 2 -12 Z"
              fill="#bfdbfe"
              stroke="#1e3a8a"
              strokeWidth="1"
            />
            <path
              d="M -12 -24 L 0 -24 L 0 -12 L -18 -12 Z"
              fill="#bfdbfe"
              stroke="#1e3a8a"
              strokeWidth="1"
            />
            <circle cx="38" cy="0" r="3" fill="#fde047" />
            <circle cx="-38" cy="0" r="3" fill="#fca5a5" />
            <circle cx="-22" cy="14" r="9" fill="#1f2937" />
            <circle cx="-22" cy="14" r="4" fill="#9ca3af" />
            <circle cx="22" cy="14" r="9" fill="#1f2937" />
            <circle cx="22" cy="14" r="4" fill="#9ca3af" />
          </g>
          )}
        </svg>

        {/* BUBBLE DETAIL — sekarang pasti muncul */}
        {activeUnit && anchor && (
          <div
            className="absolute z-20"
            style={{
              left: `${bubbleLeft}%`,
              top: `${bubbleTop}%`,
              transform:
                side === "right"
                  ? "translate(28px, -50%)"
                  : side === "left"
                    ? "translate(calc(-100% - 28px), -50%)"
                    : "translate(-50%, calc(-100% - 18px))",
            }}
          >
            <div
              key={activeUnit.id}
              className="animate-pop"
              style={{
                transformOrigin:
                  side === "right"
                    ? "left center"
                    : side === "left"
                      ? "right center"
                      : "bottom center",
              }}
            >
              <div
                className="bg-white rounded-2xl border border-[#e5e5e5] shadow-xl p-5 sm:p-6"
                style={{ width: "min(340px, 80vw)" }}
              >
                <p
                  className="text-[10px] font-bold tracking-[0.3em] uppercase mb-1"
                  style={{ color: FLAG_COLORS[activeIdx] }}
                >
                  Unit {activeIdx + 1}
                </p>
                <h3 className="font-display text-lg font-extrabold text-[#0F2342] leading-tight">
                  {activeUnit.title}
                </h3>
                <p
                  className="text-xs font-bold mt-1"
                  style={{ color: FLAG_COLORS[activeIdx] }}
                >
                  {activeUnit.subtitle}
                </p>
                <p className="text-sm text-[#475569] leading-relaxed mt-3">
                  {activeUnit.description}
                </p>
                <Link
                  to="/register"
                  className="mt-4 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display font-extrabold text-xs shadow-[0_3px_0_#15803D] active:translate-y-0.5 active:shadow-none transition-all"
                >
                  <span>Mulai Unit Ini</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};