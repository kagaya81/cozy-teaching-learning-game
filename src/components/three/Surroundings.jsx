import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Ball, Box, Cone, Cyl, NoRay, Tree } from './models.jsx';
import { useSky } from './timeOfDay.js';

export function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/* Vertical gradient behind everything (screen space, so it costs nothing). */
export function Backdrop({ top, low }) {
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, top);
    grad.addColorStop(1, low);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    scene.background = t;
    return () => {
      scene.background = null;
      t.dispose();
    };
  }, [scene, top, low]);
  return null;
}

function roundedSquare(half, r) {
  const s = new THREE.Shape();
  s.moveTo(-half + r, -half);
  s.lineTo(half - r, -half);
  s.absarc(half - r, -half + r, r, -Math.PI / 2, 0);
  s.lineTo(half, half - r);
  s.absarc(half - r, half - r, r, 0, Math.PI / 2);
  s.lineTo(-half + r, half);
  s.absarc(-half + r, half - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-half, -half + r);
  s.absarc(-half + r, -half + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

function Slab({ half, r, y, depth, color, bevel = 0.12, opacity = 1, innerRef, basic }) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundedSquare(half, r), {
      depth,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 2,
      curveSegments: 10,
    });
    g.rotateX(-Math.PI / 2);
    return g;
  }, [half, r, depth, bevel]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh ref={innerRef} geometry={geo} position={[0, y, 0]} receiveShadow={!basic}>
      {basic ? (
        <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
      ) : (
        <meshStandardMaterial color={color} roughness={1} />
      )}
    </mesh>
  );
}

/* Grass-topped island on a sandy beach, with two slow foam rings. */
export function Island({ half }) {
  const foamA = useRef();
  const foamB = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.6;
    if (foamA.current) {
      const k = (Math.sin(t) + 1) / 2;
      foamA.current.scale.set(1 + k * 0.03, 1, 1 + k * 0.03);
      foamA.current.material.opacity = 0.5 - k * 0.25;
    }
    if (foamB.current) {
      const k = (Math.sin(t + 2) + 1) / 2;
      foamB.current.scale.set(1 + k * 0.04, 1, 1 + k * 0.04);
      foamB.current.material.opacity = 0.26 - k * 0.16;
    }
  });
  return (
    <NoRay>
      <Slab innerRef={foamB} half={half + 2.3} r={4.2} y={-1.03} depth={0.01} bevel={0} color="#FFFFFF" basic opacity={0.2} />
      <Slab innerRef={foamA} half={half + 1.6} r={3.7} y={-1.01} depth={0.01} bevel={0} color="#FFFFFF" basic opacity={0.4} />
      <Slab half={half + 1.1} r={3.3} y={-1.7} depth={0.85} bevel={0.3} color="#F0DCAE" />
      <Slab half={half + 0.15} r={2.6} y={-1.2} depth={0.75} color="#B98655" />
      <Slab half={half} r={2.5} y={-0.4} depth={0.22} bevel={0.13} color="#A3D486" />
    </NoRay>
  );
}

function Sea({ sky, half }) {
  const mat = useMemo(() => {
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uHalf: { value: half },
        uSea: { value: new THREE.Color() },
        uFar: { value: new THREE.Color() },
      },
      vertexShader:
        'varying vec2 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `
        varying vec2 vP; uniform float uHalf; uniform float uTime; uniform vec3 uSea; uniform vec3 uFar;
        void main(){
          float d = length(vP);
          float w = sin(vP.x*0.9 + uTime*0.7 + sin(vP.y*0.55 + uTime*0.4)*1.6) * sin(vP.y*1.1 - uTime*0.5 + sin(vP.x*0.4)*1.3);
          float glint = smoothstep(0.82, 1.0, w) * (1.0 - smoothstep(20.0, 48.0, d));
          vec3 c = mix(uSea * 1.12, uSea * 0.9, smoothstep(10.0, 30.0, d));
          c = mix(c, uFar, smoothstep(26.0, 85.0, d));
          // Follow the rounded shoreline, breaking the wave into moving ribbons.
          vec2 q = abs(vP) - vec2(uHalf - 2.2);
          float beach = length(max(q, 0.0)) - 3.5;
          float crest = sin(beach * 6.5 + uTime * 1.65 + w * 0.95);
          float surf = smoothstep(0.83, 1.0, crest) * (1.0 - smoothstep(0.3, 2.8, beach));
          c += glint * 0.48 * uSea;
          c = mix(c, vec3(0.9, 1.0, 0.97), surf * (0.3 + w * 0.2) * uSea.g);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    return m;
  }, []);
  useEffect(() => () => mat.dispose(), [mat]);
  mat.uniforms.uHalf.value = half;
  mat.uniforms.uSea.value.set(sky.sea);
  mat.uniforms.uFar.value.set(sky.low);
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <mesh material={mat} position={[0, -1.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[130, 48]} />
    </mesh>
  );
}

function Cloud({ i, spread }) {
  const ref = useRef();
  const speed = 0.12 + seeded(i + 3) * 0.16;
  const z = (seeded(i + 40) - 0.5) * spread * 1.6;
  const start = (seeded(i + 11) - 0.5) * spread * 2;
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.x = ((start + clock.elapsedTime * speed + spread * 10) % (spread * 2)) - spread;
  });
  // Clouds stay outside the plot so they never block play.
  const edge = Math.sign(z || 1) * (spread * 0.55 + Math.abs(z) * 0.4);
  return (
    <group ref={ref} position={[start, 3 + seeded(i) * 2.5, edge]} scale={0.8 + seeded(i + 7) * 0.7}>
      {[[0, 0, 0, 1], [0.95, -0.12, 0.1, 0.72], [-0.95, -0.15, 0, 0.66], [0.3, 0.3, -0.25, 0.7]].map(([x, y, zz, r], k) => (
        <mesh key={k} position={[x, y, zz]} scale={[1.15, 0.62, 0.9]}>
          <sphereGeometry args={[r, 14, 10]} />
          <meshStandardMaterial color="#FFFFFF" roughness={1} transparent opacity={0.92} />
        </mesh>
      ))}
    </group>
  );
}

function Islet({ position, scale = 1, kind }) {
  return (
    <group position={position} scale={scale}>
      <Cyl p={[0, -0.1, 0]} rt={2.1} rb={2.5} h={0.4} c="#F0DCAE" seg={14} />
      <Cyl p={[0, 0.16, 0]} rt={1.7} rb={1.9} h={0.24} c="#A3D486" seg={14} />
      {kind === 'lighthouse' ? (
        <group position={[0, 0.25, 0]}>
          <Cyl p={[0, 1.1, 0]} rt={0.34} rb={0.5} h={2.2} c="#FFF8EC" seg={14} />
          <Cyl p={[0, 0.9, 0]} rt={0.425} rb={0.455} h={0.4} c="#D97A5C" seg={14} />
          <Cyl p={[0, 1.75, 0]} rt={0.37} rb={0.4} h={0.3} c="#D97A5C" seg={14} />
          <Cyl p={[0, 2.36, 0]} rt={0.25} h={0.34} c="#FFE9A8" emissive="#FFD978" seg={12} />
          <Cone p={[0, 2.68, 0]} r={0.4} h={0.36} c="#D97A5C" seg={12} />
        </group>
      ) : (
        <>
          <Tree p="#5FA877" s="#4B9468" kind={1} scale={1.1} />
          <group position={[0.9, 0, 0.5]}>
            <Tree p="#86C077" s="#6DAE66" scale={0.85} />
          </group>
        </>
      )}
    </group>
  );
}

function Sailboat({ radius }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const a = clock.elapsedTime * 0.025 + 2.4;
    if (!ref.current) return;
    ref.current.position.set(Math.cos(a) * radius, -0.95 + Math.sin(clock.elapsedTime) * 0.05, Math.sin(a) * radius);
    ref.current.rotation.set(0, -a, Math.sin(clock.elapsedTime * 0.8) * 0.05);
  });
  return (
    <group ref={ref}>
      <Box p={[0, 0.1, 0]} s={[0.6, 0.3, 1.5]} c="#B5754A" />
      <Cyl p={[0, 1, 0]} rt={0.035} h={1.7} c="#7C5032" />
      <mesh position={[0, 1.05, -0.36]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <coneGeometry args={[0.62, 1.4, 3]} />
        <meshStandardMaterial color="#FFFDF5" side={THREE.DoubleSide} flatShading />
      </mesh>
    </group>
  );
}

const WING = ['#F9A8C9', '#FFD166', '#A5B4FC', '#FFFFFF'];
function Butterfly({ i, range }) {
  const ref = useRef();
  const l = useRef();
  const r = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.32 + i * 9;
    const g = ref.current;
    if (!g) return;
    const x = Math.sin(t * 1.1 + i) * range * 0.8;
    const z = Math.sin(t * 0.83 + i * 2) * range * 0.5 + range * 0.25;
    g.rotation.y = Math.atan2(x - g.position.x, z - g.position.z);
    g.position.set(x, 0.8 + Math.sin(t * 5) * 0.2, z);
    const flap = Math.sin(clock.elapsedTime * 16 + i) * 0.9;
    l.current.rotation.z = flap;
    r.current.rotation.z = -flap;
  });
  return (
    <group ref={ref} scale={1.1}>
      {[[l, -1], [r, 1]].map(([w, side]) => (
        <group key={side} ref={w}>
          <mesh position={[side * 0.07, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.8, 1.1, 1]}>
            <circleGeometry args={[0.085, 8]} />
            <meshBasicMaterial color={WING[i % WING.length]} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Fireflies({ range, strength }) {
  const ref = useRef();
  const n = 34;
  const positions = useMemo(() => new Float32Array(n * 3), []);
  const glow = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.3, 'rgba(255,240,150,0.8)');
    grad.addColorStop(1, 'rgba(255,230,110,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  }, []);
  useEffect(() => () => glow.dispose(), [glow]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    for (let i = 0; i < n; i++) {
      positions[i * 3] = (seeded(i) - 0.5) * range * 2 + Math.sin(t * 0.4 + i) * 0.7;
      positions[i * 3 + 1] = 0.5 + seeded(i + 50) * 1.4 + Math.sin(t * 0.9 + i * 2) * 0.2;
      positions[i * 3 + 2] = (seeded(i + 100) - 0.5) * range * 2 + Math.cos(t * 0.35 + i) * 0.7;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
    ref.current.material.opacity = strength * (0.75 + Math.sin(t * 2.2) * 0.2);
  });
  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.34} map={glow} blending={THREE.AdditiveBlending} color="#FFF3A0" transparent depthWrite={false} />
    </points>
  );
}

function Tufts({ half, plot }) {
  const ref = useRef();
  const list = useMemo(() => {
    const out = [];
    for (let i = 0; i < 260; i++) {
      const x = (seeded(i) - 0.5) * half * 1.9;
      const z = (seeded(i + 999) - 0.5) * half * 1.9;
      if (Math.max(Math.abs(x), Math.abs(z)) < plot + 0.2) continue;
      for (let k = 0; k < 3; k++) out.push([x + (k - 1) * 0.06, z + (k % 2) * 0.04, (k - 1) * -0.3, 0.7 + seeded(i + k) * 0.7]);
    }
    return out;
  }, [half, plot]);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    list.forEach(([x, z, tilt, s], i) => {
      o.position.set(x, 0.06 + 0.07 * s, z);
      o.rotation.set(0, 0, tilt);
      o.scale.setScalar(s);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [list]);
  return (
    <instancedMesh key={list.length} ref={ref} args={[undefined, undefined, list.length]} frustumCulled={false}>
      <coneGeometry args={[0.035, 0.22, 4]} />
      <meshStandardMaterial color="#79BC5C" flatShading />
    </instancedMesh>
  );
}

export default function Surroundings({ g, half }) {
  const sky = useSky();
  const far = half + 17;
  return (
    <NoRay>
      <Sea sky={sky} half={half} />
      <Island half={half} />
      <Tufts half={half} plot={g / 2} />
      <Islet position={[-far * 0.8, -0.95, -far * 0.75]} scale={1.5} />
      <Islet position={[far * 0.55, -0.95, -far * 0.95]} scale={1.25} kind="lighthouse" />
      <Islet position={[-far * 1.05, -0.95, far * 0.25]} scale={1} />
      <Sailboat radius={half + 8} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Cloud key={i} i={i} spread={half + 13} />
      ))}
      {sky.night < 0.6 && [0, 1, 2, 3].map((i) => <Butterfly key={i} i={i} range={g / 2} />)}
      {sky.night > 0.3 && <Fireflies range={g / 2 + 1} strength={sky.night} />}
    </NoRay>
  );
}
