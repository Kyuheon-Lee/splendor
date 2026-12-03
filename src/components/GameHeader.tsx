"use client";

import Link from "next/link";
import { useGameStore } from "@/store/useGameStore";
import { WINNING_SCORE } from "@/lib/game/rules";
import { useSettingsStore } from "@/store/useSettingsStore";

export default function GameHeader() {
  const { turn, lastRound } = useGameStore();
  const { soundOn, toggleSound } = useSettingsStore();

  return (
    <header className="flex items-center justify-between px-1 text-sm text-mist">
      <Link href="/game" className="rounded-md px-2 py-1 transition-colors hover:text-starlight">
        ← 메뉴
      </Link>
      <span className="font-display text-base text-starlight">
        {lastRound ? (
          <span className="text-rune">마지막 라운드</span>
        ) : (
          `${turn}라운드`
        )}
      </span>
      <div className="flex items-center gap-4">
        <span>{WINNING_SCORE}점을 먼저 모으면 승리</span>
        <button
          onClick={toggleSound}
          aria-pressed={soundOn}
          className="cursor-pointer rounded-md px-2 py-1 transition-colors hover:text-starlight"
        >
          {soundOn ? "🔊 소리 켜짐" : "🔇 소리 꺼짐"}
        </button>
      </div>
    </header>
  );
}
