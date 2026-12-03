"use client";

import { useGameStore } from "@/store/useGameStore";
import { GEM_ORDER, GEM_THEMES } from "@/constants/themes";
import { BaseGem } from "@/types/game";
import { MAX_TOKENS, sumTokens } from "@/lib/game/rules";
import { cn } from "@/lib/utils";
import { GemCoin } from "./Gem";
import type { Orientation } from "./GameStage";

/** 지금 해야 할 일을 한 문장으로 */
function useActionHint(): string {
  const { players, currentPlayerIndex, selectedTokens, isDiscardingMode } = useGameStore();
  if (isDiscardingMode) {
    const extra = sumTokens(players[currentPlayerIndex].tokens) - MAX_TOKENS;
    return `토큰은 ${MAX_TOKENS}개까지 가질 수 있어요. 내 토큰을 눌러 ${extra}개를 돌려놓으세요.`;
  }
  if (sumTokens(selectedTokens) > 0) {
    return "서로 다른 색 3개, 또는 4개 이상 남은 색 2개를 가져갈 수 있어요.";
  }
  return "토큰을 고르거나, 카드를 눌러 구매·예약하세요.";
}

export default function GameBank({ orientation }: { orientation: Orientation }) {
  const portrait = orientation === "portrait";
  const { tokens, selectedTokens, isDiscardingMode, selectToken, cancelSelection, confirmTokens } = useGameStore();
  const hint = useActionHint();
  const totalSelected = sumTokens(selectedTokens);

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

      <div className={cn("grid gap-x-2 gap-y-3", portrait ? "grid-cols-6" : "grid-cols-3", isDiscardingMode && "pointer-events-none opacity-40")}>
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
        <p aria-live="polite" className={cn("text-sm leading-relaxed", portrait && "flex-1", isDiscardingMode ? "text-rune" : "text-mist")}>
          {hint}
        </p>

        <div className={cn("flex gap-2", portrait && "shrink-0", isDiscardingMode && "invisible")}>
        <button
          onClick={confirmTokens}
          disabled={totalSelected === 0}
          className={cn(
            "flex-1 rounded-xl py-2.5 font-bold transition-transform",
            totalSelected > 0
              ? "cursor-pointer bg-rune text-amber-950 shadow-[0_4px_14px_rgb(233_185_92/0.35)] active:scale-95"
              : "cursor-not-allowed bg-white/10 text-white/35",
          )}
        >
          토큰 가져오기
        </button>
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
