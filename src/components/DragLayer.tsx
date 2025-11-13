import React, {
  useMemo,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { useDragLayer } from "react-dnd";
import { PlayingCard } from "./PlayingCard";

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
  perspective: "1000px",
};

// Highly optimized style calculation for Chrome performance
function getItemStyles(
  initialOffset: any,
  currentOffset: any,
  dragOffset: { x: number; y: number } = { x: 0, y: 0 },
  gameScale: number = 1,
): React.CSSProperties {
  if (!initialOffset || !currentOffset) {
    return { display: "none" };
  }

  const { x, y } = currentOffset;
  const offsetX = -dragOffset.x * gameScale;
  const offsetY = -dragOffset.y * gameScale;

  return {
    transform: `translate3d(${x + offsetX}px, ${y + offsetY}px, 0)`,
    opacity: 0.9,
    filter: "drop-shadow(0px 12px 40px rgba(0,0,0,0.4))",
    transition: "none",
    willChange: "transform",
    backfaceVisibility: "hidden",
    // Chrome-specific optimizations
    perspective: "1000px",
  };
}

export function DragLayer({}: DragLayerProps) {
  const {
    itemType,
    isDragging,
    item,
    initialOffset,
    currentOffset,
  } = useDragLayer((monitor) => ({
    item: monitor.getItem(),
    itemType: monitor.getItemType(),
    initialOffset: monitor.getInitialSourceClientOffset(),
    currentOffset: monitor.getClientOffset(),
    isDragging: monitor.isDragging(),
  }));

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

  // Early return for better performance
  if (!isDragging || !item?.id || itemType !== "card") {
    return null;
  }

  // Optimized card stack rendering with minimal DOM operations
  const cardStack = item.cardStack || [item];
  const stackOverlap = 35 * gameScale;

  const renderedItem = (
    <div
      style={{
        pointerEvents: "none",
        position: "relative",
        willChange: "transform",
        backfaceVisibility: "hidden",
        transform: "translate3d(0, 0, 0)",
        perspective: "1000px",
      }}
    >
      {cardStack.map((card: any, index: number) => (
        <div
          key={card.id}
          style={{
            position: index === 0 ? "relative" : "absolute",
            top: index === 0 ? 0 : `${index * stackOverlap}px`,
            left: 0,
            zIndex: index,
            filter:
              index > 0
                ? "brightness(0.92) drop-shadow(0px 1px 4px rgba(0,0,0,0.15))"
                : "none",
            willChange: "transform",
            backfaceVisibility: "hidden",
            transform: "translate3d(0, 0, 0)",
            perspective: "1000px",
          }}
        >
          <PlayingCard
            card={card}
            isDraggable={false}
            scale={gameScale}
          />
        </div>
      ))}
    </div>
  );

  // Memoized styles with minimal recalculation
  const dragOffset = item?.dragOffset || { x: 0, y: 0 };
  const itemStyles = getItemStyles(
    initialOffset,
    currentOffset,
    dragOffset,
    gameScale,
  );

  return (
    <div style={layerStyles} className="drag-layer">
      <div style={itemStyles}>{renderedItem}</div>
    </div>
  );
}