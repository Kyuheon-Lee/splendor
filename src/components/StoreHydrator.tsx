"use client";

import { ReactNode, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** 서버 렌더에서는 false, 클라이언트에서는 true (localStorage 복원 전 깜빡임 방지) */
const useIsClient = () => useSyncExternalStore(noopSubscribe, () => true, () => false);

export default function StoreHydrator({ children }: { children: ReactNode }) {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <div className="min-h-screen flex items-center justify-center text-mist font-display">
        소환진을 그리는 중…
      </div>
    );
  }

  return <>{children}</>;
}
