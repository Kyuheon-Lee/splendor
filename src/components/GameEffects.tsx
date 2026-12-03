"use client";

import { useEffect, useState } from "react";
import { useGameStore } from "@/store/useGameStore";
import { diffGameEvents, GameEvent } from "@/lib/game/events";
import { playSound } from "@/lib/sound";
import { Card, GemColor, Level, Noble } from "@/types/game";
import CardItem, { LEVEL_FRAMES } from "./CardItem";
import { GemCoin } from "./Gem";
import { NobleTile } from "./GameBoard";

/** 날아가는 물체의 원래 크기 (scale 계산 기준) */
const BASE_SIZE = {
  token: { w: 44, h: 44 },
  card: { w: 112, h: 156 },
  noble: { w: 92, h: 92 },
} as const;

type Flight =
  | { id: number; kind: "token"; color: GemColor; from: DOMRect; to: DOMRect; delay: number }
  | { id: number; kind: "card"; card: Card; from: DOMRect; to: DOMRect; delay: number }
  | { id: number; kind: "cardBack"; level: Level; from: DOMRect; to: DOMRect; delay: number }
  | { id: number; kind: "noble"; noble: Noble; from: DOMRect; to: DOMRect; delay: number };

type FlightPlan = { kind: Flight["kind"]; from: DOMRect; toSelector: string; delay: number } & (
  | { kind: "token"; color: GemColor }
  | { kind: "card"; card: Card }
  | { kind: "cardBack"; level: Level }
  | { kind: "noble"; noble: Noble }
);

const MAX_TOKEN_FLIGHTS_PER_COLOR = 3;
const TURN_SOUND_DELAY = 380;

let nextFlightId = 1;

const rectOf = (selector: string): DOMRect | null => {
  const el = document.querySelector(selector);
  return el ? el.getBoundingClientRect() : null;
};

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 사건 묶음에 맞는 효과음 하나를 고른다 (겹치면 시끄럽다) */
function playEventSounds(events: GameEvent[]) {
  const has = (type: GameEvent["type"]) => events.some((e) => e.type === type);
  const tokenEvents = events.filter((e) => e.type === "tokens");

  const pick = events.find((e) => e.type === "pick");
  if (pick) playSound("pick", pick.color);

  if (has("noble")) playSound("noble");
  else if (has("buy")) playSound("buy");
  else if (has("reserve")) playSound("reserve");
  else if (tokenEvents.some((e) => e.delta > 0)) playSound("take");
  else if (tokenEvents.some((e) => e.delta < 0)) playSound("spend");

  if (has("victory")) setTimeout(() => playSound("victory"), TURN_SOUND_DELAY);
  else if (has("turn")) setTimeout(() => playSound("turn"), TURN_SOUND_DELAY);
}

/**
 * 출발 위치는 지금(React가 다시 그리기 전) 재고, 도착 선택자는 다시 그린 뒤에 잰다.
 */
function planFlights(events: GameEvent[]): FlightPlan[] {
  const plans: FlightPlan[] = [];
  let delay = 0;

  for (const event of events) {
    if (event.type === "buy") {
      const from = rectOf(`[data-card-id="${event.card.id}"]`);
      if (from) plans.push({ kind: "card", card: event.card, from, toSelector: `[data-fly="p${event.player}-bonus-${event.card.gemColor}"]`, delay: 0 });
    }

    if (event.type === "reserve") {
      const to = `[data-fly="p${event.player}-reserved-${event.slot}"]`;
      const fromBoard = !event.fromDeck && rectOf(`[data-card-id="${event.card.id}"]`);
      const fromDeck = rectOf(`[data-fly="deck-${event.card.level}"]`);
      if (fromBoard) plans.push({ kind: "card", card: event.card, from: fromBoard, toSelector: to, delay: 0 });
      else if (fromDeck) plans.push({ kind: "cardBack", level: event.card.level, from: fromDeck, toSelector: to, delay: 0 });
    }

    if (event.type === "tokens") {
      const bank = `[data-fly="bank-${event.color}"]`;
      const own = `[data-fly="p${event.player}-token-${event.color}"]`;
      const [fromSel, toSel] = event.delta > 0 ? [bank, own] : [own, bank];
      const from = rectOf(fromSel);
      if (!from) continue;
      const count = Math.min(Math.abs(event.delta), MAX_TOKEN_FLIGHTS_PER_COLOR);
      for (let i = 0; i < count; i++) {
        plans.push({ kind: "token", color: event.color, from, toSelector: toSel, delay });
        delay += 70;
      }
    }

    if (event.type === "noble") {
      const from = rectOf(`[data-fly="noble-${event.noble.id}"]`);
      if (from) plans.push({ kind: "noble", noble: event.noble, from, toSelector: `[data-fly="p${event.player}-crown"]`, delay: 250 });
    }
  }

  return plans;
}

/** 물체 하나: 마운트되면 Web Animations API로 포물선을 그리며 날아간 뒤 사라진다 */
function FlyingItem({ flight, onDone }: { flight: Flight; onDone: (id: number) => void }) {
  const base = BASE_SIZE[flight.kind === "cardBack" ? "card" : flight.kind];
  const { from, to } = flight;

  const startScale = from.width / base.w;
  const endScale = Math.min(to.width / base.w, to.height / base.h);
  const startX = from.left;
  const startY = from.top;
  const endX = to.left + (to.width - base.w * endScale) / 2;
  const endY = to.top + (to.height - base.h * endScale) / 2;
  const lift = Math.min(120, Math.abs(endY - startY) * 0.35 + 40);

  const animate = (el: HTMLDivElement | null) => {
    if (!el || el.dataset.started) return;
    el.dataset.started = "1";
    const duration = flight.kind === "token" ? 520 : 680;
    const animation = el.animate(
      [
        { transform: `translate(${startX}px, ${startY}px) scale(${startScale})`, opacity: 1 },
        {
          transform: `translate(${(startX + endX) / 2}px, ${Math.min(startY, endY) - lift}px) scale(${(startScale + endScale) / 2 + 0.08})`,
          opacity: 1,
          offset: 0.5,
        },
        { transform: `translate(${endX}px, ${endY}px) scale(${endScale})`, opacity: 0.2 },
      ],
      { duration, delay: flight.delay, easing: "cubic-bezier(0.45, 0, 0.25, 1)", fill: "both" },
    );
    animation.onfinish = () => onDone(flight.id);
    animation.oncancel = () => onDone(flight.id);
  };

  return (
    <div
      ref={animate}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 origin-top-left drop-shadow-[0_10px_16px_rgb(0_0_0/0.6)]"
      style={{ transform: `translate(${startX}px, ${startY}px) scale(${startScale})`, opacity: 0 }}
    >
      {flight.kind === "token" && <GemCoin color={flight.color} count={1} size="md" className="text-transparent" />}
      {flight.kind === "card" && <CardItem card={flight.card} />}
      {flight.kind === "cardBack" && (
        <div
          className="h-[156px] w-28 rounded-xl p-[3px]"
          style={{ background: LEVEL_FRAMES[flight.level] }}
        >
          <div className="h-full w-full rounded-[9px] bg-[repeating-conic-gradient(from_0deg,#241b47_0deg_15deg,#1a1336_15deg_30deg)]" />
        </div>
      )}
      {flight.kind === "noble" && <NobleTile noble={flight.noble} />}
    </div>
  );
}

/** 게임 상태 변화를 지켜보며 효과음을 내고 토큰·카드가 날아가는 연출을 그린다 */
export default function GameEffects() {
  const [flights, setFlights] = useState<Flight[]>([]);

  useEffect(() => {
    return useGameStore.subscribe((next, prev) => {
      const events = diffGameEvents(prev, next);
      if (events.length === 0) return;

      playEventSounds(events);
      if (prefersReducedMotion()) return;

      const plans = planFlights(events);
      if (plans.length === 0) return;

      // 다시 그려진 뒤의 도착 위치를 잰다
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const ready: Flight[] = [];
          for (const plan of plans) {
            const to = rectOf(plan.toSelector);
            if (to) ready.push({ ...plan, id: nextFlightId++, to } as Flight);
          }
          if (ready.length) setFlights((current) => [...current, ...ready]);
        }),
      );
    });
  }, []);

  const remove = (id: number) => setFlights((current) => current.filter((f) => f.id !== id));

  return (
    <div className="pointer-events-none fixed inset-0 z-[80]">
      {flights.map((flight) => (
        <FlyingItem key={flight.id} flight={flight} onDone={remove} />
      ))}
    </div>
  );
}
