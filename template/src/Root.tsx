import React, { useState } from 'react';
import { Composition, continueRender, delayRender, useCurrentFrame } from 'remotion';
import { Film } from './Film';
import { BG, FPS, H, TOTAL, Tile, W, film, fontsReady } from './util';

const Ready: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = useState(() => delayRender('fonts'));
  useState(() => { fontsReady().then(() => continueRender(handle)); return null; });
  return <>{children}</>;
};
/* Pictures made once before the film: one tile per product, and four strips of wall. */
const Tiles: React.FC = () => <Ready><Tile p={film.products[useCurrentFrame()]} s={560} /></Ready>;
const Wall: React.FC = () => {
  const r = useCurrentFrame(), n = film.products.length;
  return (
    <Ready>
      <div style={{ width: 3600, height: 600, background: BG, display: 'flex', gap: 40, padding: '20px 20px', boxSizing: 'border-box', transform: `translateX(${r % 2 ? -140 : 0}px)` }}>
        {Array.from({ length: 7 }, (_, i) => <div key={i} style={{ borderRadius: 60, overflow: 'hidden', flexShrink: 0, opacity: 0.42, filter: 'saturate(.55)' }}><Tile p={film.products[(r * 3 + i * 2 + (i >> 1)) % n]} s={560} /></div>)}
      </div>
    </Ready>
  );
};
export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={Math.round(TOTAL * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="Blur" component={Film} durationInFrames={Math.round(TOTAL * FPS) * 8} fps={FPS * 8} width={W} height={H} />
    <Composition id="Tiles" component={Tiles} durationInFrames={film.products.length} fps={30} width={560} height={560} />
    <Composition id="Wall" component={Wall} durationInFrames={4} fps={30} width={3600} height={600} />
  </>
);
