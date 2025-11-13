import React from 'react';
import { useDrop } from 'react-dnd';
import { PlayingCard } from './PlayingCard';

interface CardStackProps {
  cards: any[];
  stackType: 'tableau' | 'foundation' | 'waste';
  suit?: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  columnIndex?: number;
  onCardDrop: (item: any, stackType: string, columnIndex?: number) => void;
}

const suitSymbols = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠'
};

export function CardStack({ cards, stackType, suit, columnIndex, onCardDrop }: CardStackProps) {
  const [{ isOver }, drop] = useDrop({
    accept: 'card',
    drop: (item) => onCardDrop(item, stackType, columnIndex),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  const renderEmptyStack = () => {
    if (stackType === 'foundation') {
      return (
        <div 
          ref={drop}
          className={`w-20 h-28 border-2 border-dashed border-gray-400 rounded-lg flex items-center justify-center ${
            isOver ? 'border-green-400 bg-green-100' : ''
          }`}
        >
          {suit && (
            <div className={`text-2xl ${
              suit === 'hearts' || suit === 'diamonds' ? 'text-red-300' : 'text-gray-400'
            }`}>
              {suitSymbols[suit]}
            </div>
          )}
        </div>
      );
    }

    if (stackType === 'tableau') {
      return (
        <div 
          ref={drop}
          className={`w-20 h-28 border-2 border-dashed border-gray-400 rounded-lg ${
            isOver ? 'border-green-400 bg-green-100' : ''
          }`}
        />
      );
    }

    return (
      <div className="w-20 h-28 border-2 border-dashed border-gray-300 rounded-lg" />
    );
  };

  if (cards.length === 0) {
    return renderEmptyStack();
  }

  if (stackType === 'waste') {
    // Show only the top 3 cards with proper staggered offset for 3-card mode
    const visibleCards = cards.slice(-3);
    const baseWidth = 80; // Base card width in the current scale
    const cardOffset = 24; // Spacing between cards for better visibility
    const totalWidth = baseWidth + (visibleCards.length - 1) * cardOffset;
    
    return (
      <div 
        className="relative" 
        style={{ 
          width: `${totalWidth}px`, 
          height: '112px' // Standard card height at this scale
        }}
      >
        {visibleCards.map((card, index) => (
          <div
            key={card.id}
            className="absolute transition-all duration-200 hover:translate-y-[-2px]"
            style={{
              left: `${index * cardOffset}px`,
              top: '0px',
              zIndex: index + 10,
            }}
          >
            <PlayingCard
              card={card}
              isDraggable={index === visibleCards.length - 1}
            />
          </div>
        ))}
      </div>
    );
  }

  if (stackType === 'foundation') {
    // Show only the top card
    const topCard = cards[cards.length - 1];
    return (
      <div ref={drop} className={isOver ? 'transform scale-105 transition-transform' : ''}>
        <PlayingCard
          card={topCard}
          isDraggable={false}
        />
      </div>
    );
  }

  if (stackType === 'tableau') {
    // Show all cards with vertical offset
    return (
      <div 
        ref={drop}
        className={`relative min-h-28 ${isOver ? 'bg-green-100 bg-opacity-30 rounded-lg' : ''}`}
      >
        {cards.map((card, index) => (
          <div
            key={card.id}
            className="absolute"
            style={{
              top: `${index * 32}px`,
              zIndex: index,
            }}
          >
            <PlayingCard
              card={card}
              isDraggable={card.faceUp}
            />
          </div>
        ))}
      </div>
    );
  }

  return null;
}