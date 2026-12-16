import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { TORSO, bodyAt, boltGeo, brim, cloth, dome, gearGeo, hairCap, headBand, headRing, leafGeo, tubeOf } from './geo.js';
import { Ball, Box, Cyl, Piece, Ring } from './Parts.jsx';

/* ---------------------------------- hats ---------------------------------- */
/* Drawn around the hat line: 0.1 above the middle of the head, tipped back a little. */

const RX = 0.325;
const RZ = 0.3;

function Emblem({ kind, y, z, tilt, size = 0.1 }) {
  return (
    <group position={[0, y, z]} rotation={[tilt, 0, 0]}>
      {kind === 'leaf' ? (
        <>
          <Piece g={leafGeo()} c="#6DB84F" scale={[size, size, size * 0.5]} shadow={false} />
          <Piece g={tubeOf([[-0.62, -0.62, 0.17], [0, -0.05, 0.19], [0.36, 0.36, 0.17]], [0.045, 0.035, 0.02])} c="#3C7F34" scale={[size, size, size * 0.5]} shadow={false} />
        </>
      ) : (
        <>
          <Piece g={gearGeo()} c="#AEBBC9" scale={[size * 1.15, size * 1.15, size * 0.6]} shadow={false} />
          <Cyl rt={size * 0.36} h={size * 0.12} p={[0, 0, size * 0.05]} rotation={[Math.PI / 2, 0, 0]} c="#34466B" shadow={false} />
          <Piece g={boltGeo()} c="#FFC93C" glow="#FFB300" position={[0, 0, size * 0.1]} scale={[size * 0.85, size * 0.85, size * 0.5]} shadow={false} />
        </>
      )}
    </group>
  );
}

export function Hat({ id, v }) {
  const p = v.primary;
  const s = v.secondary;
  const seat = { position: [0, 1.098, -0.012], rotation: [-0.1, 0, 0], scale: 1.04 };
  switch (id) {
    case 'hat_hardhat': {
      const white = p === '#F6F7F9';
      const shell = { c: p, rough: 0.42 };
      return (
        <group {...seat}>
          <Piece g={dome(RX, 0.265, RZ, 2.25)} {...shell} />
          {/* Raised centre ridge */}
          <Piece
            g={tubeOf(Array.from({ length: 9 }, (_, i) => { const t = 0.14 + (i / 8) * (Math.PI - 0.32); return [0, Math.sin(t) ** 0.87 * 0.268, Math.cos(t) * 0.304]; }), [0.05, 0.072, 0.08, 0.085, 0.086, 0.085, 0.08, 0.072, 0.05], { thick: 0.22, rows: 30, seg: 16 })}
            {...shell}
          />
          <Piece g={brim(RX, RZ, 0.04, { front: 0.055, droop: 0.016 })} {...shell} />
          <Ring r={1} t={0.045} scale={[RX + 0.004, RZ + 0.004, 0.25]} p={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} c={s} rough={0.5} />
          {[-1, 1].flatMap((k) => [0.62, 1.72].map((a) => (
            <Box key={`${k}${a}`} s={[0.062, 0.045, 0.026]} r={0.01} p={[Math.sin(k * a) * RX * 0.98, 0.048, Math.cos(a) * RZ * 0.98]} rotation={[-0.15, k * a, 0]} {...shell} />
          )))}
          {white ? (
            <Emblem kind="leaf" y={0.165} z={0.268} tilt={-0.55} size={0.095} />
          ) : (
            <>
              {/* Site stickers */}
              <group position={[-0.262, 0.135, 0.12]} rotation={[-0.35, -1.12, 0.12]}>
                <Box s={[0.088, 0.062, 0.008]} r={0.003} c="#BFE0E6" shadow={false} />
                <Box s={[0.084, 0.02, 0.008]} r={0.003} p={[0, -0.018, 0.002]} c="#6FA58E" shadow={false} />
                <Cyl rt={0.011} h={0.004} p={[0.02, 0.012, 0.005]} rotation={[Math.PI / 2, 0, 0]} c="#F08A4B" shadow={false} />
              </group>
              <Box s={[0.05, 0.038, 0.008]} r={0.003} p={[0.21, 0.2, 0.1]} rotation={[-0.6, 0.95, -0.4]} c="#F6E6D4" shadow={false} />
            </>
          )}
        </group>
      );
    }
    case 'hat_facilities_cap':
      return (
        <group {...seat}>
          <Piece g={dome(RX, 0.262, RZ, 2.3)} c={p} />
          <Ball r={0.022} s={[1, 0.5, 1]} p={[0, 0.266, 0]} c={s} />
          {[0, 1, 2, 3].map((i) => {
            const a = Math.PI / 4 + (i * Math.PI) / 2;
            return <Piece key={i} g={tubeOf([0.08, 0.45, 0.85, 1.2, 1.5].map((t) => [Math.sin(a) * Math.sin(t) ** 0.87 * (RX + 0.001), Math.cos(t) ** 0.87 * 0.264, Math.cos(a) * Math.sin(t) ** 0.87 * (RZ + 0.001)]), [0.0035, 0.0035, 0.0035, 0.0035, 0.0035], { rows: 18, seg: 6 })} c={s} shadow={false} />;
          })}
          {/* Curved peak */}
          <Piece g={tubeOf([[0, 0.03, 0.18], [0, 0.026, 0.3], [0, -0.012, 0.395], [0, -0.048, 0.45]], [0.2, 0.245, 0.215, 0.1], { thick: 0.075, rows: 18, seg: 24 })} c={p} />
          <Emblem kind="bolt" y={0.135} z={0.283} tilt={-0.38} size={0.1} />
        </group>
      );
    case 'hat_field':
      return (
        <group {...seat}>
          <Piece g={dome(RX, 0.262, RZ, 2.9, 0.93)} c={p} />
          <Piece g={cloth([[0.0, RX + 0.006, RZ + 0.006], [0.03, RX + 0.007, RZ + 0.007], [0.07, RX + 0.002, RZ + 0.002], [0.085, RX, RZ]], 'fieldband', { y0: 0.004, y1: 0.07 })} c={s} />
          <Piece g={brim(RX - 0.01, RZ - 0.01, 0.15, { droop: 0.055, side: 0.018 })} c={p} two />
          <Emblem kind="leaf" y={0.135} z={0.302} tilt={-0.16} size={0.1} />
          {[-1, 1].flatMap((k) => [0, 1].map((i) => <Ring key={`${k}${i}`} r={0.011} t={0.004} p={[k * (0.27 + i * 0.026), 0.155 - i * 0.005, 0.155 - i * 0.05]} rotation={[0, k * 1.05, 0]} c={s} shadow={false} />))}
        </group>
      );
    case 'hat_beanie':
      return (
        <group {...seat}>
          <Piece g={dome(RX, 0.285, RZ, 2.1)} c={p} tex="knit" />
          <Piece g={cloth([[-0.035, RX + 0.012, RZ + 0.012], [0.0, RX + 0.026, RZ + 0.026], [0.05, RX + 0.018, RZ + 0.018], [0.06, RX, RZ]], 'beanieband')} c={s} tex="knit" two />
          <Ball r={0.062} p={[0, 0.315, 0]} c={s} />
        </group>
      );
    case 'hat_straw':
      return (
        <group {...seat}>
          <Piece g={dome(RX, 0.268, RZ, 2.5)} c={p} tex="knit" />
          <Piece g={cloth([[0.0, RX + 0.006, RZ + 0.006], [0.06, RX + 0.004, RZ + 0.004], [0.07, RX, RZ]], 'strawband')} c={s} />
          <Piece g={brim(RX - 0.01, RZ - 0.01, 0.19, { droop: 0.025 })} c={p} tex="knit" two />
        </group>
      );
    case 'hat_mortarboard':
      return (
        <group {...seat}>
          <Piece g={dome(RX, 0.262, RZ, 2.6)} c={p} />
          <Box s={[0.56, 0.022, 0.56]} r={0.006} p={[0, 0.272, 0]} rotation={[0, Math.PI / 4, 0]} c={p} />
          <Ball r={0.018} s={[1, 0.6, 1]} p={[0, 0.287, 0]} c={s} />
          <Piece g={tubeOf([[0, 0.289, 0], [0.2, 0.289, 0.17], [0.258, 0.27, 0.215], [0.262, 0.17, 0.22]], [0.005, 0.005, 0.005, 0.005], { rows: 18 })} c={s} shadow={false} />
          <Cyl rt={0.013} rb={0.02} h={0.065} p={[0.262, 0.145, 0.22]} c={s} />
        </group>
      );
    case 'hat_vr':
      return (
        <group position={[0, 1, 0]}>
          <Piece g={headBand(-0.115, 0.015, -0.92, 0.92, 0.085)} c={p} two />
          {[-0.115, 0.015].map((y) => (
            <Piece key={y} g={headBand(y - 0.001, y + 0.001, -0.92, 0.92, 0.045)} c={p} two />
          ))}
          <Piece g={headBand(-0.09, -0.01, -0.62, 0.62, 0.09)} c={s} glow={s} two shadow={false} />
          <Piece g={headBand(-0.075, -0.02, 0.9, Math.PI * 2 - 0.9, 0.045)} c={p} two />
        </group>
      );
    default:
      return null;
  }
}

// Hats that leave the crown of the hair showing.
export const isOpenHat = (id) => !id || id === 'hat_vr';

/* --------------------------------- glasses -------------------------------- */

export function Glasses({ id, v }) {
  const p = v.primary;
  const s = v.secondary;
  const Temple = ({ c, y = -0.04, off = 0.02 }) =>
    [-1, 1].map((k) => (
      <Piece key={k} g={tubeOf([0.85, 1.15, 1.5].map((a) => headRing(k * a, y, off).toArray()), [0.0085, 0.0085, 0.0085])} c={c} shadow={false} />
    ));
  if (id === 'glasses_field_goggles') {
    // Worn round the neck, ready for dusty work.
    return (
      <group position={[0, 0.655, 0.152]} rotation={[-0.3, 0, 0]}>
        <Box s={[0.208, 0.075, 0.042]} r={0.019} c={s} />
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.05, 0, 0.009]} rotation={[0, side * 0.18, 0]}>
            <Box s={[0.103, 0.092, 0.044]} r={0.021} c="#46585A" />
            <Box s={[0.085, 0.07, 0.025]} r={0.012} p={[0, 0, 0.021]} c={p} rough={0.25} />
            <Box s={[0.012, 0.054, 0.004]} r={0.002} p={[-0.013, 0, 0.035]} rotation={[0, 0, -0.42]} c="#FFFFFF" shadow={false} />
          </group>
        ))}
        {[-1, 1].map((k) => (
          <Piece key={k} g={tubeOf([[k * 0.1, 0.005, -0.005], [k * 0.125, 0.045, -0.08], [k * 0.1, 0.07, -0.17]], [0.013, 0.013, 0.013], { thick: 0.5 })} c={s} />
        ))}
      </group>
    );
  }
  if (id === 'glasses_safety' || id === 'glasses_ar') {
    const ar = id === 'glasses_ar';
    return (
      <group position={[0, 1, 0]}>
        <mesh geometry={headBand(-0.122, 0.008, -0.86, 0.86, 0.02)} dispose={null}>
          <meshStandardMaterial color={ar ? p : '#E4F4FA'} transparent opacity={ar ? 0.5 : 0.21} roughness={0.12} side={2} depthWrite={false} emissive={ar ? p : '#000'} emissiveIntensity={ar ? 0.35 : 0} />
        </mesh>
        <Piece g={tubeOf([-0.95, -0.6, -0.3, 0, 0.3, 0.6, 0.95].map((a) => headRing(a, 0.023, 0.026).toArray()), Array(7).fill(0.0105), { rows: 34 })} c={s} />
        <Piece g={tubeOf([-0.86, -0.5, -0.2, 0, 0.2, 0.5, 0.86].map((a, i) => headRing(a, i === 3 ? -0.098 : -0.123, 0.024).toArray()), Array(7).fill(0.005), { rows: 34 })} c={ar ? s : '#C9DCE4'} shadow={false} />
        <Temple c={s} y={-0.01} off={0.026} />
      </group>
    );
  }
  const sun = id === 'glasses_sun';
  return (
    <group position={[0, 1, 0]}>
      {[-1, 1].map((k) => {
        const at = headRing(k * 0.41, -0.055, 0.026);
        return (
          <group key={k} position={at} rotation={[0.02, k * 0.3, 0]}>
            <Ring r={0.066} t={0.0085} c={p} scale={[1, 1.04, 1]} />
            <mesh>
              <circleGeometry args={[0.063, 28]} />
              <meshStandardMaterial color={sun ? s : '#EAF6FB'} transparent opacity={sun ? 0.88 : 0.16} roughness={0.15} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
      <Piece g={tubeOf([-0.2, 0, 0.2].map((a, i) => headRing(a, i === 1 ? -0.045 : -0.052, 0.03).toArray()), [0.007, 0.007, 0.007])} c={p} />
      <Temple c={p} />
    </group>
  );
}

/* ---------------------------------- bags ---------------------------------- */

const onBody = (a, y, off = 0.02) => bodyAt(TORSO, a, y, off).toArray();
const Band = ({ rows, off = 0.026, c }) => <Piece g={cloth(TORSO, 'torso', { rows, off, cols: 16 })} c={c} two />;

function Straps({ c }) {
  return [-1, 1].map((k) => {
    const r = (y, a) => (k > 0 ? [y, a, a + 0.26] : [y, -a - 0.26, -a]);
    return (
      <group key={k}>
        <Band rows={[r(0.42, 0.98), r(0.55, 0.7), r(0.69, 0.78)]} c={c} />
        <Piece g={tubeOf([onBody(k * 0.92, 0.69, 0.026), [k * 0.1, 0.742, 0.0], [k * 0.085, 0.7, -0.11]], [0.02, 0.022, 0.02], { thick: 0.5 })} c={c} />
      </group>
    );
  });
}

// Slung from one shoulder to the opposite hip.
function Sling({ c, flip = 1 }) {
  const front = [[0.66, 0.62], [0.58, 0.28], [0.49, -0.2], [0.4, -0.8]];
  const back = [[0.66, 2.5], [0.58, 2.86], [0.49, 3.34], [0.4, 3.94]];
  const line = (list) => list.map(([y, a]) => onBody(a * flip, y, 0.028));
  return (
    <Piece
      g={tubeOf([...line(front).reverse(), [flip * 0.088, 0.745, 0], ...line(back)], Array(9).fill(0.015), { thick: 0.45, rows: 44 })}
      c={c}
    />
  );
}

function Roll({ p, rot, len = 0.34, r = 0.036, band = '#8C7A5E' }) {
  return (
    <group position={p} rotation={rot}>
      <Cyl rt={r} h={len} c="#F6F0E2" />
      <Cyl rt={r * 0.62} h={len + 0.004} c="#D8CDB6" shadow={false} />
      <Cyl rt={r * 0.5} h={len + 0.006} c="#F6F0E2" shadow={false} />
      <Cyl rt={r + 0.004} h={0.025} p={[0, -len * 0.22, 0]} c={band} />
      <Box s={[0.028, len * 0.3, 0.004]} r={0.001} p={[0, len * 0.22, r]} c="#9DB7C9" shadow={false} />
    </group>
  );
}

function Pack({ c, trim }) {
  return (
    <group position={[0, 0.535, -0.195]}>
      <Box s={[0.25, 0.3, 0.125]} r={0.05} c={c} />
      <Box s={[0.19, 0.13, 0.05]} r={0.022} p={[0, -0.062, -0.065]} c={c} />
      <Box s={[0.2, 0.026, 0.055]} r={0.01} p={[0, 0.005, -0.066]} c={trim} />
      <Box s={[0.024, 0.04, 0.012]} r={0.004} p={[0, -0.015, -0.094]} c={trim} />
    </group>
  );
}

function Meter({ c = '#F2B32C' }) {
  return (
    <>
      <Box s={[0.056, 0.088, 0.03]} r={0.011} c={c} />
      <Box s={[0.044, 0.076, 0.032]} r={0.008} c="#3E4347" />
      <Box s={[0.034, 0.022, 0.034]} r={0.004} p={[0, 0.02, 0.001]} c="#BFD6C3" glow="#7FA98A" shadow={false} />
      <Cyl rt={0.0105} h={0.036} p={[0, -0.016, 0.001]} rotation={[Math.PI / 2, 0, 0]} c="#D8402F" shadow={false} />
    </>
  );
}

export function Bag({ id, v }) {
  const p = v.primary;
  const s = v.secondary;
  switch (id) {
    case 'bag_backpack':
      return (
        <>
          <Pack c={p} trim={s} />
          <Straps c={p} />
        </>
      );
    case 'bag_field_pack':
      return (
        <>
          <Pack c={p} trim={s} />
          <Straps c={s} />
          <Roll p={[0.16, 0.7, -0.2]} rot={[-0.1, 0, -0.5]} band={s} />
          <Roll p={[-0.16, 0.47, -0.19]} rot={[0.1, 0, 1.0]} len={0.26} band={s} />
        </>
      );
    case 'bag_blueprint_tube':
      return (
        <>
          <Sling c={s} flip={-1} />
          <group position={[0, 0.56, -0.19]} rotation={[0, 0, 0.72]}>
            <Cyl rt={0.047} h={0.36} p={[0, -0.02, 0]} c={p} />
            <Cyl rt={0.051} h={0.03} p={[0, -0.2, 0]} c={s} />
            <Cyl rt={0.051} h={0.03} p={[0, 0.15, 0]} c={s} />
            <Cyl rt={0.038} h={0.16} p={[0, 0.23, 0]} c="#F6F0E2" />
            <Cyl rt={0.024} h={0.163} p={[0, 0.23, 0]} c="#CFC4AC" shadow={false} />
          </group>
        </>
      );
    case 'bag_satchel':
      return (
        <>
          <Sling c={s} />
          <group position={[-0.205, 0.35, 0.03]} rotation={[0, -1.25, 0]}>
            <Box s={[0.15, 0.125, 0.065]} r={0.022} c={p} />
            <Box s={[0.156, 0.07, 0.07]} r={0.02} p={[0, 0.032, 0.004]} c={s} />
          </group>
          <group position={[-0.165, 0.4, 0.148]} rotation={[0, -0.6, 0.08]}>
            <Meter />
          </group>
        </>
      );
    case 'bag_toolpouch':
      return (
        <>
          <Piece g={cloth(TORSO, 'torso', { y0: 0.335, y1: 0.378, off: 0.022 })} c={p} two />
          <Box s={[0.056, 0.05, 0.014]} r={0.008} p={onBody(0, 0.357, 0.03)} c="#D9D5C8" />
          <Box s={[0.032, 0.028, 0.016]} r={0.005} p={onBody(0, 0.357, 0.032)} c={p} />
          {[-1, 1].map((k) => {
            const a = k * 0.92;
            const at = bodyAt(TORSO, a, 0.35, 0.052);
            return (
              <group key={k} position={[at.x, 0.315, at.z]} rotation={[0, a, 0]}>
                <Box s={[0.098, 0.095, 0.056]} r={0.016} c={p} />
                <Box s={[0.104, 0.022, 0.062]} r={0.008} p={[0, 0.042, 0]} c="#C98F55" />
                {k < 0 ? (
                  <>
                    <Box s={[0.016, 0.09, 0.012]} r={0.004} p={[0.022, 0.075, 0]} c="#B9C3CC" rough={0.35} />
                    <Ring r={0.017} t={0.0075} arc={4.6} p={[0.022, 0.128, 0]} rotation={[0, 0, 2.5]} c="#B9C3CC" rough={0.35} />
                    <Cyl rt={0.01} h={0.07} p={[-0.02, 0.075, 0]} c={s} />
                  </>
                ) : (
                  <>
                    <Cyl rt={0.012} h={0.075} p={[-0.024, 0.075, 0]} c="#C8402F" />
                    <Cyl rt={0.012} h={0.06} p={[0.004, 0.07, 0]} c="#C8402F" />
                    <Cyl rt={0.01} h={0.085} p={[0.03, 0.08, 0]} c="#4F8FB8" />
                  </>
                )}
              </group>
            );
          })}
          {/* Infrared scanner in its own holster */}
          <group position={bodyAt(TORSO, -1.55, 0.35, 0.05).toArray()} rotation={[0, -1.55, 0.1]}>
            <Box s={[0.05, 0.062, 0.075]} r={0.014} p={[0, 0.045, 0.006]} c="#33507D" />
            <Box s={[0.034, 0.03, 0.01]} r={0.004} p={[0, 0.05, 0.046]} c="#FF9A3D" glow="#FF8A20" shadow={false} />
            <Box s={[0.032, 0.095, 0.034]} r={0.012} p={[0, -0.035, -0.01]} rotation={[0.2, 0, 0]} c="#2C3340" />
          </group>
        </>
      );
    case 'bag_tote':
      return (
        <>
          <Piece g={tubeOf([[-0.2, 0.43, 0.04], [-0.15, 0.62, 0.05], [-0.09, 0.745, 0.0], [-0.15, 0.62, -0.06], [-0.2, 0.43, -0.04]], Array(5).fill(0.011), { rows: 26, thick: 0.6 })} c={s} />
          <group position={[-0.225, 0.34, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <Box s={[0.2, 0.2, 0.055]} r={0.018} c={p} />
            <Piece g={leafGeo()} c={s} position={[0, 0, 0.026]} scale={[0.08, 0.08, 0.03]} shadow={false} />
          </group>
        </>
      );
    default:
      return null;
  }
}

/* ------------------------------ things to hold ----------------------------- */
/* The hand is at the origin, with +y up. */

export function Handheld({ id, v }) {
  const p = v.primary;
  const s = v.secondary;
  switch (id) {
    case 'hand_clamp_meter':
      return (
        <group position={[0, 0.045, 0.02]} rotation={[-0.12, 0, -0.12]}>
          <Box s={[0.078, 0.15, 0.04]} r={0.016} c={p} />
          <Box s={[0.06, 0.12, 0.043]} r={0.011} p={[0, -0.004, 0]} c="#3A3F44" />
          <Box s={[0.046, 0.032, 0.046]} r={0.004} p={[0, 0.032, 0]} c="#BFD6C3" glow="#7FA98A" shadow={false} />
          <Cyl rt={0.017} h={0.048} p={[0, -0.018, 0]} rotation={[Math.PI / 2, 0, 0]} c="#24282C" shadow={false} />
          <Box s={[0.006, 0.02, 0.05]} r={0.002} p={[0, -0.014, 0]} c="#F2F2F2" shadow={false} />
          <Ring r={0.041} t={0.0135} arc={5.5} p={[0, 0.117, 0]} rotation={[0, 0, Math.PI / 2 + 0.39]} c={s} />
          <Box s={[0.02, 0.028, 0.03]} r={0.006} p={[0.044, 0.064, 0]} c={s} />
          <Piece g={tubeOf([[0.01, -0.078, 0], [0.02, -0.15, 0.01], [-0.06, -0.18, 0.0], [-0.12, -0.11, -0.04]], [0.0065, 0.0065, 0.0065, 0.0065], { rows: 22 })} c="#3A3F44" shadow={false} />
        </group>
      );
    case 'hand_anemometer':
      return <Anemometer p={p} s={s} />;
    case 'hand_clipboard':
      return (
        <group position={[-0.05, 0.025, 0.012]} rotation={[-0.25, 0.25, -0.16]}>
          <Box s={[0.185, 0.245, 0.013]} r={0.006} c={p} />
          <Box s={[0.16, 0.215, 0.004]} r={0.001} p={[0, -0.006, 0.0085]} c="#FFFEFA" shadow={false} />
          {[[-0.036, 0.048, 0.06, 0.036, '#F0B94A'], [0.036, 0.05, 0.05, 0.05, '#8CC59B'], [-0.045, 0.004, 0.04, 0.036, '#7BB383'], [0.004, 0.006, 0.04, 0.03, '#E9785F'], [0.046, -0.002, 0.034, 0.036, '#6FA4D6']].map(([x, y, w, h, c]) => (
            <Box key={c} s={[w, h, 0.003]} r={0.001} p={[x, y, 0.0115]} c={c} shadow={false} />
          ))}
          {[-0.042, -0.064, -0.086].map((y, i) => (
            <group key={y}>
              <Box s={[0.013, 0.013, 0.003]} r={0.001} p={[-0.057, y, 0.0115]} c={i ? '#A9B4BC' : '#D8402F'} shadow={false} />
              <Box s={[0.085, 0.006, 0.003]} r={0.001} p={[0.008, y, 0.0115]} c="#A9B4BC" shadow={false} />
            </group>
          ))}
          <Box s={[0.07, 0.028, 0.02]} r={0.008} p={[0, 0.115, 0.01]} c={s} rough={0.35} />
          <Ring r={0.015} t={0.006} p={[0, 0.135, 0.01]} c={s} rough={0.35} />
        </group>
      );
    case 'hand_tablet':
      return (
        <group position={[-0.05, 0.02, 0.012]} rotation={[-0.25, 0.25, -0.1]}>
          <Box s={[0.2, 0.255, 0.024]} r={0.016} c="#A7A8A6" />
          {[-1, 1].flatMap((x) => [-1, 1].map((y) => <Box key={`${x}${y}`} s={[0.052, 0.052, 0.031]} r={0.012} p={[x * 0.082, y * 0.11, 0]} c={p} />))}
          <Box s={[0.158, 0.208, 0.004]} r={0.002} p={[0, 0, 0.0125]} c="#1E3444" shadow={false} />
          {[[0, 0.05, 0.1, 0.05], [-0.035, -0.03, 0.05, 0.06], [0.035, -0.03, 0.05, 0.06]].map(([x, y, w, h], i) => (
            <Box key={i} s={[w, h, 0.003]} r={0.001} p={[x, y, 0.0155]} c={s} glow={s} shadow={false} />
          ))}
        </group>
      );
    case 'hand_scroll':
      return (
        <group position={[0, 0.06, 0.01]} rotation={[0.15, 0, -0.35]}>
          <Cyl rt={0.034} h={0.32} c={p} />
          <Cyl rt={0.02} h={0.324} c="#FFFFFF" shadow={false} />
          <Cyl rt={0.038} h={0.028} c={s} />
        </group>
      );
    case 'hand_coffee':
      return (
        <group position={[0, 0.06, 0.015]}>
          <Cyl rt={0.05} rb={0.038} h={0.125} c={p} />
          <Cyl rt={0.054} h={0.014} p={[0, 0.066, 0]} c={s} />
          <Cyl rt={0.006} h={0.1} p={[0.012, 0.11, 0]} rotation={[0, 0, -0.16]} c="#0B7680" shadow={false} />
        </group>
      );
    case 'hand_lantern':
      return (
        <group position={[0, -0.1, 0.02]}>
          <Ring r={0.038} t={0.006} p={[0, 0.085, 0]} c={s} />
          <Cyl rt={0.046} rb={0.05} h={0.022} p={[0, 0.04, 0]} c={s} />
          <Cyl rt={0.038} h={0.085} p={[0, -0.01, 0]} c={p} glow={p} mat={{ emissiveIntensity: 1 }} />
          <Cyl rt={0.05} h={0.02} p={[0, -0.06, 0]} c={s} />
          <pointLight intensity={0.7} distance={3} color={p} />
        </group>
      );
    default:
      return null;
  }
}

function Anemometer({ p, s }) {
  return (
    <group position={[0, 0.02, 0.016]} rotation={[-0.1, 0, 0.14]}>
      <Piece g={tubeOf([[0, -0.06, 0], [0, 0.0, 0], [0, 0.07, 0]], [0.018, 0.021, 0.017])} c={p} />
      <Cyl rt={0.0085} h={0.05} p={[0, 0.09, 0]} c="#C6CDD2" rough={0.35} />
      <group position={[0, 0.175, 0]}>
        <Ring r={0.066} t={0.0105} c={p} />
        <Spinner>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <group key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
              <Box s={[0.03, 0.046, 0.005]} r={0.002} p={[0.004, 0.033, 0]} rotation={[0, 0.55, 0]} c={s} shadow={false} />
            </group>
          ))}
          <Ball r={0.013} c={p} />
        </Spinner>
      </group>
      <Piece g={tubeOf([[0, -0.06, 0], [0.005, -0.13, 0], [0.07, -0.15, 0.0], [0.13, -0.09, -0.03]], [0.006, 0.006, 0.006, 0.006], { rows: 22 })} c={p} shadow={false} />
    </group>
  );
}

function Spinner({ children }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * 7;
  });
  return <group ref={ref}>{children}</group>;
}

/* ----------------------------- costume headgear ---------------------------- */

export function CostumeHood({ c, trim }) {
  return (
    <group position={[0, 1, 0]}>
      <Piece g={hairCap(0.95, 1.55, 2.6, 1.09)} c={c} two />
      <Piece g={tubeOf([[-0.23, -0.2, 0.12], [-0.285, -0.03, 0.12], [-0.2, 0.14, 0.17], [0, 0.185, 0.2], [0.2, 0.14, 0.17], [0.285, -0.03, 0.12], [0.23, -0.2, 0.12]], Array(7).fill(0.016), { rows: 36 })} c={trim} />
      <Piece g={headBand(-0.225, -0.118, -1.25, 1.25, 0.014)} c="#E8F1F6" two />
    </group>
  );
}

export function MascotExtras({ c, trim }) {
  return (
    <>
      <group position={[0, 1, 0]}>
        <Piece g={hairCap(0.95, 1.5, 2.4, 1.1)} c={c} two />
        {[-1, 1].map((k) => (
          <Piece key={k} g={tubeOf([[0, 0.27, -0.02], [k * 0.07, 0.37, -0.02], [k * 0.2, 0.41, -0.02], [k * 0.27, 0.37, -0.02]], [0.014, 0.05, 0.055, 0.004], { thick: 0.35, rows: 18 })} c={trim} />
        ))}
      </group>
      <Ball r={0.13} s={[1, 1.15, 0.4]} p={[0, 0.5, 0.105]} c={trim} />
      <Ball r={0.055} p={[0, 0.4, -0.17]} c={trim} />
    </>
  );
}
