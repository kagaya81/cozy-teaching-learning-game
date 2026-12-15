import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Ball, Box, Capsule, Cyl } from './models.jsx';
import Label3D from './Label3D.jsx';

/* Pip, the site bot who asks the student questions in the garden. */
export default function SiteBot3D({ position, lookAt, done, near }) {
  const body = useRef();
  const root = useRef();
  const armR = useRef();
  const eyes = useRef();
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    if (!body.current) return;
    body.current.position.y = 0.06 + Math.sin(t * 2.4) * 0.04;
    const want = Math.atan2(lookAt.current.x - position[0], lookAt.current.z - position[2]);
    const d = Math.atan2(Math.sin(want - root.current.rotation.y), Math.cos(want - root.current.rotation.y));
    root.current.rotation.y += d * (1 - Math.exp(-5 * dt));
    armR.current.rotation.z = done ? 0.35 : 2.5 + Math.sin(t * 7) * 0.35;
    eyes.current.scale.y = t % 3.6 < 0.12 ? 0.15 : 1;
  });
  return (
    <group position={position}>
      <group ref={root}>
        <Cyl p={[0, 0.06, 0]} rt={0.17} rb={0.21} h={0.12} c="#4B5563" seg={16} />
        <group ref={body}>
          <Capsule p={[0, 0.42, 0]} r={0.21} len={0.16} c="#FFF6E5" />
          <Box p={[0, 0.4, 0.19]} s={[0.2, 0.13, 0.05]} c="#5FB3A8" />
          <Ball p={[0.05, 0.4, 0.22]} r={0.02} c="#FFD166" emissive="#FFD166" />
          <Ball p={[-0.04, 0.4, 0.22]} r={0.02} c="#FFFFFF" emissive="#FFFFFF" />
          <group position={[0, 0.86, 0]}>
            <Box s={[0.52, 0.38, 0.4]} c="#FFF6E5" bevel={0.12} />
            <Box p={[0, -0.01, 0.19]} s={[0.42, 0.26, 0.05]} c="#22364A" bevel={0.05} />
            <group ref={eyes} position={[0, 0.01, 0.225]}>
              {[-0.09, 0.09].map((x) => (
                <Ball key={x} p={[x, 0, 0]} r={0.035} s={[1, 1.35, 0.4]} c="#8FF5E4" emissive="#8FF5E4" />
              ))}
            </group>
            <Box p={[0, -0.085, 0.222]} s={[0.07, 0.016, 0.01]} c="#8FF5E4" emissive="#8FF5E4" />
            {[-0.28, 0.28].map((x) => (
              <Cyl key={x} p={[x, 0, 0]} rt={0.08} h={0.06} c="#5FB3A8" r={[0, 0, Math.PI / 2]} seg={14} />
            ))}
            <mesh position={[0, 0.17, 0]} castShadow scale={[1, 0.8, 0.92]}>
              <sphereGeometry args={[0.27, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#FFC233" roughness={0.6} />
            </mesh>
            <Cyl p={[0, 0.18, 0.03]} rt={0.32} h={0.03} c="#FFC233" seg={20} />
          </group>
          <Capsule p={[-0.26, 0.42, 0]} r={0.05} len={0.14} c="#5FB3A8" rot={[0, 0, -0.35]} />
          <group ref={armR} position={[0.22, 0.5, 0]}>
            <Capsule p={[0, -0.1, 0]} r={0.05} len={0.14} c="#5FB3A8" />
          </group>
        </group>
      </group>
      <Label3D
        position={[0, 1.65, 0]}
        text={near ? 'E: talk to Pip' : done ? 'Pip' : 'Pip has a question'}
        bg={done ? '#143C46' : '#FFC93C'}
        color={done ? '#FFFFFF' : '#143C46'}
      />
    </group>
  );
}
