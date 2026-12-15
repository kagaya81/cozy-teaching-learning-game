import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../../state/useGameStore.js';
import CharacterModel from './character/CharacterModel.jsx';
import { poseRig, useRig } from './character/rig.js';
import { NoRay } from './models.jsx';

const WALK_SPEED = 3.75; // tiles per second
const FACING_ANGLE = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };

/* The student in the world: walks to its tile, turns, and idles. */
export default function Avatar3D({ avatar, zone, gridSize, walking, visualPos, remaining, greet = false }) {
  const root = useRef();
  const rig = useRig();
  const idle = useRef(1);
  const age = useRef(0);
  // The tile to walk to is read from the store on every frame. It never comes through React, which
  // can be late on a slow computer and would drop the character straight onto the next tile.
  const goal = () => {
    const pos = useGameStore.getState().avatarPos[zone];
    return { x: pos.x + 0.5 - gridSize / 2, z: pos.y + 0.5 - gridSize / 2, angle: FACING_ANGLE[pos.facing] ?? 0 };
  };
  const [start] = useState(goal);
  const yaw = useRef(start.angle);

  useFrame((_, dt) => {
    const g = root.current;
    if (!g) return;
    if (greet) age.current += dt;
    // Constant walking speed, so a held key or a long path reads as one smooth walk.
    const target = goal();
    const dx = target.x - g.position.x;
    const dz = target.z - g.position.z;
    const dist = Math.hypot(dx, dz);
    const step = Math.min(dist, WALK_SPEED * Math.max(1, dist / 1.6) * Math.min(dt, 0.1));
    if (dist > 1e-4) {
      g.position.x += (dx / dist) * step;
      g.position.z += (dz / dist) * step;
      idle.current = 0;
    } else {
      idle.current += dt;
    }
    visualPos.current.copy(g.position);
    remaining.current = dist - step;

    const turn = target.angle - yaw.current;
    yaw.current += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-11 * dt));
    g.rotation.y = yaw.current;

    poseRig(rig, dt, {
      moving: dist > 1e-3 || walking || idle.current < 0.08,
      travelled: step,
      waving: greet && age.current > 0.4 && age.current < 2.6,
      holding: Boolean(avatar?.equipped?.handheld),
    });
  });

  return (
    <NoRay>
      <group ref={root} position={[start.x, 0, start.z]} scale={1.12}>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.27, 24]} />
          <meshBasicMaterial color="#000" transparent opacity={0.16} />
        </mesh>
        <CharacterModel avatar={avatar} rig={rig} />
      </group>
    </NoRay>
  );
}
