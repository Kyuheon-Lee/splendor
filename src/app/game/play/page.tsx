"use client";

import Link from "next/link";
import { useGameStore } from "@/store/useGameStore";
import { hasSavedGame } from "@/lib/game/rules";
import GameHeader from "@/components/GameHeader";
import GameBoard from "@/components/GameBoard";
import GameBank from "@/components/GameBank";
import PlayerBar from "@/components/PlayerBar";
import GameResult from "@/components/GameResult";
import TurnBanner from "@/components/TurnBanner";
import NobleChoice from "@/components/NobleChoice";
import GameEffects from "@/components/GameEffects";
import GameStage, { useOrientation } from "@/components/GameStage";

export default function GamePlay() {
  const hasGame = useGameStore(hasSavedGame);
  const orientation = useOrientation();
  const portrait = orientation === "portrait";

  if (!hasGame) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6">
        <p className="text-mist">진행 중인 게임이 없습니다.</p>
        <Link href="/game" className="rounded-lg bg-rune px-6 py-3 font-bold text-amber-950 transition-transform hover:scale-105">
          게임 메뉴로
        </Link>
      </main>
    );
  }

  return (
    <main>
      <GameStage orientation={orientation}>
        <div className="flex flex-col gap-3 p-4">
          <GameHeader />

          {/* 위: 플레이어 2 (테이블 맞은편) */}
          <PlayerBar playerIndex={1} compact={portrait} />

          {portrait ? (
            <div className="flex flex-col items-center gap-4 py-1">
              <GameBoard orientation="portrait" />
              <GameBank orientation="portrait" />
            </div>
          ) : (
            <div className="flex items-center justify-center gap-6 py-1">
              <GameBoard orientation="landscape" />
              <GameBank orientation="landscape" />
            </div>
          )}

          {/* 아래: 플레이어 1 */}
          <PlayerBar playerIndex={0} compact={portrait} />
        </div>
      </GameStage>

      {/* 무대 축소의 영향을 받지 않도록 바깥에 둔다 */}
      <GameEffects />
      <TurnBanner />
      <NobleChoice />
      <GameResult />
    </main>
  );
}
