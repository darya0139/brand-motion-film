import React, { useState } from 'react';
import { AbsoluteFill, Img, continueRender, delayRender, random, staticFile } from 'remotion';
import { ARRIVE, HERO_Y, SHIFT, STOPS_END, STOP_Y, Stops } from './Stops';
import { A, ACC, At, BG, CUT_AT, EXTRA, FONT, H, HOT, INK, K, Logo, M, N, RTL, SOFT, START, TALL, Typed, W, art, film, fit, fontsReady, isArabic, key, mix, pop, rgb, seg, useSeconds, wide } from './util';

const PERSP = 1100;
const P = film.products;
const B = film.brand;
/* sweep masks run along the reading direction */
const ALONG = RTL ? 'to left' : 'to right';
const five = (from: number) => [0, 1, 2, 3, 4].map((i) => (from + i) % P.length);

/* ---------- camera ---------- */
const cam = (t: number) => ({
  y: key(t, [[3.42, 0], [3.52, 60], [3.62, 330], [3.75, 1000], [4.0, 2300], [4.4, 4650], [4.6, 5620], [4.78, 6250], [5.0, 6540], [5.2, 6590], [5.32, 6760], [5.6, 7850], [6.0, 9900], [7.0, 14900], [7.25, 16000]]),
  z: key(t, [[3.55, PERSP], [4.0, 760], [4.4, 800], [5.0, 930], [5.25, 900], [5.6, 860], [6.0, 720], [7.2, 720]]),
  pitch: key(t, [[3.62, 0], [3.8, 22], [3.95, 56], [4.12, 76], [4.33, 71], [4.5, 61], [4.65, 42], [4.8, 16], [4.93, 3], [5.04, 0], [5.28, 0], [5.5, 20], [5.75, 58], [6.0, 79], [7.0, 83], [7.2, 90]]),
  roll: key(t, [[3.75, 0], [4.05, 5], [4.35, 17], [4.6, 12], [5.0, 1.5], [5.25, -1], [5.6, -4], [5.9, -6], [6.15, -10], [6.45, 5], [6.75, 9], [7.0, 1]]),
  x: key(t, [[3.6, 0], [4.05, 130], [4.4, -110], [4.9, 0], [5.3, 0], [5.9, -140], [6.3, 150], [6.7, -90], [7.0, 0]]),
});
/* Base-film time: stands still while the camera visits the products. */
const base = (T: number) => (T < CUT_AT ? T : T < STOPS_END ? CUT_AT : T - EXTRA);
/* Each trip has its own move: [side, closer, pitch, roll]. */
const MOVES = [[0, 0, 52, 12], [620, 60, 16, -20], [-260, -120, 64, 15], [0, 780, 0, -7]];
const visit = (u: number) => {
  const c0 = cam(CUT_AT);
  const y: K = [[0, c0.y]], z: K = [[0, c0.z]];
  const add = [0, 0, 0, 0];
  ARRIVE.forEach((a, i) => {
    const last = i === N - 1;
    y.push([a, STOP_Y[i] - 6], [last ? EXTRA : a + 1.18, last ? c0.y + SHIFT : STOP_Y[i] + 24]);
    z.push([a, 1080], [last ? EXTRA - 0.25 : a + 1.18, 1042]);
    const x = Math.min(1, Math.max(0, (u - a + 0.62) / 0.74)), go = Math.sin(x * Math.PI) ** 2;
    MOVES[i % 4].forEach((m, j) => { add[j] += m * go; });
  });
  z.push([EXTRA, c0.z]);
  return { y: key(u, y), x: c0.x + add[0], z: key(u, z) + add[1], pitch: add[2], roll: c0.roll * (1 - Math.min(1, u * 2)) + add[3] + c0.roll * seg(u, EXTRA - 0.8, EXTRA) };
};
const camera = (T: number) => {
  if (T < CUT_AT) return cam(T);
  if (T < STOPS_END) return visit(T - CUT_AT);
  const c = cam(T - EXTRA);
  return { ...c, y: c.y + SHIFT };
};

/* ---------- 0-1.4 s: light, logo, line, pill ---------- */
const Opening: React.FC<{ t: number }> = ({ t }) => {
  if (t > 1.45) return null;
  const size = fit(B.tagline, 96, W * (TALL ? 0.72 : 0.6));
  const e = (wide(B.tagline, size) + 22) / 2, k = e / 345;
  const y = key(t, [[0.1, -720], [0.17, -330], [0.25, -70], [0.33, 34], [0.42, 12], [0.52, 0]]);
  const sy = key(t, [[0.12, 3], [0.18, 2.2], [0.25, 1.35], [0.33, 0.84], [0.42, 0.95], [0.5, 1]]);
  const sx = key(t, [[0.12, 0.4], [0.18, 0.5], [0.25, 0.68], [0.33, 1.2], [0.42, 1.1], [0.52, 1]]);
  const hot = key(t, [[0.12, 1], [0.3, 0.9], [0.5, 0.45], [0.95, 0.05]]);
  const ix = M * k * key(t, [[0.43, 0], [0.52, 90], [0.75, 235], [1.05, 345], [1.12, 345], [1.2, 230], [1.28, 95], [1.35, 0]]);
  const pw = key(t, [[0.98, 2 * e + 390], [1.12, 2 * e + 310], [1.2, 730 * k + 60], [1.28, 420], [1.35, 226], [1.45, 214]]);
  const po = key(t, [[0.96, 0], [1.1, 0.75], [1.18, 1]]);
  const txt = key(t, [[1.1, 0], [1.26, 1]]);
  return (
    <>
      <At x={ix - 108 * M} y={0} style={{ opacity: 1 - txt }}>
        <div style={{ position: 'absolute', [START]: 0, top: 0, transform: `translateY(-52%) scaleX(${1 - txt * 0.9})`, transformOrigin: `${RTL ? 100 : 0}% 50%` }}><Typed t={t} from={0.45} to={1.0} text={B.tagline} size={size} lead={ACC} /></div>
      </At>
      {t > 0.95 && [1, 1.07].map((s, i) => (
        <At key={s}><div style={{ width: pw * (i ? 1 + 34 / pw : 1), height: 214 * s, boxSizing: 'border-box', borderRadius: 130, border: `${i ? 2 : 5}px solid ${ACC}`, opacity: (i ? 0.4 : 1) * po, boxShadow: i ? 'none' : `0 0 45px rgba(${A},.55), inset 0 0 30px rgba(${A},.25)` }} /></At>
      ))}
      {t > 0.1 && <At x={ix} y={y} tf={`rotate(${M * key(t, [[1.1, 0], [1.2, 16], [1.32, 48]])}deg) scale(${sx},${sy})`} style={{ opacity: 1 - seg(t, 1.27, 1.34) }}><Logo size={172} hot={hot} /></At>}
    </>
  );
};

/* ---------- 1.3-2.35 s: five round products ---------- */
const Circles: React.FC<{ t: number }> = ({ t }) => {
  if (t < 1.28 || t > 2.45) return null;
  const S = TALL ? 172 : 214, gap = TALL ? 206 : 325;
  const at = [1.47, 1.39, 1.28, 1.55, 1.63], gone = [2.12, 2.07, 2.03, 2.16, 2.1];
  const drift = key(t, [[1.34, 0], [1.6, 46], [2.0, 58], [2.4, 110]]);
  return (
    <>
      {five(0).map((id, i) => {
        const it = P[id];
        const o = seg(t, at[i], at[i] + 0.13), p = i === 2 ? 1 : pop(t, at[i], 13, 190);
        const w = seg(t, gone[i], gone[i] + 0.16);
        const m = w > 0 ? `linear-gradient(to bottom,transparent ${w * 125 - 25}%,#000 ${w * 125}%)` : undefined;
        return (
          <At key={i} x={(2 - i) * gap * M} y={drift - (1 - p) * 90}>
            <div style={{ position: 'relative', width: S, height: S, opacity: o, filter: o < 1 ? `blur(${(1 - o) * 9}px)` : undefined, transform: `scale(${i === 2 ? key(t, [[1.28, 0.6], [1.36, 1.06], [1.46, 1]]) : 1})` }}>
              <div style={{ width: S, height: S, borderRadius: '50%', overflow: 'hidden', boxSizing: 'border-box', border: `${TALL ? 6 : 8}px solid #fff`, maskImage: m, WebkitMaskImage: m }}>
                <Img src={art(id)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.18 + 0.1 * Math.sin(t * 3 + i)})` }} />
              </div>
              <div style={{ position: 'absolute', top: S + 16, left: -100, right: -100, textAlign: 'center', color: '#fff', fontFamily: FONT, whiteSpace: 'nowrap', opacity: 1 - seg(t, 2.2 + i * 0.02, 2.36) }}>
                <div style={{ fontWeight: 700, fontSize: fit(it.name, TALL ? 29 : 34, gap - 14), opacity: seg(t, at[i] + 0.1, at[i] + 0.2) }}>{it.name}</div>
                <div style={{ fontSize: fit(it.kind, TALL ? 25 : 28, gap - 14, 400), color: SOFT, opacity: seg(t, at[i] + 0.22, at[i] + 0.36) }}>{it.kind}</div>
              </div>
            </div>
          </At>
        );
      })}
    </>
  );
};

/* ---------- title that changes its second word, then the page ---------- */
const Page: React.FC<{ t: number }> = ({ t }) => {
  if (t < 1.4 || t > 4.3) return null;
  const R = TALL ? 480 : 830;
  const ty = TALL ? key(t, [[1.98, -430], [2.3, -120], [2.7, 90], [3.2, 104]]) : key(t, [[1.98, -400], [2.3, -270], [2.7, -196], [3.2, -186]]);
  const w1 = pop(t, 1.44, 15, 200), w2 = pop(t, 1.5, 15, 200);
  const out = seg(t, 2.0, 2.2), inn = seg(t, 2.08, 2.32);
  const room = TALL ? 960 : 1000;
  const T1 = film.title, TS = Math.min(fit(`${T1.first} ${T1.to}`, TALL ? 104 : 112, room - 40), fit(`${T1.first} ${T1.from}`, TALL ? 104 : 112, room - 40));
  const LS = Math.min(...film.lines.map((l) => fit(l, TALL ? 48 : 44, room - 20, 400)));
  const word: React.CSSProperties = { fontFamily: FONT, fontWeight: 700, fontSize: TS, lineHeight: 1.5, whiteSpace: 'nowrap', [RTL ? 'paddingRight' : 'paddingLeft']: 0, [RTL ? 'paddingLeft' : 'paddingRight']: 34 };
  const press = key(t, [[3.17, 0], [3.21, 1], [3.29, 1], [3.36, -0.25], [3.46, 0]]);
  const rip = seg(t, 3.24, 3.62);
  const start: [number, number][] = TALL ? [[-120, -330], [-380, -480], [250, -560], [-330, -760], [330, -820]] : [[-370, -210], [-720, -40], [-290, 280], [-700, 410], [-860, -370]];
  const goal: [number, number][] = [0, 1, 2, 3, 4].map((i) => (TALL ? [200, -800 + i * 205] : [-250, -320 + i * 235]));
  const big = TALL ? 180 : 212;
  const DOTS = 'radial-gradient(closest-side,transparent 45%,#000 78%,transparent)';
  return (
    <>
      <At x={R * M} y={ty}>
        <div style={{ position: 'absolute', [START]: 0, top: 0, transform: 'translateY(-50%)', display: 'flex', direction: RTL ? 'rtl' : 'ltr', color: '#fff' }}>
          <div style={{ ...word, opacity: Math.min(1, w1), transform: `translateY(${(1 - w1) * -46}px) rotate(${(1 - w1) * 4}deg)` }}>{T1.first}</div>
          <div style={{ position: 'relative' }}>
            {t < 2.25 && <div style={{ ...word, position: 'absolute', [START]: 0, opacity: Math.min(1, w2) * (1 - out * 0.4), color: out > 0.02 ? ACC : '#fff', transform: `translateY(${(1 - w2) * -76 + out * 60}px) scaleY(${1 + out * 0.6})`, maskImage: `linear-gradient(${ALONG},transparent ${out * 130 - 30}%,#000 ${out * 130}%)` }}>{T1.from}</div>}
            {t > 2.05 && <div style={{ ...word, color: `rgb(${rgb(mix(ACC, '#ffffff', seg(t, 2.25, 2.42)))})`, transform: `translateY(${(1 - inn) * -56}px) scaleY(${1 + (1 - inn) * 0.6})`, maskImage: `linear-gradient(${ALONG},#000 ${inn * 130 - 30}%,transparent ${inn * 130}%)` }}>{T1.to}</div>}
          </div>
        </div>
      </At>
      {t > 2.28 && (
        <At x={R * M} y={ty + TS * 0.8}>
          <div style={{ position: 'absolute', [START]: 4, top: 0, direction: RTL ? 'rtl' : 'ltr', color: '#fff', fontFamily: FONT, fontSize: LS, lineHeight: 1.5, whiteSpace: 'nowrap' }}>
            {film.lines.map((l, i) => <div key={i}>{l.split(' ').map((w, j) => <span key={j} style={{ opacity: seg(t, 2.3 + i * 0.17 + j * 0.05, 2.42 + i * 0.17 + j * 0.05) }}>{w} </span>)}</div>)}
            <div style={{ position: 'relative', display: 'inline-block', marginTop: 34 }}>
              <div style={{ position: 'absolute', left: '50%', top: '50%', width: 900 * rip, height: 900 * rip, transform: 'translate(-50%,-50%)', borderRadius: '50%', opacity: rip > 0 ? Math.min(1, (1 - rip) * 1.5) : 0, backgroundImage: `radial-gradient(circle,${HOT} 3.4px,transparent 4.2px)`, backgroundSize: '15px 15px', maskImage: DOTS, WebkitMaskImage: DOTS }} />
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 20, padding: '14px 46px', borderRadius: 60, border: '2px solid rgba(255,255,255,.24)', background: `linear-gradient(180deg,${mix('#3c3c40', ACC, 0.16)},${mix('#1d1d20', ACC, 0.08)})`, boxShadow: `0 14px 34px rgba(0,0,0,.6), 0 0 ${60 * Math.max(0, press)}px rgba(${A},.75)`, opacity: seg(t, 2.42, 2.54), transform: `scale(${1 - press * 0.1})` }}>
                <svg width={42} height={42} viewBox="0 0 24 24" fill="none" stroke={ACC} strokeWidth={2.4} strokeLinejoin="round" style={{ opacity: seg(t, 2.52, 2.62) }}><path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6" /></svg>
                <span style={{ fontWeight: 700, fontSize: fit(film.button, 42, room - 200), opacity: seg(t, 2.6, 2.72) }}>{film.button}</span>
              </div>
            </div>
          </div>
        </At>
      )}
      {five(2).map((id, i) => {
        const it = P[id];
        const o = seg(t, 2.3 + i * 0.09, 2.56 + i * 0.09);
        if (!o) return null;
        const m = seg(t, 3.24 + i * 0.045, 3.46 + i * 0.045), q = 1 - m;
        const x = start[i][0] * q + goal[i][0] * m + q * 9 * Math.sin(t * 2 + i), y = start[i][1] * q + goal[i][1] * m + q * 14 * Math.cos(t * 1.7 + i * 2);
        const s = (TALL ? 200 : 176) * q + big * m;
        return (
          <At key={i} x={x * M} y={y} z={2} style={{ opacity: o }}>
            <div style={{ position: 'relative', width: s, height: s, transform: `perspective(900px) rotateY(${M * q * (i % 2 ? -20 : 18)}deg) rotateZ(${q * (i % 2 ? 5 : -4)}deg)` }}>
              <Img src={art(id)} style={{ width: s, height: s, borderRadius: s * 0.13, display: 'block', opacity: 0.8 + 0.2 * m }} />
            </div>
            <div style={{ position: 'absolute', [START]: big / 2 + 30 - (1 - m) * 260, top: -52, textAlign: START, color: '#fff', fontFamily: FONT, opacity: seg(t, 3.32 + i * 0.045, 3.46 + i * 0.045), whiteSpace: 'nowrap' }}>
              <div style={{ fontWeight: 700, fontSize: 42, lineHeight: 1.3 }}>{it.name}</div>
              <div style={{ fontSize: 32, lineHeight: 1.3, color: SOFT }}>{it.kind}</div>
            </div>
          </At>
        );
      })}
    </>
  );
};

/* ---------- the wall: one long plane the camera scrolls down, then flies under ---------- */
type Lit = { x: number; y: number; z: number; s: number; tilt: number; id: number };
const LIT: Lit[] = (() => {
  const o: Lit[] = [];
  let n = 0;
  const step = [5, 7, 3, 1].find((s) => P.length % s) ?? 1;
  const add = (x: number, y: number, z: number, s: number, tilt: number) => o.push({ x, y, z, s, tilt, id: (n++ * step + 1) % P.length });
  const k = TALL ? 0.62 : 1, g = TALL ? 0.95 : 1;
  add(560 * k, 1130, 60, 430, 0); add(-150 * k, 1010, 40, 400, 0); add(-690 * k, 1500, 90, 420, 6);
  for (let i = 0; i < 9; i++) add((i % 2 ? -1 : 1) * (400 + random(`a${i}`) * 230) * k, 2350 + i * 330, 660 + random(`b${i}`) * 230, 370, 78);
  for (let i = 0; i < 21; i++) add((i % 2 ? 1 : -1) * (390 + random(`c${i}`) * 260) * k, 8900 + SHIFT + i * 325, 610 + random(`d${i}`) * 230, 370, 81);
  add(690 * g, HERO_Y - 70, 30, 440, 0); add(-690 * g, HERO_Y - 30, 30, 440, 0); add(650 * g, HERO_Y + 520, 20, 400, 0); add(-650 * g, HERO_Y + 560, 20, 400, 0);
  if (TALL) { add(-230, HERO_Y - 830, 20, 420, 0); add(270, HERO_Y - 800, 20, 420, 0); add(-200, HERO_Y + 980, 20, 420, 0); add(290, HERO_Y + 950, 20, 420, 0); }
  return o;
})();
const Hero: React.FC<{ t: number }> = ({ t }) => {
  const S = TALL ? 760 : 660, who = B.person;
  return (
    <>
      <div style={{ position: 'relative', width: S, height: S, borderRadius: 48, overflow: 'hidden', background: `radial-gradient(circle at 50% 36%,${mix(ACC, '#000000', 0.18)},${mix(ACC, '#000000', 0.64)} 46%,${mix(ACC, '#000000', 0.93)} 82%)`, boxShadow: `0 0 0 4px rgba(255,255,255,.7), 0 0 120px rgba(${A},.6)` }}>
        <div style={{ position: 'absolute', left: '50%', top: '42%', width: S * 0.82, height: S * 0.82, transform: `translate(-50%,-50%) scale(${1 + 0.03 * Math.sin(t * 5)})`, borderRadius: '50%', border: '6px solid rgba(255,255,255,.4)', boxShadow: `0 0 60px rgba(${A},.7), inset 0 0 60px rgba(${A},.4)` }} />
        {who ? <Img src={staticFile(who.photo)} style={{ position: 'absolute', left: '50%', bottom: 0, height: S * 0.93, transform: 'translateX(-50%)' }} /> : <div style={{ position: 'absolute', left: '50%', top: '42%', transform: 'translate(-50%,-50%)' }}><Logo size={S * 0.46} /></div>}
      </div>
      <div style={{ position: 'absolute', [START]: -S / 2 + 8, top: S / 2 + 8, direction: RTL ? 'rtl' : 'ltr', fontFamily: FONT, color: '#fff', whiteSpace: 'nowrap', textShadow: '0 4px 20px rgba(0,0,0,.8)' }}>
        <div style={{ fontWeight: 700, fontSize: fit(who?.name ?? B.name, 58, S), lineHeight: 1.4 }}>{who?.name ?? B.name}</div>
        <div style={{ fontSize: fit(who?.role ?? B.tagline, 36, S, 400), lineHeight: 1.3 }}>{who?.role ?? B.tagline}</div>
      </div>
    </>
  );
};
const Wall: React.FC<{ t: number; cy: number }> = ({ t, cy }) => {
  if (t < 3.45 || t > 7.25) return null;
  const fade = seg(t, 3.44, 3.6) * (1 - seg(t, 7.0, 7.2));
  const far = (y: number, a = 5200, b = 3000) => Math.min(1, Math.max(0, (a - (y - cy)) / (a - b)));
  return (
    <>
      {Array.from({ length: Math.ceil((17000 + SHIFT) / 600) }, (_, i) => {
        const y = 760 + i * 600;
        if (y - cy > 5200 || y - cy < -1700) return null;
        return <Img key={i} src={staticFile(`art/wall${i % 4}.jpg`)} style={{ position: 'absolute', left: -1800, top: y, width: 3600, height: 600, opacity: far(y) * fade * (0.5 + 0.3 * Math.max(0, 1 - Math.abs(y - HERO_Y) / 1500)) }} />;
      })}
      {Math.abs(cy - HERO_Y) < 3600 && <div style={{ position: 'absolute', left: -1500, top: HERO_Y - 1300, width: 3000, height: 2600, background: `radial-gradient(closest-side,rgba(${A},.5),rgba(${A},.16) 55%,transparent)`, transform: 'translateZ(6px)' }} />}
      {LIT.map((c, i) => {
        const d = c.y - cy;
        if (d > 4600 || d < -1300) return null;
        const it = P[c.id];
        return (
          <At key={i} x={c.x} y={c.y} z={c.z} tf={`rotateX(${c.tilt}deg)`} style={{ opacity: far(c.y, 4600, 3200) * fade }}>
            <Img src={art(c.id)} style={{ width: c.s, height: c.s, borderRadius: 34, display: 'block', boxShadow: `0 0 0 3px rgba(255,255,255,.4), 0 0 60px rgba(${A},.35)` }} />
            <div style={{ position: 'absolute', left: -c.s / 2, top: c.s / 2 + 12, width: c.s, textAlign: START, color: '#fff', fontFamily: FONT, whiteSpace: 'nowrap' }}>
              <div style={{ fontWeight: 700, fontSize: 38, lineHeight: 1.3 }}>{it.name}</div>
              <div style={{ fontSize: 28, lineHeight: 1.3, color: SOFT }}>{it.kind}</div>
            </div>
          </At>
        );
      })}
      {Math.abs(cy - HERO_Y) < 4300 && <At y={HERO_Y - 40} z={50} style={{ opacity: far(HERO_Y) }}><Hero t={t} /></At>}
    </>
  );
};

/* ---------- 7.0-8.6 s: three chips, the last one stays ---------- */
const Chips: React.FC<{ t: number }> = ({ t }) => {
  if (t < 7.0 || t > 8.62) return null;
  const g = 26, pad = 96;
  const raw = film.chips.map((c) => wide(c, 54));
  const k = Math.min(1, (W * 0.9 - 2 * g - 3 * pad) / (raw[0] + raw[1] + raw[2]));
  const w = raw.map((r) => r * k + pad);
  const all = w[0] + w[1] + w[2] + 2 * g, two = w[1] + w[2] + g;
  const a = [all / 2 - w[0] / 2, all / 2 - w[0] - g - w[1] / 2, -all / 2 + w[2] / 2];
  const b = [two / 2 - w[1] / 2, -two / 2 + w[2] / 2];
  const xs = [
    key(t, [[7.2, 0], [7.27, a[0] * 0.58], [7.42, a[0]], [7.76, a[0] + 8], [7.95, a[0] + 190]]),
    key(t, [[7.2, 0], [7.27, a[1] * 0.2], [7.42, a[1]], [7.76, a[1] + 8], [7.95, b[0]], [8.04, b[0]], [8.2, b[0] + 150]]),
    key(t, [[7.24, a[2] / 2], [7.42, a[2]], [7.76, a[2] + 8], [7.95, b[1]], [8.04, b[1]], [8.22, 0]]),
  ];
  const y = key(t, [[7.0, 640], [7.08, 300], [7.16, 40], [7.22, -14], [7.32, 0]]);
  const st = key(t, [[7.0, 1.7], [7.1, 1.4], [7.18, 0.92], [7.28, 1]]);
  const ws = [key(t, [[7.16, 150], [7.3, w[0]]]), key(t, [[7.2, 150], [7.34, w[1]]]), w[2]];
  const os = [1 - seg(t, 7.82, 7.95), seg(t, 7.19, 7.22) * (1 - seg(t, 8.03, 8.15)), seg(t, 7.28, 7.4) * (1 - seg(t, 8.4, 8.5))];
  const on = [1 - seg(t, 7.22, 7.32), 1 - seg(t, 7.76, 7.84), seg(t, 7.77, 7.88) * (1 - seg(t, 8.34, 8.4))];
  const r = seg(t, 8.32, 8.58), sq = key(t, [[8.22, 1], [8.32, 0.86], [8.42, 0.8]]);
  return (
    <>
      {film.chips.map((c, i) => (os[i] <= 0 ? null : (
        <At key={i} x={xs[i] * M} y={y} style={{ opacity: os[i] }}>
          <div style={{ position: 'relative', width: ws[i], height: 122, borderRadius: 70, overflow: 'hidden', boxSizing: 'border-box', border: `4px solid rgba(235,235,235,${1 - on[i]})`, transform: `scaleY(${st}) scale(${i === 2 ? sq : 1})`, boxShadow: `0 0 ${50 * on[i]}px rgba(${A},.5)` }}>
            <div style={{ position: 'absolute', inset: -5, background: `linear-gradient(180deg,${mix(ACC, '#ffffff', 0.35)},${ACC})`, transform: i === 2 ? `translateX(${(1 - on[i]) * 105 * M}%)` : undefined, opacity: i === 2 ? 1 : on[i] }} />
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 54 * k, whiteSpace: 'nowrap', color: on[i] > 0.5 ? INK : '#fff', opacity: i ? 1 : seg(t, 7.12, 7.24) }}>{c}</div>
          </div>
        </At>
      )))}
      {r > 0 && <At><div style={{ width: w[2] + r * 2100, height: 122 + r * 2300, boxSizing: 'border-box', borderRadius: 70 + 60 * r, border: `${18 + r * 110}px solid ${ACC}`, filter: `blur(${6 + r * 12}px)`, opacity: 1 - seg(t, 8.52, 8.6) }} /></At>}
    </>
  );
};

/* ---------- 8.4-10.3 s: two lines ---------- */
const Claims: React.FC<{ t: number }> = ({ t }) => {
  if (t < 8.4 || t > 10.35) return null;
  const [a, b] = film.claims, ex = seg(t, 9.12, 9.34);
  return (
    <>
      {t < 9.36 && (
        <At x={-ex * 190 * M} tf={`scale(${key(t, [[8.42, 1.5], [8.56, 1.12], [8.7, 1.03], [9.12, 0.96]])})`} style={{ opacity: seg(t, 8.42, 8.52) * (1 - ex * 0.5) }}>
          <div style={{ direction: RTL ? 'rtl' : 'ltr', whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 700, fontSize: fit(a, 124, W * 0.84), lineHeight: 1.5, color: '#fff', padding: '0 24px', filter: `blur(${(1 - seg(t, 8.44, 8.64)) * 14}px)`, maskImage: ex ? `linear-gradient(${ALONG},transparent ${ex * 125 - 25}%,#000 ${ex * 125}%)` : undefined }}>{a}</div>
        </At>
      )}
      {t > 9.32 && (
        <At x={M * key(t, [[9.32, 70], [9.55, 0]])} y={key(t, [[10.1, 0], [10.3, -80]])} tf={`scale(${key(t, [[9.34, 1.1], [9.8, 1.02], [10.2, 0.98]])})`} style={{ opacity: 1 - seg(t, 10.18, 10.31) }}>
          <Typed t={t} from={9.36} to={9.72} text={b} size={fit(b, 140, W * 0.84)} lead="#96928a" />
        </At>
      )}
    </>
  );
};

/* ---------- 10.3 s: sign-off ---------- */
const SignOff: React.FC<{ t: number }> = ({ t }) => {
  if (t < 10.28) return null;
  const ar = isArabic(B.name), m = ar ? 1 : -1, sp = ar ? 0 : 12;
  const w0 = wide(B.name, 104, 700, sp), f = Math.min(1, (W * 0.86) / (w0 + 187));
  const S = 150 * f, all = f * (w0 + 187), logo = m * (all / 2 - S / 2), edge = logo - m * (S / 2 + 37 * f);
  const y = key(t, [[10.28, 760], [10.35, 400], [10.42, 95], [10.5, -8], [10.6, 0]]);
  const sy = key(t, [[10.28, 1.8], [10.38, 1.35], [10.48, 0.96], [10.58, 1]]);
  const x = logo * key(t, [[10.5, 0], [10.6, 0.37], [10.75, 0.75], [10.95, 0.94], [11.3, 0.99], [12.8, 1]]);
  const cut = Math.max(0, m * (edge - x) + S / 2 + 8 * f);
  const face = pop(t, 11.22, 16, 150);
  return (
    <>
      {t > 10.5 && (
        <At x={edge - m * f * key(t, [[10.5, -40], [11.0, 0]])}>
          <div style={{ position: 'absolute', [ar ? 'right' : 'left']: 0, top: 0, transform: 'translateY(-50%)', whiteSpace: 'pre', direction: ar ? 'rtl' : 'ltr', fontFamily: FONT, fontWeight: 700, fontSize: 104 * f, letterSpacing: sp * f, color: '#fff', lineHeight: 1.5, maskImage: `linear-gradient(${ar ? 'to left' : 'to right'},transparent ${cut}px,#000 ${cut + 70 * f * (1 - seg(t, 10.9, 11.05))}px)` }}>{B.name}</div>
        </At>
      )}
      <At x={x} y={y} tf={`scale(${Math.max(0.6, 2 - sy)},${sy}) scale(${key(t, [[10.55, 1.18], [10.95, 1]])})`}><Logo size={S} hot={key(t, [[10.3, 0.7], [10.6, 0.1], [10.9, 0]])} /></At>
      {face > 0 && (B.person || B.website) && (
        <At y={200 + (1 - face) * 40} style={{ opacity: Math.min(1, face) }}>
          <div style={{ display: 'flex', direction: RTL ? 'rtl' : 'ltr', alignItems: 'center', gap: 22, padding: B.person ? 12 : '14px 44px', [RTL ? 'paddingLeft' : 'paddingRight']: 42, borderRadius: 90, border: `2px solid rgba(${A},.55)`, background: 'rgba(255,255,255,.05)' }}>
            {B.person && <div style={{ position: 'relative', width: 92, height: 92, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: `radial-gradient(${ACC},${mix(ACC, '#000000', 0.7)})` }}><Img src={staticFile(B.person.photo)} style={{ position: 'absolute', width: 146, left: '50%', top: 2, transform: 'translateX(-50%)' }} /></div>}
            <div style={{ fontFamily: FONT, color: '#fff', lineHeight: 1.4, whiteSpace: 'nowrap' }}>
              {B.person && <div style={{ fontSize: 34, fontWeight: 700 }}>{B.person.name}</div>}
              {B.website && <div style={{ fontSize: 34, fontWeight: 700, color: ACC }}>{B.website}</div>}
            </div>
          </div>
        </At>
      )}
    </>
  );
};

/* ---------- soft lights behind everything ---------- */
const Lights: React.FC<{ t: number }> = ({ t }) => {
  const glow = (x: number, y: number, r: number, o: number) => o > 0.005 && <div style={{ position: 'absolute', left: W / 2 + x * M * W - r, top: H / 2 + y * H - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: `radial-gradient(closest-side,rgba(${A},${o}),rgba(${A},${o * 0.75}) 30%,transparent)` }} />;
  const sp = seg(t, 0.42, 1.05);
  const o1 = key(t, [[0.12, 0], [0.3, 0.75], [0.42, 0.85], [0.7, 0.3], [0.85, 0.35], [1.05, 0.95], [1.25, 0.9], [1.6, 0.45], [2.0, 0.28], [2.4, 0]]);
  const r1 = key(t, [[0.12, 250], [0.42, 430], [0.7, 400], [1.05, 720], [2, 680]]);
  const low = key(t, [[7.05, 0], [7.2, 0.5], [7.5, 0.4], [8, 0.3], [12.8, 0.3]]);
  const lx = key(t, [[7.3, 0], [8.0, -0.36], [12.8, -0.4]]);
  return (
    <AbsoluteFill style={{ background: BG, overflow: 'hidden' }}>
      {glow(-0.44 * sp, -0.4 * sp, r1, o1)}
      {glow(0.44 * sp, 0.42 * sp, r1, o1)}
      {glow(-0.2, -0.42, 620, key(t, [[2.0, 0], [2.6, 0.42], [3.4, 0.4], [3.7, 0]]))}
      {glow(0, 0.4, 860, key(t, [[3.7, 0], [4.0, 0.36], [4.7, 0.3], [5.0, 0.2], [5.6, 0.25], [6.0, 0.36], [6.95, 0.34], [7.1, 0]]))}
      {glow(lx, 0.4, 640, low)}
      {glow(-lx * 1.05, 0.52, 560, low * seg(t, 7.6, 8.4) * 0.9)}
    </AbsoluteFill>
  );
};

/* Everything lives in one 3D world, so the page itself becomes the wall and then the ceiling. */
const World: React.FC = () => {
  const T = useSeconds(), t = base(T), c = camera(T);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {t < 7.3 && (
        <div style={{ position: 'absolute', inset: 0, perspective: PERSP, perspectiveOrigin: '50% 50%' }}>
          <div style={{ position: 'absolute', left: W / 2, top: H / 2, width: 0, height: 0, transformStyle: 'preserve-3d', transform: `translateZ(${PERSP}px) rotateZ(${c.roll}deg) rotateX(${-c.pitch}deg) translate3d(${-c.x}px,${-c.y}px,${-c.z}px)` }}>
            <Wall t={t} cy={c.y} />
            {N > 0 && T > 4.2 && T < STOPS_END + 1 && <Stops u={T - CUT_AT} cy={c.y} />}
            <Opening t={t} />
            <Circles t={t} />
            <Page t={t} />
          </div>
        </div>
      )}
      <div style={{ position: 'absolute', left: W / 2, top: H / 2 }}><Chips t={t} /><Claims t={t} /><SignOff t={t} /></div>
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('fonts'));
  useState(() => { fontsReady().then(() => { setReady(true); continueRender(handle); }); return null; });
  const t = base(useSeconds());
  if (!ready) return null;              // sizes are measured, so the font must be there first
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Lights t={t} />
      <World />
    </AbsoluteFill>
  );
};
