import React from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { PlayingCard } from './PlayingCard';
import { CARD_WIDTH, CARD_HEIGHT, FACE_UP_OFFSET } from '../utils/cardLayout';
import { PixelCardArt, CardSuit } from './PixelCardArt';
import '../styles/performance.css';

const suits: CardSuit[] = ['spades', 'hearts', 'clubs', 'diamonds'];
const ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

export default function CardPreview() {
  return <DndProvider backend={HTML5Backend}>
    <main style={{ minHeight: '100vh', padding: '40px clamp(20px, 4vw, 72px)', background: '#19292d', color: '#f6f0df', fontFamily: 'monospace' }}>
      <header style={{ display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'space-between', alignItems: 'end', marginBottom: 36 }}>
        <div>
          <p style={{ color: '#e0b66c', letterSpacing: 4, fontSize: 11, marginBottom: 12 }}>BALITAIRE / DECK 01</p>
          <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>A little less polish. A lot more pixels.</h1>
          <p style={{ color: '#a4b6b5', fontSize: 13 }}>52 cards. Four suits. One new look.</p>
        </div>
        <a href="/" style={{ color: '#e0b66c', padding: '12px 16px', border: '1px solid #536567' }}>Back to game ↗</a>
      </header>
      {suits.map(suit => <section key={suit} style={{ marginBottom: 32 }}>
        <h2 style={{ textTransform: 'uppercase', fontSize: 11, letterSpacing: 3, color: '#a4b6b5', marginBottom: 12 }}>{suit}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(13, minmax(64px, 1fr))', gap: 12, overflowX: 'auto', paddingBottom: 6 }}>
          {ranks.map((rank) => <div key={rank} aria-label={`${rank} of ${suit}`} style={{ maxWidth: CARD_WIDTH * 0.5, aspectRatio: `${CARD_WIDTH} / ${CARD_HEIGHT}`, filter: 'drop-shadow(0 3px 0 #111c21)' }}><PixelCardArt suit={suit} rank={rank} /></div>)}
        </div>
      </section>)}
      <section style={{ borderTop: '1px solid #35494b', paddingTop: 24, display: 'flex', gap: 40, flexWrap: 'wrap' }}>
        <div><h2 style={{ fontSize: 11, letterSpacing: 3, marginBottom: 14 }}>THE REVERSE</h2><div style={{ width: CARD_WIDTH * 0.5, height: CARD_HEIGHT * 0.5 }}><PixelCardArt faceUp={false} /></div></div>
        <div><h2 style={{ fontSize: 11, letterSpacing: 3, marginBottom: 14 }}>ON THE TABLE</h2>
          <div style={{ position: 'relative', width: CARD_WIDTH * 0.5, height: CARD_HEIGHT * 0.5 + 3 * FACE_UP_OFFSET * 0.5 }}>
            {['K','Q','J','10'].map((rank,i) => <div key={rank} style={{ position: 'absolute', top: i * FACE_UP_OFFSET * 0.5 }}>
              <PlayingCard card={{ id: `preview-${rank}`, suit: i%2 ? 'hearts' : 'spades', rank, value: 13-i, color: i%2 ? 'red' : 'black', faceUp: true }} scale={0.5} isDraggable={false} />
            </div>)}
          </div>
        </div>
      </section>
    </main>
  </DndProvider>;
}
