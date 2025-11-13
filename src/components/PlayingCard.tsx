// PlayingCard.tsx
import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  memo,
} from "react";
import { useDrag } from "react-dnd";
import { getEmptyImage } from "react-dnd-html5-backend";
import svgPaths from "../imports/symbols";
import faceCardPaths from "../imports/faceCardPaths";
import cardBackImage from "figma:asset/95cdf57645c2a8e99bf8cd0ebb602b49742b7577.png";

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

const suitComponents = {
  hearts: (scale = 1) => (
    <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 64 64" width="64" height="63">
      <g id="Component 3">
        <path d={svgPaths.heartSymbol} fill="#FF1352" id="Rectangle 2" />
      </g>
    </svg>
  ),
  diamonds: (scale = 1) => (
    <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 64 64" width="64" height="64">
      <g id="Component 3">
        <path d={svgPaths.diamondSymbol} fill="#FF1352" id="Rectangle 2" width="64" height="64" />
      </g>
    </svg>
  ),
  clubs: (scale = 1) => (
    <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 64 64" width="64" height="64">
      <g id="Component 3">
        <path d={svgPaths.clubsSymbol} fill="#1C1C1C" id="Vector" />
      </g>
    </svg>
  ),
  spades: (scale = 1) => (
    <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 64 64" width="64" height="64">
      <g id="Component 3">
        <path d={svgPaths.spadesSymbol} fill="#1C1C1C" id="Vector" />
      </g>
    </svg>
  ),
};

const jackFigure = (scale = 1) => (
  <div className="absolute overflow-clip pointer-events-none" style={{ width: `calc(${320 * scale}px)`, height: `calc(${320 * scale}px)`, left: "20%", top: "20%" }}>
    <div className="absolute bottom-0 left-[2.457%] right-[2.457%] top-0">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 487 512">
        <g id="Group">
          <path d={faceCardPaths.p8a15900} fill="black" fillOpacity="0.04" id="Vector" />
        </g>
      </svg>
    </div>
  </div>
);
const queenFigure = (scale = 1) => (
  <div className="absolute overflow-clip pointer-events-none" style={{ width: `calc(${320 * scale}px)`, height: `calc(${320 * scale}px)`, left: "20%", top: "20%" }}>
    <div className="absolute bottom-0 left-[2.001%] right-[2.001%] top-0">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 492 512">
        <g id="Group">
          <path d={faceCardPaths.p3c58d400} fill="black" fillOpacity="0.04" id="Vector" />
        </g>
      </svg>
    </div>
  </div>
);
const kingFigure = (scale = 1) => (
  <div className="absolute overflow-clip pointer-events-none" style={{ width: `calc(${302 * scale}px)`, height: `calc(${302 * scale}px)`, left: "20%", top: "20%" }}>
    <div className="absolute bottom-0 left-[2.457%] right-[2.457%] top-0">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 487 512">
        <g id="Group">
          <path d={faceCardPaths.p4215680} fill="black" fillOpacity="0.04" id="Vector" />
        </g>
      </svg>
    </div>
  </div>
);

const getFaceCardFigure = (rank: string, scale: number = 1) => {
  switch (rank) {
    case "J":
      return jackFigure(scale);
    case "Q":
      return queenFigure(scale);
    case "K":
      return kingFigure(scale);
    default:
      return null;
  }
};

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
  const canDrag = card?.faceUp && isDraggable;
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    if (canDrag && dragRef.current) {
      const rect = dragRef.current.getBoundingClientRect();
      setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
  }, [canDrag]);

  // Keep your stack item for custom DragLayer
  const [{ isDragging }, drag, dragPreview] = useDrag(() => ({
    type: "card",
    canDrag: () => canDrag,
    item: () => {
      const cardStack = getCardStack ? getCardStack(card.id) : [card];
      return { ...card, cardStack, dragOffset };
    },
    end: (_item, monitor) => {
      if (!monitor.didDrop()) return;
      const result = monitor.getDropResult<DropResult>();
      if (!result) return;

      if (result.type === "foundation") {
        onDropToFoundation(card, result.suit);
      } else if (result.type === "tableau") {
        onDropToTableau(card, result.columnIndex);
      }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }), [canDrag, card, getCardStack, dragOffset, onDropToFoundation, onDropToTableau]);

  // Hide native preview (huge perf win)
  useEffect(() => {
    dragPreview(getEmptyImage(), { captureDraggingState: true });
  }, [dragPreview]);

  // Attach drag ref when draggable
  useEffect(() => {
    if (canDrag) drag(dragRef);
  }, [canDrag, drag]);

  // Face down card
  if (!card?.faceUp) {
    return (
      <div
        ref={dragRef}
        className="relative shrink-0 cursor-pointer select-none hover:scale-105 overflow-hidden bg-gradient-to-b from-black to-[#3a3a3a]"
        onClick={onClick}
        onMouseDown={handleDragStart}
        style={{
          width: `calc(${250 * scale}px)`,
          height: `calc(${380 * scale}px)`,
          borderRadius: `calc(${42 * scale}px)`,
          userSelect: "none",
          opacity: isDragging ? 0.4 : 1,
          transition: isDragging ? "none" : "all 0.15s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
          willChange: isDragging ? "transform, opacity" : "auto",
          transform: isDragging ? "translate3d(0, 0, 0) scale(0.95)" : "translate3d(0, 0, 0)",
          backfaceVisibility: "hidden",
        }}
      >
        <div
          className="absolute border-[#ffffff] border-solid inset-0 pointer-events-none shadow-[0px_2px_32px_0px_rgba(0,0,0,0.32)]"
          style={{ borderWidth: `calc(${8 * scale}px)`, borderRadius: `calc(${42 * scale}px)` }}
        />
      </div>
    );
  }

  const SuitComponent = suitComponents[card?.suit];
  const isRed = card?.color === "red";
  const textColor = isRed ? "#ff1352" : "#000000";
  const isFaceCard = ["J", "Q", "K"].includes(card?.rank);

  return (
    <div
      ref={dragRef}
      className={`bg-gradient-to-b box-border content-stretch flex flex-row from-[#ffffff] from-[35.259%] items-start justify-start overflow-clip relative shadow-[0px_2px_32px_0px_rgba(0,0,0,0.32)] shrink-0 to-[#e7e7e7] select-none card-draggable ${isPartOfStack ? "ring-2 ring-blue-400/20" : ""} ${isDragging ? "dragging" : ""} ${isAnimating ? "card-animating" : ""}`}
      onClick={onClick}
      onMouseDown={handleDragStart}
      style={{
        width: `calc(${250 * scale}px)`,
        height: `calc(${380 * scale}px)`,
        borderRadius: `calc(${42 * scale}px)`,
        gap: `calc(${10 * scale}px)`,
        padding: `calc(${18 * scale}px)`,
        userSelect: "none",
        cursor: canDrag ? "grab" : "default",
        opacity: isDragging ? 0.4 : 1,
        transform: isDragging ? "translate3d(0, 0, 0) scale(0.95)" : isAnimating ? "translate3d(0, 0, 0) scale(1.1)" : "translate3d(0, 0, 0)",
        transition: isDragging ? "none" : "transform 0.08s ease-out",
        willChange: canDrag ? "transform, opacity" : "auto",
        backfaceVisibility: "hidden",
        perspective: "1000px",
        ...style,
      }}
    >
      {!isFaceCard && (
        <div
          className="absolute flex flex-col font-['DM_Sans:Bold_Italic',_sans-serif] font-bold italic justify-center leading-[0] text-[rgba(0,0,0,0.04)] text-center text-nowrap translate-x-[-50%] translate-y-[-50%] pointer-events-none"
          style={{
            fontVariationSettings: "'opsz' 14",
            fontSize: `calc(${421.429 * scale}px)`,
            left: "calc(50% - 0.5px)",
            top: `calc(${254.5 * scale}px)`,
          }}
        >
          <p className="block leading-[1.4] whitespace-pre">{card?.rank}</p>
        </div>
      )}

      <div className="flex items-center gap-1 pointer-events-none">
        <div
          className="flex flex-col font-['DM_Sans:Bold',_sans-serif] font-bold justify-center leading-[0] relative shrink-0 text-center text-nowrap"
          style={{ fontVariationSettings: "'opsz' 14", color: textColor, fontSize: `calc(${51.4286 * scale}px)` }}
        >
          <p className="block leading-[1] whitespace-pre">{card?.rank}</p>
        </div>
        <div className="relative shrink-0" style={{ width: `calc(${64 * scale}px)`, height: `calc(${64 * scale}px)` }}>
          <SuitComponent scale={scale} />
        </div>
      </div>

      <div className="absolute bottom-0 right-0 flex items-center gap-1 pointer-events-none rotate-180" style={{ padding: `calc(${18 * scale}px)` }}>
        <div
          className="flex flex-col font-['DM_Sans:Bold',_sans-serif] font-bold justify-center leading-[0] relative shrink-0 text-center text-nowrap"
          style={{ fontVariationSettings: "'opsz' 14", color: textColor, fontSize: `calc(${51.4286 * scale}px)` }}
        >
          <p className="block leading-[1] whitespace-pre">{card?.rank}</p>
        </div>
        <div className="relative shrink-0" style={{ width: `calc(${64 * scale}px)`, height: `calc(${64 * scale}px)` }}>
          <SuitComponent scale={scale} />
        </div>
      </div>

      {isFaceCard && getFaceCardFigure(card?.rank, scale)}
    </div>
  );
}

export const PlayingCard = memo(PlayingCardImpl);
