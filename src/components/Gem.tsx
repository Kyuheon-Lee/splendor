import { GEM_THEMES } from "@/constants/themes";
import { GemColor } from "@/types/game";
import { cn } from "@/lib/utils";

const COIN_SIZES = {
  sm: "w-8 h-8 text-sm",
  md: "w-11 h-11 text-base",
  lg: "w-14 h-14 text-xl",
} as const;

/** 원소 토큰: 테두리가 있는 코인 모양 */
export function GemCoin({
  color,
  count,
  size = "md",
  className,
  flyId,
}: {
  color: GemColor;
  count: number;
  size?: keyof typeof COIN_SIZES;
  className?: string;
  /** 날아가는 연출의 출발·도착 표시 */
  flyId?: string;
}) {
  const theme = GEM_THEMES[color];
  return (
    <span
      data-fly={flyId}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full font-bold tabular-nums",
        "shadow-[inset_0_-3px_0_rgb(0_0_0/0.35),inset_0_2px_0_rgb(255_255_255/0.35),0_3px_8px_rgb(0_0_0/0.5)]",
        "ring-2 ring-white/25",
        COIN_SIZES[size],
        theme.fill,
        theme.text,
        count === 0 && "opacity-35",
        className,
      )}
      style={{ ["--tw-ring-color" as string]: `${theme.aura}66` }}
    >
      <span aria-hidden className="absolute inset-[18%] rounded-full border border-current opacity-25" />
      <span className="relative">{count}</span>
    </span>
  );
}

/** 카드 비용: 토큰으로 내는 값이라 동그란 모양 */
export function CostPip({ color, amount, small = false }: { color: GemColor; amount: number; small?: boolean }) {
  const theme = GEM_THEMES[color];
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-bold tabular-nums ring-1 ring-black/40 shadow-md",
        small ? "w-4 h-4 text-[10px]" : "w-6 h-6 text-xs",
        theme.fill,
        theme.text,
      )}
      title={`${theme.name} ${amount}`}
    >
      {amount}
    </span>
  );
}

/** 귀족 조건·보너스: 카드 장수라서 세로로 긴 카드 모양 */
export function CardChip({
  color,
  amount,
  className,
  flyId,
}: {
  color: GemColor;
  amount: number;
  className?: string;
  flyId?: string;
}) {
  const theme = GEM_THEMES[color];
  return (
    <span
      data-fly={flyId}
      className={cn(
        "inline-flex h-6 w-[18px] items-center justify-center rounded-[4px] text-[11px] font-bold tabular-nums ring-1 ring-black/40 shadow",
        theme.fill,
        theme.text,
        amount === 0 && "opacity-30",
        className,
      )}
      title={`${theme.name} 카드 ${amount}장`}
    >
      {amount}
    </span>
  );
}
