import { BaseGem, Card, Cost, GameState, GemColor, Level, Noble, Player } from "@/types/game";

export const BASE_GEMS: readonly BaseGem[] = ["white", "blue", "green", "red", "black"];
export const LEVELS: readonly Level[] = [1, 2, 3];

export const MAX_TOKENS = 10;
export const MAX_RESERVED = 3;
export const WINNING_SCORE = 15;
/** 같은 색 2개를 가져가려면 은행에 남아 있어야 하는 최소 개수 */
export const MIN_BANK_FOR_DOUBLE = 4;

export const EMPTY_SELECTION: Readonly<Record<BaseGem, number>> = { white: 0, blue: 0, green: 0, red: 0, black: 0 };

/** Object.entries의 키 타입을 유지하는 헬퍼 */
export const typedEntries = <K extends string, V>(obj: Partial<Record<K, V>>): [K, V][] =>
  Object.entries(obj) as [K, V][];

export const shuffle = <T>(array: readonly T[]): T[] => {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

export const sumTokens = (tokens: Partial<Record<GemColor, number>>): number =>
  Object.values(tokens).reduce<number>((total, count) => total + (count ?? 0), 0);

/** 구매한 카드로 얻은 색별 영구 보너스 */
export const getBonuses = (cards: Card[]): Record<BaseGem, number> => {
  const bonuses = { ...EMPTY_SELECTION };
  for (const card of cards) bonuses[card.gemColor]++;
  return bonuses;
};

export interface Payment {
  /** 색별로 지불할 토큰 (gold 포함) */
  tokens: Partial<Record<GemColor, number>>;
  affordable: boolean;
}

/** 보너스를 적용한 뒤 부족분은 골드로 채우는 지불 계산 */
export const calcPayment = (player: Player, card: Card): Payment => {
  const bonuses = getBonuses(player.cards);
  const tokens: Partial<Record<GemColor, number>> = {};
  let gold = 0;

  for (const [color, required] of typedEntries<BaseGem, number>(card.cost)) {
    const netCost = Math.max(0, required - bonuses[color]);
    if (netCost === 0) continue;
    const paid = Math.min(netCost, player.tokens[color]);
    if (paid > 0) tokens[color] = paid;
    gold += netCost - paid;
  }

  if (gold > 0) tokens.gold = gold;
  return { tokens, affordable: player.tokens.gold >= gold };
};

export const canAfford = (player: Player, card: Card): boolean => calcPayment(player, card).affordable;

const meetsCost = (bonuses: Record<BaseGem, number>, cost: Cost): boolean =>
  typedEntries<BaseGem, number>(cost).every(([color, required]) => bonuses[color] >= required);

/** 방문 조건을 만족하는 모든 귀족 (여럿이면 플레이어가 하나를 고른다) */
export const findVisitingNobles = (player: Player, nobles: Noble[]): Noble[] => {
  const bonuses = getBonuses(player.cards);
  return nobles.filter(noble => meetsCost(bonuses, noble.cost));
};

/** 은행에 남아 있는 기본 색 수 */
export const countAvailableColors = (bank: Partial<Record<GemColor, number>>): number =>
  BASE_GEMS.filter(color => (bank[color] ?? 0) > 0).length;

/**
 * 토큰 선택이 규칙에 맞는지: 같은 색 2개, 또는 서로 다른 색 3개.
 * 은행에 남은 색이 3가지보다 적을 때만 그 수만큼 적게 가져갈 수 있다.
 */
export const isValidSelection = (
  selected: Record<BaseGem, number>,
  bank: Partial<Record<GemColor, number>>,
): boolean => {
  const counts = Object.values(selected);
  const total = counts.reduce((a, b) => a + b, 0);
  if (total === 0) return false;
  if (counts.some(n => n === 2)) return total === 2;
  return total === Math.min(3, countAvailableColors(bank));
};

/** 현재 플레이어가 할 수 있는 행동이 하나라도 있는지 (없으면 차례를 넘길 수 있다) */
export const hasAnyAction = (state: Pick<GameState, "players" | "currentPlayerIndex" | "tokens" | "board" | "decks">): boolean => {
  const player = state.players[state.currentPlayerIndex];
  if (countAvailableColors(state.tokens) > 0) return true;

  const boardCards = LEVELS.flatMap(level => state.board[level]);
  const anyCardLeft = boardCards.length > 0 || LEVELS.some(level => state.decks[level].length > 0);
  if (player.reservedCards.length < MAX_RESERVED && anyCardLeft) return true;

  return [...boardCards, ...player.reservedCards].some(card => canAfford(player, card));
};

/** 보드에서 카드를 빼고 같은 레벨 덱의 맨 위 카드로 채운다 */
export const takeFromBoard = (
  board: GameState["board"],
  decks: GameState["decks"],
  card: Card,
): { board: GameState["board"]; decks: GameState["decks"] } => {
  const row = [...board[card.level]];
  const index = row.findIndex(c => c.id === card.id);
  if (index === -1) return { board, decks };

  const [nextCard, ...restDeck] = decks[card.level];
  if (nextCard) {
    row[index] = nextCard;
  } else {
    row.splice(index, 1);
  }

  return {
    board: { ...board, [card.level]: row },
    decks: nextCard ? { ...decks, [card.level]: restDeck } : decks,
  };
};

/** 순위 비교: 점수 내림차순, 동점이면 구매 카드 수 오름차순 */
export const comparePlayers = (a: Player, b: Player): number => {
  if (b.score !== a.score) return b.score - a.score;
  return a.cards.length - b.cards.length;
};

export const rankPlayers = (players: Player[]): Player[] => [...players].sort(comparePlayers);

/** 완전 동점이면 여러 명 */
export const getWinnerIds = (players: Player[]): number[] => {
  const [top] = rankPlayers(players);
  return players.filter(p => comparePlayers(p, top) === 0).map(p => p.id);
};

/** 진행 중(또는 종료된) 게임이 저장되어 있는지 여부 */
export const hasSavedGame = (state: Pick<GameState, "board" | "decks">): boolean =>
  LEVELS.some(level => state.board[level].length > 0 || state.decks[level].length > 0);
