/** 구성도 카드 위쪽의 창 제목줄. */
export function WindowBar() {
  return (
    <div className="flex h-[34px] items-center gap-[7px] border-b border-bp-line bg-[#141414] px-3.5">
      <i className="h-[9px] w-[9px] rounded-[5px] bg-[#3a3a3a]" />
      <i className="h-[9px] w-[9px] rounded-[5px] bg-[#3a3a3a]" />
      <i className="h-[9px] w-[9px] rounded-[5px] bg-[#3a3a3a]" />
      <span className="ml-3 font-jetbrains text-[11px] text-bp-fg-mute">샘플 3-Tier 아키텍처</span>
    </div>
  );
}
