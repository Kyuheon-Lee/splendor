"use client";

import { useGameStore } from "@/store/useGameStore";
import { ELEMENT_THEMES } from "@/constants/themes";
import { getBonuses, rankPlayers } from "@/lib/game/rules";
import { BaseGem, Player } from "@/types/game";
import { cn } from "@/lib/utils";
import { CardChip } from "./Gem";

const ResultRow = ({ player, rank, isWinner }: { player: Player; rank: number; isWinner: boolean }) => {
  const bonuses = getBonuses(player.cards);
  return (
    <li
      className={cn(
        "flex items-center justify-between gap-4 rounded-xl border px-4 py-3",
        isWinner ? "border-rune/70 bg-rune/10" : "border-mist/15 bg-abyss/40",
      )}
    >
      <div className="flex items-center gap-3">
        <span className="w-5 font-display text-lg text-mist">{rank}</span>
        <span className={cn("font-display text-lg font-bold", isWinner ? "text-rune" : "text-starlight")}>{player.name}</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex gap-1" title="구매한 카드">
          {(Object.keys(ELEMENT_THEMES) as BaseGem[]).map((color) =>
            bonuses[color] > 0 ? <CardChip key={color} color={color} amount={bonuses[color]} /> : null,
          )}
        </div>
        <span className="w-10 text-right font-display text-2xl font-bold tabular-nums text-starlight">{player.score}</span>
      </div>
    </li>
  );
};

export default function GameResult() {
  const { isGameOver, winnerIds, players, startNewGame } = useGameStore();

  if (!isGameOver || winnerIds.length === 0) return null;

  const sortedPlayers = rankPlayers(players);
  const winners = players.filter((p) => winnerIds.includes(p.id));
  const isDraw = winners.length > 1;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="result-title" className="fixed inset-0 z-[100] flex items-center justify-center bg-abyss/80 p-4 backdrop-blur-md">
      <div className="flex w-full max-w-md flex-col items-center gap-6 rounded-3xl border border-rune/60 bg-dusk/90 p-8 text-center shadow-[0_0_60px_rgb(233_185_92/0.25)]">
        <div className="text-6xl drop-shadow-[0_0_20px_rgb(233_185_92/0.6)]">👑</div>
        <div>
          <p className="text-mist">{isDraw ? "공동 우승" : "최고의 원소 마스터"}</p>
          <h1 id="result-title" className="mt-1 font-display text-4xl font-bold text-starlight">
            {winners.map((p) => p.name).join(", ")}
          </h1>
        </div>

        <ol className="w-full space-y-2">
          {sortedPlayers.map((player, idx) => (
            <ResultRow key={player.id} player={player} rank={idx + 1} isWinner={winnerIds.includes(player.id)} />
          ))}
        </ol>

        <button
          onClick={startNewGame}
          className="w-full cursor-pointer rounded-xl bg-rune py-3.5 font-bold text-amber-950 transition-transform hover:scale-[1.02] active:scale-95"
        >
          새 게임 시작
        </button>
      </div>
    </div>
  );
}
