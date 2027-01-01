"use client";

import { ScrollyPanel } from "./ScrollyPanel";
import { VerticalArchitectureDiagram } from "./VerticalArchitectureDiagram";
import { WindowBar } from "./WindowBar";
import { useReveal } from "../hooks/use-reveal";

/** 좁은 화면에서 한 단계의 구성도와 내용을 한 카드에 담는다. 화면에 들어오면 숫자가 올라간다. */
export function MobileStepCard({ step, reducedMotion }: Readonly<{ step: number; reducedMotion: boolean }>) {
  const { ref, inView } = useReveal<HTMLDivElement>();

  return (
    <div ref={ref} className="mt-5 overflow-hidden rounded-[var(--radius-bp-card)] border border-bp-line-strong bg-[#0A0B0D]">
      <WindowBar />
      <div className="px-1.5 py-2">
        <VerticalArchitectureDiagram step={step} reducedMotion={reducedMotion} />
      </div>
      <div className="border-t border-bp-line bg-bp-card p-4">
        <ScrollyPanel step={step} active={inView} reducedMotion={reducedMotion} />
      </div>
    </div>
  );
}
