import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGameStore } from "@/store/useGameStore";
import { GameState } from "@/types/game";
import { diffGameEvents, GameEvent } from "./events";

/** store 행동 하나가 만들어내는 사건을 모은다 (행동 하나에 set이 여러 번 일어난다) */
function recordEvents(action: () => void): GameEvent[] {
  const events: GameEvent[] = [];
  const unsubscribe = useGameStore.subscribe((next, prev) => events.push(...diffGameEvents(prev, next)));
  action();
  unsubscribe();
  return events;
}

const state = () => useGameStore.getState();

beforeEach(() => {
  let seed = 7;
  vi.spyOn(Math, "random").mockImplementation(() => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646);
  state().startNewGame();
});

afterEach(() => vi.restoreAllMocks());

describe("diffGameEvents", () => {
  it("토큰 고르기", () => {
    expect(recordEvents(() => state().selectToken("red"))).toEqual([{ type: "pick", color: "red" }]);
  });

  it("토큰 가져오기 → 은행에서 플레이어로, 그리고 차례 전환", () => {
    state().selectToken("white");
    state().selectToken("blue");
    state().selectToken("green");
    const events = recordEvents(() => state().confirmTokens());
    expect(events).toEqual([
      { type: "tokens", player: 0, color: "white", delta: 1 },
      { type: "tokens", player: 0, color: "blue", delta: 1 },
      { type: "tokens", player: 0, color: "green", delta: 1 },
      { type: "turn", player: 1 },
    ]);
  });

  it("보드 카드 예약 → 예약 칸 0번, 골드 1개", () => {
    const card = state().board[2][1];
    const events = recordEvents(() => state().reserveCard(card));
    expect(events).toContainEqual({ type: "reserve", player: 0, card, slot: 0, fromDeck: false });
    expect(events).toContainEqual({ type: "tokens", player: 0, color: "gold", delta: 1 });
  });

  it("덱 예약은 fromDeck", () => {
    const top = state().decks[3][0];
    const events = recordEvents(() => state().reserveFromDeck(3));
    expect(events).toContainEqual({ type: "reserve", player: 0, card: top, slot: 0, fromDeck: true });
  });

  it("구매 → 카드와 지불 토큰", () => {
    const card = state().board[1][0];
    const { players } = state();
    useGameStore.setState({
      players: players.map((p, i) => (i === 0 ? { ...p, tokens: { white: 5, blue: 5, green: 5, red: 5, black: 5, gold: 0 } } : p)),
    });
    const events = recordEvents(() => state().buyCard(card));
    expect(events[0]).toEqual({ type: "buy", player: 0, card, fromReserved: false });
    expect(events.filter((e) => e.type === "tokens").every((e) => e.type === "tokens" && e.delta < 0)).toBe(true);
  });

  it("새 게임은 사건으로 보지 않는다", () => {
    const prev = state() as GameState;
    const next = { ...prev, players: [prev.players[0]] };
    expect(diffGameEvents(prev, next)).toEqual([]);
  });
});
