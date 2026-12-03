import { BaseGem, Card, GameState, GemColor, Noble } from "@/types/game";
import { BASE_GEMS } from "./rules";

const ALL_GEMS: readonly GemColor[] = [...BASE_GEMS, "gold"];

/** 상태 변화에서 읽어낸, 연출·효과음을 붙일 사건 */
export type GameEvent =
  | { type: "pick"; color: BaseGem }
  /** delta > 0: 은행 → 플레이어, delta < 0: 플레이어 → 은행 */
  | { type: "tokens"; player: number; color: GemColor; delta: number }
  | { type: "buy"; player: number; card: Card; fromReserved: boolean }
  | { type: "reserve"; player: number; card: Card; slot: number; fromDeck: boolean }
  | { type: "noble"; player: number; noble: Noble }
  | { type: "turn"; player: number }
  | { type: "victory" };

type EventSource = Pick<
  GameState,
  "players" | "board" | "selectedTokens" | "currentPlayerIndex" | "isGameOver"
>;

const ids = (cards: { id: string }[]) => new Set(cards.map((c) => c.id));

/** 이전·다음 상태를 비교해 일어난 사건을 순서대로 돌려준다 */
export function diffGameEvents(prev: EventSource, next: EventSource): GameEvent[] {
  const events: GameEvent[] = [];

  // 새 게임처럼 플레이어 구성이 통째로 바뀌면 연출하지 않는다
  if (prev.players.length !== next.players.length) return events;

  for (const color of BASE_GEMS) {
    if (next.selectedTokens[color] > prev.selectedTokens[color]) events.push({ type: "pick", color });
  }

  next.players.forEach((after, player) => {
    const before = prev.players[player];
    if (before === after) return;

    const prevCards = ids(before.cards);
    const prevReserved = ids(before.reservedCards);
    const nextReserved = ids(after.reservedCards);
    const prevNobles = ids(before.nobles);

    for (const card of after.cards) {
      if (!prevCards.has(card.id)) {
        events.push({ type: "buy", player, card, fromReserved: prevReserved.has(card.id) && !nextReserved.has(card.id) });
      }
    }

    after.reservedCards.forEach((card, slot) => {
      if (!prevReserved.has(card.id)) {
        const wasOnBoard = prev.board[card.level].some((c) => c.id === card.id);
        events.push({ type: "reserve", player, card, slot, fromDeck: !wasOnBoard });
      }
    });

    for (const color of ALL_GEMS) {
      const delta = after.tokens[color] - before.tokens[color];
      if (delta !== 0) events.push({ type: "tokens", player, color, delta });
    }

    for (const noble of after.nobles) {
      if (!prevNobles.has(noble.id)) events.push({ type: "noble", player, noble });
    }
  });

  if (!prev.isGameOver && next.isGameOver) events.push({ type: "victory" });
  else if (prev.currentPlayerIndex !== next.currentPlayerIndex) events.push({ type: "turn", player: next.currentPlayerIndex });

  return events;
}
