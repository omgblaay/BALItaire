import React, {
  useRef,
  useEffect,
  useCallback,
  memo,
} from "react";
import { useDrag } from "react-dnd";
import { getEmptyImage } from "react-dnd-html5-backend";
import { PixelCardArt } from "./PixelCardArt";
import { CARD_WIDTH, CARD_HEIGHT } from "../utils/cardLayout";

interface GameCard {
  id: string;
  suit: "hearts" | "diamonds" | "clubs" | "spades";
  rank: string;
  color: "red" | "black";
  faceUp: boolean;
  value: number;
}

type DropResult =
  | { type: "foundation"; suit: "hearts" | "diamonds" | "clubs" | "spades" }
  | { type: "tableau"; columnIndex: number };

interface PlayingCardProps {
  card: GameCard;
  isDraggable?: boolean;
  onClick?: () => void;
  scale?: number;
  isAnimating?: boolean;
  getCardStack?: (cardId: string) => GameCard[];
  isPartOfStack?: boolean;
  style?: React.CSSProperties;

  /** NEW: thin callbacks – do validation & state update in parent */
  onDropToFoundation?: (card: GameCard, suit: GameCard["suit"]) => void;
  onDropToTableau?: (card: GameCard, columnIndex: number) => void;
}

function PlayingCardImpl({
  card,
  isDraggable = true,
  onClick,
  scale = 1,
  isAnimating = false,
  getCardStack,
  isPartOfStack = false,
  style,
  onDropToFoundation = () => {},
  onDropToTableau = () => {},
}: PlayingCardProps) {
  const dragRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const dragDataRef = useRef({
    card,
    getCardStack,
    onDropToFoundation,
    onDropToTableau,
  });
  const canDrag = card?.faceUp && isDraggable;

  useEffect(() => {
    dragDataRef.current = {
      card,
      getCardStack,
      onDropToFoundation,
      onDropToTableau,
    };
  }, [card, getCardStack, onDropToFoundation, onDropToTableau]);

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    if (canDrag && dragRef.current) {
      const rect = dragRef.current.getBoundingClientRect();
      dragOffsetRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
  }, [canDrag]);

  // Keep your stack item for custom DragLayer
  const [{ isDragging }, drag, dragPreview] = useDrag(() => ({
    type: "card",
    canDrag: () => canDrag,
    item: () => {
      const { card: activeCard, getCardStack: getActiveCardStack } = dragDataRef.current;
      const cardStack = getActiveCardStack ? getActiveCardStack(activeCard.id) : [activeCard];
      return { ...activeCard, cardStack, dragOffset: dragOffsetRef.current };
    },
    end: (_item, monitor) => {
      if (!monitor.didDrop()) return;
      const result = monitor.getDropResult<DropResult>();
      if (!result) return;

      const {
        card: activeCard,
        onDropToFoundation: dropToFoundation,
        onDropToTableau: dropToTableau,
      } = dragDataRef.current;

      if (result.type === "foundation") {
        dropToFoundation(activeCard, result.suit);
      } else if (result.type === "tableau") {
        dropToTableau(activeCard, result.columnIndex);
      }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }), [canDrag]);

  // Hide native preview (huge perf win)
  useEffect(() => {
    dragPreview(getEmptyImage(), { captureDraggingState: false });
  }, [dragPreview]);

  // Attach drag ref when draggable
  useEffect(() => {
    if (canDrag) drag(dragRef);
  }, [canDrag, drag]);

  return (
    <div
      ref={dragRef}
      role={onClick ? "button" : undefined}
      tabIndex={onClick && card.faceUp ? 0 : undefined}
      aria-label={card.faceUp ? `${card.rank} of ${card.suit}` : "Face down card"}
      className={`relative shrink-0 select-none card-draggable ${isDragging ? "dragging" : ""} ${isAnimating ? "card-animating" : ""}`}
      onClick={onClick}
      onKeyDown={(event) => {
        if (onClick && card.faceUp && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onClick();
        }
      }}
      onMouseDown={handleDragStart}
      style={{
        width: CARD_WIDTH * scale,
        height: CARD_HEIGHT * scale,
        userSelect: "none",
        cursor: canDrag ? "grab" : onClick ? "pointer" : "default",
        opacity: isDragging ? 0.4 : 1,
        boxShadow: isDragging ? "none" : `0 ${5 * scale}px 0 rgba(0,0,0,0.4)`,
        transform: isDragging ? "translate3d(0, 0, 0) scale(0.95)" : isAnimating ? "translate3d(0, 0, 0) scale(1.1)" : "translate3d(0, 0, 0)",
        transition: isDragging ? "none" : "transform 0.08s ease-out",
        backfaceVisibility: "hidden",
        ...style,
      }}
    >
      <PixelCardArt suit={card.suit} rank={card.rank} faceUp={card.faceUp} />
    </div>
  );
}


export const PlayingCard = memo(PlayingCardImpl);
