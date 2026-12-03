import { Card as CardType, Level } from "@/types/game";
import { ELEMENT_THEMES } from "@/constants/themes";
import { typedEntries } from "@/lib/game/rules";
import { BaseGem } from "@/types/game";
import { cn } from "@/lib/utils";
import { CostPip } from "./Gem";

/** 레벨별 액자 테두리: 동 → 은 → 금 */
export const LEVEL_FRAMES: Record<Level, string> = {
  1: "linear-gradient(145deg,#d9a273,#7a4a2a 45%,#c48a5a)",
  2: "linear-gradient(145deg,#eef2fa,#7d879c 45%,#c9d2e3)",
  3: "linear-gradient(145deg,#ffe2a0,#a8741f 45%,#f3c768)",
};

const SIZES = {
  md: { box: "w-28 h-[156px]", points: "text-3xl", art: "text-5xl", badge: "w-7 h-7 text-sm" },
  sm: { box: "w-[68px] h-[94px]", points: "text-lg", art: "text-2xl", badge: "w-5 h-5 text-[10px]" },
} as const;

interface CardItemProps {
  card: CardType;
  size?: keyof typeof SIZES;
  className?: string;
}

export default function CardItem({ card, size = "md", className }: CardItemProps) {
  const theme = ELEMENT_THEMES[card.gemColor];
  const s = SIZES[size];
  const small = size === "sm";

  return (
    <div
      className={cn("relative shrink-0 rounded-xl p-[3px] shadow-[0_8px_18px_rgb(0_0_0/0.55)]", s.box, className)}
      style={{ background: LEVEL_FRAMES[card.level] }}
    >
      <div
        className="relative h-full w-full overflow-hidden rounded-[9px]"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${theme.aura}66, transparent 62%), linear-gradient(180deg, #2a2150, #140f29)`,
        }}
      >
        {/* 점수와 생산 원소 */}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-1.5">
          <span className={cn("font-display font-bold leading-none text-starlight drop-shadow-[0_2px_2px_rgb(0_0_0/0.9)]", s.points)}>
            {card.points > 0 ? card.points : ""}
          </span>
          <span
            className={cn("flex items-center justify-center rounded-full ring-1 ring-white/40", s.badge, theme.fill, theme.text)}
            title={`${theme.name} 보너스`}
          >
            {theme.icons[0]}
          </span>
        </div>

        {/* 원소 그림 */}
        <div className={cn("absolute inset-0 flex items-center justify-center drop-shadow-[0_6px_8px_rgb(0_0_0/0.5)]", s.art, !small && "pb-2")}>
          {theme.icons[card.level - 1]}
        </div>

        {/* 비용 */}
        <div className={cn("absolute bottom-1.5 left-1.5 flex flex-col-reverse", small ? "gap-0.5" : "gap-1")}>
          {typedEntries<BaseGem, number>(card.cost).map(([color, amount]) => (
            <CostPip key={color} color={color} amount={amount} small={small} />
          ))}
        </div>
      </div>
    </div>
  );
}
