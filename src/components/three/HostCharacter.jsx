import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import CharacterModel from './character/CharacterModel.jsx';
import { poseRig, useRig } from './character/rig.js';
import Label3D from './Label3D.jsx';

/* The friend at home. Turns to face the visitor and waves when they arrive or come close. */
export default function HostCharacter({ avatar, name, position, visitor, near }) {
  const rig = useRig();
  const root = useRef();
  const waveFor = useRef(3);
  const wasClose = useRef(false);
  useFrame((_, dt) => {
    if (!root.current) return;
    const dx = visitor.current.x - position[0];
    const dz = visitor.current.z - position[2];
    const close = Math.hypot(dx, dz) < 2.6;
    if (close && !wasClose.current) waveFor.current = 2.2;
    wasClose.current = close;
    waveFor.current = Math.max(0, waveFor.current - dt);
    const turn = Math.atan2(dx, dz) - root.current.rotation.y;
    root.current.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-5 * dt));
    poseRig(rig, Math.min(dt, 0.1), { waving: waveFor.current > 0, holding: Boolean(avatar?.equipped?.handheld) });
  });
  return (
    <group position={position}>
      <group ref={root} scale={1.12}>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.27, 24]} />
          <meshBasicMaterial color="#000" transparent opacity={0.16} />
        </mesh>
        <CharacterModel avatar={avatar} rig={rig} />
      </group>
      <Label3D position={[0, 1.85, 0]} text={near ? `E: talk to ${name}` : name} bg={near ? '#FFC93C' : '#143C46'} color={near ? '#143C46' : '#FFFFFF'} />
    </group>
  );
}
