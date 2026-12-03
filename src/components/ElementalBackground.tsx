import { ELEMENT_THEMES } from "@/constants/themes";
import { BaseGem } from "@/types/game";

/** 소환진 꼭짓점 순서: 바람(위) → 물 → 대지 → 불 → 공허, 시계 방향 */
const SIGIL_ORDER: BaseGem[] = ["white", "blue", "red", "green", "black"];
const CENTER = 500;
const NODE_RADIUS = 330;

const nodes = SIGIL_ORDER.map((color, i) => {
  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / SIGIL_ORDER.length;
  return {
    color,
    x: CENTER + NODE_RADIUS * Math.cos(angle),
    y: CENTER + NODE_RADIUS * Math.sin(angle),
  };
});

/** 별 모양(펜타그램) 경로: 한 칸씩 건너뛰며 연결 */
const pentagram = [0, 2, 4, 1, 3, 0]
  .map((idx, i) => `${i === 0 ? "M" : "L"}${nodes[idx].x.toFixed(1)} ${nodes[idx].y.toFixed(1)}`)
  .join(" ");

/** 화면 가장자리의 원소 오라 위치 */
const AURAS: { color: BaseGem; className: string }[] = [
  { color: "white", className: "left-1/2 -top-[30vh] -translate-x-1/2" },
  { color: "blue", className: "-right-[25vw] top-[5vh]" },
  { color: "red", className: "-right-[20vw] -bottom-[30vh]" },
  { color: "green", className: "-left-[20vw] -bottom-[30vh]" },
  { color: "black", className: "-left-[25vw] top-[5vh]" },
];

/** 떠오르는 원소 입자: 렌더마다 같은 값이 되도록 고정 */
const MOTES = [
  { left: "8%", color: "red", delay: "0s", duration: "14s", size: 4 },
  { left: "17%", color: "green", delay: "5s", duration: "18s", size: 3 },
  { left: "29%", color: "white", delay: "2s", duration: "16s", size: 3 },
  { left: "44%", color: "blue", delay: "8s", duration: "20s", size: 4 },
  { left: "58%", color: "black", delay: "3s", duration: "17s", size: 3 },
  { left: "71%", color: "red", delay: "10s", duration: "15s", size: 3 },
  { left: "83%", color: "blue", delay: "1s", duration: "19s", size: 4 },
  { left: "93%", color: "green", delay: "7s", duration: "16s", size: 3 },
] as const;

export default function ElementalBackground() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden bg-abyss">
      {/* 원소 오라 */}
      {AURAS.map(({ color, className }, i) => (
        <div
          key={color}
          className={`aura absolute h-[70vh] w-[60vw] rounded-full blur-3xl ${className}`}
          style={{
            background: `radial-gradient(closest-side, ${ELEMENT_THEMES[color].aura}40, transparent)`,
            animationDelay: `${i * -1.8}s`,
          }}
        />
      ))}

      {/* 중앙 소환진 */}
      <svg
        viewBox="0 0 1000 1000"
        className="absolute left-1/2 top-1/2 h-[135vmax] w-[135vmax] max-h-[1700px] max-w-[1700px] -translate-x-1/2 -translate-y-1/2 opacity-[0.3]"
      >
        <g className="sigil-outer" stroke="#e9b95c" fill="none">
          <circle cx={CENTER} cy={CENTER} r="460" strokeWidth="1.5" />
          <circle cx={CENTER} cy={CENTER} r="440" strokeWidth="0.75" strokeDasharray="2 10" />
          {Array.from({ length: 60 }, (_, i) => (
            <line
              key={i}
              x1={CENTER}
              y1={CENTER - 460}
              x2={CENTER}
              y2={CENTER - (i % 5 === 0 ? 425 : 445)}
              strokeWidth={i % 5 === 0 ? 2 : 1}
              transform={`rotate(${i * 6} ${CENTER} ${CENTER})`}
            />
          ))}
        </g>

        <g className="sigil-inner">
          <circle cx={CENTER} cy={CENTER} r={NODE_RADIUS} stroke="#a59ccf" strokeWidth="1" fill="none" />
          <path d={pentagram} stroke="#e9b95c" strokeWidth="1.25" fill="none" strokeLinejoin="round" />
          <circle cx={CENTER} cy={CENTER} r="120" stroke="#a59ccf" strokeWidth="0.75" fill="none" strokeDasharray="4 6" />
          {nodes.map(({ color, x, y }) => (
            <g key={color}>
              <circle cx={x} cy={y} r="58" fill="#110d22" stroke={ELEMENT_THEMES[color].aura} strokeWidth="3" />
              <circle cx={x} cy={y} r="70" fill="none" stroke={ELEMENT_THEMES[color].aura} strokeWidth="1" opacity="0.6" />
              <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="52">
                {ELEMENT_THEMES[color].icons[2]}
              </text>
            </g>
          ))}
        </g>
      </svg>

      {/* 떠오르는 입자 */}
      {MOTES.map((m, i) => (
        <span
          key={i}
          className="mote absolute -bottom-4 rounded-full"
          style={{
            left: m.left,
            width: m.size,
            height: m.size,
            background: ELEMENT_THEMES[m.color].aura,
            boxShadow: `0 0 8px 2px ${ELEMENT_THEMES[m.color].aura}`,
            animationDelay: m.delay,
            animationDuration: m.duration,
          }}
        />
      ))}

      {/* 가장자리 비네트: 가운데 보드에 시선이 모이도록 */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgb(8_6_18/0.85)_100%)]" />
    </div>
  );
}
