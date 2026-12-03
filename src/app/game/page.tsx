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
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-8">
      <h1 className="font-display text-4xl font-bold text-starlight">게임 메뉴</h1>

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
    </main>
  );
}
