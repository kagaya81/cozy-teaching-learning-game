import React, { createContext, useContext, useLayoutEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { getItemVariant } from '../../data/catalog.js';
import { GROWTH_MAX } from '../../data/dailyJobs.js';
import { MODULES } from '../../data/modules/index.js';
import { useSky } from './timeOfDay.js';

/* -------------------------------------------------------------------------- */
/* Shared primitives                                                          */
/* -------------------------------------------------------------------------- */

// When a ghost context is present, every material turns translucent and tinted
// (green = valid placement, red = invalid) so models double as placement previews.
export const GhostCtx = createContext(null);

export function M({ c, flat = true, ...rest }) {
  const ghost = useContext(GhostCtx);
  return (
    <meshStandardMaterial
      color={ghost ? (ghost.valid ? '#9BE8A0' : '#FF8A8A') : c}
      flatShading={flat}
      roughness={0.85}
      metalness={0}
      transparent={Boolean(ghost)}
      opacity={ghost ? 0.6 : 1}
      {...rest}
    />
  );
}

// Boxes get a small soft bevel. Geometry is shared between every box of the same size.
const boxCache = new Map();
function boxGeometry(s, bevel) {
  const min = Math.min(...s);
  const radius = Math.min(bevel ?? 0.035, min * 0.45);
  const key = `${s.join()}|${radius}`;
  if (!boxCache.has(key)) {
    boxCache.set(
      key,
      min < 0.05 ? new THREE.BoxGeometry(...s) : new RoundedBoxGeometry(...s, 2, radius)
    );
  }
  return boxCache.get(key);
}

export function Box({ p = [0, 0, 0], s = [1, 1, 1], c = '#ccc', r, shadow = true, emissive, bevel, ...rest }) {
  return (
    <mesh position={p} rotation={r} castShadow={shadow} receiveShadow geometry={boxGeometry(s, bevel)} dispose={null} {...rest}>
      <M c={c} flat={false} emissive={emissive} emissiveIntensity={emissive ? 0.8 : 0} />
    </mesh>
  );
}

export function Ball({ p = [0, 0, 0], r = 0.5, c = '#ccc', s, seg = 14, emissive, ...rest }) {
  return (
    <mesh position={p} scale={s} castShadow receiveShadow {...rest}>
      <sphereGeometry args={[r, seg, Math.max(8, seg - 4)]} />
      <M c={c} flat={false} emissive={emissive} emissiveIntensity={emissive ? 0.9 : 0} />
    </mesh>
  );
}

export function Cyl({ p = [0, 0, 0], rt = 0.3, rb, h = 1, c = '#ccc', seg = 12, r, emissive, ...rest }) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow {...rest}>
      <cylinderGeometry args={[rt, rb ?? rt, h, seg]} />
      <M c={c} flat={seg < 10} emissive={emissive} emissiveIntensity={emissive ? 0.8 : 0} />
    </mesh>
  );
}

export function Cone({ p = [0, 0, 0], r: radius = 0.3, h = 1, c = '#ccc', seg = 8, rot, ...rest }) {
  return (
    <mesh position={p} rotation={rot} castShadow receiveShadow {...rest}>
      <coneGeometry args={[radius, h, seg]} />
      <M c={c} />
    </mesh>
  );
}

export function Capsule({ p = [0, 0, 0], r = 0.1, len = 0.2, c = '#ccc', rot, s, ...rest }) {
  return (
    <mesh position={p} rotation={rot} scale={s} castShadow receiveShadow {...rest}>
      <capsuleGeometry args={[r, len, 6, 14]} />
      <M c={c} flat={false} />
    </mesh>
  );
}

// Disables raycasting for every mesh inside (used for ghosts/avatar/decor so clicks hit the floor).
export function NoRay({ children, ...rest }) {
  const ref = useRef();
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      if (o.isMesh || o.isLine || o.isPoints) o.raycast = () => {};
    });
  });
  return (
    <group ref={ref} {...rest}>
      {children}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Station models                                                             */
/* -------------------------------------------------------------------------- */

function Bookshelf({ p, s }) {
  const shelfY = [0.05, 0.6, 1.15];
  return (
    <group>
      <Box p={[-0.46, 0.9, 0]} s={[0.08, 1.8, 0.5]} c={p} />
      <Box p={[0.46, 0.9, 0]} s={[0.08, 1.8, 0.5]} c={p} />
      <Box p={[0, 0.9, -0.23]} s={[0.9, 1.8, 0.05]} c={s} />
      <Box p={[0, 1.82, 0]} s={[1.02, 0.08, 0.56]} c={p} />
      {shelfY.map((y) => (
        <Box key={y} p={[0, y, 0.01]} s={[0.9, 0.06, 0.48]} c={p} />
      ))}
      {Array.from({ length: 9 }).map((_, i) => {
        const row = Math.floor(i / 3);
        const col = i % 3;
        const h = 0.4 + ((i * 37) % 10) * 0.012;
        const w = 0.2;
        const mod = MODULES[i];
        return (
          <Box
            key={i}
            p={[-0.27 + col * 0.27, shelfY[row] + 0.03 + h / 2, 0.04]}
            s={[w, h, 0.32]}
            c={mod?.spineColor || '#D97706'}
            r={i === 4 ? [0, 0, 0.12] : undefined}
          />
        );
      })}
      <Box p={[0, 1.7, 0.04]} s={[0.5, 0.012, 0.3]} c="#FFF6E0" />
    </group>
  );
}

function Wardrobe({ p, s }) {
  return (
    <group>
      <Box p={[0, 0.95, 0]} s={[0.92, 1.8, 0.56]} c={p} />
      <Box p={[0, 1.86, 0]} s={[1.0, 0.1, 0.62]} c={s} />
      <Box p={[-0.225, 0.92, 0.29]} s={[0.42, 1.6, 0.04]} c={s} />
      <Box p={[0.225, 0.92, 0.29]} s={[0.42, 1.6, 0.04]} c={s} />
      <Ball p={[-0.06, 0.92, 0.33]} r={0.04} c="#F5C542" />
      <Ball p={[0.06, 0.92, 0.33]} r={0.04} c="#F5C542" />
      <Box p={[-0.38, 0.05, 0.22]} s={[0.1, 0.1, 0.1]} c={s} />
      <Box p={[0.38, 0.05, 0.22]} s={[0.1, 0.1, 0.1]} c={s} />
    </group>
  );
}

function Vanity({ p, s }) {
  return (
    <group>
      <Box p={[0, 0.62, 0]} s={[0.92, 0.08, 0.5]} c={p} />
      {[-0.4, 0.4].map((x) => (
        <Box key={x} p={[x, 0.29, 0]} s={[0.08, 0.58, 0.44]} c={s} />
      ))}
      <Box p={[0, 0.4, 0]} s={[0.72, 0.18, 0.42]} c={s} />
      <group position={[0, 1.38, -0.15]} scale={[0.78, 1.15, 1]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.4, 0.06, 20]} />
          <M c="#F5C542" />
        </mesh>
        <mesh position={[0, 0, 0.032]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.33, 0.33, 0.02, 20]} />
          <M c="#D9F1FF" emissive="#8FD0F5" emissiveIntensity={0.35} metalness={0.4} roughness={0.15} />
        </mesh>
      </group>
      <Cyl p={[0, 0.9, -0.2]} rt={0.04} h={0.5} c={s} />
      <Cyl p={[0, 0.25, 0.5]} rt={0.2} h={0.08} c="#E7A6B8" />
      <Cyl p={[0, 0.12, 0.5]} rt={0.04} h={0.24} c={s} />
      <Ball p={[-0.3, 0.72, 0.05]} r={0.07} c="#F4A9C0" />
      <Cyl p={[0.28, 0.76, 0]} rt={0.04} h={0.14} c="#9ED8F5" />
    </group>
  );
}

function Bed({ p, s }) {
  return (
    <group>
      <Box p={[0, 0.2, 0]} s={[0.94, 0.26, 1.0]} c="#8C5E3C" />
      <Box p={[0, 0.42, 0.02]} s={[0.86, 0.18, 0.92]} c="#FAF6EE" />
      <Box p={[0, 0.51, 0.19]} s={[0.91, 0.19, 0.61]} bevel={0.08} c={p} />
      <Box p={[0, 0.605, -0.04]} s={[0.91, 0.065, 0.14]} c="#FFF2D5" />
      {[-0.28, 0, 0.28].map((x) => (
        <group key={x} position={[x, 0.61, 0.22]}>
          {[-1, 1].map((side) => (
            <Ball key={side} p={[side * 0.047, 0, side * 0.04]} r={0.05} s={[0.7, 0.18, 1.6]}
              rotation={[0, -side * 0.65, 0]} c="#FFE5A4" />
          ))}
        </group>
      ))}
      <Box p={[0, 0.55, -0.455]} s={[0.98, 0.92, 0.09]} c={s} />
      <Box p={[0, 0.77, -0.4]} s={[0.82, 0.35, 0.08]} c={p} />
      {[-0.2, 0.2].map((x) => (
        <Box key={x} p={[x, 0.61, -0.25]} r={[-0.35, 0, 0]} s={[0.39, 0.18, 0.27]} bevel={0.08} c="#FFF9E9" />
      ))}
      <Box p={[-0.45, 0.07, 0.45]} s={[0.07, 0.14, 0.07]} c="#6B4428" />
      <Box p={[0.45, 0.07, 0.45]} s={[0.07, 0.14, 0.07]} c="#6B4428" />
    </group>
  );
}

function Rug({ p, s, plush }) {
  return (
    <group>
      <Cyl p={[0, 0.02, 0]} rt={0.47} h={0.04} c={p} seg={24} receiveShadow />
      <Cyl p={[0, 0.045, 0]} rt={0.34} h={0.03} c={s} seg={24} />
      {plush && <Cyl p={[0, 0.065, 0]} rt={0.2} h={0.03} c={p} seg={20} />}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Indoor furniture                                                           */
/* -------------------------------------------------------------------------- */

function Desk({ p, s }) {
  return (
    <group>
      <Box p={[0, 0.72, 0]} s={[0.94, 0.07, 0.6]} c={p} />
      {[-0.42, 0.42].map((x) => (
        <Box key={x} p={[x, 0.36, 0]} s={[0.07, 0.72, 0.5]} c={s} />
      ))}
      <Box p={[0.25, 0.5, 0.0]} s={[0.36, 0.3, 0.5]} c={s} />
      <Box p={[0.25, 0.5, 0.27]} s={[0.18, 0.036, 0.04]} c="#FFDE8E" />
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.214, 1.04, -0.16]} rotation={[0, -side * 0.18, 0]}>
          <Box p={[0, -0.18, 0]} s={[0.06, 0.21, 0.07]} c="#465063" />
          <Box s={[0.42, 0.29, 0.06]} c="#243145" />
          <Box p={[0, 0, 0.035]} s={[0.37, 0.23, 0.014]} c="#214557" />
          {side < 0 ? [-0.11, 0, 0.11].map((x, i) => (
            <Box key={x} p={[x, -0.05 + i * 0.026, 0.047]} s={[0.07, 0.07 + i * 0.052, 0.012]} c={s} emissive={s} />
          )) : (
            <group position={[0, 0, 0.048]}>
              <Box p={[-0.08, 0.04, 0]} s={[0.17, 0.03, 0.01]} c="#FFBB60" />
              <Box s={[0.03, 0.11, 0.01]} c="#FFBB60" />
              <Box p={[0.08, -0.04, 0]} s={[0.17, 0.03, 0.01]} c="#FFBB60" />
            </group>
          )}
        </group>
      ))}
      <Box p={[-0.11, 0.78, 0.14]} s={[0.4, 0.036, 0.14]} c="#E8E2D5" />
      <Cyl p={[0.32, 0.84, 0.12]} rt={0.078} h={0.17} c="#F1E7D2" />
      {[-1, 0, 1].map((i) => (
        <Cyl key={i} p={[0.32 + i * 0.034, 0.95, 0.12]} r={[0, 0, -i * 0.2]} rt={0.014} h={0.2} c={i ? '#E97848' : s} />
      ))}
    </group>
  );
}

function ReadingChair({ p, s }) {
  return (
    <group>
      {[-0.31, 0.31].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {[-0.24, 0.24].map((z) => <Cyl key={z} p={[0, 0.1, z]} rt={0.06} rb={0.04} h={0.2} c="#76462F" />)}
          <Box p={[0, 0.48, 0]} s={[0.21, 0.43, 0.74]} bevel={0.1} c={p} />
        </group>
      ))}
      <Box p={[0, 0.27, 0]} s={[0.8, 0.23, 0.74]} bevel={0.1} c={p} />
      <Box p={[0, 0.7, -0.26]} s={[0.8, 0.85, 0.29]} bevel={0.14} r={[-0.14, 0, 0]} c={p} />
      <Box p={[0, 0.42, 0.09]} s={[0.5, 0.17, 0.56]} bevel={0.08} c={p} />
      {[-0.16, 0, 0.16].map((x) => <Ball key={x} p={[x, 0.93, -0.146]} r={0.026} c="#FFE5AF" />)}
      <Box p={[0.06, 0.66, 0.04]} r={[-0.34, -0.23, 0.15]} s={[0.38, 0.36, 0.18]} bevel={0.08} c={s} />
      <Ball p={[0.07, 0.66, 0.13]} r={0.03} c="#FFF1CB" />
    </group>
  );
}

function Turntable({ p, s }) {
  return (
    <group>
      {[-0.35, 0.35].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {[-0.19, 0.19].map((z) => <Cyl key={z} p={[0, 0.09, z]} rt={0.05} rb={0.03} h={0.18} c={p} />)}
          <Box p={[0, 0.39, 0]} s={[0.09, 0.42, 0.51]} c={p} />
        </group>
      ))}
      <Box p={[0, 0.38, -0.23]} s={[0.7, 0.36, 0.04]} c="#382633" />
      <Box p={[0, 0.19, 0]} s={[0.8, 0.08, 0.51]} c={p} />
      {['#F8DA89', s, '#CC6745', '#FFF4CD', '#527C84'].map((color, i) => (
        <Box key={i} p={[-0.26 + i * 0.056, 0.386, 0.04]} s={[0.05, 0.31, 0.37]} c={color} />
      ))}
      <Box p={[0.16, 0.39, 0.04]} s={[0.29, 0.32, 0.4]} c="#392F30" />
      <Cyl p={[0.16, 0.39, 0.25]} rt={0.107} h={0.025} r={[Math.PI / 2, 0, 0]} c="#B58963" />
      <Ball p={[0.16, 0.39, 0.26]} r={0.052} c="#342B30" />
      <Box p={[0, 0.61, 0]} s={[0.86, 0.12, 0.56]} c={s} />
      <Spin position={[-0.09, 0.69, 0]} speed={-2.4}>
        <Cyl rt={0.245} h={0.04} c="#202336" seg={32} />
        <Cyl p={[0, 0.025, 0]} rt={0.09} h={0.012} c="#FFBE59" />
        <Ball p={[0.05, 0.032, 0]} r={0.018} c="#FFF7D6" />
      </Spin>
      <Cyl p={[0.28, 0.71, -0.15]} rt={0.05} h={0.08} c="#3F4349" />
      <Box p={[0.2, 0.76, 0]} s={[0.025, 0.03, 0.36]} r={[0, -0.5, 0]} c="#FFF3D4" />
      <Box p={[0.12, 0.74, 0.15]} s={[0.06, 0.06, 0.07]} c="#363544" />
    </group>
  );
}

function Chair({ p, s }) {
  return (
    <group>
      <Cyl p={[0, 0.42, 0]} rt={0.25} h={0.1} c={p} />
      <Box p={[0, 0.75, -0.22]} s={[0.46, 0.5, 0.07]} c={p} />
      <Cyl p={[0, 0.22, 0]} rt={0.04} h={0.4} c={s} />
      <Cyl p={[0, 0.04, 0]} rt={0.26} rb={0.26} h={0.06} c={s} seg={5} />
    </group>
  );
}

function Plant({ p, s, big = true }) {
  return (
    <group>
      <Cyl p={[0, 0.17, 0]} rt={0.24} rb={0.17} h={0.34} c={s || '#C86D51'} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <Ball
            key={i}
            p={[Math.cos(a) * 0.2, 0.62 + (i % 2) * 0.15, Math.sin(a) * 0.2]}
            r={0.17}
            s={[1, 1.3, 0.5]}
            c={i % 2 ? '#4E9A5B' : '#6DB574'}
            rotation={[0.5, -a, 0]}
          />
          );
      })}
      {big && <Ball p={[0, 0.8, 0]} r={0.2} c="#5FAE69" />}
    </group>
  );
}

function FloorLamp({ p, s }) {
  const { night } = useSky();
  return (
    <group>
      <Cyl p={[0, 0.03, 0]} rt={0.2} h={0.06} c={s} />
      <Cyl p={[0, 0.8, 0]} rt={0.025} h={1.5} c={s} />
      <Cyl p={[0, 1.6, 0]} rt={0.16} rb={0.28} h={0.3} c={p} emissive={p} />
      <pointLight position={[0, 1.55, 0]} intensity={0.4 + night * 1.1} distance={4 + night * 2} color="#FFD89A" />
    </group>
  );
}

function TeaTable({ p, s }) {
  return (
    <group>
      <Cyl p={[0, 0.5, 0]} rt={0.38} h={0.06} c={p} seg={16} />
      <Cyl p={[0, 0.25, 0]} rt={0.05} h={0.5} c={s} />
      <Cyl p={[0, 0.04, 0]} rt={0.24} h={0.08} c={s} />
      <Cyl p={[0.14, 0.54, 0]} rt={0.12} h={0.02} c="#FAF6EE" />
      <Cyl p={[0.14, 0.61, 0]} rt={0.078} rb={0.05} h={0.12} c="#FAF6EE" />
      <Cyl p={[0.14, 0.671, 0]} rt={0.062} h={0.004} c="#76402B" />
      <mesh position={[0.225, 0.62, 0]}>
        <torusGeometry args={[0.038, 0.012, 6, 12]} />
        <M c="#FAF6EE" />
      </mesh>
      <group position={[-0.14, 0.55, 0.04]} rotation={[0, -0.32, 0]}>
        <Box s={[0.21, 0.04, 0.28]} c="#FFF2CD" />
        <Box p={[0, 0.025, 0]} s={[0.23, 0.015, 0.29]} c="#317E78" />
        <Box p={[0.05, 0.036, 0]} s={[0.025, 0.008, 0.3]} c="#F7BE57" />
      </group>
    </group>
  );
}

function AcSplit({ p, s }) {
  return (
    <group position={[0, 1.65, -0.3]}>
      <Box s={[0.9, 0.28, 0.2]} c={p || '#F4F6F8'} />
      <Box p={[0, -0.1, 0.1]} s={[0.84, 0.05, 0.04]} c={s || '#CBD5E1'} />
      <Ball p={[0.35, 0.06, 0.1]} r={0.025} c="#5EE08A" emissive="#5EE08A" />
    </group>
  );
}

function Poster({ p, s }) {
  return (
    <group position={[0, 1.4, -0.46]}>
      <Box s={[0.7, 0.9, 0.04]} c={p} />
      <Box p={[0, 0, 0.025]} s={[0.58, 0.78, 0.02]} c="#F6F3E6" />
      <Ball p={[0, 0.1, 0.035]} r={0.17} s={[1, 1, 0.15]} c={s} />
      {[-0.17, -0.23, -0.29].map((y, i) => (
        <Box key={y} p={[0, y, 0.037]} s={[0.38 - i * 0.08, 0.025, 0.01]} c={i ? '#B9C9BE' : s} shadow={false} />
      ))}
    </group>
  );
}

/* One display model per mastery trophy, matching the item each module promises. */
function Spin({ speed = 1, axis = 'y', bob = 0, position = [0, 0, 0], children }) {
  const ref = useRef();
  useFrame(({ clock }, dt) => {
    if (!ref.current) return;
    ref.current.rotation[axis] += dt * speed;
    if (bob) ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 2) * bob;
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

function Plinth({ c = '#6B4428' }) {
  return (
    <>
      <Box p={[0, 0.12, 0]} s={[0.78, 0.24, 0.7]} c={c} />
      <Box p={[0, 0.12, 0.352]} s={[0.3, 0.1, 0.02]} c="#F5C542" />
    </>
  );
}

const TROPHY_MODELS = {
  // Transformer and neon lamp
  trophy_item_e225: ({ p, s }) => (
    <>
      <Plinth />
      <Box p={[0, 0.46, 0]} s={[0.46, 0.42, 0.36]} c={s} />
      {[-0.29, 0.29].flatMap((x) =>
        [-0.12, 0, 0.12].map((z) => <Box key={`${x}${z}`} p={[x, 0.46, z]} s={[0.09, 0.34, 0.06]} c="#64748B" />)
      )}
      {[-0.14, 0, 0.14].map((x) => (
        <group key={x} position={[x, 0.67, 0]}>
          {[0.04, 0.1, 0.16].map((y) => <Cyl key={y} p={[0, y, 0]} rt={0.05} h={0.035} c="#B4532A" />)}
          <Ball p={[0, 0.23, 0]} r={0.045} c={p} emissive={p} />
        </group>
      ))}
      <Box p={[0, 0.47, 0.19]} s={[0.07, 0.2, 0.03]} c={p} emissive={p} r={[0, 0, 0.45]} />
    </>
  ),
  // Smart control panel
  trophy_item_e226: ({ p, s }) => (
    <>
      <Plinth />
      <Cyl p={[0, 0.42, -0.05]} rt={0.05} h={0.4} c="#94A3B8" />
      <Box p={[0, 0.92, 0]} s={[0.78, 0.6, 0.09]} c="#F4F6F8" />
      <Box p={[0, 0.94, 0.045]} s={[0.68, 0.46, 0.03]} c={s} />
      {[0.12, 0.22, 0.17, 0.29].map((h, i) => (
        <Box key={i} p={[-0.25 + i * 0.1, 0.76 + h / 2, 0.065]} s={[0.06, h, 0.012]} c={p} emissive={p} shadow={false} />
      ))}
      <mesh position={[0.2, 0.98, 0.066]}>
        <torusGeometry args={[0.085, 0.02, 8, 20]} />
        <M c="#FFD166" emissive="#FFD166" emissiveIntensity={0.7} />
      </mesh>
    </>
  ),
  // Holographic digital twin table
  trophy_item_e227: ({ p, s }) => (
    <>
      <Cyl p={[0, 0.26, 0]} rt={0.16} rb={0.28} h={0.52} c="#334155" seg={16} />
      <Cyl p={[0, 0.56, 0]} rt={0.44} h={0.1} c="#475569" seg={24} />
      <Cyl p={[0, 0.615, 0]} rt={0.37} h={0.02} c={p} emissive={p} seg={24} />
      <Spin speed={0.7} position={[0, 0.68, 0]} bob={0.02}>
        {[[-0.1, 0.5, -0.02, 0.17], [0.1, 0.34, 0.07, 0.15], [0.08, 0.22, -0.13, 0.12]].map(([x, h, z, w], i) => (
          <mesh key={i} position={[x, h / 2, z]}>
            <boxGeometry args={[w, h, w]} />
            <meshStandardMaterial color={s} emissive={s} emissiveIntensity={0.6} transparent opacity={0.55} />
          </mesh>
        ))}
      </Spin>
    </>
  ),
  // Drafting table and blueprint roll
  trophy_item_e229: ({ p, s }) => (
    <>
      {[-0.34, 0.34].map((x) => (
        <group key={x}>
          <Box p={[x, 0.36, 0.08]} s={[0.06, 0.74, 0.06]} c={s} r={[0.28, 0, 0]} />
          <Box p={[x, 0.36, -0.08]} s={[0.06, 0.74, 0.06]} c={s} r={[-0.28, 0, 0]} />
        </group>
      ))}
      <group position={[0, 0.8, 0]} rotation={[0.45, 0, 0]}>
        <Box s={[0.92, 0.06, 0.66]} c={s} />
        <Box p={[0, 0.036, 0]} s={[0.76, 0.012, 0.52]} c={p} />
        {[[0, -0.12, 0.5, 0.014], [0, 0.12, 0.5, 0.014], [-0.25, 0, 0.014, 0.24], [0.25, 0, 0.014, 0.24], [0.04, 0, 0.014, 0.24]].map(([x, z, w, d], i) => (
          <Box key={i} p={[x, 0.044, z]} s={[w, 0.008, d]} c="#FFFFFF" shadow={false} />
        ))}
        <Cyl p={[0, 0.07, -0.29]} rt={0.045} h={0.7} c="#E8F0FF" r={[0, 0, Math.PI / 2]} />
      </group>
    </>
  ),
  // Smart blind and sensor
  trophy_item_e301: ({ p, s }) => (
    <>
      <Plinth />
      <Box p={[0, 0.82, 0]} s={[0.8, 1.1, 0.08]} c="#8C5E3C" />
      <Box p={[0, 0.82, 0.02]} s={[0.66, 0.96, 0.06]} c="#BFE6FF" emissive="#8CCBF5" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Box key={i} p={[0, 1.24 - i * 0.1, 0.075]} s={[0.68, 0.07, 0.02]} c={s} r={[0.5, 0, 0]} />
      ))}
      <Box p={[0, 1.33, 0.07]} s={[0.76, 0.09, 0.1]} c={p} />
      <Ball p={[0.27, 0.36, 0.1]} r={0.06} c="#FFFFFF" />
      <Ball p={[0.27, 0.36, 0.16]} r={0.02} c="#5EE08A" emissive="#5EE08A" />
    </>
  ),
  // Solar and wind unit
  trophy_item_e315: ({ p, s }) => (
    <>
      <Box p={[0, 0.06, 0]} s={[0.9, 0.12, 0.8]} c={p} />
      <group position={[-0.15, 0.36, 0.1]} rotation={[0.55, 0, 0]}>
        <Box s={[0.52, 0.04, 0.46]} c="#E2E8F0" />
        {[0, 1, 2, 3].map((i) => (
          <Box key={i} p={[-0.12 + (i % 2) * 0.24, 0.026, i < 2 ? -0.1 : 0.1]} s={[0.21, 0.012, 0.17]} c="#23417A" />
        ))}
      </group>
      <Cyl p={[-0.15, 0.2, 0.1]} rt={0.035} h={0.3} c={s} />
      <Cyl p={[0.28, 0.72, -0.2]} rt={0.025} rb={0.05} h={1.25} c="#F4F6F8" />
      <Spin speed={3} axis="z" position={[0.28, 1.34, -0.13]}>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
            <Box p={[0, 0.2, 0]} s={[0.06, 0.38, 0.02]} c="#FFFFFF" />
          </group>
        ))}
        <Ball r={0.05} c={p} />
      </Spin>
    </>
  ),
  // Chiller and diffuser
  trophy_item_e382: ({ p, s }) => (
    <>
      <Plinth />
      {[0.38, 0.62].map((y, i) => (
        <group key={y}>
          <Cyl p={[0, y, 0]} rt={0.12} h={0.66} c={i ? p : '#F87171'} r={[0, 0, Math.PI / 2]} seg={18} />
          {[-0.33, 0.33].map((x) => (
            <Cyl key={x} p={[x, y, 0]} rt={0.14} h={0.05} c={s} r={[0, 0, Math.PI / 2]} seg={18} />
          ))}
        </group>
      ))}
      <Cyl p={[0, 0.84, 0]} rt={0.05} h={0.22} c="#94A3B8" />
      <Box p={[0, 1.0, 0]} s={[0.62, 0.06, 0.62]} c="#FFFFFF" />
      {[0.44, 0.28, 0.12].map((w, i) => (
        <Box key={w} p={[0, 1.04 + i * 0.015, 0]} s={[w, 0.03, w]} c={i % 2 ? '#FFFFFF' : s} />
      ))}
    </>
  ),
  // Living green wall
  trophy_item_e384: ({ p, s }) => (
    <>
      <Box p={[0, 0.14, 0]} s={[0.92, 0.28, 0.42]} c={s} />
      <Box p={[0, 0.8, -0.1]} s={[0.86, 1.1, 0.12]} c={s} />
      {Array.from({ length: 20 }).map((_, i) => (
        <Ball
          key={i}
          p={[-0.31 + (i % 4) * 0.205, 0.38 + Math.floor(i / 4) * 0.21, 0.0 + (i % 3) * 0.02]}
          r={0.125}
          s={[1, 0.9, 0.7]}
          c={[p, '#4E9A5B', '#86CE7A'][i % 3]}
        />
      ))}
      {[[-0.2, 0.6], [0.22, 0.95], [-0.05, 1.18], [0.26, 0.48]].map(([x, y], i) => (
        <Ball key={i} p={[x, y, 0.12]} r={0.05} c={['#F9A8C9', '#FFD166'][i % 2]} />
      ))}
    </>
  ),
  // BIM structural frame
  trophy_item_e388: ({ p, s }) => (
    <>
      <Plinth c={s} />
      <Spin speed={0.4} position={[0, 0.28, 0]}>
        {[-0.22, 0.22].flatMap((x) =>
          [-0.22, 0.22].map((z) => <Box key={`${x}${z}`} p={[x, 0.45, z]} s={[0.05, 0.9, 0.05]} c={p} />)
        )}
        {[0.02, 0.32, 0.62, 0.9].map((y, i) => (
          <Box key={y} p={[0, y, 0]} s={[0.54, 0.035, 0.54]} c={i % 2 ? '#FFFFFF' : '#C4B5FD'} />
        ))}
        <Cyl p={[0, 0.45, 0]} rt={0.05} h={0.86} c="#38BDF8" />
      </Spin>
    </>
  ),
  // Grand master statue
  trophy_item_platinum: ({ p, s }) => (
    <>
      <Cyl p={[0, 0.12, 0]} rt={0.44} rb={0.48} h={0.24} c="#64748B" seg={24} />
      <Cyl p={[0, 0.32, 0]} rt={0.32} rb={0.36} h={0.18} c={s} seg={24} />
      {[[-0.12, 0.7, 0.16], [0.12, 0.95, 0.17], [0, 0.55, 0.2]].map(([x, h, w], i) => (
        <Box key={i} p={[x, 0.4 + h / 2, i === 2 ? 0.12 : -0.05]} s={[w, h, w]} c={p} />
      ))}
      <Spin speed={1.2} position={[0, 1.65, 0]} bob={0.04}>
        <mesh castShadow>
          <octahedronGeometry args={[0.17, 0]} />
          <M c={s} emissive={s} emissiveIntensity={0.6} />
        </mesh>
      </Spin>
    </>
  ),
};

function TrophyItem({ id, p, s }) {
  const Model = TROPHY_MODELS[id];
  return <group>{Model ? <Model p={p} s={s} /> : <Plinth />}</group>;
}

function Planter({ p, s }) {
  return (
    <group>
      <Cyl p={[0, 0.2, 0]} rt={0.3} rb={0.22} h={0.4} c={s || '#C86D51'} />
      <Ball p={[0, 0.5, 0]} r={0.32} c="#6DB574" />
      {['#F4A9C0', '#FDE68A', '#A5B4FC', '#FCA5A5'].map((c, i) => (
        <Ball key={c} p={[Math.cos(i * 1.6) * 0.22, 0.62 + (i % 2) * 0.08, Math.sin(i * 1.6) * 0.22]} r={0.08} c={c} />
      ))}
      <Ball p={[0, 0.76, 0]} r={0.1} c={p || '#F4A9C0'} emissive={p || '#F4A9C0'} />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Garden items                                                               */
/* -------------------------------------------------------------------------- */

function StonePath({ p, s }) {
  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.07, 0.035, side * 0.22]} rotation={[0, side * 0.13, 0]}>
          <Cyl rt={0.35} rb={0.39} h={0.065} scale={[1, 1, 0.52]} c={side > 0 ? p : s} seg={8} />
        </group>
      ))}
    </group>
  );
}

function WoodDeck({ p, s }) {
  return (
    <group>
      {[0, 1, 2, 3].map((i) => (
        <Box key={i} p={[0, 0.05, -0.375 + i * 0.25]} s={[0.97, 0.1, 0.22]} c={i % 2 ? p : s} />
      ))}
    </group>
  );
}

function Tree({ p, s, scale = 1, kind = 0, trunk = '#8C5E3C' }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 1.1 + ref.current.id;
    ref.current.rotation.z = Math.sin(t) * 0.018;
    ref.current.rotation.x = Math.cos(t * 0.8) * 0.014;
  });
  return (
    <group ref={ref} scale={scale}>
      <Cyl p={[0, 0.4, 0]} rt={0.1} rb={0.15} h={0.8} c={trunk} />
      {kind === 0 && (
        <>
          <mesh position={[0, 1.15, 0]} castShadow>
            <icosahedronGeometry args={[0.55, 1]} />
            <M c={p} />
          </mesh>
          <mesh position={[0.25, 1.0, 0.15]} castShadow>
            <icosahedronGeometry args={[0.38, 1]} />
            <M c={s} />
          </mesh>
        </>
      )}
      {kind === 1 && (
        <>
          <Cone p={[0, 1.0, 0]} r={0.6} h={0.9} c={p} seg={7} />
          <Cone p={[0, 1.5, 0]} r={0.45} h={0.8} c={s} seg={7} />
          <Cone p={[0, 1.95, 0]} r={0.28} h={0.6} c={p} seg={7} />
        </>
      )}
    </group>
  );
}

function Frangipani({ p, s }) {
  return (
    <group>
      <Tree p={p} s={p} scale={0.85} />
      {/* Blossoms all over the crown */}
      {Array.from({ length: 13 }, (_, i) => {
        const y = 1 - ((i + 0.5) / 13) * 1.5;
        const r = Math.sqrt(1 - y * y);
        const a = i * 2.4;
        return <Ball key={i} p={[Math.cos(a) * r * 0.46, 0.97 + y * 0.47, Math.sin(a) * r * 0.46]} r={0.075} s={[1, 0.8, 1]} c={s} />;
      })}
    </group>
  );
}

function Flowerbed({ p, s }) {
  return (
    <group>
      <Box p={[0, 0.1, 0]} s={[0.9, 0.2, 0.7]} c="#7A5338" />
      <Box p={[0, 0.2, 0]} s={[0.78, 0.03, 0.58]} c="#4B3425" />
      {Array.from({ length: 9 }).map((_, i) => {
        const x = -0.3 + (i % 3) * 0.3;
        const z = -0.2 + Math.floor(i / 3) * 0.2;
        return (
          <group key={i} position={[x, 0.22, z]}>
            <Cyl p={[0, 0.1, 0]} rt={0.012} h={0.2} c="#4E9A5B" />
            <Ball p={[0, 0.22, 0]} r={0.075} c={i % 2 ? p : '#FFF1C9'} />
          </group>
        );
      })}
    </group>
  );
}

function Bioswale({ p, s }) {
  return (
    <group>
      <Box p={[0, 0.05, 0]} s={[0.92, 0.1, 0.92]} c="#8A7A68" />
      <Box p={[0, 0.1, 0]} s={[0.78, 0.04, 0.78]} c={p || '#5E8C61'} />
      {[[-0.2, -0.2], [0.2, 0.15], [0, 0.0], [-0.22, 0.22]].map(([x, z], i) => (
        <Cone key={i} p={[x, 0.28, z]} r={0.1} h={0.32} c={s || '#7BC47F'} seg={5} />
      ))}
    </group>
  );
}

function Bamboo({ p, s }) {
  return (
    <group>
      {[[-0.2, 0.1, 1.5], [0.15, -0.1, 1.9], [0.25, 0.2, 1.3]].map(([x, z, h], i) => (
        <group key={i}>
          <Cyl p={[x, h / 2, z]} rt={0.045} h={h} c={p} seg={6} />
          {[0.3, 0.7].map((f) => (
            <Cyl key={f} p={[x, h * f, z]} rt={0.055} h={0.03} c={s} seg={6} />
          ))}
          <Ball p={[x, h, z]} r={0.18} s={[1, 0.7, 1]} c="#6DB574" />
        </group>
      ))}
    </group>
  );
}

function Pond({ p, s }) {
  return (
    <group>
      <Cyl p={[0, 0.04, 0]} rt={0.5} h={0.08} c="#9A8F80" seg={14} />
      <Cyl p={[0, 0.085, 0]} rt={0.4} h={0.03} c={p} seg={14} metalness={0.2} roughness={0.2} />
      {Array.from({ length: 10 }, (_, i) => (
        <group key={i} rotation={[0, i * Math.PI / 5, 0]}>
          <Ball p={[0, 0.087, 0.43]} r={0.072} s={[1.6, 0.85, 0.88]} c={i % 2 ? '#BAA88F' : '#887D74'} seg={8} />
        </group>
      ))}
      <Cyl p={[-0.19, 0.11, 0.11]} rt={0.085} h={0.01} c="#91C94E" seg={9} />
      <group position={[0.12, 0.11, -0.12]}>
        <Cyl rt={0.15} h={0.01} c="#418E62" />
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i} rotation={[0, i * Math.PI * 0.4, 0]}>
            <Ball p={[0, 0.06, 0.06]} r={0.05} s={[0.8, 0.65, 1.45]} rotation={[-0.55, 0, 0]} c={s} />
          </group>
        ))}
        <Ball p={[0, 0.085, 0]} r={0.042} c="#FFCD54" />
      </group>
    </group>
  );
}

function FenceItem({ p, s }) {
  return (
    <group>
      {[-0.4, -0.2, 0, 0.2, 0.4].map((x) => (
        <Box key={x} p={[x, 0.3, 0]} s={[0.1, 0.6, 0.05]} c={p} />
      ))}
      <Box p={[0, 0.2, -0.04]} s={[1, 0.06, 0.04]} c={s} />
      <Box p={[0, 0.45, -0.04]} s={[1, 0.06, 0.04]} c={s} />
    </group>
  );
}

function Bench({ p, s }) {
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <group key={i}>
          <Box p={[0, 0.38, i * 0.135 - 0.1]} s={[0.94, 0.06, 0.12]} c={p} />
          <Box p={[0, 0.5 + i * 0.125, -0.17 - i * 0.017]} r={[-0.14, 0, 0]} s={[0.94, 0.105, 0.055]} c={p} />
        </group>
      ))}
      {[-0.38, 0.38].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Box p={[0, 0.4, -0.224]} s={[0.055, 0.8, 0.055]} r={[-0.1, 0, 0]} c={s} />
          <Box p={[0, 0.29, 0.16]} s={[0.055, 0.58, 0.055]} c={s} />
          <Box p={[0, 0.57, 0.02]} s={[0.07, 0.06, 0.39]} c={s} />
        </group>
      ))}
    </group>
  );
}

function Telescope({ p, s }) {
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <group key={i} rotation={[0, i * Math.PI * 2 / 3, 0]}>
          <Cyl p={[0, 0.42, 0.18]} r={[-0.4, 0, 0]} rt={0.043} rb={0.026} h={0.9} c="#995A37" />
          <Ball p={[0, 0.04, 0.34]} r={0.045} c={p} />
        </group>
      ))}
      <Cyl p={[0, 0.87, 0]} rt={0.09} h={0.2} c={s} />
      <group position={[0, 1.04, 0]} rotation={[0, -0.48, -0.95]}>
        <Cyl rt={0.14} rb={0.1} h={0.62} c={p} />
        <Cyl p={[0, -0.36, 0]} rt={0.075} h={0.2} c={s} />
        <Cyl p={[0, -0.46, 0]} rt={0.085} h={0.06} c={p} />
        <Cyl p={[0, 0.31, 0]} rt={0.17} h={0.1} c={s} />
        <Cyl p={[0, 0.365, 0]} rt={0.134} h={0.015} c="#162E51" />
        <Ball p={[0.04, 0.37, 0.04]} r={0.035} s={[1, 0.2, 1]} c="#A8EFFD" />
      </group>
    </group>
  );
}

function Watermill({ p, s }) {
  const { night } = useSky();
  return (
    <group>
      <Box p={[0, 0.07, 0]} s={[0.96, 0.14, 0.86]} c="#628D73" />
      <Box p={[0.2, 0.144, 0]} s={[0.49, 0.02, 0.8]} c="#67C7D5" />
      <Box p={[-0.15, 0.44, -0.13]} s={[0.56, 0.62, 0.48]} c={s} />
      <Cone p={[-0.15, 0.92, -0.13]} r={0.48} h={0.4} seg={4} rot={[0, Math.PI / 4, 0]} c={p} />
      <Box p={[-0.31, 0.3, 0.12]} s={[0.14, 0.31, 0.04]} c="#70402B" />
      <Box p={[-0.22, 0.58, 0.12]} s={[0.2, 0.15, 0.04]} c="#FFC864" emissive={night > 0.4 ? '#FF9631' : undefined} />
      <Box p={[-0.22, 0.58, 0.15]} s={[0.025, 0.16, 0.02]} c="#79462D" />
      <Cyl p={[0.11, 0.43, 0.18]} rt={0.055} h={0.4} r={[Math.PI / 2, 0, 0]} c="#643D2A" />
      <Spin position={[0.11, 0.43, 0.27]} axis="z" speed={0.56}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} rotation={[0, 0, i * Math.PI / 4]}>
            <Box s={[0.052, 0.56, 0.07]} c="#8D4C2C" />
            {[-0.27, 0.27].map((y) => <Box key={y} p={[0, y, 0]} s={[0.14, 0.045, 0.18]} c="#C88847" />)}
          </group>
        ))}
        <Ball p={[0, 0, 0.08]} r={0.066} c="#FFCD71" />
      </Spin>
    </group>
  );
}

function SolarLamp({ p, s }) {
  const { night } = useSky();
  return (
    <group>
      <Cyl p={[0, 0.06, 0]} rt={0.09} rb={0.15} h={0.12} c={s} />
      <Cyl p={[0, 0.4, 0]} rt={0.04} rb={0.06} h={0.7} c={s} />
      <Cyl p={[0, 0.72, 0]} rt={0.15} rb={0.09} h={0.08} c={s} />
      <Cyl p={[0, 0.88, 0]} rt={0.15} rb={0.1} h={0.25} seg={6} c={p} emissive={night > 0.3 ? p : undefined} />
      <Cyl p={[0, 1.055, 0]} rt={0.105} rb={0.22} h={0.12} seg={6} c={s} />
      <Box p={[0, 1.124, 0]} s={[0.15, 0.022, 0.15]} c="#315A91" />
      <pointLight position={[0, 0.85, 0]} intensity={0.2 + night * 3} distance={3 + night * 1.5} color="#FFE3A0" />
    </group>
  );
}

function RainBarrel({ p, s }) {
  return (
    <group>
      <Cyl p={[0, 0.4, 0]} rt={0.32} rb={0.28} h={0.8} c={p} seg={14} />
      {[0.15, 0.65].map((y) => (
        <Cyl key={y} p={[0, y, 0]} rt={0.335} rb={0.335} h={0.05} c={s} seg={14} />
      ))}
      <Cyl p={[0, 0.82, 0]} rt={0.28} h={0.03} c="#6FB6E6" seg={14} />
    </group>
  );
}

function WindTurbine({ p, s }) {
  const blades = useRef();
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.z += dt * 2.2;
  });
  return (
    <group>
      <Cyl p={[0, 0.9, 0]} rt={0.04} rb={0.08} h={1.8} c={p || '#F4F6F8'} />
      <Box p={[0, 1.8, 0.04]} s={[0.1, 0.1, 0.22]} c={p || '#F4F6F8'} />
      <group ref={blades} position={[0, 1.8, 0.18]}>
        {[0, 1, 2].map((i) => (
          <Box key={i} p={[0, 0.3, 0]} s={[0.07, 0.6, 0.02]} c={s || '#9ED8F5'} r={[0, 0, (i * Math.PI * 2) / 3]} shadow />
        ))}
        <Ball p={[0, 0, 0.02]} r={0.06} c="#FAF6EE" />
      </group>
    </group>
  );
}

function Generic({ p, s }) {
  return (
    <group>
      <Box p={[0, 0.3, 0]} s={[0.6, 0.6, 0.6]} c={p} />
      <Box p={[0, 0.62, 0]} s={[0.4, 0.06, 0.4]} c={s} />
    </group>
  );
}

/* -------------------------------------------------------------------------- */

/* Plants ease up to their size for the current growth stage. */
const STAGE_SCALE = [0.42, 0.62, 0.82, 1];
function Growing({ growth, children }) {
  const ref = useRef();
  const want = STAGE_SCALE[Math.min(growth, GROWTH_MAX)];
  useFrame((_, dt) => {
    const g = ref.current;
    if (g) g.scale.setScalar(g.scale.x + (want - g.scale.x) * (1 - Math.exp(-5 * dt)));
  });
  return (
    <group ref={ref} scale={STAGE_SCALE[0]}>
      {children}
    </group>
  );
}

export default React.memo(ItemModel);

function ItemModel({ itemId, variantIndex = 0, growth }) {
  const model = <StaticModel itemId={itemId} variantIndex={variantIndex} />;
  return growth === undefined ? model : <Growing growth={growth}>{model}</Growing>;
}

function StaticModel({ itemId, variantIndex }) {
  const v = getItemVariant(itemId, variantIndex);
  const p = v.primary;
  const s = v.secondary;
  switch (itemId) {
    case 'station_bookshelf':
      return <Bookshelf p={p} s={s} />;
    case 'station_wardrobe':
      return <Wardrobe p={p} s={s} />;
    case 'station_vanity':
      return <Vanity p={p} s={s} />;
    case 'furn_starter_bed':
      return <Bed p={p} s={s} />;
    case 'furn_starter_rug':
      return <Rug p={p} s={s} />;
    case 'furn_plush_rug':
      return <Rug p={p} s={s} plush />;
    case 'furn_cad_desk':
      return <Desk p={p} s={s} />;
    case 'furn_drafting_chair':
      return <Chair p={p} s={s} />;
    case 'furn_monstera':
      return <Plant p={p} s={s} />;
    case 'furn_floor_lamp':
      return <FloorLamp p={p} s={s} />;
    case 'furn_tea_table':
      return <TeaTable p={p} s={s} />;
    case 'furn_reading_chair':
      return <ReadingChair p={p} s={s} />;
    case 'furn_turntable':
      return <Turntable p={p} s={s} />;
    case 'furn_ac_split':
      return <AcSplit p={p} s={s} />;
    case 'furn_green_poster':
      return <Poster p={p} s={s} />;
    case 'garden_stone_path':
      return <StonePath p={p} s={s} />;
    case 'garden_wood_deck':
      return <WoodDeck p={p} s={s} />;
    case 'garden_sapling':
      return <Tree p={p} s={p} trunk={s} scale={0.95} />;
    case 'garden_frangipani':
      return <Frangipani p={p} s={s} />;
    case 'garden_flowerbed':
      return <Flowerbed p={p} s={s} />;
    case 'garden_rain_bioswale':
      return <Bioswale p={p} s={s} />;
    case 'garden_bamboo':
      return <Bamboo p={p} s={s} />;
    case 'garden_pond':
      return <Pond p={p} s={s} />;
    case 'garden_fence':
      return <FenceItem p={p} s={s} />;
    case 'garden_bench':
      return <Bench p={p} s={s} />;
    case 'garden_telescope':
      return <Telescope p={p} s={s} />;
    case 'garden_watermill':
      return <Watermill p={p} s={s} />;
    case 'garden_solar_lamp':
      return <SolarLamp p={p} s={s} />;
    case 'garden_rain_barrel':
      return <RainBarrel p={p} s={s} />;
    case 'garden_wind_turbine':
      return <WindTurbine p={p} s={s} />;
    case 'special_mystery_planter':
      return <Planter p={p} s={s} />;
    default:
      if (itemId?.startsWith('trophy_item_')) return <TrophyItem id={itemId} p={p} s={s} />;
      return <Generic p={p} s={s} />;
  }
}

export { Tree, Plant };
