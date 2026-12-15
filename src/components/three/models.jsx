import React, { createContext, useContext, useLayoutEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { getItemVariant } from '../../data/catalog.js';
import { MODULES } from '../../data/modules/index.js';

/* -------------------------------------------------------------------------- */
/* Shared primitives                                                          */
/* -------------------------------------------------------------------------- */

// When a ghost context is present, every material turns translucent and tinted
// (green = valid placement, red = invalid) so models double as placement previews.
export const GhostCtx = createContext(null);

export function M({ c, ...rest }) {
  const ghost = useContext(GhostCtx);
  return (
    <meshStandardMaterial
      color={ghost ? (ghost.valid ? '#9BE8A0' : '#FF8A8A') : c}
      flatShading
      roughness={0.85}
      metalness={0}
      transparent={Boolean(ghost)}
      opacity={ghost ? 0.6 : 1}
      {...rest}
    />
  );
}

export function Box({ p = [0, 0, 0], s = [1, 1, 1], c = '#ccc', r, shadow = true, emissive, ...rest }) {
  return (
    <mesh position={p} rotation={r} castShadow={shadow} receiveShadow {...rest}>
      <boxGeometry args={s} />
      <M c={c} emissive={emissive} emissiveIntensity={emissive ? 0.8 : 0} />
    </mesh>
  );
}

export function Ball({ p = [0, 0, 0], r = 0.5, c = '#ccc', s, seg = 14, emissive, ...rest }) {
  return (
    <mesh position={p} scale={s} castShadow receiveShadow {...rest}>
      <sphereGeometry args={[r, seg, Math.max(8, seg - 4)]} />
      <M c={c} emissive={emissive} emissiveIntensity={emissive ? 0.9 : 0} />
    </mesh>
  );
}

export function Cyl({ p = [0, 0, 0], rt = 0.3, rb, h = 1, c = '#ccc', seg = 12, r, emissive, ...rest }) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow {...rest}>
      <cylinderGeometry args={[rt, rb ?? rt, h, seg]} />
      <M c={c} emissive={emissive} emissiveIntensity={emissive ? 0.8 : 0} />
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
      <capsuleGeometry args={[r, len, 4, 10]} />
      <M c={c} />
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
      <Box p={[0, 0.5, 0.2]} s={[0.88, 0.16, 0.58]} c={p} />
      <Box p={[0, 0.58, 0.2]} s={[0.9, 0.04, 0.12]} c={s} />
      <Box p={[0, 0.56, -0.34]} s={[0.56, 0.12, 0.22]} c="#FFFDF8" />
      <Box p={[0, 0.5, -0.5]} s={[0.98, 0.9, 0.08]} c="#8C5E3C" />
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
      <Box p={[-0.1, 0.9, -0.05]} s={[0.34, 0.2, 0.03]} c="#2D3340" r={[-0.15, 0, 0]} />
      <Box p={[-0.1, 0.78, 0.0]} s={[0.1, 0.06, 0.1]} c="#555" />
      <Box p={[-0.25, 0.77, 0.15]} s={[0.3, 0.02, 0.12]} c="#E8E2D5" />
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
  return (
    <group>
      <Cyl p={[0, 0.03, 0]} rt={0.2} h={0.06} c={s} />
      <Cyl p={[0, 0.8, 0]} rt={0.025} h={1.5} c={s} />
      <Cyl p={[0, 1.6, 0]} rt={0.16} rb={0.28} h={0.3} c={p} emissive={p} />
      <pointLight position={[0, 1.55, 0]} intensity={0.8} distance={4} color="#FFD89A" />
    </group>
  );
}

function TeaTable({ p, s }) {
  return (
    <group>
      <Cyl p={[0, 0.5, 0]} rt={0.38} h={0.06} c={p} seg={16} />
      <Cyl p={[0, 0.25, 0]} rt={0.05} h={0.5} c={s} />
      <Cyl p={[0, 0.04, 0]} rt={0.24} h={0.08} c={s} />
      <Cyl p={[0.1, 0.59, 0]} rt={0.06} rb={0.05} h={0.12} c="#FAF6EE" />
      <Cyl p={[-0.15, 0.55, 0.1]} rt={0.09} h={0.03} c="#F4A9C0" />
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
      <Box s={[0.7, 0.9, 0.04]} c="#8C5E3C" />
      <Box p={[0, 0, 0.025]} s={[0.6, 0.8, 0.02]} c={p || '#7BC47F'} />
      <Ball p={[0, 0.08, 0.04]} r={0.18} s={[1, 1, 0.2]} c={s || '#FAF6EE'} />
    </group>
  );
}

function TrophyItem({ p, s }) {
  return (
    <group>
      <Box p={[0, 0.06, 0]} s={[0.4, 0.12, 0.4]} c={s || '#6B4428'} />
      <Cyl p={[0, 0.2, 0]} rt={0.05} h={0.16} c="#F5C542" />
      <Cyl p={[0, 0.42, 0]} rt={0.2} rb={0.08} h={0.28} c={p || '#F5C542'} metalness={0.5} />
      <Ball p={[0, 0.62, 0]} r={0.07} c="#FFE27A" emissive="#FFD84D" />
    </group>
  );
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
      <Box p={[0, 0.03, 0]} s={[0.94, 0.06, 0.94]} c={p} />
      <Box p={[-0.2, 0.07, 0.15]} s={[0.4, 0.04, 0.36]} c={s} />
      <Box p={[0.22, 0.07, -0.2]} s={[0.36, 0.04, 0.3]} c={s} />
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
  return (
    <group scale={scale}>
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
      <Tree p="#79B66B" s="#5FA25A" scale={0.85} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Ball key={i} p={[Math.cos(i * 1.3) * 0.45, 1.05 + (i % 3) * 0.12, Math.sin(i * 1.3) * 0.45]} r={0.09} c={p || '#FAF6EE'} />
      ))}
      <Ball p={[0.1, 1.5, 0.05]} r={0.07} c={s || '#FDE68A'} />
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
            <Ball p={[0, 0.22, 0]} r={0.075} c={i % 2 ? p : s} />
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
      <Cyl p={[0.1, 0.11, 0.05]} rt={0.1} h={0.01} c="#5FAE69" seg={8} />
      <Ball p={[0.1, 0.13, 0.05]} r={0.05} c={s} />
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
      <Box p={[0, 0.38, 0.05]} s={[0.92, 0.06, 0.36]} c={p} />
      <Box p={[0, 0.65, -0.14]} s={[0.92, 0.3, 0.05]} c={p} />
      {[-0.38, 0.38].map((x) => (
        <Box key={x} p={[x, 0.19, 0.05]} s={[0.06, 0.38, 0.3]} c={s} />
      ))}
    </group>
  );
}

function SolarLamp({ p, s }) {
  return (
    <group>
      <Cyl p={[0, 0.5, 0]} rt={0.03} h={1.0} c="#4A4A55" />
      <Box p={[0, 1.04, 0]} s={[0.26, 0.03, 0.26]} c="#2B4C7E" r={[0.2, 0, 0]} />
      <Ball p={[0, 0.85, 0]} r={0.1} c={p || '#FFE9A8'} emissive={p || '#FFE9A8'} />
      <pointLight position={[0, 0.85, 0]} intensity={0.5} distance={3} color="#FFE3A0" />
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

export default function ItemModel({ itemId, variantIndex = 0 }) {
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
    case 'furn_ac_split':
      return <AcSplit p={p} s={s} />;
    case 'furn_green_poster':
      return <Poster p={p} s={s} />;
    case 'garden_stone_path':
      return <StonePath p={p} s={s} />;
    case 'garden_wood_deck':
      return <WoodDeck p={p} s={s} />;
    case 'garden_sapling':
      return <Tree p="#79B66B" s="#5FA25A" scale={0.6} />;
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
    case 'garden_solar_lamp':
      return <SolarLamp p={p} s={s} />;
    case 'garden_rain_barrel':
      return <RainBarrel p={p} s={s} />;
    case 'garden_wind_turbine':
      return <WindTurbine p={p} s={s} />;
    case 'special_mystery_planter':
      return <Planter p={p} s={s} />;
    default:
      if (itemId?.startsWith('trophy_item_')) return <TrophyItem p={p} s={s} />;
      return <Generic p={p} s={s} />;
  }
}

export { Tree, Plant };
