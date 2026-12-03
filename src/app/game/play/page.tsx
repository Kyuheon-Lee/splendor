"use client";

import Link from "next/link";
import { useGameStore } from "@/store/useGameStore";
import { hasSavedGame } from "@/lib/game/rules";
import GameHeader from "@/components/GameHeader";
import GameBoard from "@/components/GameBoard";
import GameBank from "@/components/GameBank";
import PlayerDashboard from "@/components/PlayerDashboard";
import GameResult from "@/components/GameResult";

export default function GamePlay() {
  const hasGame = useGameStore(hasSavedGame);

  if (!hasGame) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-zinc-900 text-white">
        <p className="text-zinc-400">진행 중인 게임이 없습니다.</p>
        <Link href="/game" className="px-6 py-3 bg-amber-600 hover:bg-amber-700 rounded-lg font-bold transition-colors">
          게임 메뉴로
        </Link>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col bg-zinc-900 text-white p-4 font-sans">
      <GameHeader />

      <div className="flex flex-1 gap-6 overflow-hidden">
        {/* 왼쪽: 보드 영역 (개발 카드) */}
        <GameBoard />

        {/* 오른쪽: 공용 자원(뱅크) 및 플레이어 정보 */}
        <aside className="flex-1 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
          <GameBank />
          <PlayerDashboard />
        </aside>
      </div>

      <GameResult />
    </main>
  );
}
