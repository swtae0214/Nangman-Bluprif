"use client";

import { useEffect, useState, type RefObject } from "react";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { MobileStepCard } from "./MobileStepCard";
import { ScrollyPanel } from "./ScrollyPanel";
import { WindowBar } from "./WindowBar";
import { useIsNarrowScreen } from "../hooks/use-is-narrow-screen";
import { useReveal } from "../hooks/use-reveal";
import { useScrollyStep } from "../hooks/use-scrolly-step";

const STAGE_MOBILE_BREAKPOINT_PX = 980;

/**
 * 무대 카드를 데스크톱에서 화면 세로 중앙에 고정하기 위한 top 값. translate로 옮기면 sticky가
 * 멈추기 전(스크롤 초반)에도 transform이 항상 적용돼서 그림이 미리 위 제목과 겹치는 문제가 있었다
 * (실측으로 확인). top 값 자체를 카드 실제 높이의 절반만큼 끌어올리면 sticky의 멈춤 지점 계산에
 * 정확히 반영되어, 자기 칼럼이 시작하는 지점 위로는 올라가지 못한다. 모바일(≤980px)에서는 적용하지
 * 않고 기존 상단 고정 스타일을 그대로 쓴다.
 */
function useStageCenterStyle(stageRef: RefObject<HTMLDivElement | null>) {
  const [top, setTop] = useState<string | undefined>(undefined);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const update = () => {
      if (window.innerWidth <= STAGE_MOBILE_BREAKPOINT_PX) {
        setTop(undefined);
        return;
      }
      const height = stageEl.getBoundingClientRect().height;
      setTop(`calc(50% - ${height / 2}px)`);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(stageEl);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [stageRef]);

  return top;
}

const STEPS = [
  {
    num: "01 · 캔버스",
    title: "서비스를 끌어다 놓고 연결해요",
    body: "로드밸런서, 웹 서버, DB, 캐시, CDN을 끌어다 놓고 Auto Scaling, Multi-AZ, Multi-Region으로 묶어요.",
  },
  {
    num: "02 · 비용",
    title: "월 비용의 하한값이 나와요",
    body: "배치한 서비스마다 사용량으로 월 비용을 계산해요. 계산하지 못한 항목은 따로 알려서, 합계는 하한값으로만 보여줘요.",
  },
  {
    num: "03 · 시뮬레이션",
    title: "요청이 몰리면 어떻게 될지 돌려 봐요",
    body: "사용자 노드에 요청 수를 입력하면, 서버 대수와 처리 능력에 따라 대기 시간과 가용성이 어떻게 달라지는지 계산해요.",
  },
  {
    num: "04 · 정적 검증",
    title: "약한 지점을 캔버스에서 바로 짚어요",
    body: "SPOF와 이중화 누락 등 14가지 규칙으로 구성을 점검하고, 문제가 되는 노드를 캔버스에 표시해요. 규칙마다 왜 문제인지 이유도 같이 적어 둬요.",
  },
] as const;

export function Scrollytelling({ reducedMotion }: Readonly<{ reducedMotion: boolean }>) {
  const { gridRef, stageRef, stepHeadingRefs, step, drawn } = useScrollyStep(STEPS.length);
  const stageCenterTop = useStageCenterStyle(stageRef);
  const isNarrow = useIsNarrowScreen();
  const { ref: eyebrowRef, inView: eyebrowInView } = useReveal<HTMLDivElement>();
  const { ref: headingRef, inView: headingInView } = useReveal<HTMLHeadingElement>();
  const eyebrowClassName = `bp-reveal font-jetbrains text-[13px] text-bp-accent ${eyebrowInView ? "bp-in" : ""}`;
  const headingClassName = `bp-reveal m-0 text-[34px] font-bold tracking-[-0.8px] text-bp-fg max-[980px]:text-[22px] ${headingInView ? "bp-in" : ""}`;

  return (
    <section id="how" className="border-t border-bp-line pt-28 pb-10 max-[980px]:py-20">
      <div className="mx-auto max-w-(--container-bp) px-10 max-[980px]:px-[22px]">
        <div ref={eyebrowRef} className={eyebrowClassName}>
          ## how it works
        </div>
        <h2 ref={headingRef} className={headingClassName}>
          그리고, 계산하고, 돌려 보고, 점검해요
        </h2>

        <div ref={gridRef} className="mt-14 grid grid-cols-[420px_1fr] items-start gap-16 max-[980px]:flex max-[980px]:flex-col max-[980px]:items-stretch max-[980px]:gap-0">
          <div>
            {STEPS.map((stepItem, index) => (
              <div
                key={stepItem.num}
                className={`flex min-h-[78vh] flex-col justify-center opacity-30 transition-opacity duration-400 first:min-h-[60vh] first:justify-start first:pt-5 last:min-h-[70vh] min-[981px]:last:min-h-[85vh]! max-[980px]:mx-auto max-[980px]:w-full max-[980px]:max-w-[440px] max-[980px]:min-h-0! max-[980px]:justify-start max-[980px]:pb-14 max-[980px]:opacity-100 ${
                  step === index ? "opacity-100" : ""
                }`}
              >
                <div className="mb-2.5 font-jetbrains text-sm text-bp-accent">{stepItem.num}</div>
                <h3
                  ref={(el) => {
                    stepHeadingRefs.current[index] = el;
                  }}
                  className="m-0 text-[28px] font-bold tracking-[-0.6px] text-bp-fg max-[980px]:text-[22px]"
                >
                  {stepItem.title}
                </h3>
                <p className="mt-3.5 max-w-[380px] text-base leading-[1.8] text-bp-fg-sub max-[980px]:text-[15px]">{stepItem.body}</p>
                {isNarrow && <MobileStepCard step={index} reducedMotion={reducedMotion} />}
              </div>
            ))}
          </div>

          <div
            ref={stageRef}
            style={stageCenterTop ? { top: stageCenterTop } : undefined}
            className="sticky top-[68px] max-[980px]:hidden"
          >
            <div className="overflow-hidden rounded-[var(--radius-bp-card)] border border-bp-line-strong bg-[#0A0B0D]">
              <WindowBar />
              <div className="grid grid-cols-[1fr_244px] items-stretch max-[980px]:grid-cols-1">
                <div
                  className="flex items-center"
                  style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.07) 1px, transparent 1.5px)", backgroundSize: "22px 22px" }}
                >
                  <ArchitectureDiagram variant="stage" step={step} drawn={drawn} reducedMotion={reducedMotion} idPrefix="stage" />
                </div>

                {!isNarrow && (
                  <div className="relative min-h-[330px] border-l border-bp-line bg-bp-card p-4">
                    <ScrollyPanel step={step} active reducedMotion={reducedMotion} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
