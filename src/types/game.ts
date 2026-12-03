export type GemColor = "white" | "blue" | "green" | "red" | "black" | "gold";

/** 골드(조커)를 제외한 기본 보석 색 */
export type BaseGem = Exclude<GemColor, "gold">;

export type Level = 1 | 2 | 3;

export type TokenCounts = Record<GemColor, number>;

export type Cost = Partial<Record<BaseGem, number>>;

export interface Card {
  id: string;
  level: Level;
  gemColor: BaseGem;
  points: number;
  cost: Cost;
}

export interface Noble {
  id: string;
  points: number;
  cost: Cost;
}

export interface Player {
  id: number;
  name: string;
  tokens: TokenCounts;
  cards: Card[];
  reservedCards: Card[];
  nobles: Noble[];
  score: number;
}

export interface GameState {
  players: Player[];
  currentPlayerIndex: number;
  tokens: TokenCounts;
  decks: Record<Level, Card[]>;
  board: Record<Level, Card[]>;
  nobles: Noble[];
  turn: number;
  selectedTokens: Record<BaseGem, number>;
  isDiscardingMode: boolean; // 토큰 반납 모드 여부
  isGameOver: boolean;
  winnerIds: number[]; // 완전 동점이면 여러 명
  nobleChoices: string[]; // 방문 조건을 채운 귀족이 여럿일 때 고를 후보 id
  lastRound: boolean;
}
