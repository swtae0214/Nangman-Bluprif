import { DIAGRAM_NODES } from "./ArchitectureDiagram";

const VIEW_BOX_WIDTH = 334;
const VIEW_BOX_HEIGHT = 344;
const NODE_HEIGHT = 42;
const COST_STEPS = new Set([1, 2]);

/** 좁은 화면용 상자 위치. 이름·색·가격은 PC 구성도(DIAGRAM_NODES)의 값을 그대로 쓴다. */
const NODE_BOXES: Readonly<Record<string, { x: number; y: number; width: number }>> = {
  user: { x: 97, y: 6, width: 140 },
  cdn: { x: 97, y: 62, width: 140 },
  alb: { x: 97, y: 118, width: 140 },
  web1: { x: 34, y: 196, width: 120 },
  web2: { x: 180, y: 196, width: 120 },
  cache: { x: 4, y: 286, width: 108 },
  db: { x: 118, y: 286, width: 104 },
  rep: { x: 232, y: 286, width: 98 },
};

const GROUPS = [
  { label: "Auto Scaling", x: 22, y: 176, width: 290, height: 74 },
  { label: "Multi-AZ", x: 2, y: 264, width: 330, height: 74 },
];

const EDGE_PATHS = [
  "M167,48 V62",
  "M167,104 V118",
  "M167,160 C167,180 94,176 94,196",
  "M167,160 C167,180 240,176 240,196",
  "M94,238 C94,268 58,260 58,286",
  "M94,238 C94,268 170,258 170,286",
  "M240,238 C240,268 170,258 170,286",
];
const REPLICA_EDGE_PATH = "M222,307 H232";

const REQUEST_PATHS = [
  "M167,27 V160 C167,180 94,176 94,196 V238 C94,268 170,258 170,307",
  "M167,27 V160 C167,180 240,176 240,196 V238 C240,268 170,258 170,307",
  "M167,27 V160 C167,180 94,176 94,196 V238 C94,268 58,260 58,307",
];

interface VerticalArchitectureDiagramProps {
  /** 0 = 구성, 1 = 비용, 2 = 시뮬레이션, 3 = 검증 */
  step: number;
  reducedMotion: boolean;
}

/** 휴대폰처럼 좁은 화면에서 글씨가 읽히도록, 같은 구성을 위에서 아래로 그린 구성도. */
export function VerticalArchitectureDiagram({ step, reducedMotion }: Readonly<VerticalArchitectureDiagramProps>) {
  const showPrice = COST_STEPS.has(step);

  return (
    <svg
      viewBox={`0 0 ${VIEW_BOX_WIDTH} ${VIEW_BOX_HEIGHT}`}
      role="img"
      aria-label="샘플 3-Tier 구성도: 사용자, CDN, 로드밸런서, 웹 서버 2대(Auto Scaling), 캐시, DB Primary/Replica(Multi-AZ)"
      className="bp-dia bp-stage-dia block h-auto w-full"
      data-step={step}
    >
      {GROUPS.map((group) => (
        <g key={group.label}>
          <rect x={group.x} y={group.y} width={group.width} height={group.height} rx={10} fill="none" stroke="rgb(255 255 255 / 0.22)" strokeDasharray="5 5" />
          <text x={group.x + 8} y={group.y + 12} fill="#8a8f98" fontSize="10">
            {group.label}
          </text>
        </g>
      ))}

      {EDGE_PATHS.map((path) => (
        <path key={path} d={path} fill="none" stroke="#566072" strokeWidth={1.5} />
      ))}
      <path d={REPLICA_EDGE_PATH} fill="none" stroke="#566072" strokeWidth={1.5} strokeDasharray="4 4" />

      {DIAGRAM_NODES.map((node) => {
        const box = NODE_BOXES[node.id];
        if (!box) return null;
        const textX = box.x + box.width / 2 + 7;
        return (
          <g key={node.id}>
            <rect x={box.x} y={box.y} width={box.width} height={NODE_HEIGHT} rx={9} fill="#13151a" stroke="#394252" strokeWidth={1.3} />
            <rect x={box.x + 7} y={box.y + 9} width={6} height={24} rx={3} fill={node.color} />
            <text x={textX} y={box.y + 18} fill="#e8ebf0" fontSize="12.5" fontWeight={700} textAnchor="middle">
              {node.title}
            </text>
            <text x={textX} y={box.y + 33} fill="#8a8f98" fontSize="10.5" textAnchor="middle">
              {node.sub}
              {showPrice && node.price ? (
                <tspan dx="4" fill="var(--color-bp-accent)" fontWeight={700}>
                  {node.price}
                </tspan>
              ) : null}
            </text>
          </g>
        );
      })}

      {step === 3 && (
        <>
          <rect className="bp-halo" x="93" y="58" width="148" height="50" rx="12" />
          <g className="bp-warnlbl">
            <rect x="244" y="72" width="88" height="22" rx="6" />
            <text x="288" y="86" textAnchor="middle" style={{ fontSize: 9.5 }}>
              WAF 없음 · 경고 1
            </text>
          </g>
        </>
      )}

      {step === 2 &&
        !reducedMotion &&
        REQUEST_PATHS.map((path, index) => (
          <circle key={path} className="bp-req" r={3.6}>
            <animateMotion dur="4s" begin={`${index * 1.3}s`} repeatCount="indefinite" path={path} />
          </circle>
        ))}
    </svg>
  );
}
