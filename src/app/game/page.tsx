"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/store/useGameStore";
import { hasSavedGame } from "@/lib/game/rules";
import { cn } from "@/lib/utils";

export default function GameMenu() {
  const router = useRouter();
  const startNewGame = useGameStore((state) => state.startNewGame);
  const canLoad = useGameStore(hasSavedGame);
  const isGameOver = useGameStore((state) => state.isGameOver);
  const turn = useGameStore((state) => state.turn);
  const [confirming, setConfirming] = useState(false);

  // 끝난 게임은 덮어써도 잃을 것이 없다
  const hasGameInProgress = canLoad && !isGameOver;

  const beginNewGame = () => {
    startNewGame();
    router.push("/game/play");
  };

  const handleNewGame = () => {
    if (hasGameInProgress) setConfirming(true);
    else beginNewGame();
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-8">
      <h1 className="font-display text-4xl font-bold text-starlight">게임 메뉴</h1>

      {confirming ? (
        <div
          role="alertdialog"
          aria-labelledby="confirm-title"
          className="flex w-80 flex-col gap-5 rounded-2xl border border-rune/50 bg-dusk/80 p-6 text-center backdrop-blur-md"
        >
          <div>
            <p id="confirm-title" className="font-display text-lg font-bold text-starlight">
              진행 중인 게임이 있어요
            </p>
            <p className="mt-2 text-sm leading-relaxed text-mist">
              {turn}라운드까지 진행한 게임이 사라집니다. 새로 시작할까요?
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={beginNewGame}
              className="cursor-pointer rounded-xl bg-rune py-3 font-bold text-amber-950 transition-transform hover:scale-[1.02]"
            >
              새로 시작
            </button>
            <Link
              href="/game/play"
              className="rounded-xl border border-mist/30 py-3 text-starlight transition-colors hover:border-rune/60"
            >
              이어하기
            </Link>
            <button
              onClick={() => setConfirming(false)}
              className="cursor-pointer py-2 text-sm text-mist hover:text-starlight"
            >
              취소
            </button>
          </div>
        </div>
      ) : (
        <div className="flex w-64 flex-col gap-3">
          <button
            onClick={handleNewGame}
            className="cursor-pointer rounded-xl bg-rune px-6 py-3.5 text-lg font-bold text-amber-950 shadow-[0_6px_20px_rgb(233_185_92/0.35)] transition-transform hover:scale-105"
          >
            새 게임
          </button>
          <Link
            href="/game/play"
            aria-disabled={!canLoad}
            tabIndex={canLoad ? undefined : -1}
            className={cn(
              "rounded-xl border border-mist/30 bg-dusk/50 px-6 py-3.5 text-center text-lg text-starlight backdrop-blur transition-colors",
              canLoad ? "hover:border-rune/60" : "pointer-events-none opacity-40",
            )}
          >
            이어하기
          </Link>
          <Link href="/" className="mt-3 text-center text-mist transition-colors hover:text-starlight">
            ← 처음으로
          </Link>
        </div>
      )}
    </main>
  );
}
