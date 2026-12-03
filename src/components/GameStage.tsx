"use client";

import { ReactNode, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

export type Orientation = "landscape" | "portrait";

/** 무대 설계 너비: 이 너비로 배치한 뒤 화면에 맞춰 통째로 확대·축소한다 */
export const STAGE_WIDTH: Record<Orientation, number> = {
  landscape: 1360,
  portrait: 600,
};

const MAX_SCALE = 1.5;
const SERVER_VIEWPORT = "1440x900";

const subscribeResize = (onChange: () => void) => {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
};

/** 창 크기 (resize에 반응) */
export function useViewport() {
  const size = useSyncExternalStore(
    subscribeResize,
    () => `${window.innerWidth}x${window.innerHeight}`,
    () => SERVER_VIEWPORT,
  );
  const [width, height] = size.split("x").map(Number);
  return { width, height };
}

/** 세로로 긴 화면이면 세로 배치 */
export function useOrientation(): Orientation {
  const { width, height } = useViewport();
  return width < height * 0.95 ? "portrait" : "landscape";
}

/**
 * 고정 너비로 그린 무대를 창 안에 꼭 맞게 축소/확대한다.
 * 높이는 내용에 따라 달라지므로 실제 높이를 재서 가로·세로 중 더 빡빡한 쪽에 맞춘다.
 */
export default function GameStage({ orientation, children }: { orientation: Orientation; children: ReactNode }) {
  const { width: vw, height: vh } = useViewport();
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageHeight, setStageHeight] = useState(0);
  const stageWidth = STAGE_WIDTH[orientation];

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setStageHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scale = stageHeight > 0 ? Math.min(vw / stageWidth, vh / stageHeight, MAX_SCALE) : 1;

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden">
      <div
        ref={stageRef}
        className="shrink-0 origin-center"
        style={{
          width: stageWidth,
          transform: `scale(${scale})`,
          visibility: stageHeight > 0 ? "visible" : "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
}
