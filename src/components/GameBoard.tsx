"use client";

import { useGameStore } from "@/store/useGameStore";
import CardItem, { LEVEL_FRAMES } from "./CardItem";
import { CardChip } from "./Gem";
import { BaseGem, Card, Level, Noble } from "@/types/game";
import { MAX_RESERVED, canAfford, typedEntries } from "@/lib/game/rules";
import { cn } from "@/lib/utils";
import type { Orientation } from "./GameStage";

/** 귀족: 조건이 카드 장수라서 카드 모양 칩으로 표시 */
export const NobleTile = ({ noble }: { noble: Noble }) => (
  <div
    className="relative h-[92px] w-[92px] shrink-0 rounded-xl p-[3px] shadow-[0_8px_18px_rgb(0_0_0/0.55)]"
    style={{ background: LEVEL_FRAMES[3] }}
    title={`색별 카드 장수 조건을 채우면 차례가 끝날 때 방문해 ${noble.points}점을 줍니다`}
  >
    <div className="relative flex h-full w-full items-start justify-between rounded-[9px] bg-[radial-gradient(circle_at_60%_45%,#5b3e8a,#1c1538_70%)] p-1.5">
      <div className="flex flex-col gap-0.5">
        {typedEntries<BaseGem, number>(noble.cost).map(([color, amount]) => (
          <CardChip key={color} color={color} amount={amount} />
        ))}
      </div>
      <div className="flex flex-col items-end">
        <span className="font-display text-2xl font-bold leading-none text-rune drop-shadow">{noble.points}</span>
        <span className="mt-2 text-3xl drop-shadow-[0_4px_6px_rgb(0_0_0/0.6)]">👑</span>
      </div>
    </div>
  </div>
);

const EmptyNobleSlot = () => (
  <div className="flex h-[92px] w-[92px] shrink-0 items-center justify-center rounded-xl border border-dashed border-mist/25 text-xs text-mist/50">
    방문 완료
  </div>
);

/** 덱: 카드 뒷면 + 남은 장수. 맨 위 카드를 보지 않고 예약할 수 있다 */
const DeckPile = ({
  level,
  count,
  narrow,
  canReserve,
  onReserve,
}: {
  level: Level;
  count: number;
  narrow: boolean;
  canReserve: boolean;
  onReserve: () => void;
}) => (
  <div
    data-fly={`deck-${level}`}
    tabIndex={count > 0 ? 0 : -1}
    aria-label={`레벨 ${level} 덱, ${count}장 남음${count > 0 && canReserve ? ", 맨 위 카드 예약 가능" : ""}`}
    className={cn(
      "group relative h-[156px] shrink-0 rounded-xl p-[3px] shadow-[4px_6px_0_-1px_#0b0817,0_8px_18px_rgb(0_0_0/0.55)] outline-none",
      narrow ? "w-14" : "w-28",
      count === 0 && "opacity-30",
    )}
    style={{ background: LEVEL_FRAMES[level] }}
  >
    {count > 0 && (
      <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-abyss/75 opacity-0 backdrop-blur-[2px] transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
        <button
          onClick={onReserve}
          disabled={!canReserve}
          title="맨 위 카드를 보지 않고 예약합니다"
          className={cn(
            "rounded-lg py-1.5 text-sm font-bold transition-transform",
            narrow ? "w-12 px-0" : "w-20",
            canReserve ? "cursor-pointer bg-rune text-amber-950 hover:scale-105" : "cursor-not-allowed bg-white/10 text-white/35",
          )}
        >
          예약
        </button>
      </div>
    )}
    <div className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-[9px] bg-[repeating-conic-gradient(from_0deg,#241b47_0deg_15deg,#1a1336_15deg_30deg)]">
      <div className={cn("flex gap-1", narrow && "flex-col")}>
        {Array.from({ length: level }, (_, i) => (
          <span key={i} className="h-2 w-2 rotate-45 bg-rune/80" />
        ))}
      </div>
      <span className={cn("font-display font-bold text-starlight tabular-nums", narrow ? "text-xl" : "text-3xl")}>{count}</span>
      {!narrow && <span className="text-[11px] text-mist">남은 카드</span>}
    </div>
  </div>
);

const ActionButton = ({
  label,
  enabled,
  tone,
  onClick,
}: {
  label: string;
  enabled: boolean;
  tone: "buy" | "reserve";
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    disabled={!enabled}
    className={cn(
      "w-20 rounded-lg py-1.5 text-sm font-bold transition-transform",
      enabled
        ? tone === "buy"
          ? "bg-emerald-400 text-emerald-950 hover:scale-105 cursor-pointer"
          : "bg-rune text-amber-950 hover:scale-105 cursor-pointer"
        : "bg-white/10 text-white/35 cursor-not-allowed",
    )}
  >
    {label}
  </button>
);

const BoardCard = ({
  card,
  affordable,
  canReserve,
  onBuy,
  onReserve,
  dealDelay,
}: {
  dealDelay: number;
  card: Card;
  affordable: boolean;
  canReserve: boolean;
  onBuy: () => void;
  onReserve: () => void;
}) => (
  <div
    data-card-id={card.id}
    tabIndex={0}
    aria-label={`레벨 ${card.level} 카드, ${card.points}점${affordable ? ", 구매 가능" : ""}`}
    className="deal-in group relative rounded-xl outline-none transition-transform duration-200 hover:-translate-y-1.5 focus-within:-translate-y-1.5"
    style={{ animationDelay: `${dealDelay}ms` }}
  >
    <CardItem card={card} className={cn(affordable && "ready-glow")} />
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-xl bg-abyss/75 opacity-0 backdrop-blur-[2px] transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
      <ActionButton label="구매" tone="buy" enabled={affordable} onClick={onBuy} />
      <ActionButton label="예약" tone="reserve" enabled={canReserve} onClick={onReserve} />
    </div>
  </div>
);

const LEVEL_ORDER: Level[] = [3, 2, 1];

export default function GameBoard({ orientation }: { orientation: Orientation }) {
  const portrait = orientation === "portrait";
  const { board, decks, players, currentPlayerIndex, nobles, isDiscardingMode, nobleChoices, reserveCard, reserveFromDeck, buyCard } = useGameStore();
  const isWaiting = isDiscardingMode || nobleChoices.length > 0;
  const currentPlayer = players[currentPlayerIndex];
  const canReserve = currentPlayer.reservedCards.length < MAX_RESERVED;
  const emptyNobleSlots = Math.max(0, 3 - nobles.length);

  return (
    <section
      aria-label="게임 보드"
      className={cn("flex gap-5 transition-opacity", portrait && "flex-col items-center", isWaiting && "pointer-events-none opacity-40")}
    >
      {/* 귀족 */}
      <div className={cn("flex gap-3", portrait ? "flex-row items-center" : "flex-col pt-1")}>
        <h2 className={cn("text-center font-display text-sm text-mist", portrait && "mr-1")}>귀족</h2>
        {nobles.map((noble) => (
          <div key={noble.id} data-fly={`noble-${noble.id}`}>
            <NobleTile noble={noble} />
          </div>
        ))}
        {Array.from({ length: emptyNobleSlots }, (_, i) => (
          <EmptyNobleSlot key={i} />
        ))}
      </div>

      {/* 카드 */}
      <div className="flex flex-col gap-3">
        {LEVEL_ORDER.map((level) => (
          <div key={level} className="flex items-center gap-3">
            <DeckPile
              level={level}
              count={decks[level].length}
              narrow={portrait}
              canReserve={canReserve}
              onReserve={() => reserveFromDeck(level)}
            />
            {!portrait && <div className="mx-1 h-28 w-px bg-gradient-to-b from-transparent via-mist/30 to-transparent" />}
            {board[level].map((card, i) => (
              <BoardCard
                key={card.id}
                dealDelay={(3 - level) * 120 + i * 60}
                card={card}
                affordable={canAfford(currentPlayer, card)}
                canReserve={canReserve}
                onBuy={() => buyCard(card)}
                onReserve={() => reserveCard(card)}
              />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
