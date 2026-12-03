import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { BaseGem, Card, GameState, GemColor, Player } from '@/types/game';
import { ALL_CARDS } from '@/data/cards';
import { ALL_NOBLES } from '@/data/nobles';
import {
  EMPTY_SELECTION,
  LEVELS,
  MAX_RESERVED,
  MAX_TOKENS,
  MIN_BANK_FOR_DOUBLE,
  WINNING_SCORE,
  calcPayment,
  findVisitingNoble,
  getWinnerIds,
  shuffle,
  sumTokens,
  takeFromBoard,
  typedEntries,
} from '@/lib/game/rules';

const BOARD_SIZE = 4;
const NOBLE_COUNT = 3; // 2인 규칙

/** 게임 종료 또는 토큰 반납 중에는 일반 행동을 할 수 없다 */
const isActionLocked = (state: GameState): boolean => state.isGameOver || state.isDiscardingMode;

interface GameActions {
  startNewGame: () => void;
  selectToken: (color: BaseGem) => void;
  cancelSelection: () => void;
  confirmTokens: () => void;
  discardToken: (color: GemColor) => void;
  reserveCard: (card: Card) => void;
  buyCard: (card: Card, isReserved?: boolean) => void;
  nextTurn: () => void;
}

const initialPlayer = (id: number, name: string): Player => ({
  id,
  name,
  tokens: { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 },
  cards: [],
  reservedCards: [],
  nobles: [],
  score: 0,
});

const initialState: GameState = {
  players: [initialPlayer(1, "플레이어 1"), initialPlayer(2, "플레이어 2")],
  currentPlayerIndex: 0,
  tokens: { white: 4, blue: 4, green: 4, red: 4, black: 4, gold: 5 }, // 2인 기준
  decks: { 1: [], 2: [], 3: [] },
  board: { 1: [], 2: [], 3: [] },
  nobles: [],
  turn: 1,
  selectedTokens: EMPTY_SELECTION,
  isDiscardingMode: false,
  isGameOver: false,
  winnerIds: [],
  lastRound: false,
};

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => {
      /**
       * 행동 공통 마무리: 귀족 방문 → 플레이어 반영 → 토큰 10개 초과 시 반납 모드, 아니면 턴 종료
       */
      const finishAction = (player: Player, patch: Partial<GameState> = {}) => {
        const { players, currentPlayerIndex, nobles } = get();

        const noble = findVisitingNoble(player, nobles);
        const updatedPlayer = noble
          ? { ...player, nobles: [...player.nobles, noble], score: player.score + noble.points }
          : player;

        const mustDiscard = sumTokens(updatedPlayer.tokens) > MAX_TOKENS;

        set({
          ...patch,
          players: players.map((p, i) => (i === currentPlayerIndex ? updatedPlayer : p)),
          nobles: noble ? nobles.filter(n => n.id !== noble.id) : nobles,
          selectedTokens: EMPTY_SELECTION,
          isDiscardingMode: mustDiscard,
        });

        if (!mustDiscard) get().nextTurn();
      };

      return {
        ...initialState,

        startNewGame: () => {
          const decks = { ...initialState.decks };
          const board = { ...initialState.board };
          for (const level of LEVELS) {
            const cards = shuffle(ALL_CARDS.filter(c => c.level === level));
            board[level] = cards.slice(0, BOARD_SIZE);
            decks[level] = cards.slice(BOARD_SIZE);
          }

          set({
            ...initialState,
            decks,
            board,
            nobles: shuffle(ALL_NOBLES).slice(0, NOBLE_COUNT),
          });
        },

        // 턴 종료 및 승리 체크 공통 로직
        nextTurn: () => {
          const { players, currentPlayerIndex, turn, lastRound, isGameOver } = get();
          if (isGameOver) return;

          const nextLastRound = lastRound || players[currentPlayerIndex].score >= WINNING_SCORE;
          const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
          const isRoundEnd = nextPlayerIndex === 0;

          // 어떤 행동으로 턴이 끝나든 선택 중이던 토큰은 다음 플레이어에게 넘기지 않는다
          set({ selectedTokens: EMPTY_SELECTION, lastRound: nextLastRound });

          // 마지막 라운드의 마지막 플레이어까지 끝나면 게임 종료
          if (isRoundEnd && nextLastRound) {
            set({ isGameOver: true, winnerIds: getWinnerIds(players) });
            return;
          }

          set({
            currentPlayerIndex: nextPlayerIndex,
            turn: isRoundEnd ? turn + 1 : turn,
          });
        },

        selectToken: (color) => {
          if (isActionLocked(get())) return;
          const { tokens, selectedTokens } = get();
          const availableInBank = tokens[color];
          const currentSelectedCount = selectedTokens[color];

          if (availableInBank <= 0) return;

          const totalSelectedCount = sumTokens(selectedTokens);
          const hasDoubleSelection = Object.values(selectedTokens).some(count => count === 2);

          if (hasDoubleSelection) return;
          if (totalSelectedCount === 3) return;

          if (currentSelectedCount === 1) {
            if (totalSelectedCount > 1) return;
            if (availableInBank < MIN_BANK_FOR_DOUBLE) return;
          }

          set({
            selectedTokens: {
              ...selectedTokens,
              [color]: currentSelectedCount + 1,
            },
          });
        },

        cancelSelection: () => set({ selectedTokens: EMPTY_SELECTION }),

        confirmTokens: () => {
          if (isActionLocked(get())) return;
          const { selectedTokens, tokens, players, currentPlayerIndex } = get();
          if (sumTokens(selectedTokens) === 0) return;

          const player = players[currentPlayerIndex];
          const playerTokens = { ...player.tokens };
          const bank = { ...tokens };
          for (const [color, count] of typedEntries(selectedTokens)) {
            playerTokens[color] += count;
            bank[color] -= count;
          }

          finishAction({ ...player, tokens: playerTokens }, { tokens: bank });
        },

        discardToken: (color) => {
          const { players, currentPlayerIndex, tokens, isDiscardingMode } = get();
          if (!isDiscardingMode) return;

          const player = players[currentPlayerIndex];
          if (player.tokens[color] <= 0) return;

          const updatedPlayer = { ...player, tokens: { ...player.tokens, [color]: player.tokens[color] - 1 } };
          const stillOver = sumTokens(updatedPlayer.tokens) > MAX_TOKENS;

          set({
            players: players.map((p, i) => (i === currentPlayerIndex ? updatedPlayer : p)),
            tokens: { ...tokens, [color]: tokens[color] + 1 },
            isDiscardingMode: stillOver,
          });

          if (!stillOver) get().nextTurn();
        },

        reserveCard: (card) => {
          if (isActionLocked(get())) return;
          const { players, currentPlayerIndex, tokens, board, decks } = get();
          const player = players[currentPlayerIndex];

          if (player.reservedCards.length >= MAX_RESERVED) return;
          if (!board[card.level].some(c => c.id === card.id)) return;

          const getsGold = tokens.gold > 0;
          const updatedPlayer = {
            ...player,
            tokens: getsGold ? { ...player.tokens, gold: player.tokens.gold + 1 } : player.tokens,
            reservedCards: [...player.reservedCards, card],
          };

          finishAction(updatedPlayer, {
            tokens: getsGold ? { ...tokens, gold: tokens.gold - 1 } : tokens,
            ...takeFromBoard(board, decks, card),
          });
        },

        buyCard: (card, isReserved = false) => {
          if (isActionLocked(get())) return;
          const { players, currentPlayerIndex, tokens, board, decks } = get();
          const player = players[currentPlayerIndex];

          // 카드가 실제로 구매 가능한 위치(보드 또는 본인 예약)에 있는지 확인
          const isAvailable = isReserved
            ? player.reservedCards.some(c => c.id === card.id)
            : board[card.level].some(c => c.id === card.id);
          if (!isAvailable) return;

          const payment = calcPayment(player, card);
          if (!payment.affordable) return;

          const playerTokens = { ...player.tokens };
          const bank = { ...tokens };
          for (const [color, amount] of typedEntries(payment.tokens)) {
            playerTokens[color] -= amount;
            bank[color] += amount;
          }

          const updatedPlayer: Player = {
            ...player,
            tokens: playerTokens,
            cards: [...player.cards, card],
            reservedCards: isReserved ? player.reservedCards.filter(c => c.id !== card.id) : player.reservedCards,
            score: player.score + card.points,
          };

          finishAction(updatedPlayer, {
            tokens: bank,
            ...(isReserved ? {} : takeFromBoard(board, decks, card)),
          });
        },
      };
    },
    {
      name: 'splendor-game-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
