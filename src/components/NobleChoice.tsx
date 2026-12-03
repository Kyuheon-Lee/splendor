"use client";

import { useGameStore } from "@/store/useGameStore";
import { NobleTile } from "./GameBoard";

/** 방문 조건을 채운 귀족이 여럿일 때 하나를 고르는 창 */
export default function NobleChoice() {
  const { nobleChoices, nobles, players, currentPlayerIndex, chooseNoble } = useGameStore();
  if (nobleChoices.length === 0) return null;

  const candidates = nobles.filter((n) => nobleChoices.includes(n.id));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="noble-choice-title"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-abyss/70 p-4 backdrop-blur-sm"
    >
      <div className="flex max-w-lg flex-col items-center gap-5 rounded-3xl border border-rune/60 bg-dusk/90 p-7 text-center shadow-[0_0_50px_rgb(233_185_92/0.25)]">
        <div>
          <h2 id="noble-choice-title" className="font-display text-2xl font-bold text-starlight">
            귀족 {candidates.length}명이 찾아왔어요
          </h2>
          <p className="mt-1 text-sm text-mist">
            {players[currentPlayerIndex].name}에게는 한 명만 방문할 수 있어요. 나머지는 보드에 남습니다.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-4">
          {candidates.map((noble) => (
            <button
              key={noble.id}
              onClick={() => chooseNoble(noble.id)}
              aria-label={`귀족 선택, ${noble.points}점`}
              className="cursor-pointer rounded-xl transition-transform hover:-translate-y-1.5 focus-visible:-translate-y-1.5"
            >
              <NobleTile noble={noble} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
