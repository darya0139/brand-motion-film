import React from 'react';
import { Img } from 'remotion';
import { ACC, CUT_AT, Demo, EXTRA, FONT, INK, M, N, RTL, START, TALL, Typed, art, clamp, film, fit, mix, pop, rgb, seg } from './util';

/* The film pauses at CUT_AT and the camera visits the products in film.json > stops. */
export const HERO_Y = 6500;
const GAP = 2600;
export const SHIFT = GAP * N;
export const ARRIVE = film.stops.map((_, i) => 0.62 + 1.8 * i);
export const STOP_Y = film.stops.map((_, i) => HERO_Y + GAP * (i + 1));
export const STOPS_END = CUT_AT + EXTRA;

const DW = TALL ? 820 : 700;           // width of the text and demo column
const row: React.CSSProperties = { fontFamily: FONT, whiteSpace: 'nowrap', color: '#fff', direction: RTL ? 'rtl' : 'ltr' };

const Chat: React.FC<{ t: number; d: Extract<Demo, { type: 'chat' }> }> = ({ t, d }) => {
  const a = pop(t, 0.02, 12, 210), b = pop(t, 0.5, 12, 210);
  const s = fit(d.ask, 38, DW - 70), r = Math.min(...d.answer.map((l) => fit(l, 34, DW - 130, 400)));
  const near = RTL ? '34px 34px 8px 34px' : '34px 34px 34px 8px', far = RTL ? '34px 34px 34px 8px' : '34px 34px 8px 34px';
  return (
    <div style={{ position: 'relative', height: 300 }}>
      <div style={{ position: 'absolute', [START]: 0, top: 0, padding: '10px 30px', borderRadius: near, background: `linear-gradient(180deg,${mix(ACC, '#ffffff', 0.35)},${ACC})`, opacity: clamp(a), transform: `scale(${0.7 + 0.3 * a})`, transformOrigin: RTL ? '100% 100%' : '0% 100%' }}>
        <Typed t={t} from={0.06} to={0.42} text={d.ask} size={s} color={INK} />
      </div>
      <div style={{ position: 'absolute', [RTL ? 'left' : 'right']: 0, top: 104, width: DW - 60, height: 76 + 54 * d.answer.length, padding: '16px 28px', boxSizing: 'border-box', borderRadius: far, background: 'rgba(255,255,255,.1)', border: '2px solid rgba(255,255,255,.2)', opacity: clamp(b), transform: `scale(${0.7 + 0.3 * b})`, transformOrigin: RTL ? '0% 100%' : '100% 100%' }}>
        {d.answer.map((l, i) => <Typed key={i} t={t} from={0.6 + i * 0.2} to={0.82 + i * 0.2} text={l} size={r} weight={400} />)}
        <div style={{ position: 'absolute', [RTL ? 'left' : 'right']: 28, bottom: 18, display: 'flex', gap: 10 }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 13, height: 13, borderRadius: 9, background: ACC, opacity: 0.35 + 0.65 * Math.abs(Math.sin(t * 9 - i * 0.7)) }} />)}</div>
      </div>
    </div>
  );
};

const List: React.FC<{ t: number; d: Extract<Demo, { type: 'list' }>; c: string }> = ({ t, d, c }) => {
  const s = Math.min(...d.points.map((l) => fit(l, 40, DW - 130)));
  return (
    <div style={{ height: 300, display: 'flex', flexDirection: 'column', gap: 18 }}>
      {d.points.map((l, i) => {
        const p = pop(t, 0.05 + i * 0.22, 14, 210), k = seg(t, 0.2 + i * 0.22, 0.42 + i * 0.22);
        return (
          <div key={i} style={{ ...row, display: 'flex', alignItems: 'center', gap: 24, height: 84, padding: '0 22px', borderRadius: 26, background: 'rgba(255,255,255,.09)', border: '2px solid rgba(255,255,255,.16)', boxSizing: 'border-box', opacity: clamp(p * 1.4), transform: `translateX(${(1 - p) * -260 * M}px)` }}>
            <div style={{ width: 46, height: 46, flexShrink: 0, borderRadius: 16, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5.5 5.5L20 7" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} /></svg></div>
            <div style={{ fontSize: s, fontWeight: 700 }}>{l}</div>
          </div>
        );
      })}
    </div>
  );
};

const Count: React.FC<{ t: number; d: Extract<Demo, { type: 'number' }>; c: string }> = ({ t, d, c }) => {
  const u = seg(t, 0.1, 1.0), places = (String(d.value).split('.')[1] ?? '').length;
  const txt = (v: number) => `${d.before ?? ''}${v.toFixed(places).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${d.after ?? ''}`;
  return (
    <div style={{ ...row, height: 300 }}>
      <div style={{ fontWeight: 700, fontSize: fit(txt(d.value), 170, DW), lineHeight: 1.15, direction: 'ltr', textAlign: START, color: mix(c, '#ffffff', 0.45), transform: `scale(${0.8 + 0.2 * pop(t, 0.05)})`, transformOrigin: `${RTL ? 100 : 0}% 50%` }}>{txt(d.value * u)}</div>
      <div style={{ height: 14, borderRadius: 9, background: 'rgba(255,255,255,.16)', overflow: 'hidden', margin: '6px 0 18px' }}><div style={{ width: `${100 * u}%`, height: '100%', borderRadius: 9, background: c, [RTL ? 'marginRight' : 'marginLeft']: 0 }} /></div>
      <div style={{ fontSize: fit(d.label, 40, DW, 400), opacity: seg(t, 0.35, 0.6) }}>{d.label}</div>
    </div>
  );
};

const Wave: React.FC<{ t: number; c: string }> = ({ t, c }) => {
  const on = seg(t, 0.2, 0.5), pr = 0.12 + 0.62 * seg(t, 0.25, 1.7), soft = mix(c, '#ffffff', 0.5);
  return (
    <div style={{ position: 'relative', width: DW, height: 300 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 190, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {Array.from({ length: 34 }, (_, i) => <div key={i} style={{ width: 12, height: (16 + on * 160 * Math.abs(Math.sin(t * (5 + (i % 5)) + i * 0.8) * (0.45 + 0.55 * Math.sin(i * 0.38 + 0.4) ** 2))) * clamp((t - i * 0.008) / 0.12), borderRadius: 8, background: `linear-gradient(180deg,${soft},${c})` }} />)}
      </div>
      <div style={{ position: 'absolute', left: 104, right: 0, top: 244, height: 12, borderRadius: 8, background: 'rgba(255,255,255,.2)' }}>
        <div style={{ width: `${pr * 100}%`, height: 12, borderRadius: 8, background: c }} />
        <div style={{ position: 'absolute', left: `${pr * 100}%`, top: -9, width: 30, height: 30, marginLeft: -15, borderRadius: '50%', background: '#fff' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 210, width: 80, height: 80, borderRadius: '50%', background: c, transform: `scale(${pop(t, 0.1)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width={36} height={36} viewBox="0 0 24 24" fill="#fff"><path d="M6 3h4.5v18H6zM13.5 3H18v18h-4.5z" /></svg></div>
    </div>
  );
};

export const Stops: React.FC<{ u: number; cy: number }> = ({ u, cy }) => (
  <>
    {film.stops.map((s, i) => {
      const y = STOP_Y[i], d = y - cy;
      if (d > 4400 || d < -1500) return null;
      const t = u - ARRIVE[i] + 0.12;
      const id = film.products.findIndex((p) => p.name === s.product), it = film.products[id];
      const glow = rgb(it.color), c = mix(it.color, '#ffffff', 0.12);
      const side = (i % 2 ? -1 : 1) * M;
      const card = TALL ? 520 : 480, pw = TALL ? 960 : 1520, ph = TALL ? 1340 : 700;
      const lift = pop(t, -0.12, 11, 120);
      const cx = TALL ? 0 : side * 470, cyy = TALL ? -340 : 0;
      const tx = TALL ? -DW / 2 : side > 0 ? -690 : -10, ty = TALL ? 0 : -300;
      return (
        <div key={i} style={{ position: 'absolute', left: -1400, top: y - 1100, width: 2800, height: 2200, transformStyle: 'preserve-3d', transform: 'translateZ(10px)', opacity: clamp((4400 - d) / 1400) }}>
          <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(closest-side,rgba(${glow},.55),rgba(${glow},.16) 55%,transparent)` }} />
          <div style={{ position: 'absolute', left: 1400 - pw / 2, top: 1100 - ph / 2, width: pw, height: ph, boxSizing: 'border-box', borderRadius: 56, background: 'linear-gradient(160deg,rgba(22,22,24,.95),rgba(8,8,11,.97))', border: `3px solid rgba(${glow},.75)`, boxShadow: `0 0 110px rgba(${glow},.4), inset 0 0 90px rgba(${glow},.14)`, transform: 'translateZ(18px)' }} />
          <div style={{ position: 'absolute', left: 1400 + cx - card / 2, top: 1100 + cyy - card / 2, width: card, height: card, transform: `translateZ(${105 + 45 * lift}px) rotateY(${side * (-16 + 8 * Math.sin(t * 1.6))}deg) rotateX(${5 * Math.cos(t * 1.3)}deg) scale(${0.86 + 0.14 * lift})` }}>
            <Img src={art(id)} style={{ width: card, height: card, borderRadius: 62, display: 'block', boxShadow: `0 0 0 4px rgba(255,255,255,.5), 0 40px 80px rgba(0,0,0,.6), 0 0 90px rgba(${glow},.5)` }} />
          </div>
          <div style={{ position: 'absolute', left: 1400 + tx, top: 1100 + ty, width: DW, transform: 'translateZ(40px)' }}>
            <div style={{ ...row, display: 'flex', alignItems: 'center', gap: 22, opacity: seg(t, -0.1, 0.1), transform: `translateY(${(1 - seg(t, -0.12, 0.18)) * -60}px)` }}>
              <Img src={art(id)} style={{ width: 84, height: 84, borderRadius: 24, border: '2px solid rgba(255,255,255,.35)', boxSizing: 'border-box', flexShrink: 0 }} />
              <div style={{ fontWeight: 700, fontSize: fit(it.name, 78, DW - 110), lineHeight: 1.3 }}>{it.name}</div>
            </div>
            <div style={{ margin: '4px 0 24px' }}><Typed t={t} from={-0.02} to={0.3} text={s.line} size={fit(s.line, 42, DW, 400)} color={mix(ACC, '#ffffff', 0.55)} weight={400} /></div>
            {s.demo.type === 'chat' ? <Chat t={t - 0.1} d={s.demo} /> : s.demo.type === 'list' ? <List t={t - 0.1} d={s.demo} c={c} /> : s.demo.type === 'number' ? <Count t={t - 0.1} d={s.demo} c={c} /> : <Wave t={t - 0.1} c={c} />}
          </div>
          <div style={{ position: 'absolute', left: 1400 - 200, width: 400, top: 1100 + ph / 2 - 40, display: 'flex', justifyContent: 'center', gap: 20, direction: RTL ? 'rtl' : 'ltr', transform: 'translateZ(40px)' }}>
            {film.stops.map((_, k) => <div key={k} style={{ width: k === i ? 34 : 14, height: 14, borderRadius: 9, background: k === i ? ACC : 'rgba(255,255,255,.3)' }} />)}
          </div>
        </div>
      );
    })}
  </>
);
