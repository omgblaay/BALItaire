import React from 'react';

export type CardSuit = 'hearts' | 'diamonds' | 'clubs' | 'spades';

// Integer-grid artwork: one path per glyph keeps the complete deck inexpensive to render.
function pixels(rows: string[], ink = '1') {
  return rows.flatMap((row, y) => [...row].flatMap((pixel, x) =>
    pixel === ink ? [`M${x} ${y}h1v1h-1z`] : [],
  )).join('');
}

const suits: Record<CardSuit, string[]> = {
  hearts: ['01100110','11111111','11111111','11111111','01111110','00111100','00011000'],
  diamonds: ['00011000','00111100','01111110','11111111','01111110','00111100','00011000'],
  clubs: ['00011000','00111100','00011000','01111110','11111111','11111111','01011010','00011000','00111100'],
  spades: ['00011000','00111100','01111110','11111111','11111111','01111110','00011000','00011000','00111100'],
};
const glyphs: Record<string, string[]> = {
  A:['01110','11011','11011','11111','11011','11011','11011'],
  '2':['01110','11011','00011','00110','01100','11000','11111'],
  '3':['11110','00011','00011','01110','00011','00011','11110'],
  '4':['00011','00111','01111','11011','11111','00011','00011'],
  '5':['11111','11000','11000','11110','00011','00011','11110'],
  '6':['01110','11000','11000','11110','11011','11011','01110'],
  '7':['11111','00011','00110','00110','01100','01100','01100'],
  '8':['01110','11011','11011','01110','11011','11011','01110'],
  '9':['01110','11011','11011','01111','00011','00011','01110'],
  '1':['00100','01100','00100','00100','00100','00100','01110'],
  '0':['01110','11011','11011','11011','11011','11011','01110'],
  J:['00111','00011','00011','00011','11011','11011','01110'],
  Q:['01110','11011','11011','11011','11011','01110','00011'],
  K:['11011','11011','11110','11100','11110','11011','11011'],
};
const suitPaths = Object.fromEntries(Object.entries(suits).map(([key, rows]) => [key, pixels(rows)]));
const rankPaths = Object.fromEntries(Object.entries(glyphs).map(([key, rows]) => [key, pixels(rows)]));

function Suit({ suit, x, y, size = 1, flip = false }: { suit: CardSuit; x: number; y: number; size?: number; flip?: boolean }) {
  return <path d={suitPaths[suit]} transform={`translate(${x} ${y}) scale(${size})${flip ? ' translate(8 9) rotate(180)' : ''}`} />;
}

// Paired with a 180-degree copy to form traditional, reversible court cards.
const portraits = {
  K: [
    '...g...g...g.....','...gg.ggg.gg.....','...ggggggggg.....','....nnnnnnn......',
    '...ngggggggn.....','...ntttttttn.....','...ntnttnttn.....','...ntttttttn.....',
    '....nttnttn......','....ngtttgn......','....ngggggn......','.....ngggn.......',
    '...nnntttnnn.....','..naagggggaan....','.naaaagngaaaan...',
    'naaaaagngaaaaann','naaaaagngaaanggn','ngggaagngaaanggn','nnggaagngaaaannn','..ngggggggggn....',
  ],
  Q: [
    '.......g.........','....g.ggg.g......','....ggggggg......','....nnnnnnn......',
    '...ngggggggn.....','..nggtttttggn....','..ngtntttntgn....','..ngtttttttgn....',
    '..nggttnttggn....','...ngtttttgn.....','...nggtttggn.....','...nggntnggn.....',
    '....nntttnn......','...nagggggan.....','..naaagngaaann...',
    '.naaaagngaaanggn','.naagggngggaangn.','..naatttttaann...','...ngtttttgn.....','....ngggggn......',
  ],
  J: [
    '..........g......','.........gg......','....aaaaagg......','...aaaaaagg......',
    '..naaaaaaan......','..ngggggggn......','...nttttttn......','...ntnttntn......',
    '...nttttttn......','....nttntn.......','....nttttn.......','.....nttn........',
    '...nnnttnnn......','..naaggggaan.....','.naagggnggaan....',
    'naagggnngggaan...','naaggnangggaan...','naagnannaggaan...','.nagnanngggaan...','..ngggggggggn....',
  ],
};
const portraitPaths = Object.fromEntries(Object.entries(portraits).map(([rank, rows]) =>
  [rank, Object.fromEntries(['n','g','t','a'].map(ink => [ink, pixels(rows, ink)]))],
));

function Court({ rank, color }: { rank: string; color: string }) {
  const palette: Record<string, string> = { n: '#263449', g: '#dca94f', t: '#f0d2a0', a: color === '#263449' ? '#37758a' : color };
  const portrait = <g>{Object.entries(portraitPaths[rank]).map(([ink, d]) => <path key={ink} d={d} fill={palette[ink]} />)}</g>;
  return <g>
    <g transform="translate(16.5 7) scale(2.65 2.2)">{portrait}</g>
    <g transform="translate(61.5 99) rotate(180) scale(2.65 2.2)">{portrait}</g>
    <path d="M34 51h12v4H34z" fill="#dca94f" />
  </g>;
}

const pipPositions: Record<number, number[][]> = {
  2: [[32,24],[32,72]],
  3: [[32,24],[32,48],[32,72]],
  4: [[21,24],[46,24],[21,72],[46,72]],
  5: [[21,24],[46,24],[32,48],[21,72],[46,72]],
  6: [[21,24],[46,24],[21,48],[46,48],[21,72],[46,72]],
  7: [[21,23],[46,23],[32,36],[21,49],[46,49],[21,74],[46,74]],
  8: [[21,23],[46,23],[32,36],[21,49],[46,49],[32,62],[21,75],[46,75]],
  9: [[21,22],[46,22],[21,39],[46,39],[32,48],[21,57],[46,57],[21,75],[46,75]],
  10: [[21,22],[46,22],[32,31],[21,40],[46,40],[21,57],[46,57],[32,66],[21,75],[46,75]],
};

const suitColor: Record<CardSuit, string> = {
  hearts: '#e51b4f',
  diamonds: '#e51b4f',
  clubs: '#075f59',
  spades: '#263449',
};

export function PixelCardArt({ suit = 'spades', rank = 'A', faceUp = true }: { suit?: CardSuit; rank?: string; faceUp?: boolean }) {
  const color = suitColor[suit];
  const rankWidth = rank === '10' ? 16.6 : 9.75;
  const index = <g fill={color}>
    {[...rank].map((letter, i) => <path key={i} d={rankPaths[letter]} transform={`translate(${rank === '10' ? 2.5 + i * 7.6 : 5} 4) scale(${rank === '10' ? 1.3 : 1.95} 1.95)`} />)}
    <Suit suit={suit} x={rankWidth + 8} y={6} size={rank === '10' ? 1.25 : 1.35} />
  </g>;
  return <svg viewBox="0 0 78 106" width="100%" height="100%" aria-hidden="true" focusable="false" shapeRendering="crispEdges" style={{ display: 'block', pointerEvents: 'none', overflow: 'hidden' }}>
    <path d="M6 0h66v1h3v2h2v6h1v88h-1v6h-2v2h-3v1H6v-1H3v-2H1v-6H0V9h1V3h2V1h3z" fill="#cfd6ce" />
    <path d="M7 1h64v1h3v2h2v6h1v86h-1v6h-2v2h-3v1H7v-1H4v-2H2v-6H1V10h1V4h2V2h3z" fill="#fffef9" />
    <path d="M76 10h1v86h-1zM74 102h2v1h-2zM71 104h3v1h-3zM7 104h64v1H7z" fill="#b8c0b9" opacity="0.7" />
    {faceUp ? <>
	      {index}<g transform="translate(78 106) rotate(180)">{index}</g>
	      <g fill={color}>
	        {rank === 'A' ? <>
	          <path d="M39 27h1v3h-1zM39 75h1v3h-1zM20 52h3v1h-3zM55 52h3v1h-3z" fill="#bcac8d" />
	          <Suit suit={suit} x={25} y={38} size={3.45} />
	        </> : ['J','Q','K'].includes(rank) ? <Court rank={rank} color={color} /> :
	          pipPositions[Number(rank)]?.map(([x,y], i) => <Suit key={i} suit={suit} x={x} y={y} size={1.55} flip={y > 53} />)}
	      </g>
    </> : <g>
      <path d="M5 4h68v2h2v94h-2v2H5v-2H3V6h2z" fill="#dff9ff" />
      <path d="M7 6h64v2h2v90h-2v2H7v-2H5V8h2z" fill="#1a99d4" />
      <path d="M10 9h58v88H10z" fill="#087ec0" />
      <path d="M13 12h52v82H13z" fill="#8de7fb" />
      <path d="M16 15h46v76H16z" fill="#087ec0" />

      {Array.from({ length: 19 }, (_, i) => (
        <React.Fragment key={`back-border-${i}`}>
          <path d="M0 0h2v2H0z" fill="#baf6ff" transform={`translate(11 ${14 + i * 4})`} />
          <path d="M0 0h2v2H0z" fill="#baf6ff" transform={`translate(65 ${14 + i * 4})`} />
          <path d="M0 0h2v2H0z" fill="#baf6ff" transform={`translate(${16 + i * 2.5} 10)`} />
          <path d="M0 0h2v2H0z" fill="#baf6ff" transform={`translate(${16 + i * 2.5} 94)`} />
        </React.Fragment>
      ))}

      <path d="M20 20h15v4H24v11h-4zM58 20v15h-4V24H43v-4zM20 86V71h4v11h11v4zM58 86H43v-4h11V71h4z" fill="#e8fdff" />
      <path d="M38 12h3v4h5v5h5v4h-5v5h-5v4h-3v-4h-5v-5h-5v-4h5v-5h5zM38 72h3v4h5v5h5v4h-5v5h-5v4h-3v-4h-5v-5h-5v-4h5v-5h5z" fill="#dff9ff" />
      <path d="M39 18h2v3h4v3h-4v3h-4v-3h-4v-3h4v-3zM39 78h2v3h4v3h-4v3h-4v-3h-4v-3h4v-3z" fill="#1a99d4" />

      <path d="M34 25h10v3h7v4h5v6h4v9h-4v6h-5v4h-7v3H34v-3h-7v-4h-5v-6h-4v-9h4v-6h5v-4h7zM34 46h10v3h7v4h5v6h4v9h-4v6h-5v4h-7v3H34v-3h-7v-4h-5v-6h-4v-9h4v-6h5v-4h7z" fill="#baf6ff" />
      <path d="M35 29h8v3h7v4h4v5h3v4h-3v4h-4v4h-7v3h-8v-3h-7v-4h-4v-4h-3v-4h3v-5h4v-4h7zM35 50h8v3h7v4h4v5h3v4h-3v4h-4v4h-7v3h-8v-3h-7v-4h-4v-4h-3v-4h3v-5h4v-4h7z" fill="#087ec0" />
      <path d="M32 35h6v4h-4v4h-5v-4h-4v-4zM46 35h6v4h-4v4h-5v-4h-4v-4zM32 64h6v4h-4v4h-5v-4h-4v-4zM46 64h6v4h-4v4h-5v-4h-4v-4z" fill="#80e1f7" />
      <path d="M37 43h4v3h4v4h-4v3h-4v-3h-4v-4h4zM37 53h4v3h4v4h-4v3h-4v-3h-4v-4h4z" fill="#dff9ff" />
      <path d="M38 47h3v3h-3zM38 57h3v3h-3z" fill="#1a99d4" />

      <path d="M22 29h6v4h4v5h-5v4h-5v-3h-4v-6h4zM56 29v4h4v6h-4v3h-5v-4h-5v-5h4v-4zM22 77v-4h-4v-6h4v-3h5v4h5v5h-4v4zM56 77h-6v-4h-4v-5h5v-4h5v3h4v6h-4z" fill="#dff9ff" />
      <path d="M24 34h4v4h-4zM50 34h4v4h-4zM24 68h4v4h-4zM50 68h4v4h-4z" fill="#1a99d4" />
      <path d="M17 39h5v4h-3v20h3v4h-5v-4h-3V43h3zM61 39v4h3v20h-3v4h-5v-4h3V43h-3v-4z" fill="#baf6ff" />
      <path d="M24 24h7v2h-5v5h-2zM54 24v7h-2v-5h-5v-2zM24 82v-7h2v5h5v2zM54 82h-7v-2h5v-5h2z" fill="#087ec0" />
      <path d="M9 8h60v2H9zM9 96h60v2H9zM8 10h2v86H8zM68 10h2v86h-2z" fill="#05679e" opacity="0.7" />
    </g>}
  </svg>;
}
