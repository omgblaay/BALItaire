import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  memo,
} from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { motion, AnimatePresence } from "motion/react";
import { PlayingCard } from "./PlayingCard";
import { DropTarget } from "./DropTarget";
import { GameControls } from "./GameControls";
import { DragLayer } from "./DragLayer";
import { VictoryDialog } from "./VictoryDialog";
import {
  projectId,
  publicAnonKey,
} from "../utils/supabase/info";
import { GameSettings } from "./Settings";
import "./performance.css";

interface SolitaireGameProps {
  user: any;
  isDailyChallenge?: boolean;
  gameSettings?: GameSettings;
  onViewDashboard?: () => void;
}

interface GameCard {
  id: string;
  suit: "hearts" | "diamonds" | "clubs" | "spades";
  rank: string;
  color: "red" | "black";
  faceUp: boolean;
  value: number;
}

interface GameState {
  deck: GameCard[];
  waste: GameCard[];
  foundations: {
    hearts: GameCard[];
    diamonds: GameCard[];
    clubs: GameCard[];
    spades: GameCard[];
  };
  tableau: GameCard[][];
  moves: number;
  score: number;
  startTime: number;
  gameWon: boolean;
  endTime?: number;
}

interface AnimatingCard {
  card: GameCard;
  fromRect: DOMRect;
  toRect: DOMRect;
  isAnimating: boolean;
}

interface HintHighlight {
  type: "card" | "foundation" | "tableau";
  cardId?: string;
  suit?: string;
  columnIndex?: number;
}

interface AutoFinishMove {
  card: GameCard;
  fromLocation: "tableau" | "waste";
  fromIndex?: number;
  toSuit: string;
  delay: number;
}

interface DailyChallenge {
  date: string;
  seed: number;
  deck: GameCard[];
  tableau: GameCard[][];
  foundations: {
    hearts: GameCard[];
    diamonds: GameCard[];
    clubs: GameCard[];
    spades: GameCard[];
  };
  waste: GameCard[];
  createdAt: string;
}

const suits = [
  "hearts",
  "diamonds",
  "clubs",
  "spades",
] as const;
const ranks = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
] as const;

function createDeck(): GameCard[] {
  const deck: GameCard[] = [];
  const allSuits = ["hearts", "diamonds", "clubs", "spades"];
  const allRanks = [
    "A",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "J",
    "Q",
    "K",
  ];
  for (
    let suitIndex = 0;
    suitIndex < allSuits.length;
    suitIndex++
  ) {
    const suit = allSuits[suitIndex] as GameCard["suit"];
    for (
      let rankIndex = 0;
      rankIndex < allRanks.length;
      rankIndex++
    ) {
      const rank = allRanks[rankIndex];
      deck.push({
        id: `${suit}-${rank}`,
        suit,
        rank,
        color:
          suit === "hearts" || suit === "diamonds"
            ? "red"
            : "black",
        faceUp: false,
        value: rankIndex + 1,
      });
    }
  }
  return shuffleArray(deck);
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// === Memoized subcomponents to keep drag silky-smooth ===

type ColumnProps = {
  column: GameCard[];
  columnIndex: number;
  gameScale: number;
  hintCardId?: string | null;
  autoMoveAnimations: Map<string, AnimatingCard>;
  animatingCards: Set<string>;
  isAutoFinishing: boolean;
  gameWon: boolean;
  canMoveToTableau: (
    card: GameCard,
    columnIndex: number,
  ) => boolean;
  handleTableauDrop: (
    columnIndex: number,
  ) => (dragItem: any) => boolean;
  registerCardRef: (
    cardId: string,
    el: HTMLElement | null,
  ) => void;
  getCardStack: (cardId: string) => GameCard[];
  handleCardClick: (card: GameCard) => void;
};

const TableauColumn = memo(
  function TableauColumn({
    column,
    columnIndex,
    gameScale,
    hintCardId,
    autoMoveAnimations,
    animatingCards,
    isAutoFinishing,
    gameWon,
    canMoveToTableau,
    handleTableauDrop,
    registerCardRef,
    getCardStack,
    handleCardClick,
  }: ColumnProps) {
    return (
      <DropTarget
        onDrop={(card: GameCard) => {
          if (
            !gameWon &&
            !isAutoFinishing &&
            canMoveToTableau(card, columnIndex)
          ) {
            return handleTableauDrop(columnIndex)(card);
          }
          return false;
        }}
        canDrop={() => true}
        className="relative shrink-0"
        style={{
          width: `calc(${250 * gameScale}px)`,
          minHeight: `calc(${380 * gameScale}px)`,
        }}
      >
        <div className="relative w-full">
          {column.length === 0 ? (
            <div
              className="bg-gradient-to-b from-[#ffffff] from-[35.259%] opacity-[0.12] shrink-0 to-[#d7d7d7]"
              style={{
                width: `calc(${250 * gameScale}px)`,
                height: `calc(${380 * gameScale}px)`,
                borderRadius: `calc(${42 * gameScale}px)`,
              }}
            />
          ) : (
            column.map((card, cardIndex) => {
              const isLast = cardIndex === column.length - 1;
              const cardOffset = cardIndex * (64 * gameScale);
              const isAnimating = autoMoveAnimations.has(
                card.id,
              );
              const isHinted = hintCardId === card.id;
              return (
                <div
                  key={card.id}
                  className={`absolute ${isHinted ? "ring-4 ring-yellow-400 ring-opacity-60 animate-pulse" : ""}`}
                  style={{
                    top: `calc(${cardOffset}px)`,
                    zIndex: cardIndex,
                    opacity: isAnimating ? 0 : 1,
                  }}
                  ref={
                    isLast && card.faceUp
                      ? (el) => registerCardRef(card.id, el)
                      : undefined
                  }
                >
                  <PlayingCard
                    card={card}
                    isDraggable={
                      card.faceUp &&
                      !isAnimating &&
                      !gameWon &&
                      !isAutoFinishing
                    }
                    scale={gameScale}
                    isAnimating={animatingCards.has(card.id)}
                    getCardStack={getCardStack}
                    onClick={
                      card.faceUp && !isAnimating
                        ? () => handleCardClick(card)
                        : undefined
                    }
                  />
                </div>
              );
            })
          )}
        </div>
      </DropTarget>
    );
  },
  (prev, next) =>
    prev.column === next.column &&
    prev.gameScale === next.gameScale &&
    prev.hintCardId === next.hintCardId &&
    prev.isAutoFinishing === next.isAutoFinishing &&
    prev.gameWon === next.gameWon &&
    prev.autoMoveAnimations === next.autoMoveAnimations &&
    prev.animatingCards === next.animatingCards,
);

export function SolitaireGame({
  user,
  isDailyChallenge = false,
  gameSettings = {
    wasteDisplayMode: "1",
    showTimer: true,
    autoMoveToFoundation: true,
  },
  onViewDashboard,
}: SolitaireGameProps) {
  const [gameState, setGameState] = useState<GameState>({
    deck: [],
    waste: [],
    foundations: {
      hearts: [],
      diamonds: [],
      clubs: [],
      spades: [],
    },
    tableau: Array(7)
      .fill(null)
      .map(() => [] as GameCard[]),
    moves: 0,
    score: 0,
    startTime: Date.now(),
    gameWon: false,
  });

  // Keep the latest state in a ref so callbacks don't change identity while dragging
  const latestStateRef = useRef<GameState>(gameState);
  useEffect(() => {
    latestStateRef.current = gameState;
  }, [gameState]);

  const [gameHistory, setGameHistory] = useState<GameState[]>(
    [],
  );
  const [gameScale, setGameScale] = useState(1);
  const tableauWidth = useMemo(
    () => (7 * 250 + 6 * 24) * gameScale,
    [gameScale],
  );

  const [animatingCards, setAnimatingCards] = useState<
    Set<string>
  >(new Set());
  const [autoMoveAnimations, setAutoMoveAnimations] = useState<
    Map<string, AnimatingCard>
  >(new Map());
  const [hintHighlight, setHintHighlight] =
    useState<HintHighlight | null>(null);
  const [isAutoFinishing, setIsAutoFinishing] = useState(false);
  const [autoFinishQueue, setAutoFinishQueue] = useState<
    AutoFinishMove[]
  >([]);
  const [dailyChallenge, setDailyChallenge] =
    useState<DailyChallenge | null>(null);
  const [loadingChallenge, setLoadingChallenge] =
    useState(false);

  // element refs
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const foundationRefs = useRef<Map<string, HTMLElement>>(
    new Map(),
  );

  // === Helpers ===
  const deepCloneGameState = useCallback(
    (state: GameState): GameState => ({
      ...state,
      deck: state.deck.map((c) => ({ ...c })),
      waste: state.waste.map((c) => ({ ...c })),
      foundations: {
        hearts: state.foundations.hearts.map((c) => ({ ...c })),
        diamonds: state.foundations.diamonds.map((c) => ({
          ...c,
        })),
        clubs: state.foundations.clubs.map((c) => ({ ...c })),
        spades: state.foundations.spades.map((c) => ({ ...c })),
      },
      tableau: state.tableau.map((col) =>
        col.map((c) => ({ ...c })),
      ),
    }),
    [],
  );

  const saveToHistory = useCallback(
    (currentState: GameState) => {
      setGameHistory((prev) => {
        const cloned = deepCloneGameState(currentState);
        return [...prev, cloned].slice(-10);
      });
    },
    [deepCloneGameState],
  );

  const handleUndo = useCallback(() => {
    if (gameHistory.length === 0 || isAutoFinishing) return;
    const prev = gameHistory[gameHistory.length - 1];
    setGameState(prev);
    setGameHistory((h) => h.slice(0, -1));
    setHintHighlight(null);
  }, [gameHistory, isAutoFinishing]);

  const fetchDailyChallenge = useCallback(async () => {
    if (!isDailyChallenge) return null;
    setLoadingChallenge(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e406d9b9/daily-challenge`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
        },
      );
      if (!response.ok)
        throw new Error("Failed to fetch daily challenge");
      const data = await response.json();
      if (data.success) {
        setDailyChallenge(data.challenge);
        return data.challenge as DailyChallenge;
      }
      throw new Error(
        data.error || "Failed to load daily challenge",
      );
    } catch (e) {
      console.error("Error fetching daily challenge:", e);
      return null;
    } finally {
      setLoadingChallenge(false);
    }
  }, [isDailyChallenge]);

  // Auto-finish detection
  const canAutoFinish = useCallback((): boolean => {
    const s = latestStateRef.current;
    if (s.gameWon || isAutoFinishing) return false;
    const totalCards =
      s.deck.length +
      s.waste.length +
      Object.values(s.foundations).reduce(
        (sum, p) => sum + p.length,
        0,
      ) +
      s.tableau.reduce((sum, c) => sum + c.length, 0);
    if (totalCards !== 52) return false;
    if (s.deck.length > 0 || s.waste.length > 0) return false;
    for (const col of s.tableau)
      for (const card of col) if (!card.faceUp) return false;

    const temp = {
      foundations: {
        hearts: [...s.foundations.hearts],
        diamonds: [...s.foundations.diamonds],
        clubs: [...s.foundations.clubs],
        spades: [...s.foundations.spades],
      },
      tableau: s.tableau.map((c) => [...c]),
    };

    let moved = true;
    let guard = 0;
    while (moved && guard++ < 100) {
      moved = false;
      for (const suit of suits) {
        const f = temp.foundations[suit];
        const needed = f.length + 1;
        if (needed > 13) continue;
        for (let i = 0; i < temp.tableau.length; i++) {
          const col = temp.tableau[i];
          if (col.length > 0) {
            const top = col[col.length - 1];
            if (
              top.faceUp &&
              top.suit === suit &&
              top.value === needed
            ) {
              f.push(top);
              col.pop();
              moved = true;
              break;
            }
          }
        }
        if (moved) break;
      }
    }
    const remaining = temp.tableau.reduce(
      (sum, c) => sum + c.length,
      0,
    );
    const complete = Object.values(temp.foundations).every(
      (p) => p.length === 13,
    );
    return remaining === 0 && complete;
  }, [isAutoFinishing]);

  const findNextAutoFinishMove = useCallback(
    (s: GameState): AutoFinishMove | null => {
      for (let target = 1; target <= 13; target++) {
        for (const suit of suits) {
          const f = s.foundations[suit];
          const need = f.length + 1;
          if (need !== target) continue;
          if (s.waste.length > 0) {
            const top = s.waste[s.waste.length - 1];
            if (top.suit === suit && top.value === target) {
              return {
                card: top,
                fromLocation: "waste",
                toSuit: suit,
                delay: 0,
              };
            }
          }
          for (let i = 0; i < s.tableau.length; i++) {
            const col = s.tableau[i];
            if (col.length > 0) {
              const top = col[col.length - 1];
              if (
                top.faceUp &&
                top.suit === suit &&
                top.value === target
              ) {
                return {
                  card: top,
                  fromLocation: "tableau",
                  fromIndex: i,
                  toSuit: suit,
                  delay: 0,
                };
              }
            }
          }
        }
      }
      return null;
    },
    [],
  );

  const validateAutoFinishMove = useCallback(
    (s: GameState, move: AutoFinishMove): boolean => {
      const f =
        s.foundations[
          move.toSuit as keyof typeof s.foundations
        ];
      const expected = f.length + 1;
      if (move.card.value !== expected) return false;
      if (move.fromLocation === "waste") {
        if (s.waste.length === 0) return false;
        const top = s.waste[s.waste.length - 1];
        return top.id === move.card.id;
      } else if (
        move.fromLocation === "tableau" &&
        move.fromIndex !== undefined
      ) {
        const col = s.tableau[move.fromIndex];
        if (col.length === 0) return false;
        const top = col[col.length - 1];
        return top.id === move.card.id && top.faceUp;
      }
      return false;
    },
    [],
  );

  const executeAutoFinish = useCallback(async () => {
    if (!canAutoFinish() || isAutoFinishing) return;
    setIsAutoFinishing(true);
    setHintHighlight(null);

    const step = (current: GameState) => {
      const nextMove = findNextAutoFinishMove(current);
      if (!nextMove) {
        setIsAutoFinishing(false);
        return;
      }
      if (!validateAutoFinishMove(current, nextMove)) {
        setIsAutoFinishing(false);
        return;
      }
      const cardEl = cardRefs.current.get(nextMove.card.id);
      const foundationEl = foundationRefs.current.get(
        nextMove.toSuit,
      );
      if (cardEl && foundationEl) {
        const fromRect = cardEl.getBoundingClientRect();
        const toRect = foundationEl.getBoundingClientRect();
        const animating: AnimatingCard = {
          card: nextMove.card,
          fromRect,
          toRect,
          isAnimating: true,
        };
        setAutoMoveAnimations((prev) =>
          new Map(prev).set(nextMove.card.id, animating),
        );
        setTimeout(() => {
          setAutoMoveAnimations((prev) => {
            const n = new Map(prev);
            n.delete(nextMove.card.id);
            return n;
          });
          setGameState((prev) => {
            const ns = { ...prev };
            if (nextMove.fromLocation === "waste") {
              ns.waste = ns.waste.filter(
                (c) => c.id !== nextMove.card.id,
              );
            } else if (
              nextMove.fromLocation === "tableau" &&
              nextMove.fromIndex !== undefined
            ) {
              const col = [...ns.tableau[nextMove.fromIndex]];
              if (
                col.length > 0 &&
                col[col.length - 1].id === nextMove.card.id
              ) {
                col.pop();
                ns.tableau = ns.tableau.map((c, i) =>
                  i === nextMove.fromIndex ? col : c,
                );
              } else {
                return prev;
              }
            }
            ns.foundations = {
              ...ns.foundations,
              [nextMove.toSuit]: [
                ...ns.foundations[
                  nextMove.toSuit as keyof typeof ns.foundations
                ],
                nextMove.card,
              ],
            } as GameState["foundations"];
            ns.moves = prev.moves + 1;
            ns.score = prev.score + 10;
            setTimeout(() => step(ns), 0);
            return ns;
          });
        }, 150);
      } else {
        setIsAutoFinishing(false);
      }
    };
    step(latestStateRef.current);
  }, [
    canAutoFinish,
    findNextAutoFinishMove,
    isAutoFinishing,
    validateAutoFinishMove,
  ]);

  useEffect(() => {
    const totalCards =
      gameState.deck.length +
      gameState.waste.length +
      Object.values(gameState.foundations).reduce(
        (sum, p) => sum + p.length,
        0,
      ) +
      gameState.tableau.reduce((sum, c) => sum + c.length, 0);
    if (totalCards !== 52 || gameState.moves === 0) return;
    const t = setTimeout(() => {
      if (!isAutoFinishing && canAutoFinish()) {
        setTimeout(() => executeAutoFinish(), 50);
      }
    }, 25);
    return () => clearTimeout(t);
  }, [
    gameState.deck,
    gameState.waste,
    gameState.foundations,
    gameState.tableau,
    gameState.moves,
    canAutoFinish,
    executeAutoFinish,
    isAutoFinishing,
  ]);

  const findBestMove = useCallback((): HintHighlight | null => {
    if (isAutoFinishing) return null;
    for (const suit of suits) {
      const foundation = gameState.foundations[suit];
      const nextValue =
        foundation.length === 0
          ? 1
          : foundation[foundation.length - 1].value + 1;
      if (gameState.waste.length > 0) {
        const top = gameState.waste[gameState.waste.length - 1];
        if (top.suit === suit && top.value === nextValue)
          return { type: "card", cardId: top.id };
      }
      for (let i = 0; i < gameState.tableau.length; i++) {
        const col = gameState.tableau[i];
        if (col.length > 0) {
          const top = col[col.length - 1];
          if (
            top.faceUp &&
            top.suit === suit &&
            top.value === nextValue
          )
            return { type: "card", cardId: top.id };
        }
      }
    }
    for (let i = 0; i < gameState.tableau.length; i++) {
      const col = gameState.tableau[i];
      if (col.length > 0) {
        const top = col[col.length - 1];
        if (top.faceUp) {
          for (let t = 0; t < gameState.tableau.length; t++) {
            if (t === i) continue;
            const target = gameState.tableau[t];
            if (target.length === 0 && top.rank === "K")
              return { type: "card", cardId: top.id };
            else if (target.length > 0) {
              const targetTop = target[target.length - 1];
              if (
                targetTop.faceUp &&
                top.color !== targetTop.color &&
                top.value === targetTop.value - 1
              )
                return { type: "card", cardId: top.id };
            }
          }
        }
      }
    }
    if (gameState.waste.length > 0) {
      const top = gameState.waste[gameState.waste.length - 1];
      for (let t = 0; t < gameState.tableau.length; t++) {
        const target = gameState.tableau[t];
        if (target.length === 0 && top.rank === "K")
          return { type: "card", cardId: top.id };
        else if (target.length > 0) {
          const targetTop = target[target.length - 1];
          if (
            targetTop.faceUp &&
            top.color !== targetTop.color &&
            top.value === targetTop.value - 1
          )
            return { type: "card", cardId: top.id };
        }
      }
    }
    return null;
  }, [gameState, isAutoFinishing]);

  const handleHint = useCallback(() => {
    if (hintHighlight || isAutoFinishing) {
      setHintHighlight(null);
      return;
    }
    const best = findBestMove();
    if (best) {
      setHintHighlight(best);
      setTimeout(() => setHintHighlight(null), 5000);
    }
  }, [findBestMove, hintHighlight, isAutoFinishing]);

  const animateCardMove = (cardId: string) => {
    setAnimatingCards((prev) => new Set(prev).add(cardId));
    setTimeout(() => {
      setAnimatingCards((prev) => {
        const n = new Set(prev);
        n.delete(cardId);
        return n;
      });
    }, 80);
  };

  const calculateScale = useCallback(() => {
    const availableHeight = window.innerHeight * 0.9 - 120;
    const availableWidth = Math.min(
      window.innerWidth * 0.9,
      1700,
    );
    const originalGameHeight = 380 + 66 + 380 + 19 * 30;
    const originalGameWidth = 250 * 7 + 24 * 6 + 69 * 2;
    const heightScale = availableHeight / originalGameHeight;
    const widthScale = availableWidth / originalGameWidth;
    const scale = Math.min(heightScale, widthScale, 1);
    return Math.max(scale, 0.25);
  }, []);

  useEffect(() => {
    const updateScale = () => {
      const s = calculateScale();
      setGameScale(s);
      document.documentElement.style.setProperty(
        "--game-scale",
        s.toString(),
      );
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () =>
      window.removeEventListener("resize", updateScale);
  }, [calculateScale]);

  const initializeRegularGame = useCallback(() => {
    const deck = createDeck();
    const tableau = Array(7)
      .fill(null)
      .map(() => [] as GameCard[]);
    let idx = 0;
    for (let col = 0; col < 7; col++) {
      for (let row = 0; row <= col; row++) {
        const card = deck[idx++];
        card.faceUp = row === col;
        tableau[col].push(card);
      }
    }
    const remainingDeck = deck
      .slice(idx)
      .map((c) => ({ ...c, faceUp: false }));
    const newState: GameState = {
      deck: remainingDeck,
      waste: [],
      foundations: {
        hearts: [],
        diamonds: [],
        clubs: [],
        spades: [],
      },
      tableau,
      moves: 0,
      score: 0,
      startTime: Date.now(),
      gameWon: false,
    };
    setGameState(newState);
    setGameHistory([]);
    setAutoMoveAnimations(new Map());
    setAnimatingCards(new Set());
    setHintHighlight(null);
    setIsAutoFinishing(false);
    setAutoFinishQueue([]);
  }, []);

  const initializeGame = useCallback(async () => {
    if (isDailyChallenge) {
      const challenge = await fetchDailyChallenge();
      if (challenge) {
        const newState: GameState = {
          deck: challenge.deck.map((c) => ({ ...c })),
          waste: challenge.waste.map((c) => ({ ...c })),
          foundations: {
            hearts: challenge.foundations.hearts.map((c) => ({
              ...c,
            })),
            diamonds: challenge.foundations.diamonds.map(
              (c) => ({ ...c }),
            ),
            clubs: challenge.foundations.clubs.map((c) => ({
              ...c,
            })),
            spades: challenge.foundations.spades.map((c) => ({
              ...c,
            })),
          },
          tableau: challenge.tableau.map((col) =>
            col.map((c) => ({ ...c })),
          ),
          moves: 0,
          score: 0,
          startTime: Date.now(),
          gameWon: false,
        };
        setGameState(newState);
      } else {
        initializeRegularGame();
      }
    } else {
      initializeRegularGame();
    }
    setGameHistory([]);
    setAutoMoveAnimations(new Map());
    setAnimatingCards(new Set());
    setHintHighlight(null);
    setIsAutoFinishing(false);
    setAutoFinishQueue([]);
  }, [
    isDailyChallenge,
    fetchDailyChallenge,
    initializeRegularGame,
  ]);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  // Win detection & save
  useEffect(() => {
    const counts = Object.values(gameState.foundations).map(
      (p) => p.length,
    );
    const allFull = counts.every((c) => c === 13);
    if (allFull && !gameState.gameWon) {
      setGameState((prev) => ({
        ...prev,
        gameWon: true,
        endTime: Date.now(),
      }));
      saveGameResult(true);
    }
  }, [gameState.foundations, gameState.gameWon]);

  const saveGameResult = async (won: boolean) => {
    try {
      const time = Math.floor(
        (Date.now() - gameState.startTime) / 1000,
      );
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e406d9b9/game-result`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            userId: user.id,
            won,
            moves: gameState.moves,
            score: gameState.score,
            time,
            isDailyChallenge,
          }),
        },
      );
      if (!response.ok) {
        const txt = await response.text();
        console.error(
          "Failed to save game result:",
          response.status,
          txt,
        );
      } else {
        await response.json();
      }
    } catch (e) {
      console.error("Error saving game result:", e);
    }
  };

  const dealFromDeck = () => {
    if (gameState.gameWon || isAutoFinishing) return;
    saveToHistory(gameState);
    setGameState((prev) => {
      const ns = deepCloneGameState(prev);
      if (ns.deck.length === 0) {
        ns.deck = ns.waste
          .reverse()
          .map((c) => ({ ...c, faceUp: false }));
        ns.waste = [];
        ns.moves = prev.moves + 1;
      } else {
        const n = Math.min(
          gameSettings.wasteDisplayMode === "1" ? 1 : 3,
          ns.deck.length,
        );
        for (let i = 0; i < n; i++) {
          const card = ns.deck.pop();
          if (card) {
            card.faceUp = true;
            ns.waste.push(card);
          }
        }
        ns.moves = prev.moves + 1;
      }
      return ns;
    });
  };

  // === Important performance fix: memoize these so DropTargets don't recompute during hover ===
  const canMoveToFoundation = useCallback(
    (card: GameCard, suit: string): boolean => {
      if (!card?.suit || card.suit !== (suit as any))
        return false;
      const foundation = latestStateRef.current.foundations[
        suit as keyof GameState["foundations"]
      ] as GameCard[] | undefined;
      if (!foundation) return false;
      if (foundation.length === 0) return card.rank === "A";
      const top = foundation[foundation.length - 1];
      return !!top && card.value === top.value + 1;
    },
    [],
  );

  const canMoveToTableau = useCallback(
    (card: GameCard, columnIndex: number): boolean => {
      if (!card?.rank || columnIndex < 0 || columnIndex >= 7)
        return false;
      const column =
        latestStateRef.current.tableau[columnIndex];
      if (!column) return false;
      if (column.length === 0) return card.rank === "K";
      const top = column[column.length - 1];
      return (
        !!top &&
        card.color !== top.color &&
        card.value === top.value - 1
      );
    },
    [],
  );

  // === Location helpers moved to stable callbacks using ref to avoid re-creating during drag ===
  const findCardLocation = useCallback(
    (
      cardId: string,
    ): {
      location: string;
      index?: number;
      suit?: string;
    } | null => {
      const s = latestStateRef.current;
      if (!cardId) return null;
      const wIndex = s.waste.findIndex(
        (c) => c && c.id === cardId,
      );
      if (wIndex >= 0)
        return { location: "waste", index: wIndex };
      for (
        let colIndex = 0;
        colIndex < s.tableau.length;
        colIndex++
      ) {
        const column = s.tableau[colIndex];
        const idx = column.findIndex(
          (c) => c && c.id === cardId,
        );
        if (idx >= 0)
          return { location: "tableau", index: colIndex };
      }
      for (const [suit, pile] of Object.entries(
        s.foundations,
      )) {
        const fIndex = pile.findIndex(
          (c) => c && c.id === cardId,
        );
        if (fIndex >= 0)
          return {
            location: "foundation",
            index: fIndex,
            suit,
          };
      }
      return null;
    },
    [],
  );

  const getCardStack = useCallback(
    (cardId: string): GameCard[] => {
      const s = latestStateRef.current;
      const loc = findCardLocation(cardId);
      if (!loc) return [];
      if (
        loc.location === "waste" ||
        loc.location === "foundation"
      ) {
        const card =
          s.waste.find((c) => c.id === cardId) ||
          Object.values(s.foundations)
            .flat()
            .find((c) => c.id === cardId);
        return card ? [card] : [];
      }
      if (loc.location === "tableau") {
        const colIndex = loc.index!;
        const column = s.tableau[colIndex];
        const idx = column.findIndex((c) => c.id === cardId);
        if (idx >= 0 && column[idx].faceUp) {
          const stack = column.slice(idx);
          if (stack.length === 1) return stack;
          for (let i = 0; i < stack.length - 1; i++) {
            const a = stack[i];
            const b = stack[i + 1];
            if (a.color === b.color || a.value !== b.value + 1)
              return [column[idx]];
          }
          return stack;
        }
      }
      return [];
    },
    [findCardLocation],
  );

  const startAutoMoveAnimation = (
    card: GameCard,
    targetSuit: string,
  ): boolean => {
    const cardEl = cardRefs.current.get(card.id);
    const foundationEl = foundationRefs.current.get(targetSuit);
    if (!cardEl || !foundationEl)
      return moveCardToFoundation(card, targetSuit);
    const fromRect = cardEl.getBoundingClientRect();
    const toRect = foundationEl.getBoundingClientRect();
    const animating: AnimatingCard = {
      card,
      fromRect,
      toRect,
      isAnimating: true,
    };
    setAutoMoveAnimations((prev) =>
      new Map(prev).set(card.id, animating),
    );
    setTimeout(() => {
      setAutoMoveAnimations((prev) => {
        const n = new Map(prev);
        n.delete(card.id);
        return n;
      });
      moveCardToFoundation(card, targetSuit);
    }, 250);
    return true;
  };

  const moveCardToFoundation = (
    card: GameCard,
    suit: string,
  ): boolean => {
    if (!canMoveToFoundation(card, suit)) return false;
    const loc = findCardLocation(card.id);
    if (!loc) return false;
    saveToHistory(gameState);
    setTimeout(() => animateCardMove(card.id), 0);
    setGameState((prev) => {
      const ns = deepCloneGameState(prev);
      let toMove: GameCard | null = null;
      if (loc.location === "waste") {
        const idx = ns.waste.findIndex((c) => c.id === card.id);
        if (idx === ns.waste.length - 1) {
          toMove = { ...ns.waste[idx] };
          ns.waste = ns.waste.slice(0, -1);
        }
      } else if (loc.location === "foundation" && loc.suit) {
        const pile =
          ns.foundations[
            loc.suit as keyof typeof ns.foundations
          ];
        const idx = pile.findIndex((c) => c.id === card.id);
        if (idx === pile.length - 1) {
          toMove = { ...pile[idx] };
          ns.foundations = {
            ...ns.foundations,
            [loc.suit]: pile.slice(0, -1),
          } as GameState["foundations"];
        }
      } else if (loc.location === "tableau") {
        const colIndex = loc.index!;
        const column = ns.tableau[colIndex];
        const idx = column.findIndex((c) => c.id === card.id);
        if (idx >= 0 && column[idx].faceUp) {
          toMove = { ...column[idx] };
          const newCol = column.slice(0, idx);
          if (
            newCol.length > 0 &&
            !newCol[newCol.length - 1].faceUp
          ) {
            newCol[newCol.length - 1] = {
              ...newCol[newCol.length - 1],
              faceUp: true,
            };
          }
          ns.tableau[colIndex] = newCol;
        }
      }
      if (!toMove) return prev;
      ns.foundations[suit as keyof typeof ns.foundations].push(
        toMove,
      );
      ns.moves = prev.moves + 1;
      ns.score = prev.score + 10;
      return ns;
    });
    return true;
  };

  const moveCardToTableau = (
    card: GameCard,
    columnIndex: number,
  ): boolean => {
    if (!canMoveToTableau(card, columnIndex)) return false;
    const loc = findCardLocation(card.id);
    if (!loc) return false;
    saveToHistory(gameState);
    let success = false;
    setGameState((prev) => {
      const ns = deepCloneGameState(prev);
      let moving: GameCard[] = [];
      if (loc.location === "waste") {
        const idx = ns.waste.findIndex((c) => c.id === card.id);
        if (idx === ns.waste.length - 1) {
          moving = [{ ...ns.waste[idx] }];
          ns.waste = ns.waste.slice(0, -1);
          success = true;
        }
      } else if (loc.location === "foundation" && loc.suit) {
        const pile =
          ns.foundations[
            loc.suit as keyof typeof ns.foundations
          ];
        const idx = pile.findIndex((c) => c.id === card.id);
        if (idx === pile.length - 1) {
          moving = [{ ...pile[idx] }];
          ns.foundations = {
            ...ns.foundations,
            [loc.suit]: pile.slice(0, -1),
          } as GameState["foundations"];
          success = true;
        }
      } else if (loc.location === "tableau") {
        const ci = loc.index!;
        const col = ns.tableau[ci];
        const idx = col.findIndex((c) => c.id === card.id);
        if (idx >= 0 && col[idx].faceUp) {
          moving = col.slice(idx).map((c) => ({ ...c }));
          if (moving.length > 1) {
            for (let i = 0; i < moving.length - 1; i++) {
              const a = moving[i];
              const b = moving[i + 1];
              if (
                a.color === b.color ||
                a.value !== b.value + 1
              ) {
                moving = [moving[0]];
                break;
              }
            }
          }
          const newCol = col.slice(0, idx);
          if (
            newCol.length > 0 &&
            !newCol[newCol.length - 1].faceUp
          ) {
            newCol[newCol.length - 1] = {
              ...newCol[newCol.length - 1],
              faceUp: true,
            };
          }
          ns.tableau[ci] = newCol;
          success = true;
        }
      }
      if (!success || moving.length === 0) return prev;
      setTimeout(
        () => moving.forEach((c) => animateCardMove(c.id)),
        0,
      );
      ns.tableau[columnIndex] = [
        ...ns.tableau[columnIndex],
        ...moving,
      ];
      ns.moves = prev.moves + 1;
      ns.score =
        prev.score +
        (moving.length > 1 ? moving.length * 2 : 5);
      return ns;
    });
    return success;
  };

  const handleFoundationDrop =
    (suit: string) =>
    (dragItem: any): boolean => {
      if (
        !dragItem?.id ||
        !dragItem?.suit ||
        dragItem.suit !== suit ||
        isAutoFinishing
      )
        return false;
      if (!canMoveToFoundation(dragItem, suit)) return false;
      return moveCardToFoundation(dragItem, suit);
    };

  const handleTableauDrop =
    (columnIndex: number) =>
    (dragItem: any): boolean => {
      if (!dragItem?.id || isAutoFinishing) return false;
      if (!canMoveToTableau(dragItem, columnIndex))
        return false;
      return moveCardToTableau(dragItem, columnIndex);
    };

  const handleCardClick = (card: GameCard) => {
    if (gameState.gameWon || isAutoFinishing) return;
    if (gameSettings.autoMoveToFoundation) {
      if (autoMoveAnimations.has(card.id)) return;
      for (const suit of suits) {
        if (canMoveToFoundation(card, suit)) {
          startAutoMoveAnimation(card, suit);
          return;
        }
      }
    }
  };

  const handleDragEnd = useCallback(
    (item: any, monitor: any) => {
      if (!monitor.didDrop()) {
        return;
      }
    },
    [],
  );

  const registerCardRef = useCallback(
    (cardId: string, element: HTMLElement | null) => {
      if (element) cardRefs.current.set(cardId, element);
      else cardRefs.current.delete(cardId);
    },
    [],
  );

  const registerFoundationRef = useCallback(
    (suit: string, element: HTMLElement | null) => {
      if (element) foundationRefs.current.set(suit, element);
      else foundationRefs.current.delete(suit);
    },
    [],
  );

  const handleVictoryNewGame = () => initializeGame();
  const handleVictoryDashboard = () =>
    onViewDashboard && onViewDashboard();

  const victoryStats = useMemo(() => {
    const time = gameState.endTime
      ? Math.floor(
          (gameState.endTime - gameState.startTime) / 1000,
        )
      : Math.floor((Date.now() - gameState.startTime) / 1000);
    return {
      moves: gameState.moves,
      score: gameState.score,
      time,
      isDailyChallenge,
    };
  }, [
    gameState.moves,
    gameState.score,
    gameState.startTime,
    gameState.endTime,
    isDailyChallenge,
  ]);

  if (isDailyChallenge && loadingChallenge) {
    return (
      <div className="min-h-screen bg-[#232323] flex items-center justify-center">
        <div className="text-white text-xl">
          Loading Daily Challenge...
        </div>
      </div>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen bg-[#232323] relative overflow-hidden">
        <DragLayer />
        <VictoryDialog
          isOpen={gameState.gameWon}
          gameStats={victoryStats}
          onNewGame={handleVictoryNewGame}
          onViewDashboard={
            onViewDashboard ? handleVictoryDashboard : undefined
          }
        />

        {isDailyChallenge && dailyChallenge && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed top-4 left-1/2 transform -translate-x-1/2 z-40"
          >
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-full shadow-lg backdrop-blur-sm border border-purple-400/30">
              <div className="flex items-center gap-2">
                <span className="text-lg">📅</span>
                <span className="font-medium">
                  Daily Challenge -{" "}
                  {new Date().toLocaleDateString()}
                </span>
              </div>
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {Array.from(autoMoveAnimations.entries()).map(
            ([cardId, anim]) => (
              <motion.div
                key={`auto-move-${cardId}`}
                className="fixed pointer-events-none z-50"
                initial={{
                  left: anim.fromRect.left,
                  top: anim.fromRect.top,
                  scale: 1,
                  rotate: 0,
                }}
                animate={{
                  left: anim.toRect.left,
                  top: anim.toRect.top,
                  scale: isAutoFinishing ? 1.2 : 1.1,
                  rotate: isAutoFinishing ? 720 : 360,
                }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{
                  duration: isAutoFinishing ? 0.15 : 0.2,
                  ease: isAutoFinishing
                    ? [0.23, 1, 0.32, 1]
                    : [0.25, 0.46, 0.45, 0.94],
                  rotate: {
                    duration: isAutoFinishing ? 0.15 : 0.2,
                    ease: "easeInOut",
                  },
                }}
                style={{
                  width: anim.fromRect.width,
                  height: anim.fromRect.height,
                  filter: isAutoFinishing
                    ? "drop-shadow(0px 12px 48px rgba(255,215,0,0.6)) brightness(1.2)"
                    : "drop-shadow(0px 8px 32px rgba(0,0,0,0.4))",
                }}
              >
                <PlayingCard
                  card={anim.card}
                  isDraggable={false}
                  scale={gameScale}
                  isAnimating={false}
                  getCardStack={() => []}
                />
              </motion.div>
            ),
          )}
        </AnimatePresence>

        {isAutoFinishing && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-8 left-1/2 transform -translate-x-1/2 z-50"
          >
            <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-6 py-3 rounded-full shadow-lg backdrop-blur-sm border border-yellow-400/30">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="w-5 h-5"
                >
                  ✨
                </motion.div>
                <span className="font-medium">
                  Auto-finishing game...
                </span>
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="w-5 h-5"
                >
                  🎯
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}

        <GameControls
          gameState={gameState}
          onNewGame={initializeGame}
          onHint={handleHint}
          onUndo={handleUndo}
          canUndo={
            gameHistory.length > 0 &&
            !gameState.gameWon &&
            !isAutoFinishing
          }
          hintHighlight={hintHighlight}
          isDailyChallenge={isDailyChallenge}
          gameSettings={gameSettings}
          gameScale={gameScale}
        />

        <div
          className="game-container box-border content-stretch flex flex-col items-center justify-start left-1/2 translate-x-[-50%] relative"
          style={{
            gap: `calc(${66 * gameScale}px)`,
            width: `${tableauWidth}px`,
            height: "90vh",
            marginTop: "2vh",
            paddingBottom: "120px",
          }}
        >
          {/* Top Row */}
          <div
            className="box-border content-stretch flex flex-row items-center justify-between p-0 relative shrink-0"
            style={{ width: `${tableauWidth}px` }}
          >
            {/* Deck + Waste */}
            <div
              className="box-border content-stretch flex flex-row items-center justify-start pl-0 py-0 relative shrink-0"
              style={{
                paddingRight: `calc(${69 * gameScale}px)`,
              }}
            >
              {/* Deck */}
              <motion.div
                className={`bg-[#000000] relative rounded-[42px] shrink-0 select-none ${gameState.gameWon || isAutoFinishing ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
                onClick={dealFromDeck}
                style={{
                  width: `calc(${250 * gameScale}px)`,
                  height: `calc(${380 * gameScale}px)`,
                  marginRight: `calc(${-69 * gameScale}px)`,
                  borderRadius: `calc(${42 * gameScale}px)`,
                  WebkitUserDrag: "none",
                  WebkitTouchCallout: "none",
                  WebkitUserSelect: "none",
                  userSelect: "none",
                }}
                whileHover={
                  gameState.gameWon || isAutoFinishing
                    ? {}
                    : { scale: 1.02 }
                }
                whileTap={
                  gameState.gameWon || isAutoFinishing
                    ? {}
                    : { scale: 0.98 }
                }
                transition={{ duration: 0.15 }}
              >
                <div
                  className="absolute border-[#ffffff] border-solid inset-0 pointer-events-none shadow-[0px_2px_32px_0px_rgba(0,0,0,0.32)]"
                  style={{
                    borderWidth: `calc(${8 * gameScale}px)`,
                    borderRadius: `calc(${42 * gameScale}px)`,
                  }}
                />
                {gameState.deck.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div
                      className="border-2 border-dashed border-white/30 rounded-lg"
                      style={{
                        width: `calc(${64 * gameScale}px)`,
                        height: `calc(${64 * gameScale}px)`,
                        borderRadius: `calc(${8 * gameScale}px)`,
                      }}
                    />
                  </div>
                )}
              </motion.div>

              {/* Waste */}
              <div
                className="box-border content-stretch flex flex-row items-start justify-start p-0 relative shrink-0"
                style={{
                  width: `calc(${250 * gameScale}px)`,
                  marginRight: `calc(${-69 * gameScale}px)`,
                }}
              >
                {gameState.waste.length > 0 ? (
                  <>
                    {gameSettings.wasteDisplayMode === "3" ? (
                      <>
                        {gameState.waste
                          .slice(-3)
                          .map((card, index, visibleCards) => {
                            const isTop =
                              index === visibleCards.length - 1;
                            const offset =
                              index * (24 * gameScale);
                            const isAnimating =
                              autoMoveAnimations.has(card.id);
                            const isHinted =
                              hintHighlight?.cardId === card.id;
                            return (
                              <div
                                key={card.id}
                                className={`absolute ${isHinted ? "ring-4 ring-yellow-400 ring-opacity-60 animate-pulse" : ""}`}
                                style={{
                                  left: `calc(${offset}px)`,
                                  zIndex: index + 1,
                                  opacity: isAnimating ? 0 : 1,
                                }}
                                ref={
                                  isTop
                                    ? (el) =>
                                        registerCardRef(
                                          card.id,
                                          el,
                                        )
                                    : undefined
                                }
                              >
                                <PlayingCard
                                  card={card}
                                  isDraggable={
                                    isTop &&
                                    !isAnimating &&
                                    !gameState.gameWon &&
                                    !isAutoFinishing
                                  }
                                  scale={gameScale}
                                  isAnimating={animatingCards.has(
                                    card.id,
                                  )}
                                  getCardStack={getCardStack}
                                  onClick={
                                    isTop && !isAnimating
                                      ? () =>
                                          handleCardClick(card)
                                      : undefined
                                  }
                                  style={{
                                    pointerEvents:
                                      isTop &&
                                      !isAnimating &&
                                      !gameState.gameWon &&
                                      !isAutoFinishing
                                        ? "auto"
                                        : "none",
                                    opacity: isTop ? 1 : 0.7,
                                  }}
                                />
                              </div>
                            );
                          })}
                      </>
                    ) : (
                      (() => {
                        const top =
                          gameState.waste[
                            gameState.waste.length - 1
                          ];
                        const isAnimating =
                          autoMoveAnimations.has(top.id);
                        const isHinted =
                          hintHighlight?.cardId === top.id;
                        return (
                          <div
                            className={
                              isHinted
                                ? "ring-4 ring-yellow-400 ring-opacity-60 animate-pulse"
                                : ""
                            }
                            style={{
                              opacity: isAnimating ? 0 : 1,
                            }}
                            ref={(el) =>
                              registerCardRef(top.id, el)
                            }
                          >
                            <PlayingCard
                              card={top}
                              isDraggable={
                                !isAnimating &&
                                !gameState.gameWon &&
                                !isAutoFinishing
                              }
                              scale={gameScale}
                              isAnimating={animatingCards.has(
                                top.id,
                              )}
                              getCardStack={getCardStack}
                              onClick={
                                !isAnimating
                                  ? () => handleCardClick(top)
                                  : undefined
                              }
                            />
                          </div>
                        );
                      })()
                    )}
                  </>
                ) : (
                  <div
                    className="bg-gradient-to-b from-[#ffffff] from-[35.259%] opacity-[0.12] shrink-0 to-[#d7d7d7]"
                    style={{
                      width: `calc(${250 * gameScale}px)`,
                      height: `calc(${380 * gameScale}px)`,
                      borderRadius: `calc(${42 * gameScale}px)`,
                    }}
                  />
                )}
              </div>
            </div>

            {/* Foundations */}
            <div
              className="box-border content-stretch flex flex-row items-center justify-start p-0 relative shrink-0"
              style={{ gap: `calc(${24 * gameScale}px)` }}
            >
              {(
                [
                  "hearts",
                  "diamonds",
                  "clubs",
                  "spades",
                ] as const
              ).map((suit) => (
                <DropTarget
                  key={suit}
                  onDrop={(card: GameCard) => {
                    if (
                      !gameState.gameWon &&
                      !isAutoFinishing &&
                      canMoveToFoundation(card, suit)
                    )
                      return handleFoundationDrop(suit)(card);
                    return false;
                  }}
                  canDrop={() => true}
                  className="relative shrink-0"
                  style={{
                    width: `calc(${250 * gameScale}px)`,
                    height: `calc(${380 * gameScale}px)`,
                  }}
                >
                  <div
                    ref={(el) =>
                      registerFoundationRef(suit, el)
                    }
                    className="w-full h-full"
                  >
                    {gameState.foundations[suit].length > 0 ? (
                      (() => {
                        const top =
                          gameState.foundations[suit][
                            gameState.foundations[suit].length -
                              1
                          ];
                        const isAnimating =
                          autoMoveAnimations.has(top.id);
                        return (
                          <div
                            style={{
                              opacity: isAnimating ? 0 : 1,
                            }}
                          >
                            <PlayingCard
                              card={top}
                              isDraggable={
                                !isAnimating &&
                                !gameState.gameWon &&
                                !isAutoFinishing
                              }
                              scale={gameScale}
                              isAnimating={animatingCards.has(
                                top.id,
                              )}
                              getCardStack={getCardStack}
                            />
                          </div>
                        );
                      })()
                    ) : (
                      <div
                        className="bg-gradient-to-b from-[#ffffff] from-[35.259%] opacity-[0.12] shrink-0 to-[#d7d7d7] w-full h-full"
                        style={{
                          borderRadius: `calc(${42 * gameScale}px)`,
                        }}
                      />
                    )}
                  </div>
                </DropTarget>
              ))}
            </div>
          </div>

          {/* Tableau */}
          <div
            className="box-border content-stretch flex flex-row items-start justify-start p-0 relative shrink-0"
            style={{ gap: `calc(${24 * gameScale}px)` }}
          >
            {gameState.tableau.map((column, columnIndex) => (
              <TableauColumn
                key={columnIndex}
                column={column}
                columnIndex={columnIndex}
                gameScale={gameScale}
                hintCardId={hintHighlight?.cardId ?? null}
                autoMoveAnimations={autoMoveAnimations}
                animatingCards={animatingCards}
                isAutoFinishing={isAutoFinishing}
                gameWon={gameState.gameWon}
                canMoveToTableau={canMoveToTableau}
                handleTableauDrop={handleTableauDrop}
                registerCardRef={registerCardRef}
                getCardStack={getCardStack}
                handleCardClick={handleCardClick}
              />
            ))}
          </div>
        </div>
      </div>
    </DndProvider>
  );
}

export default SolitaireGame;