"use client";

import { useGameStore } from "@/store/useGameStore";

/** 차례가 바뀔 때마다 다시 마운트되어 한 번 재생되는 배너 */
export default function TurnBanner() {
  const { players, currentPlayerIndex, turn, isGameOver, lastRound } = useGameStore();
  if (isGameOver) return null;

  return (
    <div
      key={`${turn}-${currentPlayerIndex}`}
      aria-hidden
      className="turn-banner pointer-events-none fixed inset-x-0 top-1/2 z-50 flex justify-center"
    >
      <div className="flex flex-col items-center bg-[linear-gradient(90deg,transparent,rgb(17_13_34/0.92)_20%,rgb(17_13_34/0.92)_80%,transparent)] px-40 py-5">
        <span className="text-sm text-mist">
          {lastRound ? "마지막 라운드" : `${turn}라운드`}
        </span>
        <span className="font-display text-4xl font-bold text-rune drop-shadow-[0_0_18px_rgb(233_185_92/0.5)]">
          {players[currentPlayerIndex].name}의 차례
        </span>
      </div>
    </div>
  );
}
