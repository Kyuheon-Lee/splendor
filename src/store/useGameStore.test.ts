import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAVE_VERSION, migrateSavedGame, useGameStore } from "./useGameStore";
import { canAfford, sumTokens } from "@/lib/game/rules";
import { BaseGem, Card, GameState, GemColor } from "@/types/game";

const BASE: BaseGem[] = ["white", "blue", "green", "red", "black"];
const ALL: GemColor[] = [...BASE, "gold"];
const TOTAL_TOKENS = 4 * 5 + 5; // 2인 기준
const TOTAL_CARDS = 90;

/** 시드 고정 난수 (mulberry32) */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const state = () => useGameStore.getState();
const current = () => state().players[state().currentPlayerIndex];
const patchCurrent = (patch: Partial<GameState["players"][number]>) => {
  const { players, currentPlayerIndex } = state();
  useGameStore.setState({ players: players.map((p, i) => (i === currentPlayerIndex ? { ...p, ...patch } : p)) });
};

/** 서로 다른 색 3개를 가져와 차례를 넘긴다 */
const takeThree = (colors: BaseGem[] = ["white", "blue", "green"]) => {
  for (const c of colors) state().selectToken(c);
  state().confirmTokens();
};

const countTokens = (s: GameState) => sumTokens(s.tokens) + s.players.reduce((n, p) => n + sumTokens(p.tokens), 0);
const countCards = (s: GameState) =>
  ([1, 2, 3] as const).reduce((n, l) => n + s.board[l].length + s.decks[l].length, 0) +
  s.players.reduce((n, p) => n + p.cards.length + p.reservedCards.length, 0);

beforeEach(() => {
  vi.spyOn(Math, "random").mockImplementation(seeded(42));
  state().startNewGame();
});

afterEach(() => vi.restoreAllMocks());

describe("새 게임", () => {
  it("레벨마다 4장씩 깔고 귀족 3명을 놓는다", () => {
    const s = state();
    expect([s.board[1].length, s.board[2].length, s.board[3].length]).toEqual([4, 4, 4]);
    expect([s.decks[1].length, s.decks[2].length, s.decks[3].length]).toEqual([36, 26, 16]);
    expect(s.nobles).toHaveLength(3);
    expect(s.currentPlayerIndex).toBe(0);
    expect(countTokens(s)).toBe(TOTAL_TOKENS);
  });
});

describe("토큰 가져오기", () => {
  it("서로 다른 색 3개를 가져오면 차례가 넘어간다", () => {
    state().selectToken("white");
    state().selectToken("blue");
    state().selectToken("green");
    state().confirmTokens();

    const p1 = state().players[0];
    expect(p1.tokens).toMatchObject({ white: 1, blue: 1, green: 1 });
    expect(state().tokens).toMatchObject({ white: 3, blue: 3, green: 3 });
    expect(state().currentPlayerIndex).toBe(1);
    expect(state().selectedTokens).toEqual({ white: 0, blue: 0, green: 0, red: 0, black: 0 });
  });

  it("같은 색 2개는 은행에 4개 이상 있을 때만 고를 수 있다", () => {
    state().selectToken("red");
    state().selectToken("red");
    expect(state().selectedTokens.red).toBe(2);

    state().cancelSelection();
    useGameStore.setState({ tokens: { ...state().tokens, red: 3 } });
    state().selectToken("red");
    state().selectToken("red");
    expect(state().selectedTokens.red).toBe(1);
  });

  it("같은 색 2개와 다른 색을 섞을 수 없다", () => {
    state().selectToken("red");
    state().selectToken("red");
    state().selectToken("blue");
    expect(state().selectedTokens).toMatchObject({ red: 2, blue: 0 });
  });

  it("아무것도 고르지 않으면 확정해도 차례가 넘어가지 않는다", () => {
    state().confirmTokens();
    expect(state().currentPlayerIndex).toBe(0);
  });

  it("10개를 넘으면 반납 모드가 되고, 10개로 줄이면 차례가 넘어간다", () => {
    patchCurrent({ tokens: { white: 2, blue: 2, green: 2, red: 2, black: 1, gold: 0 } });
    useGameStore.setState({ tokens: { white: 2, blue: 2, green: 2, red: 2, black: 3, gold: 5 } });
    state().selectToken("white");
    state().selectToken("blue");
    state().selectToken("green");
    state().confirmTokens();

    expect(state().isDiscardingMode).toBe(true);
    expect(state().currentPlayerIndex).toBe(0);

    state().selectToken("red"); // 반납 중에는 다른 행동이 막힌다
    expect(state().selectedTokens.red).toBe(0);

    state().discardToken("white");
    expect(state().isDiscardingMode).toBe(true);
    state().discardToken("white");
    expect(state().isDiscardingMode).toBe(false);
    expect(sumTokens(state().players[0].tokens)).toBe(10);
    expect(state().currentPlayerIndex).toBe(1);
  });
});

describe("카드 예약", () => {
  it("예약하면 골드 1개를 받고 보드 빈자리가 채워진다", () => {
    const target = state().board[1][0];
    const deckTop = state().decks[1][0];
    state().reserveCard(target);

    const p1 = state().players[0];
    expect(p1.reservedCards.map((c) => c.id)).toEqual([target.id]);
    expect(p1.tokens.gold).toBe(1);
    expect(state().tokens.gold).toBe(4);
    expect(state().board[1][0].id).toBe(deckTop.id);
  });

  it("3장까지만 예약할 수 있다", () => {
    patchCurrent({ reservedCards: state().decks[3].slice(0, 3) });
    const target = state().board[1][0];
    state().reserveCard(target);
    expect(current().reservedCards).toHaveLength(3);
    expect(state().board[1][0].id).toBe(target.id);
  });

  it("골드가 없어도 예약은 된다", () => {
    useGameStore.setState({ tokens: { ...state().tokens, gold: 0 } });
    state().reserveCard(state().board[2][0]);
    expect(state().players[0].reservedCards).toHaveLength(1);
    expect(state().players[0].tokens.gold).toBe(0);
  });
});

describe("카드 구매", () => {
  const cheapest = (): Card => state().board[1].reduce((a, b) => (sumTokens(a.cost) <= sumTokens(b.cost) ? a : b));

  it("토큰이 부족하면 살 수 없다", () => {
    const target = cheapest();
    state().buyCard(target);
    expect(state().players[0].cards).toHaveLength(0);
    expect(state().currentPlayerIndex).toBe(0);
  });

  it("골드로 부족분을 채워 산다", () => {
    const target = cheapest();
    patchCurrent({ tokens: { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 5 } });
    useGameStore.setState({ tokens: { ...state().tokens, gold: 0 } });
    state().buyCard(target);

    const p1 = state().players[0];
    expect(p1.cards.map((c) => c.id)).toEqual([target.id]);
    expect(p1.tokens.gold).toBe(5 - sumTokens(target.cost));
    expect(state().tokens.gold).toBe(sumTokens(target.cost));
  });

  it("예약한 카드를 사면 예약 목록에서 빠진다", () => {
    const target = state().board[1][0];
    state().reserveCard(target);
    takeThree(); // 플레이어 2 차례 넘기기

    patchCurrent({ tokens: { white: 7, blue: 7, green: 7, red: 7, black: 7, gold: 0 } });
    state().buyCard(target, true);
    expect(state().players[0].reservedCards).toHaveLength(0);
    expect(state().players[0].cards.map((c) => c.id)).toEqual([target.id]);
  });

  it("보드에 없는 카드는 살 수 없다", () => {
    const notOnBoard = state().decks[1][5];
    patchCurrent({ tokens: { white: 7, blue: 7, green: 7, red: 7, black: 7, gold: 0 } });
    state().buyCard(notOnBoard);
    expect(state().players[0].cards).toHaveLength(0);
  });
});

describe("게임 종료", () => {
  it("15점에 도달해도 라운드가 끝날 때까지 진행한다", () => {
    patchCurrent({ score: 15 });
    takeThree();
    expect(state().isGameOver).toBe(false);
    expect(state().lastRound).toBe(true);

    takeThree(["red", "black", "white"]);
    expect(state().isGameOver).toBe(true);
    expect(state().winnerIds).toEqual([1]);
  });

  it("게임이 끝나면 행동할 수 없다", () => {
    useGameStore.setState({ isGameOver: true });
    state().selectToken("white");
    state().reserveCard(state().board[1][0]);
    expect(state().selectedTokens.white).toBe(0);
    expect(state().players[0].reservedCards).toHaveLength(0);
  });
});

describe("무작위 대국", () => {
  it("200판 동안 토큰과 카드 총량이 보존된다", () => {
    for (let seed = 1; seed <= 200; seed++) {
      vi.spyOn(Math, "random").mockImplementation(seeded(seed));
      const pick = seeded(seed * 31 + 7);
      const r = (n: number) => Math.floor(pick() * n);
      state().startNewGame();

      for (let step = 0; step < 2000 && !state().isGameOver; step++) {
        const s = state();
        const p = s.players[s.currentPlayerIndex];
        const affordable = [...s.board[1], ...s.board[2], ...s.board[3]].filter((c) => canAfford(p, c));
        const affordableReserved = p.reservedCards.filter((c) => canAfford(p, c));

        if (s.nobleChoices.length) s.chooseNoble(s.nobleChoices[r(s.nobleChoices.length)]);
        else if (s.isDiscardingMode) s.discardToken(ALL[r(ALL.length)]);
        else if (affordableReserved.length) s.buyCard(affordableReserved[0], true);
        else if (affordable.length && r(3)) s.buyCard(affordable[r(affordable.length)]);
        else if (r(10) === 0) s.reserveFromDeck((1 + r(3)) as 1 | 2 | 3);
        else if (r(6) === 0) s.reserveCard(s.board[(1 + r(3)) as 1 | 2 | 3][0] ?? s.board[1][0]);
        else {
          for (let k = 0; k < 3; k++) state().selectToken(BASE[r(5)]);
          state().confirmTokens();
          state().cancelSelection();
          state().passTurn();
        }

        const after = state();
        expect(countTokens(after)).toBe(TOTAL_TOKENS);
        expect(countCards(after)).toBe(TOTAL_CARDS);
        for (const pl of after.players) {
          expect(Object.values(pl.tokens).every((n) => n >= 0)).toBe(true);
          expect(pl.reservedCards.length).toBeLessThanOrEqual(3);
        }
      }
    }
  });
});

describe("저장 데이터", () => {
  it("선택 중인 토큰은 저장하지 않는다", () => {
    state().selectToken("white");
    const saved = JSON.parse(localStorage.getItem("splendor-game-storage")!);
    expect(saved.state.selectedTokens).toBeUndefined();
    expect(saved.state.board).toBeDefined();
    expect(saved.version).toBe(SAVE_VERSION);
  });

  it("예전(v0) 저장 데이터의 winner를 winnerIds로 바꾼다", () => {
    const migrated = migrateSavedGame({ winner: { id: 2 }, selectedTokens: { white: 1 }, turn: 9 }, 0);
    expect(migrated).toEqual({ winnerIds: [2], turn: 9 });
    expect(migrateSavedGame({ winner: null }, 0)).toEqual({ winnerIds: [] });
  });
});

describe("토큰 선택 규칙", () => {
  it("남은 색이 충분하면 서로 다른 색 2개만으로는 가져올 수 없다", () => {
    state().selectToken("white");
    state().selectToken("blue");
    state().confirmTokens();
    expect(state().currentPlayerIndex).toBe(0);
    expect(state().players[0].tokens.white).toBe(0);
  });

  it("은행에 남은 색이 2가지뿐이면 2개만 가져올 수 있다", () => {
    useGameStore.setState({ tokens: { white: 1, blue: 1, green: 0, red: 0, black: 0, gold: 5 } });
    state().selectToken("white");
    state().selectToken("blue");
    state().confirmTokens();
    expect(state().currentPlayerIndex).toBe(1);
    expect(state().players[0].tokens).toMatchObject({ white: 1, blue: 1 });
  });
});

describe("덱에서 비공개 예약", () => {
  it("덱 맨 위 카드를 예약하고 골드를 받는다", () => {
    const top = state().decks[2][0];
    const boardBefore = state().board[2].map((c) => c.id);
    state().reserveFromDeck(2);

    expect(state().players[0].reservedCards.map((c) => c.id)).toEqual([top.id]);
    expect(state().players[0].tokens.gold).toBe(1);
    expect(state().decks[2]).toHaveLength(25);
    expect(state().board[2].map((c) => c.id)).toEqual(boardBefore);
    expect(state().currentPlayerIndex).toBe(1);
  });

  it("덱이 비었으면 예약할 수 없다", () => {
    useGameStore.setState({ decks: { ...state().decks, 3: [] } });
    state().reserveFromDeck(3);
    expect(state().players[0].reservedCards).toHaveLength(0);
    expect(state().currentPlayerIndex).toBe(0);
  });
});

describe("귀족 방문", () => {
  const nobleA = { id: "na", points: 3, cost: { red: 1 } };
  const nobleB = { id: "nb", points: 3, cost: { red: 1 } };
  const redCard = (id: string): Card => ({ id, level: 1, gemColor: "red", points: 0, cost: {} });

  it("조건을 채운 귀족이 하나면 자동으로 방문한다", () => {
    useGameStore.setState({ nobles: [nobleA] });
    patchCurrent({ cards: [redCard("r1")] });
    takeThree();
    expect(state().players[0].nobles.map((n) => n.id)).toEqual(["na"]);
    expect(state().players[0].score).toBe(3);
    expect(state().nobles).toHaveLength(0);
  });

  it("여럿이면 고를 때까지 기다리고, 고르면 차례가 넘어간다", () => {
    useGameStore.setState({ nobles: [nobleA, nobleB] });
    patchCurrent({ cards: [redCard("r1")] });
    takeThree();

    expect(state().nobleChoices).toEqual(["na", "nb"]);
    expect(state().currentPlayerIndex).toBe(0);

    state().selectToken("red"); // 고르는 동안 다른 행동은 막힌다
    expect(state().selectedTokens.red).toBe(0);

    state().chooseNoble("nb");
    expect(state().players[0].nobles.map((n) => n.id)).toEqual(["nb"]);
    expect(state().nobles.map((n) => n.id)).toEqual(["na"]);
    expect(state().nobleChoices).toEqual([]);
    expect(state().currentPlayerIndex).toBe(1);
  });

  it("토큰 반납을 마친 뒤에 귀족이 방문한다", () => {
    useGameStore.setState({ nobles: [nobleA], tokens: { white: 4, blue: 4, green: 4, red: 4, black: 4, gold: 5 } });
    patchCurrent({ cards: [redCard("r1")], tokens: { white: 3, blue: 3, green: 2, red: 0, black: 0, gold: 0 } });
    takeThree();

    expect(state().isDiscardingMode).toBe(true);
    expect(state().players[0].nobles).toHaveLength(0);

    state().discardToken("white");
    expect(state().players[0].nobles.map((n) => n.id)).toEqual(["na"]);
    expect(state().currentPlayerIndex).toBe(1);
  });
});

describe("차례 넘기기", () => {
  it("할 수 있는 행동이 있으면 넘길 수 없다", () => {
    state().passTurn();
    expect(state().currentPlayerIndex).toBe(0);
  });

  it("할 수 있는 행동이 없으면 넘길 수 있다", () => {
    useGameStore.setState({ tokens: { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 } });
    patchCurrent({ reservedCards: state().decks[3].slice(0, 3) });
    state().passTurn();
    expect(state().currentPlayerIndex).toBe(1);
  });
});
