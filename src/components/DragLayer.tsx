import React, {
  useEffect,
  useLayoutEffect,
  useState,
  useCallback,
  useRef,
  memo,
} from "react";
import { useDragDropManager } from "react-dnd";
import { PixelCardArt } from "./PixelCardArt";
import { CARD_HEIGHT, CARD_WIDTH, FACE_UP_OFFSET } from "../utils/cardLayout";

interface DragLayerProps {}

const layerStyles: React.CSSProperties = {
  position: "fixed",
  pointerEvents: "none",
  zIndex: 100,
  left: 0,
  top: 0,
  width: "100%",
  height: "100%",
  willChange: "transform",
  backfaceVisibility: "hidden",
  // Chrome-specific optimizations
  transform: "translate3d(0, 0, 0)",
  contain: "layout style paint",
};

const dragCardStyle: React.CSSProperties = {
  width: "100%",
  height: "100%",
  contain: "layout style paint",
};

const frontDragCardStyle: React.CSSProperties = {
  ...dragCardStyle,
  boxShadow: "0 7px 0 rgba(0, 0, 0, 0.32)",
  borderRadius: "9%",
};

const stackGhostStyle: React.CSSProperties = {
  width: "100%",
  height: "100%",
  background: "#fffdf4",
  borderRadius: "9%",
  boxShadow: "inset 0 -3px 0 rgba(39, 48, 55, 0.24)",
};

function getItemTransform(
  currentOffset: any,
  dragOffset: { x: number; y: number } = { x: 0, y: 0 },
): string {
  if (!currentOffset) return "translate3d(-9999px, -9999px, 0)";

  const { x, y } = currentOffset;
  const offsetX = -dragOffset.x;
  const offsetY = -dragOffset.y;

  return `translate3d(${x + offsetX}px, ${y + offsetY}px, 0)`;
}

const DragPreview = memo(function DragPreview({
  cardStack,
  gameScale,
}: {
  cardStack: any[];
  gameScale: number;
}) {
  const stackOverlap = FACE_UP_OFFSET * gameScale;

  return (
    <div
      style={{
        pointerEvents: "none",
        position: "relative",
        width: CARD_WIDTH * gameScale,
        height: CARD_HEIGHT * gameScale + Math.max(0, cardStack.length - 1) * stackOverlap,
        contain: "layout style paint",
      }}
    >
      {cardStack.map((card: any, index: number) => {
        const shouldDrawCardArt = index === 0 || index === cardStack.length - 1;

        return (
          <div
            key={card.id}
            style={{
              position: index === 0 ? "relative" : "absolute",
              top: index === 0 ? 0 : index * stackOverlap,
              left: 0,
              zIndex: index,
              width: CARD_WIDTH * gameScale,
              height: CARD_HEIGHT * gameScale,
              transform: "translate3d(0, 0, 0)",
              backfaceVisibility: "hidden",
            }}
          >
            <div style={index === cardStack.length - 1 ? frontDragCardStyle : dragCardStyle}>
              {shouldDrawCardArt ? (
                <PixelCardArt suit={card.suit} rank={card.rank} faceUp={card.faceUp} />
              ) : (
                <div style={stackGhostStyle} />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
});

export function DragLayer({}: DragLayerProps) {
  const manager = useDragDropManager();
  const previewRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const [dragState, setDragState] = useState<{
    itemType: unknown;
    isDragging: boolean;
    item: any;
  }>({
    itemType: null,
    isDragging: false,
    item: null,
  });

  // Optimized scale tracking with debouncing
  const [gameScale, setGameScale] = useState(1);
  const scaleTimeoutRef =
    useRef<ReturnType<typeof setTimeout>>();

  const updateScale = useCallback(() => {
    const computedScale =
      parseFloat(
        getComputedStyle(
          document.documentElement,
        ).getPropertyValue("--game-scale"),
      ) || 1;
    setGameScale(computedScale);
  }, []);

  useEffect(() => {
    updateScale();

    const handleResize = () => {
      if (scaleTimeoutRef.current) {
        clearTimeout(scaleTimeoutRef.current);
      }
      scaleTimeoutRef.current = setTimeout(updateScale, 16); // ~60fps
    };

    window.addEventListener("resize", handleResize);

    const observer = new MutationObserver(handleResize);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["style"],
    });

    return () => {
      window.removeEventListener("resize", handleResize);
      observer.disconnect();
      if (scaleTimeoutRef.current) {
        clearTimeout(scaleTimeoutRef.current);
      }
    };
  }, [updateScale]);

  useEffect(() => {
    const monitor = manager.getMonitor();

    const updateDragState = () => {
      const next = {
        itemType: monitor.getItemType(),
        isDragging: monitor.isDragging(),
        item: monitor.getItem(),
      };

      setDragState((previous) => {
        const previousId = previous.item?.id;
        const nextId = next.item?.id;
        if (
          previous.isDragging === next.isDragging &&
          previous.itemType === next.itemType &&
          previousId === nextId
        ) {
          return previous;
        }
        return next;
      });
    };

    updateDragState();
    return monitor.subscribeToStateChange(updateDragState);
  }, [manager]);

  useLayoutEffect(() => {
    if (!dragState.isDragging || dragState.itemType !== "card") return;

    const monitor = manager.getMonitor();
    const updatePosition = () => {
      frameRef.current = null;
      const node = previewRef.current;
      if (!node) return;
      node.style.transform = getItemTransform(
        monitor.getClientOffset(),
        dragState.item?.dragOffset || { x: 0, y: 0 },
      );
    };
    const schedulePositionUpdate = () => {
      if (frameRef.current !== null) return;
      frameRef.current = window.requestAnimationFrame(updatePosition);
    };

    schedulePositionUpdate();
    const unsubscribe = monitor.subscribeToOffsetChange(schedulePositionUpdate);

    return () => {
      unsubscribe();
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [dragState.isDragging, dragState.itemType, dragState.item, gameScale, manager]);

  const { itemType, isDragging, item } = dragState;

  if (!isDragging || !item?.id || itemType !== "card") {
    return null;
  }

  const cardStack = item.cardStack || [item];

  return (
    <div style={layerStyles} className="drag-layer">
      <div
        ref={previewRef}
        style={{
          transform: "translate3d(-9999px, -9999px, 0)",
          opacity: 0.98,
          transition: "none",
          willChange: "transform",
          backfaceVisibility: "hidden",
          contain: "layout style paint",
        }}
      >
        <DragPreview cardStack={cardStack} gameScale={gameScale} />
      </div>
    </div>
  );
}
