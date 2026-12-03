"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/store/useGameStore";
import { hasSavedGame } from "@/lib/game/rules";
import { cn } from "@/lib/utils";

export default function GameMenu() {
  const router = useRouter();
  const startNewGame = useGameStore((state) => state.startNewGame);
  const canLoad = useGameStore(hasSavedGame);

  const handleNewGame = () => {
    startNewGame();
    router.push("/game/play");
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-zinc-900 text-white">
      <div className="z-10 max-w-5xl w-full items-center justify-center font-mono text-sm flex flex-col gap-8 text-center">
        <h1 className="text-4xl font-bold text-amber-500 mb-4">게임 메뉴</h1>

        <div className="flex flex-col gap-4 w-64">
          <button
            onClick={handleNewGame}
            className="px-6 py-4 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-lg transition-colors text-center cursor-pointer"
          >
            New Game
          </button>
          <Link
            href="/game/play"
            aria-disabled={!canLoad}
            tabIndex={canLoad ? undefined : -1}
            className={cn(
              "px-6 py-4 bg-zinc-700 text-white rounded-lg font-bold text-lg transition-colors text-center",
              canLoad ? "hover:bg-zinc-600" : "opacity-40 pointer-events-none"
            )}
          >
            Load Game
          </Link>
          <Link
            href="/"
            className="mt-4 text-zinc-400 hover:text-white transition-colors"
          >
            ← 로비로 돌아가기
          </Link>
        </div>
      </div>
    </main>
  );
}
