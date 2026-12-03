import { BaseGem, GemColor } from "@/types/game";

export interface GemTheme {
  /** 원소 이름 */
  name: string;
  /** 레벨 1~3 카드 아이콘 (골드는 하나) */
  icons: string[];
  /** 토큰·비용 표시의 바탕색 */
  fill: string;
  /** fill 위 글자색 */
  text: string;
  /** 배경 오라·카드 그라데이션에 쓰는 색 */
  aura: string;
}

/** 모든 색상 표현의 단일 출처 */
export const GEM_THEMES: Record<GemColor, GemTheme> = {
  white: { name: "바람", icons: ["༄", "☁️", "🌪️"], fill: "bg-slate-100", text: "text-slate-800", aura: "#bfe3ff" },
  blue: { name: "물", icons: ["💧", "🌊", "🌀"], fill: "bg-blue-500", text: "text-white", aura: "#3b82f6" },
  green: { name: "대지", icons: ["🌱", "🌲", "⛰️"], fill: "bg-emerald-500", text: "text-white", aura: "#10b981" },
  red: { name: "불", icons: ["🔥", "🌋", "☀️"], fill: "bg-orange-600", text: "text-white", aura: "#f97316" },
  black: { name: "공허", icons: ["🌑", "🌌", "🕳️"], fill: "bg-zinc-900", text: "text-violet-100", aura: "#8b5cf6" },
  gold: { name: "마력", icons: ["✨"], fill: "bg-amber-400", text: "text-amber-950", aura: "#f5c451" },
};

/** 골드를 제외한 원소 테마 (카드·보너스용) */
export const ELEMENT_THEMES = GEM_THEMES as Record<BaseGem, GemTheme>;

export const GEM_ORDER: readonly GemColor[] = ["white", "blue", "green", "red", "black", "gold"];
