// Shared card proportions for artwork, drop targets, and previews.
export const CARD_WIDTH = 280;
export const CARD_HEIGHT = 380;

// Compact stack reveal for the horizontal rank/suit index.
export const FACE_UP_OFFSET = 72;
export const FACE_DOWN_OFFSET = 40;

export function tableauOffset(cards: { faceUp: boolean }[], index: number): number {
  return cards.slice(0, index).reduce((offset, card) =>
    offset + (card.faceUp ? FACE_UP_OFFSET : FACE_DOWN_OFFSET), 0);
}
