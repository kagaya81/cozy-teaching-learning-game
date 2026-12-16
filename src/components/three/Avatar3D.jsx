import React, { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../../state/useGameStore.js';
import CharacterModel from './character/CharacterModel.jsx';
import { poseRig, useRig } from './character/rig.js';
import { NoRay } from './models.jsx';
import { Cyl, Ring } from './character/Parts.jsx';
import { Vector3 } from 'three';

const WALK_SPEED = 3.75; // tiles per second
const FACING_ANGLE = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };

const POUR_SECONDS = 1.55;

// The nozzle follows the hand. Droplets travel in world space so the stream
// still lands on the plant as the avatar turns and leans.
function WateringCan({ can, nozzle }) {
  return (
    <group ref={can} position={[0, -0.015, 0.04]}>
      <Ring r={0.104} t={0.016} p={[0, -0.075, 0]} rotation={[0, Math.PI / 2, 0]} c="#FFD074" />
      <Cyl rt={0.122} rb={0.137} h={0.19} p={[0, -0.17, 0]} c="#159D9D" />
      <Cyl rt={0.128} h={0.024} p={[0, -0.08, 0]} c="#FFCB66" />
      <Cyl rt={0.028} rb={0.052} h={0.275} p={[0, -0.145, 0.21]} rotation={[1.08, 0, 0]} c="#148884" />
      <group ref={nozzle} position={[0, -0.078, 0.34]} rotation={[1.08, 0, 0]}>
        <Cyl rt={0.07} rb={0.034} h={0.06} c="#FFCA66" />
      </group>
    </group>
  );
}

function WaterStream({ nozzle, plant, elapsed, gridSize }) {
  const drops = useRef();
  const [start] = useState(() => new Vector3());
  useFrame(() => {
    if (!nozzle.current || !drops.current) return;
    nozzle.current.getWorldPosition(start);
    const endX = plant.x + 0.5 - gridSize / 2;
    const endZ = plant.y + 0.5 - gridSize / 2;
    drops.current.children.forEach((drop, i) => {
      const t = (elapsed.current - 0.45 - i * 0.063) / 0.36;
      drop.visible = t >= 0 && t <= 1;
      if (drop.visible) drop.position.set(
        start.x + (endX - start.x + Math.sin(i * 4) * 0.11) * t,
        start.y + 0.09 * t - start.y * t * t,
        start.z + (endZ - start.z + Math.cos(i * 4) * 0.11) * t
      );
    });
  });
  return (
    <group ref={drops}>
      {Array.from({ length: 11 }, (_, i) => (
        <mesh key={i} scale={[1, 1.4, 1]}>
          <sphereGeometry args={[0.034, 7, 5]} />
          <meshBasicMaterial color={i % 2 ? '#87EBFF' : '#D2F9FF'} />
        </mesh>
      ))}
    </group>
  );
}

/* The student in the world: walks to its tile, turns, and idles. */
export default function Avatar3D({ avatar, zone, gridSize, walking, visualPos, remaining, greet = false }) {
  const root = useRef();
  const rig = useRig();
  const idle = useRef(1);
  const age = useRef(0);
  const can = useRef();
  const nozzle = useRef();
  const elapsed = useRef(0);
  const [plant, setPlant] = useState(null);
  const celebration = useRef(null);
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => useGameStore.subscribe((state, prev) => {
    if (reduced || state.visitState) return;
    if (zone === 'garden' && state.plantFx && state.plantFx !== prev.plantFx) {
      const target = state.placedItems.garden.find((item) => item.instanceId === state.plantFx.instanceId);
      elapsed.current = 0;
      setPlant(target || null);
    }
    if ((state.jobFlash && state.jobFlash !== prev.jobFlash) ||
        state.trophyToastQueue.length > prev.trophyToastQueue.length) {
      celebration.current = 0;
    }
  }), [zone, reduced]);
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

    const moving = dist > 1e-3 || walking || idle.current < 0.08;
    const { activeModal, isDecorating } = useGameStore.getState();
    const busy = moving || activeModal || isDecorating;
    let pour = 0;
    let facing = target.angle;
    if (plant) {
      elapsed.current += Math.min(dt, 0.1);
      const t = elapsed.current;
      // A click can start watering during the last few frames of a walk.
      // Interrupt only when leaving the plant or opening a panel.
      const px = plant.x + 0.5 - gridSize / 2 - target.x;
      const pz = plant.y + 0.5 - gridSize / 2 - target.z;
      if (activeModal || isDecorating || Math.hypot(px, pz) > 1.5 || t >= POUR_SECONDS) setPlant(null);
      else {
        facing = Math.atan2(px, pz);
        pour = Math.min(1, t / 0.44, (POUR_SECONDS - t) / 0.33);
        if (can.current) can.current.rotation.x = pour * 0.83;
      }
    }
    let cheer = 0;
    if (celebration.current !== null && !plant && !busy) {
      celebration.current += Math.min(dt, 0.08);
      cheer = Math.min(1, celebration.current / 0.66);
      if (cheer === 1) celebration.current = null;
    }
    const turn = facing - yaw.current;
    yaw.current += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-11 * dt));
    g.rotation.y = yaw.current;

    poseRig(rig, dt, {
      moving,
      pour,
      cheer,
      glance: reduced ? 0 : Math.min(1, idle.current / 2) * (1 - pour) * Math.sin(idle.current * 1.35) * 0.23,
      travelled: step,
      waving: !reduced && !plant && !cheer && greet && age.current > 0.4 && age.current < 2.6,
      holding: Boolean(avatar?.equipped?.handheld),
    });
  });

  return (
    <NoRay>
      {plant && <WaterStream plant={plant} nozzle={nozzle} elapsed={elapsed} gridSize={gridSize} />}
      <group ref={root} position={[start.x, 0, start.z]} scale={1.12}>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.27, 24]} />
          <meshBasicMaterial color="#000" transparent opacity={0.16} />
        </mesh>
        <CharacterModel avatar={avatar} rig={rig} handProp={plant && <WateringCan can={can} nozzle={nozzle} />} />
      </group>
    </NoRay>
  );
}
