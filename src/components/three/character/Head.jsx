import React from 'react';
import { HEAD_Y, faceLine, facePatch, hairCap, headAt, headGeo, headZ, lock, tubeOf } from './geo.js';
import { Ball, Piece, Ring } from './Parts.jsx';

const EYE = { x: 0.118, y: -0.043 };

function Eyes({ style, brow, lidsRef, skin }) {
  const { x, y } = EYE;
  const iris = style === 'lashes' ? '#624640' : '#3B251F';
  const tall = style === 'focused' ? 0.82 : 1;
  return [-1, 1].map((s) => {
    if (style === 'cozy') {
      return (
        <group key={s}>
          <Piece g={faceLine([[s * (x - 0.042), y - 0.012], [s * x, y + 0.022], [s * (x + 0.042), y - 0.012]], 0.0085)} c="#33221A" shadow={false} />
          <Brow s={s} c={brow} style={style} />
        </group>
      );
    }
    return (
      <group key={s}>
        <Piece g={facePatch(s * x, y, 0.054, 0.063 * tall, 0.0015)} c="#FFFDF8" rough={0.5} shadow={false} />
        <Piece g={facePatch(s * (x - 0.007), y, 0.039, 0.058 * tall, 0.0055)} c={iris} rough={0.35} shadow={false} />
        {style === 'lashes' && <Piece g={facePatch(s * (x - 0.007), y - 0.003, 0.021, 0.035, 0.008)} c="#1E1819" rough={0.35} shadow={false} />}
        <Piece g={facePatch(s * (x - 0.007) + 0.012, y + 0.024, 0.0095, 0.0125, 0.0098)} c="#FFFFFF" glow="#FFFFFF" shadow={false} />
        <Piece
          g={faceLine([[-0.052, 0.009], [-0.036, 0.047], [0, 0.063], [0.036, 0.048], [0.053, 0.003]]
            .map(([dx, dy]) => [s * (x + dx), y + dy * tall]), style === 'lashes' ? 0.009 : 0.007, 0.006, 0.75)}
          c="#422928" shadow={false}
        />
        {style === 'starry' && (
          <>
            <Piece g={facePatch(s * (x - 0.007) - 0.011, y - 0.022, 0.0075, 0.0085, 0.0098)} c="#FFFFFF" glow="#FFFFFF" shadow={false} />
            <Piece g={facePatch(s * (x - 0.007) + 0.011, y - 0.014, 0.005, 0.006, 0.0098)} c="#FFE9A8" glow="#FFE9A8" shadow={false} />
          </>
        )}
        {style === 'lashes' &&
          [[0.037, 0.046, 0.022, 0.018], [0.048, 0.03, 0.022, 0.009]].map(([dx, dy, lx, ly], i) => (
            <Piece key={i} g={faceLine([[s * (x + dx), y + dy], [s * (x + dx + lx / 2), y + dy + ly * 0.4], [s * (x + dx + lx), y + dy + ly]], 0.006, 0.006, 0.45)} c="#2A2122" shadow={false} />
          ))}
        {/* Lid, shown for a moment when blinking */}
        <group ref={(g) => { if (lidsRef) lidsRef.current[s < 0 ? 0 : 1] = g; }} visible={false}>
          <Piece g={facePatch(s * x, y, 0.058, 0.069, 0.015)} c={skin} shadow={false} />
          <Piece g={faceLine([[s * (x - 0.04), y - 0.006], [s * x, y - 0.026], [s * (x + 0.04), y - 0.006]], 0.0055, 0.016)} c="#33221A" shadow={false} />
        </group>
        <Brow s={s} c={brow} style={style} />
      </group>
    );
  });
}

function Brow({ s, c, style }) {
  const y = style === 'focused' ? 0.032 : 0.044;
  const inner = style === 'focused' ? -0.016 : 0.003;
  return (
    <Piece
      g={faceLine([[s * 0.07, y + inner], [s * 0.09, y + 0.0075 + inner / 2], [s * 0.118, y + 0.0105], [s * 0.15, y]], 0.0092, 0.003, 0.5)}
      c={c}
      shadow={false}
    />
  );
}

const tint = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  return `#${[16, 8, 0].map((b) => Math.min(255, Math.round(((n >> b) & 255) * k)).toString(16).padStart(2, '0')).join('')}`;
};

export default function Head({ appearance, skin, hair, blush, hat, hood, lidsRef }) {
  const style = appearance.eyeStyle || 'bright';
  const nose = appearance.nose || 'button';
  return (
    <group position={[0, HEAD_Y, 0]}>
      <Piece g={headGeo()} c={skin.hex} receiveShadow={false} />
      {/* Ears */}
      {!hood &&
        [-1, 1].map((s) => (
          <group key={s} position={[s * 0.298, -0.074, 0.012]} rotation={[0, s * 0.35, 0]}>
            <Ball r={0.056} s={[0.78, 1.14, 0.92]} c={skin.hex} />
            <Ball r={0.034} s={[0.5, 1.1, 0.7]} p={[s * 0.019, -0.002, 0.018]} c={skin.shadow} shadow={false} />
          </group>
        ))}
      <Eyes style={style} brow={tint(hair.hex, 0.82)} lidsRef={lidsRef} skin={skin.hex} />
      {nose === 'point' ? (
        <group position={[0, -0.093, headZ(0, -0.093) - 0.004]} rotation={[0.16, 0, 0]}>
          <Piece g={tubeOf([[0, 0.037, 0.0], [0, 0.0, 0.012], [0, -0.022, 0.016]], [0.004, 0.0165, 0.0235], { rows: 12 })} c={tint(skin.shadow, 1.06)} shadow={false} />
        </group>
      ) : (
        <Ball r={0.023} s={[1.2, 0.8, 0.8]} p={[0, -0.098, headZ(0, -0.098) + 0.006]} c={tint(skin.shadow, 1.06)} shadow={false} />
      )}
      <Piece
        g={faceLine([[-0.072, -0.139], [-0.043, -0.161], [0, -0.17], [0.043, -0.161], [0.072, -0.139]], 0.007, 0.004, 0.32)}
        c={tint(skin.shadow, 0.56)}
        shadow={false}
      />
      {blush.id !== 'none' &&
        [-1, 1].map((s) =>
          blush.id === 'freckles' ? (
            [[0.15, -0.13], [0.172, -0.145], [0.19, -0.126]].map(([x, y]) => (
              <Piece key={`${s}${x}`} g={facePatch(s * x, y, 0.006, 0.006, 0.001)} c={blush.hex} shadow={false} />
            ))
          ) : (
            <Piece key={s} g={facePatch(s * 0.184, -0.123, 0.044, 0.027, 0.002)} c={blush.hex} mat={{ transparent: true, opacity: 0.62, depthWrite: false }} shadow={false} />
          )
        )}
      {!hood && <Hair style={appearance.hairStyle} c={hair.hex} hi={hair.highlight} hat={hat} />}
    </group>
  );
}

/* ---------------------------------- hair ---------------------------------- */

const mirror = (stops) => stops.map(([az, ...rest]) => [-az, ...rest]);

/* Messy boyish hair: a cap, a chunky swept fringe, side flicks and cowlicks on the crown. */
const TOUSLED = {
  fringe: [
    [[0.5, 0.25, 1.09, 0.07], [0.95, 0.72, 1.14, 0.107], [1.2, 1.3, 1.09, 0.004]],
    [[0.25, 0.2, 1.1, 0.07], [0.6, 0.7, 1.17, 0.1], [0.69, 1.25, 1.1, 0.004]],
    [[0.1, 0.2, 1.1, 0.07], [0.28, 0.72, 1.19, 0.095], [0.19, 1.2, 1.1, 0.004]],
    [[0.0, 0.2, 1.12, 0.07], [-0.03, 0.75, 1.2, 0.112], [-0.17, 1.35, 1.1, 0.004]],
    [[-0.1, 0.2, 1.1, 0.07], [-0.41, 0.83, 1.18, 0.115], [-0.76, 1.37, 1.065, 0.004]],
    [[-0.3, 0.2, 1.1, 0.07], [-0.8, 0.7, 1.16, 0.1], [-1.04, 1.36, 1.1, 0.004]],
    [[-0.55, 0.25, 1.09, 0.07], [-1.1, 0.75, 1.13, 0.1], [-1.14, 1.32, 1.09, 0.004]],
  ],
  sides: [
    [[1.25, 0.65, 1.07, 0.06], [1.38, 1.27, 1.08, 0.074], [1.18, 1.88, 1.03, 0.006]],
    [[-1.25, 0.65, 1.07, 0.06], [-1.38, 1.27, 1.08, 0.074], [-1.18, 1.88, 1.03, 0.006]],
    [[1.0, 0.5, 1.12, 0.055], [1.25, 0.98, 1.17, 0.075], [1.2, 1.5, 1.1, 0.004]],
    [[1.35, 0.6, 1.12, 0.055], [1.62, 1.08, 1.2, 0.08], [1.52, 1.28, 1.28, 0.004]],
    [[-1.05, 0.5, 1.12, 0.055], [-1.25, 1.0, 1.17, 0.075], [-1.18, 1.5, 1.1, 0.004]],
    [[-1.4, 0.6, 1.12, 0.055], [-1.65, 1.1, 1.2, 0.08], [-1.54, 1.32, 1.28, 0.004]],
    [[1.9, 1.1, 1.1, 0.06], [2.0, 1.65, 1.12, 0.07], [1.85, 2.1, 1.17, 0.004]],
    [[-1.9, 1.1, 1.1, 0.06], [-2.0, 1.65, 1.12, 0.07], [-1.85, 2.1, 1.17, 0.004]],
    [[2.5, 1.2, 1.1, 0.06], [2.55, 1.75, 1.1, 0.07], [2.4, 2.2, 1.1, 0.004]],
    [[-2.5, 1.2, 1.1, 0.06], [-2.55, 1.75, 1.1, 0.07], [-2.4, 2.2, 1.1, 0.004]],
    [[3.1, 1.2, 1.1, 0.06], [3.15, 1.75, 1.1, 0.075], [3.0, 2.25, 1.1, 0.004]],
  ],
  top: [
    [[-2.6, 0.35, 1.08, 0.05], [-1.2, 0.18, 1.2, 0.06], [-0.95, 0.36, 1.42, 0.004]],
    [[2.8, 0.45, 1.08, 0.05], [1.6, 0.3, 1.2, 0.06], [1.35, 0.46, 1.4, 0.004]],
    [[3.1, 0.2, 1.08, 0.045], [0.2, 0.1, 1.2, 0.055], [0.45, 0.22, 1.4, 0.004]],
    [[2.6, 0.7, 1.1, 0.055], [2.3, 0.95, 1.18, 0.06], [2.05, 1.05, 1.32, 0.004]],
    [[-2.6, 0.7, 1.1, 0.055], [-2.3, 0.95, 1.18, 0.06], [-2.05, 1.05, 1.32, 0.004]],
  ],
};

/* Soft parted fringe. */
const SWEPT = [
  [[-0.38, 0.3, 1.07, 0.07], [-0.72, 0.85, 1.12, 0.11], [-1.26, 1.5, 1.055, 0.006]],
  [[-0.38, 0.2, 1.07, 0.07], [-0.48, 0.74, 1.12, 0.105], [-0.95, 1.32, 1.07, 0.004]],
  [[-0.35, 0.25, 1.07, 0.07], [-0.21, 0.88, 1.135, 0.092], [0.06, 1.32, 1.07, 0.004]],
  [[-0.25, 0.2, 1.07, 0.07], [0.12, 0.76, 1.15, 0.12], [0.63, 1.29, 1.075, 0.004]],
  [[-0.16, 0.17, 1.07, 0.07], [0.52, 0.68, 1.14, 0.115], [1.13, 1.4, 1.08, 0.005]],
  [[0.08, 0.18, 1.07, 0.07], [0.97, 0.81, 1.1, 0.1], [1.33, 1.52, 1.06, 0.006]],
];

const PARTED = [
  [[0.45, 0.28, 1.06, 0.07], [0.95, 0.78, 1.1, 0.1], [1.25, 1.42, 1.06, 0.006]],
  [[0.35, 0.24, 1.07, 0.07], [0.62, 0.74, 1.12, 0.1], [0.95, 1.32, 1.07, 0.006]],
  [[0.25, 0.22, 1.07, 0.07], [0.35, 0.72, 1.135, 0.095], [0.6, 1.27, 1.08, 0.006]],
  [[0.2, 0.22, 1.07, 0.07], [0.04, 0.74, 1.14, 0.1], [0.2, 1.25, 1.085, 0.006]],
  [[0.12, 0.22, 1.07, 0.07], [-0.3, 0.72, 1.135, 0.095], [-0.28, 1.26, 1.08, 0.006]],
  [[0.05, 0.24, 1.07, 0.07], [-0.65, 0.74, 1.12, 0.1], [-0.76, 1.32, 1.07, 0.006]],
  [[-0.1, 0.3, 1.06, 0.07], [-1.0, 0.78, 1.1, 0.1], [-1.18, 1.42, 1.06, 0.006]],
];
const STRAND = [[1.1, 0.6, 1.05, 0.07], [1.34, 1.2, 1.065, 0.07], [1.27, 1.9, 1.03, 0.006]];

function Locks({ list, c, hi, thick }) {
  return list.map((stops, i) => <Piece key={i} g={lock(stops, thick)} c={hi && i % 3 === 1 ? hi : c} />);
}

function Tie({ at, c, r = 0.034, rot }) {
  return <Ring r={r} t={0.013} p={at} c={c} rotation={rot} />;
}

function Hair({ style = 'tousled', c, hi, hat }) {
  const soft = `#${mix(c, hi, 0.52)}`;
  const base = { c, hi: soft };
  const k = hat ? 1.02 : 1.08;

  if (style === 'tousled' || style === 'hair_spiky_anime') {
    const spiky = style === 'hair_spiky_anime';
    const grow = (l) => (spiky ? l.map((s) => s.map(([a, p, q, r], i) => [a, p, i === 2 ? q + 0.14 : q, r])) : l);
    return (
      <>
        <Piece g={hairCap(0.92, 1.63, 2.15, hat ? 1.02 : 1.09)} c={c} />
        <Locks list={hat ? TOUSLED.fringe.map(tuck) : TOUSLED.fringe} {...base} />
        <Locks list={grow(hat ? TOUSLED.sides.map(tuck) : TOUSLED.sides)} {...base} />
        {!hat && <Locks list={grow(TOUSLED.top)} {...base} />}
      </>
    );
  }
  if (style === 'curly_puff') {
    const balls = [];
    for (let ring = 0; ring < 4; ring++) {
      const pol = 0.2 + ring * 0.48;
      const n = [4, 9, 12, 11][ring];
      for (let i = 0; i < n; i++) {
        const az = (i / n) * Math.PI * 2 + ring * 0.5;
        const front = Math.cos(az) > 0.45;
        if (ring >= 2 && front) continue;
        if (hat && ring < 2) continue;
        balls.push([headAt(az, pol, 1.1), 0.083 + ((i * 7) % 3) * 0.008, i % 3 === 0]);
      }
    }
    return (
      <>
        <Piece g={hairCap(0.8, 1.45, 2.05, k)} c={c} />
        {balls.map(([p, r, light], i) => (
          <Ball key={i} r={hat ? r * 0.8 : r} p={p} c={light ? soft : c} />
        ))}
      </>
    );
  }

  // Everything else starts from a smooth cap with a fringe.
  const fringe =
    style === 'low_pigtails'
      ? SWEPT
      : style === 'side_part'
      ? [
          [[-0.5, 0.35, 1.07, 0.05], [0.1, 0.72, 1.15, 0.1], [0.95, 1.2, 1.08, 0.006]],
          [[-0.55, 0.3, 1.07, 0.05], [0.45, 0.6, 1.14, 0.1], [1.25, 1.25, 1.07, 0.006]],
          [[-0.6, 0.4, 1.07, 0.05], [-0.15, 0.82, 1.13, 0.085], [0.42, 1.12, 1.08, 0.006]],
          [[-0.65, 0.4, 1.06, 0.04], [-0.95, 0.85, 1.1, 0.07], [-1.15, 1.35, 1.06, 0.006]],
        ]
      : style === 'short_crop'
      ? PARTED.map((l) => l.map(([a, p, q, r], i) => [a, i === 2 ? p - 0.24 : p, q, r]))
      : PARTED;
  const tail = (s, pts, radii, opts) => <Piece g={tubeOf(pts.map(([x, y, z]) => [s * x, y, z]), radii, { thick: 0.85, ...opts })} c={c} />;

  return (
    <>
      <Piece g={hairCap(0.8, 1.42, style === 'short_crop' || style === 'side_part' ? 2.05 : 2.4, k)} c={c} />
      <Locks list={hat ? fringe.map(tuck) : fringe} {...base} thick={0.4} />
      {style !== 'short_crop' && style !== 'side_part' && <Locks list={[STRAND, mirror(STRAND)]} {...base} thick={0.5} />}
      {style === 'low_pigtails' &&
        [-1, 1].map((s) => (
          <group key={s} position={[-s * 0.009, 0.022, 0]}>
            {tail(s, [[0.155, -0.115, -0.098], [0.214, -0.175, -0.088], [0.27, -0.21, -0.075]], [0.076, 0.07, 0.037])}
            <Tie at={[s * 0.262, -0.205, -0.075]} c="#9B5344" rot={[0.5, s * 0.9, 0]} />
            {tail(s, [[0.245, -0.19, -0.075], [0.305, -0.222, -0.07], [0.335, -0.285, -0.06], [0.345, -0.33, -0.05]], [0.03, 0.058, 0.056, 0.004])}
            {tail(s, [[0.255, -0.2, -0.075], [0.345, -0.222, -0.075], [0.375, -0.275, -0.07], [0.41, -0.29, -0.06]], [0.02, 0.042, 0.036, 0.003])}
            {tail(s, [[0.25, -0.2, -0.075], [0.275, -0.25, -0.05], [0.277, -0.3, -0.035], [0.29, -0.33, -0.02]], [0.02, 0.042, 0.034, 0.003])}
          </group>
        ))}
      {style === 'cozy_bob' && (
        <Locks
          thick={0.55}
          {...base}
          list={[1.35, 1.75, 2.2, 2.65, 3.14, -2.65, -2.2, -1.75, -1.35].map((a) => [[a, 0.9, 1.06, 0.06], [a, 1.6, 1.14, 0.09], [a * 0.985, 2.18, 1.16, 0.05], [a * 0.97, 2.35, 1.06, 0.01]])}
        />
      )}
      {style === 'ponytail' && (
        <>
          <Tie at={[0, 0.06, -0.285]} c="#0B7680" rot={[0.25, 0, 0]} />
          {tail(1, [[0, 0.07, -0.27], [0, 0.085, -0.36], [0, -0.03, -0.43], [0, -0.17, -0.41]], [0.035, 0.07, 0.062, 0.004], { thick: 1 })}
        </>
      )}
      {style === 'hair_twin_braids' &&
        [-1, 1].map((s) => (
          <group key={s}>
            {[0, 1, 2, 3].map((i) => (
              <Ball key={i} r={0.047 - i * 0.004} s={[1, 0.82, 0.9]} p={[s * (0.275 + i * 0.006), -0.2 - i * 0.058, 0.0 + i * 0.012]} c={i % 2 ? soft : c} />
            ))}
            <Tie at={[s * 0.297, -0.41, 0.045]} c="#E8855A" r={0.018} rot={[Math.PI / 2, 0, 0]} />
            <Ball r={0.026} s={[1, 1.2, 1]} p={[s * 0.297, -0.437, 0.048]} c={c} />
          </group>
        ))}
      {style === 'hair_architect_bun' && (
        hat ? (
          <Ball r={0.07} p={[0, -0.17, -0.235]} c={c} />
        ) : (
          <>
            <Ball r={0.098} s={[1, 0.88, 1]} p={[0, 0.335, -0.06]} c={c} />
            <Tie at={[0, 0.275, -0.055]} c="#0B7680" r={0.06} rot={[Math.PI / 2, 0, 0]} />
          </>
        )
      )}
    </>
  );
}

// Keeps hair close to the head so it fits under a hat.
const tuck = (stops) =>
  stops.map(([a, p, k, r], i) => [a, i ? p + (Math.abs(a) < 1.3 ? [0, 0.28, 0.08][i] : 0.16) : p, Math.min(k, [0.97, 0.985, 1.065][i]), r * [0.3, 0.63, 1][i]]);

function mix(a, b, t) {
  const x = parseInt(a.slice(1), 16);
  const y = parseInt((b || a).slice(1), 16);
  return [16, 8, 0]
    .map((s) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t).toString(16).padStart(2, '0'))
    .join('');
}
