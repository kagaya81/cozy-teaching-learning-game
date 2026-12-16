import React from 'react';
import { COAT, HIPS, TORSO, bodyAt, cloth, tubeOf } from './geo.js';
import { Ball, Box, Cyl, Piece, Ring } from './Parts.jsx';

const PI2 = Math.PI * 2;
const CREAM = '#F1E4C8';
const SILVER = '#D9DBDA';
const LIME = '#D8E84A';

/* ---------------------------------- tops ---------------------------------- */

/*
  What each top is made of.
  open: jacket worn open over `inner`.   closed: pullover or buttoned.
  hood, pocket, strings, collar, bands, vest: extra pieces.   cuff: sleeve cuff colour.
*/
export function topSpec(id, v) {
  const p = v.primary;
  const s = v.secondary;
  switch (id) {
    case 'top_base_hoodie':
      return { kind: 'closed', c: p, trim: s, tex: 'heather', hood: p, strings: '#E9E5DC', pocket: true, rib: true, neck: '#FFFFFF' };
    case 'top_hoodie':
      return { kind: 'closed', c: p, trim: s, tex: 'heather', hood: p, strings: s, pocket: true, rib: true, neck: s };
    case 'top_base_zip':
      return { kind: 'open', c: p, trim: s, inner: CREAM, hood: p, strings: '#F4EFE2', hip: s, rib: true };
    case 'top_windbreaker':
      return { kind: 'open', c: p, trim: s, inner: '#E9D9B4', innerTex: 'knit', hood: p, hip: s, badge: '#8CC56B' };
    case 'top_site_jacket':
      return { kind: 'open', c: p, trim: s, inner: CREAM, lower: s, cuff: s, collar: s, vest: LIME, badge: '#5E9C6B' };
    case 'top_hivis':
      return { kind: 'closed', c: s, trim: s, tex: 'heather', hood: s, strings: '#E9E5DC', rib: true, over: p, neck: '#FFFFFF' };
    case 'top_facilities':
      return { kind: 'closed', c: p, trim: s, collar: p, chest: true, placket: true, bands: true, glove: '#6B5040', neck: '#E9E5DC' };
    case 'top_cardigan':
      return { kind: 'open', narrow: true, c: p, trim: s, tex: 'knit', inner: s, buttons: '#8A6A48', rib: true, collar: s };
    case 'top_blazer':
      return { kind: 'open', narrow: true, c: p, trim: s, inner: '#FBF7EE', lapel: p, tie: s, buttons: s };
    case 'top_labcoat':
      return { kind: 'open', narrow: true, c: p, trim: s, inner: '#9CC3D8', long: true, collar: p, hip: s };
    default:
      return { kind: 'closed', c: p, trim: s, collar: s, short: true, placket: true, dot: s };
  }
}

const Sheet = ({ shape = TORSO, name = 'torso', rows, off, y0, y1, ...rest }) => (
  <Piece g={cloth(shape, name, { rows, off, y0, y1 })} two={Boolean(rows)} {...rest} />
);

// Reflective tape: a silver stripe between two bright ones, all the way round.
function Tape({ y, off, edge = LIME, h = 0.042, shape, name }) {
  return (
    <>
      <Sheet shape={shape} name={name} y0={y - h / 2} y1={y + h / 2} off={off} c={edge} glow={edge} mat={{ emissiveIntensity: 0.18 }} shadow={false} />
      <Sheet shape={shape} name={name} y0={y - h / 5} y1={y + h / 5} off={off + 0.003} c={SILVER} rough={0.4} shadow={false} />
    </>
  );
}

function Hood({ c, tex, open }) {
  return (
    <>
      {/* Soft roll round the neck, with the hood resting on the back */}
      <Piece
        g={tubeOf(
          open
            ? [[-0.085, 0.69, 0.075], [-0.118, 0.715, 0.0], [-0.075, 0.735, -0.085], [0, 0.74, -0.112], [0.075, 0.735, -0.085], [0.118, 0.715, 0], [0.085, 0.69, 0.075]]
            : [[-0.02, 0.672, 0.112], [-0.09, 0.705, 0.072], [-0.12, 0.722, -0.005], [-0.075, 0.738, -0.085], [0, 0.742, -0.112], [0.075, 0.738, -0.085], [0.12, 0.722, -0.005], [0.09, 0.705, 0.072], [0.02, 0.672, 0.112]],
          open ? [0.012, 0.034, 0.045, 0.05, 0.045, 0.034, 0.012] : [0.014, 0.03, 0.036, 0.045, 0.05, 0.045, 0.036, 0.03, 0.014],
          { rows: 32 }
        )}
        c={c}
        tex={tex}
      />
      <Piece g={tubeOf([[0, 0.735, -0.115], [0, 0.67, -0.165], [0, 0.585, -0.155]], [0.055, 0.092, 0.012], { thick: 0.5, rows: 14 })} c={c} tex={tex} />
    </>
  );
}

function Collar({ c }) {
  return [-1, 1].map((s) => (
    <Piece
      key={s}
      g={tubeOf([[0, 0.742, -0.075], [s * 0.074, 0.737, -0.025], [s * 0.066, 0.717, 0.06], [s * 0.032, 0.677, 0.112]], [0.02, 0.026, 0.028, 0.007], { thick: 0.55, rows: 16 })}
      c={c}
    />
  ));
}

export function Top({ spec }) {
  const { kind, c, trim, tex } = spec;
  const open = kind === 'open';
  const shape = spec.long ? COAT : TORSO;
  const name = spec.long ? 'coat' : 'torso';
  const low = shape[0][0];
  const gap = spec.narrow ? 0.16 : 0.44; // half angle of the open front
  const front = open ? [[low, gap, PI2 - gap], [0.5, gap * 0.95, PI2 - gap * 0.95], [0.66, gap * 1.15, PI2 - gap * 1.15], [0.735, gap * 1.6, PI2 - gap * 1.6]] : null;
  const at = (a, y, off) => bodyAt(shape, a, y, off).toArray();

  return (
    <group>
      {open ? (
        <>
          <Sheet y1={0.735} off={-0.006} c={spec.inner} tex={spec.innerTex} />
          <Ring r={0.056} t={0.013} p={[0, 0.737, 0.002]} rotation={[Math.PI / 2, 0, 0]} c={spec.inner} />
          <Sheet shape={shape} name={name} rows={front} off={0.009} c={c} tex={tex} />
          {spec.lower && <Sheet rows={[[low, gap, PI2 - gap], [0.45, gap * 0.96, PI2 - gap * 0.96]]} off={0.0125} c={spec.lower} />}
          {/* Edges of the opening, so the cloth has thickness */}
          {[-1, 1].map((s) => (
            <Piece
              key={s}
              g={tubeOf(
                front.map(([y, a]) => at(s * a, y, 0.009)),
                [0.009, 0.009, 0.009, 0.009],
                { rows: 14 }
              )}
              c={spec.lapel ? c : trim}
              shadow={false}
            />
          ))}
        </>
      ) : (
        <>
          <Sheet y1={0.74} off={0.002} c={c} tex={tex} />
          <Cyl rt={0.052} rb={0.06} h={0.05} p={[0, 0.735, 0.002]} c={spec.neck || c} />
        </>
      )}

      {spec.rib && <Sheet y0={0.33} y1={0.366} off={open ? 0.013 : 0.006} rows={open ? [[0.33, gap, PI2 - gap], [0.366, gap, PI2 - gap]] : undefined} c={spec.over ? c : trim} tex="knit" />}
      {spec.hood && <Hood c={spec.hood} tex={tex} open={open} />}
      {spec.collar && <Collar c={spec.collar} />}

      {spec.strings &&
        [-1, 1].map((s) => {
          const a = open ? gap + 0.12 : 0.24;
          const o = spec.over ? 0.03 : 0.014;
          return (
            <group key={s}>
              <Piece g={tubeOf([at(s * a, 0.672, o + 0.008), at(s * a, 0.62, o), at(s * a * 0.97, 0.572, o)], [0.0052, 0.0052, 0.0052])} c={spec.strings} shadow={false} />
              <Ball r={0.0095} s={[0.9, 1.5, 0.9]} p={at(s * a * 0.97, 0.564, o)} c="#A9A294" shadow={false} />
            </group>
          );
        })}

      {open && spec.hip && (
        <group position={at(gap, 0.409, 0.021)}>
          <Box s={[0.019, 0.029, 0.008]} c="#D9B975" r={0.004} shadow={false} />
          <Ring r={0.009} t={0.0035} p={[0, -0.019, 0.003]} c="#FFDE94" shadow={false} />
        </group>
      )}
      {spec.pocket && (
        <>
          <Piece g={tubeOf([-0.44, 0, 0.44].map((a) => at(a, 0.492, 0.012)), [0.004, 0.004, 0.004])} c={trim} shadow={false} />
          <Sheet rows={[[0.385, -0.78, 0.78], [0.425, -0.78, 0.78], [0.492, -0.44, 0.44]]} off={0.011} c={c} tex={tex} />
          {[-1, 1].map((s) => (
            <Piece key={s} g={tubeOf([at(s * 0.78, 0.425, 0.011), at(s * 0.6, 0.462, 0.012), at(s * 0.44, 0.492, 0.011)], [0.0055, 0.0055, 0.0055])} c="#8F8A82" shadow={false} />
          ))}
        </>
      )}

      {spec.hip &&
        [-1, 1].map((s) => (
          <Piece key={s} g={tubeOf([at(s * 1.02, 0.4, 0.013), at(s * 0.8, 0.475, 0.013)], [0.006, 0.006])} c={trim} shadow={false} />
        ))}

      {spec.placket && <Sheet rows={[[low + 0.01, -0.055, 0.055], [0.665, -0.07, 0.07]]} off={0.007} c={spec.short ? trim : c} shadow={false} />}
      {spec.placket && [0.61, 0.54, 0.47].slice(0, spec.short ? 1 : 3).map((y) => <Ball key={y} r={0.0085} s={[1, 1, 0.5]} p={at(0, y, 0.01)} c="#EDE7DA" shadow={false} />)}
      {spec.dot && <Ball r={0.016} s={[1, 1, 0.4]} p={at(0.55, 0.6, 0.004)} c={spec.dot} shadow={false} />}

      {spec.chest &&
        [-1, 1].map((s) => (
          <group key={s}>
            <Sheet rows={[[0.565, s * 0.24 + (s < 0 ? -0.42 : 0), s * 0.24 + (s < 0 ? 0 : 0.42)], [0.63, s * 0.24 + (s < 0 ? -0.46 : 0), s * 0.24 + (s < 0 ? 0 : 0.46)]]} off={0.009} c={c} />
            <Sheet rows={[[0.612, s * 0.22 + (s < 0 ? -0.5 : 0), s * 0.22 + (s < 0 ? 0 : 0.5)], [0.636, s * 0.22 + (s < 0 ? -0.5 : 0), s * 0.22 + (s < 0 ? 0 : 0.5)]]} off={0.0135} c={trim} shadow={false} />
          </group>
        ))}
      {spec.bands && <Tape y={0.5} off={0.011} h={0.05} />}

      {/* Safety vest over a hoodie: V neck, two waist bands and two braces */}
      {spec.over && <Vest c={spec.over} edge={spec.over === '#C9E635' ? '#F7F9E8' : LIME} />}

      {/* Bright panels inside the opening of a site jacket */}
      {spec.vest &&
        [-1, 1].map((s) => {
          const r = (y, a, b) => (s > 0 ? [y, a, b] : [y, -b, -a]);
          return (
            <group key={s}>
              <Sheet rows={[r(0.42, gap * 0.5, gap + 0.22), r(0.66, gap * 0.62, gap + 0.3)]} off={0.017} c={spec.vest} glow={spec.vest} mat={{ emissiveIntensity: 0.15 }} />
              <Sheet rows={[r(0.42, gap * 0.5 + 0.17, gap * 0.5 + 0.3), r(0.66, gap * 0.62 + 0.18, gap * 0.62 + 0.34)]} off={0.02} c={SILVER} rough={0.4} shadow={false} />
              <Sheet rows={[r(0.475, gap * 0.5, gap + 0.22), r(0.515, gap * 0.52, gap + 0.23)]} off={0.0205} c={SILVER} rough={0.4} shadow={false} />
            </group>
          );
        })}

      {spec.lapel &&
        [-1, 1].map((s) => {
          const r = (y, a, b) => (s > 0 ? [y, a, b] : [y, -b, -a]);
          return <Sheet key={s} rows={[r(0.53, 0.1, 0.13), r(0.63, 0.12, 0.5), r(0.65, 0.14, 0.42), r(0.725, 0.2, 0.72)]} off={0.018} c={spec.lapel} />;
        })}
      {spec.tie && <Sheet rows={[[0.46, -0.07, 0.07], [0.5, -0.12, 0.12], [0.67, -0.07, 0.07], [0.7, -0.13, 0.13]]} off={0.004} c={spec.tie} />}
      {spec.buttons && [0.5, 0.43, 0.37].map((y) => <Ball key={y} r={0.0105} s={[1, 1, 0.5]} p={at(gap + 0.08, y, 0.014)} c={spec.buttons} shadow={false} />)}
    </group>
  );
}

function Vest({ c, edge }) {
  const o = 0.02;
  // Armholes and V neck come from the angles on each row.
  const half = (s) => {
    const r = (y, a, b) => (s > 0 ? [y, a, b] : [y, -b, -a]);
    return (
      <group key={s}>
        <Sheet rows={[r(0.352, 0.02, Math.PI), r(0.55, 0.03, Math.PI), r(0.6, 0.12, Math.PI), r(0.712, 0.62, Math.PI)]} off={o} c={c} glow={c} mat={{ emissiveIntensity: 0.12 }} />
        <Sheet rows={[r(0.44, 0.34, 0.66), r(0.7, 0.66, 1.05)]} off={o + 0.004} c={edge} shadow={false} />
        <Sheet rows={[r(0.44, 0.41, 0.59), r(0.7, 0.75, 0.96)]} off={o + 0.007} c={SILVER} rough={0.4} shadow={false} />
        <Piece
          g={tubeOf([[0.352, 0.03], [0.55, 0.035], [0.6, 0.12], [0.712, 0.62]].map(([y, a]) => bodyAt(TORSO, s * a, y, o + 0.002).toArray()), [0.0075, 0.0075, 0.0075, 0.0075], { rows: 16 })}
          c="#4A4743"
          shadow={false}
        />
      </group>
    );
  };
  return (
    <>
      {half(-1)}
      {half(1)}
      <Tape y={0.395} off={o + 0.005} edge={edge} />
      <Tape y={0.475} off={o + 0.005} edge={edge} />
      <Sheet y0={0.346} y1={0.357} off={o + 0.003} c="#4A4743" shadow={false} />
    </>
  );
}

/* ---------------------------------- arms ---------------------------------- */

// Arm shapes, from the shoulder. `hold` brings the hand up in front, ready to carry something.
const ARM = {
  rest: { path: [[-0.045, 0.004, 0], [0.065, -0.105, 0.0], [0.138, -0.222, 0.012]], cuff: [0.151, -0.244, 0.014], hand: [0.175, -0.282, 0.018] },
  hold: { path: [[-0.045, 0.004, 0], [0.081, -0.117, 0.025], [0.145, -0.124, 0.14]], cuff: [0.152, -0.118, 0.162], hand: [0.164, -0.108, 0.205] },
};

export function Arm({ spec, skin, pose = 'rest', children }) {
  const { path, cuff, hand } = ARM[pose];
  const color = spec.glove || skin;
  const along = [path[2][0] - path[1][0], path[2][1] - path[1][1], path[2][2] - path[1][2]];
  const len = Math.hypot(...along);
  const dir = along.map((n) => n / len);
  const back = (d) => cuff.map((n, i) => n - dir[i] * d);
  const on = (t) => path[1].map((n, i) => n + along[i] * t);
  const span = (a, b, r) => tubeOf([a, b], [r, r], { rows: 4 });
  const end = spec.short ? on(-0.05) : null;
  return (
    <>
      {spec.short ? (
        <>
          <Piece g={tubeOf([path[0], [0.012, -0.03, 0], end], [0.03, 0.057, 0.066])} c={spec.c} tex={spec.tex} />
          <Piece g={tubeOf([end, on(0.5), cuff], [0.042, 0.042, 0.04])} c={skin} />
        </>
      ) : (
        <>
          <Piece g={tubeOf([path[0], [0.012, -0.03, 0], path[1], path[2]], [0.03, 0.057, 0.066, 0.068], { rows: 18 })} c={spec.c} tex={spec.tex} />
          <Piece g={tubeOf([back(0.03), cuff, cuff.map((n, i) => n + dir[i] * 0.012)], [0.058, 0.056, 0.05], { rows: 6 })} c={spec.cuff || (spec.rib ? spec.trim : spec.c)} tex={spec.rib ? 'knit' : undefined} />
        </>
      )}
      {spec.lower && <Piece g={span(on(0.72), on(1.02), 0.0715)} c={spec.lower} />}
      {spec.bands &&
        [0.02, 0.62].map((t) => (
          <group key={t}>
            <Piece g={span(on(t - 0.13), on(t + 0.15), 0.072)} c={LIME} glow={LIME} mat={{ emissiveIntensity: 0.18 }} shadow={false} />
            <Piece g={span(on(t - 0.05), on(t + 0.07), 0.0745)} c={SILVER} rough={0.4} shadow={false} />
          </group>
        ))}
      {spec.badge && <Box s={[0.012, 0.04, 0.036]} r={0.005} p={[0.083, -0.045, 0.012]} rotation={[0, 0, 0.42]} c={spec.badge} shadow={false} />}
      <group position={hand}>
        <Ball r={0.053} s={[0.95, 1.08, 0.95]} c={color} />
        <Ball r={0.023} s={[1, 1.35, 1]} p={pose === 'hold' ? [-0.035, 0.03, 0.02] : [-0.022, 0.006, 0.046]} c={color} />
        {children}
      </group>
    </>
  );
}

/* ---------------------------------- legs ---------------------------------- */

export function bottomSpec(id, v) {
  const base = { c: v.primary, trim: v.secondary, len: 0.095 };
  switch (id) {
    case 'bottom_base_khaki':
    case 'bottom_cargo':
      return { ...base, cargo: true };
    case 'bottom_base_denim':
    case 'bottom_jeans':
      return { ...base, tex: 'denim', cuff: v.secondary, len: 0.12 };
    case 'bottom_skirt':
      return { ...base, skirt: true };
    case 'bottom_shorts':
      return { ...base, len: 0.2 };
    default:
      return base;
  }
}

export function Hips({ spec }) {
  if (spec.skirt) {
    const shape = [[0.17, 0.205, 0.17], [0.2, 0.2, 0.166], [0.3, 0.165, 0.13], [0.4, 0.14, 0.11]];
    return (
      <>
        <Piece g={cloth(shape, 'skirt')} c={spec.c} two />
        <Piece g={cloth(shape, 'skirt', { y0: 0.185, y1: 0.205, off: 0.003 })} c={spec.trim} shadow={false} />
      </>
    );
  }
  return <Piece g={cloth(HIPS, 'hips')} c={spec.c} tex={spec.tex} />;
}

// Drawn from the hip joint at height 0.3, so y here is (height - 0.3).
export function Leg({ spec, skin, shoe, side }) {
  const y = (h) => h - 0.3;
  const out = side * 0.014;
  return (
    <>
      {spec.skirt || spec.len > 0.15 ? <Piece g={tubeOf([[0, y(0.25), 0], [0, y(0.09), 0]], [0.044, 0.042])} c={skin} /> : null}
      {!spec.skirt && (
        <Piece g={tubeOf([[0, y(0.3), 0], [out, y(0.21), 0.004], [out, y(spec.len), 0.002]], [0.075, 0.077, 0.064])} c={spec.c} tex={spec.tex} />
      )}
      {spec.cargo && <Piece g={tubeOf([[out, y(0.106), 0], [out, y(0.123), 0.004], [out, y(0.144), 0]], [0.065, 0.074, 0.068], { rows: 6 })} c={spec.c} />}
      {spec.cuff && <Piece g={tubeOf([[out, y(0.112), 0.002], [out, y(0.158), 0.002]], [0.073, 0.0735], { rows: 4 })} c={spec.cuff} tex="denim" />}
      {spec.cargo && (
        <>
          <group position={[side * 0.068, y(0.207), 0.042]} rotation={[0, side * 0.83, 0]}>
            <Box s={[0.084, 0.088, 0.036]} r={0.01} c={spec.c} />
            <Box s={[0.091, 0.03, 0.04]} r={0.008} p={[0, 0.03, 0.005]} c={spec.trim} />
            <Ball r={0.006} p={[0, 0.03, 0.026]} c="#EDD1A1" shadow={false} />
          </group>
        </>
      )}
      <Shoe shoe={shoe} y={y} side={side} />
    </>
  );
}

export function shoeSpec(id, v) {
  const base = { c: v.primary, sole: v.secondary };
  if (id === 'shoes_base_brown' || id === 'shoes_base_tan' || id === 'shoes_boots') return { ...base, boot: true };
  if (id === 'shoes_loafers') return { ...base, strap: v.secondary };
  return { ...base, toe: '#FFFFFF' };
}

function Shoe({ shoe, y, side }) {
  return (
    <group position={[side * 0.014, y(0), 0.018]} rotation={[0, side * 0.24, 0]} scale={[1.1, 1, 1.08]}>
      <Piece g={tubeOf([[0, 0.016, -0.07], [0, 0.016, -0.03], [0, 0.016, 0.06], [0, 0.016, 0.1]], [0.046, 0.062, 0.067, 0.045], { thick: 0.25, rows: 14 })} c={shoe.sole} />
      <Piece g={tubeOf([[0, 0.048, -0.064], [0, 0.056, -0.02], [0, 0.05, 0.05], [0, 0.042, 0.094]], [0.04, 0.054, 0.06, 0.038], { thick: 0.72, rows: 16 })} c={shoe.c} />
      {shoe.boot && (
        <>
          <Piece g={tubeOf([[0, 0.06, -0.018], [0, 0.118, -0.018]], [0.055, 0.056], { rows: 5 })} c={shoe.c} />
          <Ring r={0.05} t={0.011} p={[0, 0.118, -0.014]} rotation={[Math.PI / 2, 0, 0]} c={shoe.sole} />
          {[[0.099, 0.041], [0.091, 0.058], [0.082, 0.075]].map(([h, z]) => (
            <Box key={z} s={[0.062, 0.01, 0.012]} r={0.004} p={[0, h, z - 0.002]} rotation={[0.5, 0, 0]} c="#F0DDB4" shadow={false} />
          ))}
        </>
      )}
      {shoe.strap && <Box s={[0.1, 0.018, 0.035]} r={0.008} p={[0, 0.088, 0.03]} rotation={[0.2, 0, 0]} c={shoe.strap} />}
      {shoe.toe && (
        <>
          <Ball r={0.04} s={[1.12, 0.62, 0.62]} p={[0, 0.038, 0.088]} c={shoe.toe} />
          <Box s={[0.05, 0.009, 0.012]} r={0.004} p={[0, 0.095, 0.03]} c="#FFFFFF" shadow={false} />
        </>
      )}
    </group>
  );
}

/* --------------------------------- costumes -------------------------------- */

export function costumeSpec(id, v) {
  const c = v.primary;
  const s = v.secondary;
  const legs = { c, trim: s, len: 0.095 };
  if (id === 'costume_coveralls') {
    return { top: { kind: 'closed', c, trim: s, collar: c, chest: true, placket: true, bands: true, neck: '#E9E5DC' }, legs: { ...legs, cargo: true } };
  }
  if (id === 'costume_cleanroom') {
    return { top: { kind: 'closed', c, trim: s, placket: true, glove: s, cuff: s }, legs, hood: true };
  }
  return { top: { kind: 'closed', c, trim: s, glove: c }, legs, mascot: true };
}
