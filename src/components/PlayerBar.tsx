"use client";

import { useGameStore } from "@/store/useGameStore";
import { GEM_ORDER, GEM_THEMES } from "@/constants/themes";
import { BaseGem, Card } from "@/types/game";
import { MAX_RESERVED, MAX_TOKENS, WINNING_SCORE, canAfford, getBonuses, sumTokens } from "@/lib/game/rules";
import { cn } from "@/lib/utils";
import CardItem from "./CardItem";
import { CardChip, GemCoin } from "./Gem";

const ReservedSlot = ({
  card,
  buyable,
  onBuy,
  flyId,
}: {
  card?: Card;
  buyable: boolean;
  onBuy: () => void;
  flyId: string;
}) => {
  if (!card) {
    return <div data-fly={flyId} className="h-[94px] w-[68px] shrink-0 rounded-xl border border-dashed border-mist/20 bg-abyss/30" />;
  }
  return (
    <button
      data-fly={flyId}
      data-card-id={card.id}
      onClick={onBuy}
      disabled={!buyable}
      aria-label={`예약한 카드 ${card.points}점${buyable ? ", 눌러서 구매" : ""}`}
      className={cn(
        "rounded-xl transition-transform",
        buyable ? "cursor-pointer hover:-translate-y-1" : "cursor-default",
      )}
    >
      <CardItem card={card} size="sm" className={cn(buyable && "ready-glow")} />
    </button>
  );
};

export default function PlayerBar({ playerIndex, compact = false }: { playerIndex: number; compact?: boolean }) {
  const { players, currentPlayerIndex, isDiscardingMode, nobleChoices, isGameOver, discardToken, buyCard } = useGameStore();
  const player = players[playerIndex];
  const isCurrent = playerIndex === currentPlayerIndex && !isGameOver;
  const isDiscarding = isCurrent && isDiscardingMode;
  const bonuses = getBonuses(player.cards);
  const tokenTotal = sumTokens(player.tokens);

  return (
    <section
      aria-label={`${player.name}${isCurrent ? " (현재 차례)" : ""}`}
      className={cn(
        "relative flex items-center gap-6 rounded-2xl border px-5 py-3 backdrop-blur-md transition-all duration-500",
        compact && "flex-wrap gap-x-5 gap-y-3",
        isCurrent
          ? "border-rune/70 bg-dusk/75 shadow-[0_0_0_1px_rgb(233_185_92/0.25),0_0_40px_rgb(233_185_92/0.18)]"
          : "border-mist/10 bg-dusk/35 opacity-70",
      )}
    >
      {/* 이름과 점수 */}
      <div className="flex min-w-44 items-center gap-4">
        <div
          className={cn(
            "relative flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-2",
            isCurrent ? "border-rune bg-abyss" : "border-mist/30 bg-abyss/60",
          )}
          title={`${WINNING_SCORE}점을 먼저 모으면 승리`}
        >
          <span key={player.score} className="score-pop font-display text-2xl font-bold leading-none text-starlight tabular-nums">
            {player.score}
          </span>
          <span className="text-[10px] text-mist">/ {WINNING_SCORE}점</span>
        </div>
        <div data-fly={`p${playerIndex}-crown`} className="flex flex-col gap-1">
          <span className={cn("font-display text-lg font-bold", isCurrent ? "text-starlight" : "text-mist")}>
            {player.name}
          </span>
          {isCurrent && (
            <span className="w-fit rounded-full bg-rune px-2 py-0.5 text-xs font-bold text-amber-950">
              {isDiscarding ? "토큰 반납 중" : "차례"}
            </span>
          )}
          {player.nobles.length > 0 && (
            <span className="text-sm" title={`귀족 ${player.nobles.length}명 방문`}>
              {"👑".repeat(player.nobles.length)}
            </span>
          )}
        </div>
      </div>

      {/* 원소별 토큰 + 카드 보너스 */}
      <div className="flex items-end gap-2.5">
        {GEM_ORDER.map((color) => {
          const isGold = color === "gold";
          const canDiscard = isDiscarding && player.tokens[color] > 0;
          return (
            <div key={color} className="flex flex-col items-center gap-1.5">
              {!isGold ? (
                <CardChip flyId={`p${playerIndex}-bonus-${color}`} color={color} amount={bonuses[color as BaseGem]} />
              ) : (
                <span className="h-6" />
              )}
              <button
                disabled={!canDiscard}
                onClick={() => discardToken(color)}
                aria-label={`${GEM_THEMES[color].name} 토큰 ${player.tokens[color]}개${canDiscard ? ", 눌러서 반납" : ""}`}
                className={cn("rounded-full", canDiscard ? "cursor-pointer animate-pulse hover:scale-110" : "cursor-default")}
              >
                <GemCoin flyId={`p${playerIndex}-token-${color}`} color={color} count={player.tokens[color]} size="sm" className={cn(canDiscard && "ring-rune ring-2")} />
              </button>
            </div>
          );
        })}
        <span
          className={cn(
            "mb-1.5 ml-1 rounded-full px-2 py-0.5 text-xs tabular-nums",
            tokenTotal > MAX_TOKENS ? "bg-rune font-bold text-amber-950" : "text-mist",
          )}
          title="보유 토큰 / 최대"
        >
          {tokenTotal}/{MAX_TOKENS}
        </span>
      </div>

      {/* 예약 카드 */}
      <div className={cn("flex flex-col gap-1", compact ? "w-full flex-row items-center justify-between" : "ml-auto items-end")}>
        <span className="text-xs text-mist">예약한 카드 {player.reservedCards.length}/{MAX_RESERVED}</span>
        <div className="flex items-center gap-2">
        {Array.from({ length: MAX_RESERVED }, (_, i) => {
          const card = player.reservedCards[i];
          return (
            <ReservedSlot
              key={card?.id ?? `empty-${i}`}
              flyId={`p${playerIndex}-reserved-${i}`}
              card={card}
              buyable={!!card && isCurrent && !isDiscardingMode && nobleChoices.length === 0 && canAfford(player, card)}
              onBuy={() => card && buyCard(card, true)}
            />
          );
        })}
        </div>
      </div>
    </section>
  );
}
