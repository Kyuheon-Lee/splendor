"use client";

import { useGameStore } from "@/store/useGameStore";
import { GEM_ORDER, GEM_THEMES } from "@/constants/themes";
import { BaseGem } from "@/types/game";
import { MAX_TOKENS, countAvailableColors, hasAnyAction, isValidSelection, sumTokens } from "@/lib/game/rules";
import { cn } from "@/lib/utils";
import { GemCoin } from "./Gem";
import type { Orientation } from "./GameStage";

/** 지금 해야 할 일을 한 문장으로 */
function useActionHint(canAct: boolean, isSelectionValid: boolean): string {
  const { players, currentPlayerIndex, selectedTokens, tokens, isDiscardingMode, nobleChoices } = useGameStore();
  if (nobleChoices.length > 0) return "방문할 귀족을 한 명 고르세요.";
  if (isDiscardingMode) {
    const extra = sumTokens(players[currentPlayerIndex].tokens) - MAX_TOKENS;
    return `토큰은 ${MAX_TOKENS}개까지 가질 수 있어요. 내 토큰을 눌러 ${extra}개를 돌려놓으세요.`;
  }
  if (!canAct) return "할 수 있는 행동이 없어요. 차례를 넘기세요.";

  const total = sumTokens(selectedTokens);
  if (total === 0) return "토큰을 고르거나, 카드나 덱을 눌러 구매·예약하세요.";
  if (isSelectionValid) return "이대로 가져갈 수 있어요.";

  const need = Math.min(3, countAvailableColors(tokens));
  return need === 3
    ? `서로 다른 색 3개, 또는 4개 이상 남은 색 2개를 골라요. (${total}/3)`
    : `남은 색이 ${need}가지뿐이라 서로 다른 색 ${need}개를 가져갈 수 있어요.`;
}

export default function GameBank({ orientation }: { orientation: Orientation }) {
  const portrait = orientation === "portrait";
  const state = useGameStore();
  const { tokens, selectedTokens, isDiscardingMode, nobleChoices, selectToken, cancelSelection, confirmTokens, passTurn } = state;
  const canAct = hasAnyAction(state);
  const isSelectionValid = isValidSelection(selectedTokens, tokens);
  const hint = useActionHint(canAct, isSelectionValid);
  const totalSelected = sumTokens(selectedTokens);
  const isWaiting = isDiscardingMode || nobleChoices.length > 0;

  return (
    <section
      aria-label="원소 샘"
      className={cn(
        "flex flex-col gap-4 rounded-2xl",
        portrait ? "w-full gap-3 px-4 py-3" : "w-60",
        "border border-mist/15 bg-dusk/60 p-4 shadow-[0_10px_30px_rgb(0_0_0/0.4)] backdrop-blur-md",
      )}
    >
      <h2 className={cn("font-display text-lg text-starlight", portrait && "sr-only")}>원소 샘</h2>

      <div className={cn("grid gap-x-2 gap-y-3", portrait ? "grid-cols-6" : "grid-cols-3", isWaiting && "pointer-events-none opacity-40")}>
        {GEM_ORDER.map((color) => {
          const isGold = color === "gold";
          const selected = isGold ? 0 : selectedTokens[color as BaseGem];
          return (
            <button
              key={color}
              disabled={isGold}
              onClick={() => !isGold && selectToken(color as BaseGem)}
              aria-label={`${GEM_THEMES[color].name} 토큰 ${tokens[color]}개${isGold ? " (카드를 예약하면 받습니다)" : ""}`}
              className={cn(
                "group relative flex flex-col items-center gap-1 rounded-xl py-1",
                isGold ? "cursor-default" : "cursor-pointer",
              )}
            >
              <GemCoin
                flyId={`bank-${color}`}
                color={color}
                count={tokens[color] - selected}
                size="lg"
                className={cn(
                  "transition-transform",
                  !isGold && "group-hover:-translate-y-1",
                  selected > 0 && "-translate-y-1 ring-4 ring-rune",
                )}
              />
              {selected > 0 && (
                <span className="absolute -right-0.5 top-0 rounded-full bg-rune px-1.5 text-xs font-bold text-amber-950 shadow">
                  +{selected}
                </span>
              )}
              <span className="text-xs text-mist">{GEM_THEMES[color].name}</span>
            </button>
          );
        })}
      </div>

      <div className={cn("flex flex-col gap-4", portrait && "flex-row items-center gap-3")}>
        <p aria-live="polite" className={cn("text-sm leading-relaxed", portrait && "flex-1", isWaiting || !canAct ? "text-rune" : "text-mist")}>
          {hint}
        </p>

        <div className={cn("flex gap-2", portrait && "shrink-0", isWaiting && "invisible")}>
        {canAct ? (
          <button
            onClick={confirmTokens}
            disabled={!isSelectionValid}
            className={cn(
              "flex-1 rounded-xl py-2.5 font-bold transition-transform",
              isSelectionValid
                ? "cursor-pointer bg-rune text-amber-950 shadow-[0_4px_14px_rgb(233_185_92/0.35)] active:scale-95"
                : "cursor-not-allowed bg-white/10 text-white/35",
            )}
          >
            토큰 가져오기
          </button>
        ) : (
          <button
            onClick={passTurn}
            className="flex-1 cursor-pointer rounded-xl bg-rune py-2.5 font-bold text-amber-950 transition-transform active:scale-95"
          >
            차례 넘기기
          </button>
        )}
        <button
          onClick={cancelSelection}
          disabled={totalSelected === 0}
          className={cn("rounded-xl px-3 text-sm text-mist", totalSelected > 0 ? "cursor-pointer hover:text-starlight" : "invisible")}
        >
          다시 고르기
        </button>
        </div>
      </div>
    </section>
  );
}
