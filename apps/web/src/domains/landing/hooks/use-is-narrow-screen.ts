"use client";

import { useSyncExternalStore } from "react";

/** Tailwind의 max-[980px](너비 980px 미만)와 같은 기준. */
const NARROW_SCREEN_QUERY = "(max-width: 979.98px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia?.(NARROW_SCREEN_QUERY);
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
}

function getSnapshot() {
  return window.matchMedia?.(NARROW_SCREEN_QUERY).matches ?? false;
}

/** 지금 화면이 좁은지(모바일 배치를 써야 하는지). 서버에서 그릴 때는 넓은 화면으로 본다. */
export function useIsNarrowScreen() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
