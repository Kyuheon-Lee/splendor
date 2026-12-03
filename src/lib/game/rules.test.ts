import { describe, expect, it } from "vitest";
import { Card, Noble, Player } from "@/types/game";
import {
  calcPayment,
  canAfford,
  findVisitingNobles,
  hasAnyAction,
  isValidSelection,
  getBonuses,
  getWinnerIds,
  hasSavedGame,
  sumTokens,
  takeFromBoard,
} from "./rules";

const card = (id: string, partial: Partial<Card> = {}): Card => ({
  id,
  level: 1,
  gemColor: "white",
  points: 0,
  cost: {},
  ...partial,
});

const player = (partial: Partial<Player> = {}): Player => ({
  id: 1,
  name: "P",
  tokens: { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 },
  cards: [],
  reservedCards: [],
  nobles: [],
  score: 0,
  ...partial,
});

describe("sumTokens", () => {
  it("모든 색의 토큰을 더한다", () => {
    expect(sumTokens({ white: 1, blue: 2, gold: 3 })).toBe(6);
    expect(sumTokens({})).toBe(0);
  });
});

describe("getBonuses", () => {
  it("색별 카드 장수를 센다", () => {
    const bonuses = getBonuses([card("a", { gemColor: "red" }), card("b", { gemColor: "red" }), card("c", { gemColor: "blue" })]);
    expect(bonuses).toEqual({ white: 0, blue: 1, green: 0, red: 2, black: 0 });
  });
});

describe("calcPayment", () => {
  it("보너스만큼 비용이 줄어든다", () => {
    const p = player({
      cards: [card("b1", { gemColor: "blue" }), card("b2", { gemColor: "blue" })],
      tokens: { white: 0, blue: 1, green: 0, red: 0, black: 0, gold: 0 },
    });
    const payment = calcPayment(p, card("x", { cost: { blue: 3 } }));
    expect(payment).toEqual({ tokens: { blue: 1 }, affordable: true });
  });

  it("부족한 만큼 골드로 채운다", () => {
    const p = player({ tokens: { white: 1, blue: 0, green: 0, red: 0, black: 0, gold: 2 } });
    const payment = calcPayment(p, card("x", { cost: { white: 2, red: 1 } }));
    expect(payment).toEqual({ tokens: { white: 1, gold: 2 }, affordable: true });
  });

  it("골드로도 모자라면 살 수 없다", () => {
    const p = player({ tokens: { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 1 } });
    expect(canAfford(p, card("x", { cost: { green: 2 } }))).toBe(false);
  });

  it("보너스가 비용보다 많아도 음수로 내지 않는다", () => {
    const p = player({ cards: [card("g1", { gemColor: "green" }), card("g2", { gemColor: "green" })] });
    expect(calcPayment(p, card("x", { cost: { green: 1 } }))).toEqual({ tokens: {}, affordable: true });
  });
});

describe("findVisitingNobles", () => {
  const noble: Noble = { id: "n", points: 3, cost: { red: 2, blue: 1 } };

  it("카드 보너스가 조건을 채우면 귀족을 찾는다", () => {
    const p = player({
      cards: [card("r1", { gemColor: "red" }), card("r2", { gemColor: "red" }), card("b1", { gemColor: "blue" })],
    });
    expect(findVisitingNobles(p, [noble])).toEqual([noble]);
  });

  it("토큰은 조건에 포함되지 않는다", () => {
    const p = player({ tokens: { white: 0, blue: 5, green: 0, red: 5, black: 0, gold: 0 } });
    expect(findVisitingNobles(p, [noble])).toEqual([]);
  });
});

describe("takeFromBoard", () => {
  const board = { 1: [card("a"), card("b")], 2: [], 3: [] };

  it("빈자리를 덱 맨 위 카드로 채운다", () => {
    const decks = { 1: [card("c"), card("d")], 2: [], 3: [] };
    const result = takeFromBoard(board, decks, board[1][0]);
    expect(result.board[1].map((c) => c.id)).toEqual(["c", "b"]);
    expect(result.decks[1].map((c) => c.id)).toEqual(["d"]);
  });

  it("덱이 비었으면 카드만 빠진다", () => {
    const result = takeFromBoard(board, { 1: [], 2: [], 3: [] }, board[1][1]);
    expect(result.board[1].map((c) => c.id)).toEqual(["a"]);
  });

  it("원본을 바꾸지 않는다", () => {
    const decks = { 1: [card("c")], 2: [], 3: [] };
    takeFromBoard(board, decks, board[1][0]);
    expect(board[1].map((c) => c.id)).toEqual(["a", "b"]);
    expect(decks[1]).toHaveLength(1);
  });
});

describe("getWinnerIds", () => {
  it("점수가 가장 높은 사람이 이긴다", () => {
    expect(getWinnerIds([player({ id: 1, score: 15 }), player({ id: 2, score: 16 })])).toEqual([2]);
  });

  it("동점이면 카드가 적은 사람이 이긴다", () => {
    const a = player({ id: 1, score: 15, cards: [card("1"), card("2")] });
    const b = player({ id: 2, score: 15, cards: [card("3")] });
    expect(getWinnerIds([a, b])).toEqual([2]);
  });

  it("점수와 카드 수가 같으면 공동 우승", () => {
    const a = player({ id: 1, score: 15, cards: [card("1")] });
    const b = player({ id: 2, score: 15, cards: [card("2")] });
    expect(getWinnerIds([a, b])).toEqual([1, 2]);
  });
});

describe("hasSavedGame", () => {
  it("보드나 덱에 카드가 있으면 저장된 게임이 있다", () => {
    expect(hasSavedGame({ board: { 1: [], 2: [], 3: [] }, decks: { 1: [], 2: [], 3: [] } })).toBe(false);
    expect(hasSavedGame({ board: { 1: [card("a")], 2: [], 3: [] }, decks: { 1: [], 2: [], 3: [] } })).toBe(true);
  });
});

describe("isValidSelection", () => {
  const full = { white: 4, blue: 4, green: 4, red: 4, black: 4, gold: 5 };
  const sel = (partial: Partial<Record<"white" | "blue" | "green" | "red" | "black", number>>) => ({
    white: 0, blue: 0, green: 0, red: 0, black: 0, ...partial,
  });

  it("서로 다른 색 3개 또는 같은 색 2개만 허용한다", () => {
    expect(isValidSelection(sel({ white: 1, blue: 1, green: 1 }), full)).toBe(true);
    expect(isValidSelection(sel({ red: 2 }), full)).toBe(true);
    expect(isValidSelection(sel({ white: 1, blue: 1 }), full)).toBe(false);
    expect(isValidSelection(sel({ white: 1 }), full)).toBe(false);
    expect(isValidSelection(sel({}), full)).toBe(false);
  });

  it("남은 색이 3가지보다 적으면 그만큼만 가져가도 된다", () => {
    const twoColors = { white: 2, blue: 1, green: 0, red: 0, black: 0, gold: 5 };
    expect(isValidSelection(sel({ white: 1, blue: 1 }), twoColors)).toBe(true);
    expect(isValidSelection(sel({ white: 1 }), twoColors)).toBe(false);
  });
});

describe("hasAnyAction", () => {
  const emptyBank = { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 };
  const base = {
    currentPlayerIndex: 0,
    board: { 1: [card("a", { cost: { red: 3 } })], 2: [], 3: [] },
    decks: { 1: [], 2: [], 3: [] },
  };

  it("가져올 토큰이 있으면 행동할 수 있다", () => {
    expect(hasAnyAction({ ...base, players: [player()], tokens: { ...emptyBank, red: 1 } })).toBe(true);
  });

  it("토큰이 없어도 예약할 수 있으면 행동할 수 있다", () => {
    expect(hasAnyAction({ ...base, players: [player()], tokens: emptyBank })).toBe(true);
  });

  it("토큰도 없고 예약도 꽉 찼고 살 카드도 없으면 행동할 수 없다", () => {
    const full = player({ reservedCards: [card("x", { cost: { red: 9 } }), card("y", { cost: { red: 9 } }), card("z", { cost: { red: 9 } })] });
    expect(hasAnyAction({ ...base, players: [full], tokens: emptyBank })).toBe(false);
  });
});
