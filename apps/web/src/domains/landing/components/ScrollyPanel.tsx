"use client";

import { useCountUp } from "../hooks/use-count-up";

const PALETTE = [
  { label: "사용자", used: true },
  { label: "CDN", used: true },
  { label: "로드밸런서", used: true },
  { label: "웹 서버", used: true },
  { label: "캐시", used: true },
  { label: "DB Primary", used: true },
  { label: "DB Replica", used: true },
  { label: "컨테이너", used: false },
  { label: "큐", used: false },
  { label: "NAT", used: false },
];

const COST_ROWS = [
  { label: "CDN", value: 303.36 },
  { label: "DB ×2", value: 249.66 },
  { label: "캐시", value: 91.25 },
  { label: "웹 서버 ×2", value: 60.74 },
  { label: "로드밸런서 ×2", value: 32.86 },
];
const COST_TOTAL = 737.87;
const COST_BARS_FILLED = 8;
const COST_BARS_TOTAL = 8;
const COST_BAR_KEYS = Array.from({ length: COST_BARS_TOTAL }, (_, index) => `cost-bar-${index}`);

function CostRow({ label, value, active, reducedMotion }: Readonly<{ label: string; value: number; active: boolean; reducedMotion: boolean }>) {
  const amount = useCountUp(value, active, reducedMotion);
  return (
    <div className="flex items-center justify-between gap-2.5 font-jetbrains text-xs leading-7 text-bp-fg-sub">
      <span>{label}</span>
      <b className="font-medium text-bp-fg">${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b>
    </div>
  );
}

function SimStat({ label, value, decimals, unit, active, reducedMotion }: Readonly<{ label: string; value: number; decimals: number; unit: string; active: boolean; reducedMotion: boolean }>) {
  const amount = useCountUp(value, active, reducedMotion, 1000);
  return (
    <div className="mb-4 max-[980px]:mb-2">
      <label className="block font-jetbrains text-[11px] text-bp-fg-mute">{label}</label>
      <strong className="text-[28px] max-[980px]:text-[22px] tracking-[-0.6px] text-bp-fg">
        {amount.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
        <u className="ml-[3px] text-sm font-normal not-italic text-bp-fg-sub">{unit}</u>
      </strong>
    </div>
  );
}

interface ScrollyPanelProps {
  /** 몇 번째 단계의 내용을 보여줄지(0~3). */
  step: number;
  /** true가 될 때마다 숫자를 0부터 다시 세어 올린다. */
  active: boolean;
  reducedMotion: boolean;
}

/** 스크롤 단계별 설명 패널 — 넓은 화면에서는 무대 카드 안에, 좁은 화면에서는 단계별 카드(MobileStepCard) 안에 놓인다. */
export function ScrollyPanel({ step, active, reducedMotion }: Readonly<ScrollyPanelProps>) {
  return (
    <>
      {step === 0 && (
        <div>
          <div className="mb-3 font-jetbrains text-[11px] text-bp-fg-mute">컴포넌트</div>
          <div className="grid grid-cols-2 gap-2">
            {PALETTE.map((item) => (
              <span
                key={item.label}
                className={`rounded-lg border px-1.5 py-2.5 text-center text-[11px] ${
                  item.used ? "border-bp-accent/50 bg-bp-accent-soft text-bp-fg" : "border-bp-line text-bp-fg-sub"
                }`}
              >
                {item.label}
              </span>
            ))}
          </div>
          <div className="mt-3.5 text-[11px] text-bp-fg-mute">그룹: Auto Scaling · Multi-AZ</div>
        </div>
      )}

      {step === 1 && (
        <div>
          <div className="mb-3 font-jetbrains text-[11px] text-bp-fg-mute">예상 비용 · 예시</div>
          {COST_ROWS.map((row) => (
            <CostRow key={row.label} label={row.label} value={row.value} active={active} reducedMotion={reducedMotion} />
          ))}
          <div className="mt-2.5 border-t border-bp-line pt-3">
            <div className="text-[26px] font-bold tracking-[-0.5px] text-bp-fg">
              월 <CostTotal active={active} reducedMotion={reducedMotion} /> 이상
            </div>
            <small className="mt-0.5 block text-[11px] text-bp-fg-mute">계산 대상 8개 중 8개 반영</small>
            <div className="mt-2.5 flex gap-1">
              {COST_BAR_KEYS.map((key, index) => (
                <i key={key} className={`h-1.5 flex-1 rounded-[3px] ${index < COST_BARS_FILLED ? "bg-bp-accent" : "bg-[#2a2d33]"}`} />
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <div className="mb-3 font-jetbrains text-[11px] text-bp-fg-mute">시뮬레이션 · 예시 값</div>
          <div className="max-[980px]:grid max-[980px]:grid-cols-3 max-[980px]:gap-2">
            <SimStat label="요청 수" value={500} decimals={0} unit="req/s" active={active} reducedMotion={reducedMotion} />
            <SimStat label="평균 응답" value={18} decimals={0} unit="ms" active={active} reducedMotion={reducedMotion} />
            <SimStat label="가용성" value={99.94} decimals={2} unit="%" active={active} reducedMotion={reducedMotion} />
          </div>
          <div className="text-[11px] text-bp-fg-mute">예시 값이에요. 서버 대수를 바꾸면 달라져요.</div>
        </div>
      )}

      {step === 3 && (
        <div>
          <div className="mb-3 font-jetbrains text-[11px] text-bp-fg-mute">정적 검증</div>
          <div className="mb-2.5 text-[15px] font-bold text-bp-fg">14개 규칙 중 11개 통과</div>
          <div className="rounded-[10px] border border-bp-sev-warning/50 bg-bp-sev-warning/[0.07] p-3">
            <span className="inline-flex items-center gap-1 rounded-md bg-bp-sev-warning/15 px-2 py-0.5 text-[11px] font-bold text-bp-sev-warning">
              ▲ 경고
            </span>
            <b className="mt-2 block text-[13px] text-bp-fg">진입점의 WAF 보호 여부</b>
            <p className="mt-1.5 text-xs leading-[1.6] text-bp-fg-sub">
              CDN이나 API Gateway 앞에 WAF가 없으면, 흔한 웹 공격에 그대로 노출돼요.
            </p>
          </div>
          <div className="mt-2.5 rounded-lg border border-bp-line px-[11px] py-2.5 text-xs text-bp-fg-sub">✓ 통과한 규칙 11개</div>
          <a href="#rules" className="mt-2.5 block text-xs text-bp-accent hover:underline">
            전체 규칙 14개 보기 →
          </a>
        </div>
      )}
    </>
  );
}

function CostTotal({ active, reducedMotion }: Readonly<{ active: boolean; reducedMotion: boolean }>) {
  const total = useCountUp(COST_TOTAL, active, reducedMotion, 1000);
  return <span className="font-jetbrains">${total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>;
}
