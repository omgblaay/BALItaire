import React, { useEffect, useRef, useMemo } from 'react';
import { useDrop } from 'react-dnd';

interface GameCard {
  id: string;
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  rank: string;
  color: 'red' | 'black';
  faceUp: boolean;
  value: number;
}

interface DropTargetProps {
  onDrop: (card: GameCard) => boolean;
  canDrop?: (card: GameCard) => boolean;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function DropTarget({ onDrop, canDrop, children, className = '', style }: DropTargetProps) {
  const dropRef = useRef<HTMLDivElement>(null);
  
  // Simplified canDrop function without caching to reduce complexity
  const memoizedCanDrop = useMemo(() => {
    if (!canDrop) return () => true;
    return canDrop;
  }, [canDrop]);
  
  const [, drop] = useDrop({
    accept: 'card',
    drop: (item: GameCard, monitor) => {
      // Fast path for invalid drops - return immediately
      if (!monitor.didDrop() && !monitor.canDrop()) {
        return { success: false };
      }
      
      if (!monitor.didDrop()) {
        try {
          const success = onDrop(item);
          return { success };
        } catch (error) {
          console.error('Drop error:', error);
          return { success: false };
        }
      }
      return;
    },
    canDrop: memoizedCanDrop,
  });

  useEffect(() => {
    drop(dropRef);
  }, [drop]);

  // Optimized base styles
  const baseStyles = useMemo(() => ({
    ...style,
    position: 'relative' as const,
    transition: 'background-color 0.1s ease, outline-color 0.1s ease', // Faster transition
    boxSizing: 'border-box' as const,
  }), [style]);

  return (
    <div
      ref={dropRef}
      className={className}
      style={baseStyles}
    >
      {children}
    </div>
  );
}
