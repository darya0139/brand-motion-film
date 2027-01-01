import React from 'react';
import { Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Vazirmatn';
import raw from '../film.json';

export type Demo =
  | { type: 'chat'; ask: string; answer: string[] }
  | { type: 'list'; points: string[] }
  | { type: 'number'; value: number; before?: string; after?: string; label: string }
  | { type: 'wave' };
export type Product = { name: string; kind: string; color: string; icon?: string; image?: string; fit?: 'cover' | 'contain' };
export type Film = {
  dir: 'rtl' | 'ltr'; format: 'wide' | 'tall'; accent: string; background: string;
  brand: { name: string; tagline: string; logo?: string; website?: string; person?: { name: string; role: string; photo: string } };
  title: { first: string; from: string; to: string }; lines: string[]; button: string;
  products: Product[]; stops: { product: string; line: string; demo: Demo }[];
  chips: [string, string, string]; claims: [string, string];
};
export const film = raw as unknown as Film;

export const FPS = 60;
export const N = film.stops.length;
export const CUT_AT = 5.2;            // the base film pauses here and visits the chosen products
export const EXTRA = 1.8 * N;
export const TOTAL = 12.8 + EXTRA;
export const TALL = film.format === 'tall';
export const W = TALL ? 1080 : 1920;
export const H = TALL ? 1920 : 1080;
export const RTL = film.dir !== 'ltr';
export const M = RTL ? 1 : -1;        // the layout is drawn for right-to-left and mirrored for left-to-right
export const START: 'right' | 'left' = RTL ? 'right' : 'left';

const { fontFamily, waitUntilDone } = loadFont('normal', { weights: ['400', '700'], subsets: ['arabic', 'latin'] });
export const FONT = fontFamily;
export const fontsReady = waitUntilDone;

/* ---------- colour ---------- */
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number];
export const rgb = (c: string) => hex(c).join(',');
export const mix = (a: string, b: string, k: number) => `#${hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
const light = (c: string) => { const [r, g, b] = hex(c); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
export const ACC = film.accent;
export const A = rgb(ACC);
export const HOT = mix(ACC, '#ffffff', 0.6);
export const BG = film.background;
export const INK = light(ACC) > 0.5 ? mix(ACC, '#000000', 0.84) : '#ffffff';
export const SOFT = '#bdbab2';

/* ---------- motion ---------- */
/* Seconds, not frames: the fast moments are rendered at 480 frames per second and blended into motion blur. */
export const useSeconds = () => useCurrentFrame() / useVideoConfig().fps;
export type K = [number, number][];
/* smooth curve through keyframes without overshoot */
export const key = (t: number, k: K) => {
  const n = k.length - 1;
  if (t <= k[0][0]) return k[0][1];
  if (t >= k[n][0]) return k[n][1];
  let i = 0;
  while (t > k[i + 1][0]) i++;
  const sl = (j: number) => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]);
  const m = (j: number) => {
    if (j === 0 || j === n) return 0;
    const a = sl(j - 1), b = sl(j);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const h = k[i + 1][0] - k[i][0], u = (t - k[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * k[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * k[i + 1][1] + (u3 - u2) * h * m(i + 1);
};
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const seg = (t: number, a: number, b: number) => key(t, [[a, 0], [b, 1]]);
export const pop = (t: number, at: number, damping = 14, stiffness = 220) => (t <= at ? 0 : spring({ frame: (t - at) * FPS, fps: FPS, config: { damping, stiffness, mass: 0.7 } }));

/* ---------- text ---------- */
let ctx: CanvasRenderingContext2D | null = null;
export const wide = (text: string, size: number, weight = 700, spacing = 0) => {
  ctx = ctx ?? document.createElement('canvas').getContext('2d')!;
  ctx.font = `${weight} 100px ${FONT}`;
  return (ctx.measureText(text).width * size) / 100 + spacing * text.length;
};
/* the wanted size, or smaller when the words would not fit */
export const fit = (text: string, size: number, max: number, weight = 700) => Math.min(size, (size * max) / wide(text, size, weight));
export const isArabic = (s: string) => /[\u0600-\u06ff]/.test(s);

/* Letters light up in place. They stay in one run, so Kurdish and Arabic letters keep their joins. */
export const Typed: React.FC<{ t: number; from: number; to: number; text: string; size: number; weight?: number; lead?: string; color?: string }> = ({ t, from, to, text, size, weight = 700, lead, color = '#ffffff' }) => (
  <div style={{ direction: isArabic(text) ? 'rtl' : 'ltr', whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.5 }}>
    {text.split('').map((c, i) => {
      const a = from + ((to - from) * i) / text.length;
      const w = lead ? clamp((t - a - 0.05) / 0.12) : 1;
      return <span key={i} style={{ color: `rgba(${rgb(lead ? mix(lead, color, w) : color)},${clamp((t - a) / 0.08)})` }}>{c}</span>;
    })}
  </div>
);

export const At: React.FC<{ x?: number; y?: number; z?: number; tf?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x = 0, y = 0, z = 0, tf = '', style, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translate3d(${x}px,${y}px,${z}px) ${tf}`, ...style }}><div style={{ flexShrink: 0 }}>{children}</div></div>
);

/* ---------- pictures ---------- */
export const art = (i: number) => staticFile(`art/${String(i).padStart(2, '0')}.jpg`);
/* A product picture. Without an image it is drawn from the colour and the icon. */
export const Tile: React.FC<{ p: Product; s: number }> = ({ p, s }) => {
  const pic = p.image ? <Img src={staticFile(p.image)} style={{ width: '100%', height: '100%', objectFit: p.fit ?? 'cover', padding: p.fit === 'contain' ? s * 0.14 : 0, boxSizing: 'border-box', position: 'relative' }} /> : null;
  const mark = p.icon ?? p.name.slice(0, 1);
  return (
    <div style={{ position: 'relative', width: s, height: s, overflow: 'hidden', background: `radial-gradient(circle at 30% 18%,${mix(p.color, '#ffffff', 0.35)},${p.color} 45%,${mix(p.color, '#000000', 0.62)})` }}>
      {!pic && (
        <>
          <div style={{ position: 'absolute', left: '14%', right: '14%', bottom: '11%', height: '22%', borderRadius: '50%', background: 'rgba(0,0,0,.38)', border: `${s * 0.012}px solid rgba(255,255,255,.55)`, boxShadow: `0 0 ${s * 0.09}px rgba(255,255,255,.45)` }} />
          <div style={{ position: 'absolute', inset: 0, bottom: '10%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: `${FONT},"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"`, fontWeight: 700, fontSize: s * (mark.length > 2 ? 0.3 : 0.48), color: '#fff', textShadow: `0 ${s * 0.02}px 0 rgba(0,0,0,.25), 0 ${s * 0.05}px ${s * 0.08}px rgba(0,0,0,.45)` }}>{mark}</div>
        </>
      )}
      {pic}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(155deg,rgba(255,255,255,.22),transparent 38%)' }} />
    </div>
  );
};

/* The logo file, or the first letter of the name on the accent colour. */
export const Logo: React.FC<{ size: number; hot?: number }> = ({ size, hot = 0 }) => (
  <div style={{ position: 'relative', width: size, height: size, borderRadius: size * 0.25, overflow: 'hidden', background: `linear-gradient(145deg,${HOT},${ACC})`, boxShadow: `0 0 ${size * (0.3 + hot * 0.5)}px rgba(${A},${0.45 + hot * 0.5})` }}>
    {film.brand.logo
      ? <Img src={staticFile(film.brand.logo)} style={{ width: size, height: size, display: 'block', objectFit: 'cover' }} />
      : <div style={{ width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: size * 0.58, color: INK }}>{film.brand.name.slice(0, 1)}</div>}
    <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg,${HOT},${ACC})`, opacity: Math.min(1, hot * 1.1) }} />
    <div style={{ position: 'absolute', inset: 0, borderRadius: size * 0.25, border: `${Math.max(2, size * 0.018)}px solid rgba(255,255,255,.55)`, boxSizing: 'border-box' }} />
  </div>
);
