import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls, useCursor } from '@react-three/drei';
import * as THREE from 'three';
import { CATALOG_BY_ID, getItemVariant } from '../../data/catalog.js';
import Avatar3D from './Avatar3D.jsx';
import ItemModel, { Ball, Box, Cone, Cyl, GhostCtx, M, NoRay, Tree } from './models.jsx';

const WALL_H = 2.6;

/* -------------------------------------------------------------------------- */
/* Procedural textures                                                        */
/* -------------------------------------------------------------------------- */

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  if (repeat) t.repeat.set(...repeat);
  return t;
}

function makeWallTexture(id, p, s, repeatX) {
  return canvasTex(
    128,
    333,
    (ctx, w, h) => {
      ctx.fillStyle = p;
      ctx.fillRect(0, 0, w, h);
      if (id === 'wall_blueprint_grid') {
        ctx.strokeStyle = 'rgba(91,142,201,0.35)';
        ctx.lineWidth = 2;
        for (let x = 0; x <= w; x += 64) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y <= h; y += 64) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      } else if (id === 'wall_sage_botanical') {
        ctx.fillStyle = s;
        ctx.fillRect(0, h * 0.62, w, h * 0.38);
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(0, h * 0.62, w, 5);
      } else if (id === 'wall_warm_brick') {
        ctx.fillStyle = s;
        for (let row = 0, y = 0; y < h; row++, y += 21) {
          for (let x = -64 + (row % 2) * 32; x < w; x += 64) {
            ctx.fillRect(x + 2, y + 2, 60, 17);
          }
        }
      } else {
        ctx.fillStyle = 'rgba(0,0,0,0.07)';
        ctx.fillRect(0, h - 40, w, 40);
      }
      // baseboard
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(0, h - 14, w, 14);
    },
    [repeatX, 1]
  );
}

function makeFloorTexture(id, base, line) {
  return canvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = line;
    ctx.fillStyle = line;
    ctx.lineWidth = 3;
    if (id === 'floor_terrazzo') {
      for (let i = 0; i < 60; i++) {
        ctx.globalAlpha = 0.5;
        ctx.fillRect((i * 53) % w, (i * 97) % h, 4 + (i % 4), 3 + (i % 3));
      }
      ctx.globalAlpha = 1;
    } else if (id === 'floor_tatami') {
      ctx.strokeRect(2, 2, w - 4, h - 4);
      for (let y = 8; y < h; y += 8) {
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (id === 'floor_slate') {
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.stroke();
    } else {
      // wood planks
      for (let y = 0; y < h; y += 43) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        const off = (y / 43) % 2 ? 40 : 90;
        ctx.beginPath();
        ctx.moveTo(off, y);
        ctx.lineTo(off, y + 43);
        ctx.stroke();
      }
    }
  });
}

/* -------------------------------------------------------------------------- */
/* Environment parts                                                          */
/* -------------------------------------------------------------------------- */

function Window({ position, rotation = [0, 0, 0], w = 1.0, h = 0.95 }) {
  return (
    <NoRay position={position} rotation={rotation}>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial color="#CDEBFF" emissive="#9AD5FF" emissiveIntensity={0.75} />
      </mesh>
      <mesh position={[0.18, 0.18, 0.003]}>
        <circleGeometry args={[0.1, 10]} />
        <meshBasicMaterial color="#FFF7D6" />
      </mesh>
      {[
        [0, h / 2 + 0.05, 0.03, w + 0.2, 0.1],
        [0, -h / 2 - 0.05, 0.03, w + 0.2, 0.1],
        [-w / 2 - 0.05, 0, 0.03, 0.1, h + 0.2],
        [w / 2 + 0.05, 0, 0.03, 0.1, h + 0.2],
        [0, 0, 0.03, 0.05, h],
        [0, 0, 0.03, w, 0.05],
      ].map(([x, y, z, bw, bh], i) => (
        <Box key={i} p={[x, y, z]} s={[bw, bh, 0.07]} c="#7C5032" />
      ))}
      <Box p={[0, -h / 2 - 0.12, 0.08]} s={[w + 0.34, 0.06, 0.18]} c="#8C5E3C" />
      <Ball p={[-0.3, -h / 2 - 0.02, 0.08]} r={0.06} c="#F4A9C0" />
    </NoRay>
  );
}

function IndoorRoom({ g, plot, doorTile }) {
  const half = g / 2;
  const wp = getItemVariant(plot.equippedIndoor?.wallpaper || 'wall_cream', 0);
  const fl = getItemVariant(plot.equippedIndoor?.flooring || 'floor_honey_oak', 0);
  const wallId = plot.equippedIndoor?.wallpaper || 'wall_cream';
  const floorId = plot.equippedIndoor?.flooring || 'floor_honey_oak';

  const wallTexBack = useMemo(() => makeWallTexture(wallId, wp.primary, wp.secondary, g), [wallId, wp.primary, wp.secondary, g]);
  const wallTexLeft = useMemo(() => makeWallTexture(wallId, wp.primary, wp.secondary, g), [wallId, wp.primary, wp.secondary, g]);
  const floorA = useMemo(() => makeFloorTexture(floorId, fl.primary, fl.secondary), [floorId, fl.primary, fl.secondary]);
  const floorB = useMemo(() => makeFloorTexture(floorId, fl.secondary, fl.primary), [floorId, fl.primary, fl.secondary]);

  const winX = [1, 3, 5, 7].filter((i) => i < g - 0.5 && i !== 0).slice(0, g >= 8 ? 3 : 2);
  const matRef = useRef();
  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.emissiveIntensity = 0.55 + Math.sin(clock.elapsedTime * 2.4) * 0.25;
  });

  return (
    <group>
      {/* wooden base block (diorama "log") */}
      <Box p={[0, -0.55, 0]} s={[g + 0.5, 0.9, g + 0.5]} c="#7C5032" />
      <Box p={[0, -0.12, 0]} s={[g + 0.12, 0.05, g + 0.12]} c="#5A3A22" shadow={false} />

      {/* Back wall (-z) and left wall (-x) */}
      <mesh position={[0, WALL_H / 2, -half - 0.12]} castShadow receiveShadow>
        <boxGeometry args={[g + 0.5, WALL_H, 0.25]} />
        <meshStandardMaterial map={wallTexBack} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[-half - 0.12, WALL_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.25, WALL_H, g + 0.5]} />
        <meshStandardMaterial map={wallTexLeft} roughness={0.9} flatShading />
      </mesh>
      {/* Wall top caps */}
      <Box p={[0, WALL_H + 0.04, -half - 0.12]} s={[g + 0.6, 0.09, 0.33]} c="#8C5E3C" />
      <Box p={[-half - 0.12, WALL_H + 0.04, 0]} s={[0.33, 0.09, g + 0.6]} c="#8C5E3C" />

      {/* Windows */}
      {winX.map((i) => (
        <Window key={`b${i}`} position={[i + 0.5 - half, 1.6, -half + 0.01]} />
      ))}
      {(g >= 8 ? [2.5, 5.5] : [3.5]).map((z) => (
        <Window key={`l${z}`} position={[-half + 0.01, 1.6, z - half]} rotation={[0, Math.PI / 2, 0]} />
      ))}

      {/* Floor tiles with plank texture */}
      <NoRay>
        {Array.from({ length: g * g }).map((_, i) => {
          const x = i % g;
          const y = Math.floor(i / g);
          return (
            <mesh key={i} position={[x + 0.5 - half, -0.05, y + 0.5 - half]} receiveShadow>
              <boxGeometry args={[0.99, 0.1, 0.99]} />
              <meshStandardMaterial map={(x + y) % 2 ? floorA : floorB} roughness={0.8} />
            </mesh>
          );
        })}
      </NoRay>

      {/* Glowing garden exit mat */}
      <NoRay position={[doorTile.x + 0.5 - half, 0.02, doorTile.y + 0.5 - half]}>
        <mesh receiveShadow>
          <boxGeometry args={[0.9, 0.05, 0.9]} />
          <meshStandardMaterial ref={matRef} color="#E58A6C" emissive="#FFB37A" emissiveIntensity={0.6} flatShading />
        </mesh>
        <Box p={[0, 0.03, 0]} s={[0.66, 0.03, 0.66]} c="#F7D9A8" shadow={false} />
        <FloatingArrow />
        <pointLight position={[0, 0.6, 0]} intensity={0.9} distance={3} color="#FFC48A" />
      </NoRay>
      <Html position={[doorTile.x + 0.5 - half, 1.45, doorTile.y + 0.5 - half]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
        <span className="whitespace-nowrap rounded-full bg-[#C86D51] px-2 py-0.5 text-[10px] font-extrabold text-white shadow">
          🚪 Garden
        </span>
      </Html>
    </group>
  );
}

function FloatingArrow() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = 0.75 + Math.sin(clock.elapsedTime * 3) * 0.1;
  });
  return (
    <group ref={ref}>
      <Cone r={0.16} h={0.3} c="#FFD27A" seg={4} rot={[Math.PI, 0, 0]} />
    </group>
  );
}

function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function Picket({ g }) {
  const half = g / 2 + 0.02;
  const posts = useMemo(() => {
    const list = [];
    const step = 0.34;
    const n = Math.round(g / step);
    for (let i = 0; i <= n; i++) {
      const t = -g / 2 + (i / n) * g;
      list.push([t, -half, 0], [t, half, 0], [t, -half, 1], [t, half, 1]);
    }
    return list;
  }, [g, half]);
  const ref = useRef();
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const qFront = new THREE.Quaternion();
    const qSide = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
    posts.forEach(([a, b, rot], i) => {
      const pos = rot ? new THREE.Vector3(b, 0.28, a) : new THREE.Vector3(a, 0.28, b);
      m.compose(pos, rot ? qSide : qFront, new THREE.Vector3(1, 1, 1));
      ref.current.setMatrixAt(i, m);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [posts]);
  return (
    <NoRay>
      <instancedMesh ref={ref} args={[undefined, undefined, posts.length]} frustumCulled={false} castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.56, 0.06]} />
        <meshStandardMaterial color="#FBF4E4" flatShading roughness={0.85} />
      </instancedMesh>
      {[0.16, 0.4].map((y) => (
        <group key={y}>
          <Box p={[0, y, -half - 0.05]} s={[g + 0.1, 0.07, 0.05]} c="#E3D3B4" />
          <Box p={[0, y, half + 0.05]} s={[g + 0.1, 0.07, 0.05]} c="#E3D3B4" />
          <Box p={[-half - 0.05, y, 0]} s={[0.05, 0.07, g + 0.1]} c="#E3D3B4" />
          <Box p={[half + 0.05, y, 0]} s={[0.05, 0.07, g + 0.1]} c="#E3D3B4" />
        </group>
      ))}
    </NoRay>
  );
}

function CottageExterior({ g, footprint, ext, onClick, canClick }) {
  const roof = getItemVariant(ext?.roof || 'roof_terracotta', 0);
  const walls = getItemVariant(ext?.walls || 'walls_cedar', 0);
  const door = getItemVariant(ext?.door || 'door_oak', 0);
  const mail = getItemVariant(ext?.mailbox || 'mailbox_red', 0);
  const roofId = ext?.roof || 'roof_terracotta';
  const doorId = ext?.door || 'door_oak';
  const mailId = ext?.mailbox || 'mailbox_red';

  const cx = footprint.startX + 2 - g / 2;
  const cz = 1.5 - g / 2;
  const W = 4;
  const D = 3;
  const WH = 1.55;
  const [hover, setHover] = useState(false);
  useCursor(hover && canClick);

  const roofGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.35, 0);
    shape.lineTo(2.35, 0);
    shape.lineTo(0, 1.35);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: D + 0.7, bevelEnabled: false });
    geo.translate(0, 0, -(D + 0.7) / 2);
    return geo;
  }, []);

  const slope = Math.atan2(1.35, 2.35);
  const slopeLen = Math.hypot(2.35, 1.35);

  return (
    <group position={[cx, 0, cz]}>
      <group
        onClick={(e) => {
          if (e.delta > 5) return;
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
        scale={hover && canClick ? 1.012 : 1}
      >
        {/* Walls */}
        <Box p={[0, WH / 2, 0]} s={[W, WH, D]} c={walls.primary} />
        <Box p={[0, 0.12, 0]} s={[W + 0.1, 0.24, D + 0.1]} c={walls.secondary} />
        {[-1, 0, 1].map((i) => (
          <Box key={i} p={[0, 0.5 + (i + 1) * 0.45, D / 2 + 0.01]} s={[W, 0.03, 0.02]} c={walls.secondary} shadow={false} />
        ))}
        {/* Roof */}
        <mesh position={[0, WH, 0]} geometry={roofGeo} castShadow receiveShadow>
          <M c={roof.primary} />
        </mesh>
        <Box p={[0, WH + 1.37, 0]} s={[0.16, 0.1, D + 0.8]} c={roof.secondary} />
        {roofId === 'roof_solar_pv' &&
          [-1, 1].map((sd) => (
            <group key={sd} position={[sd * 1.15, WH + 0.72, 0]} rotation={[0, 0, -sd * slope]}>
              {[-0.9, 0, 0.9].map((z) => (
                <Box key={z} p={[0, 0.06, z]} s={[slopeLen * 0.75, 0.05, 0.8]} c="#2B4C7E" />
              ))}
            </group>
          ))}
        {roofId === 'roof_green_sedum' &&
          [-1, 1].flatMap((sd) =>
            [-1.1, 0, 1.1].map((z) => (
              <Ball key={`${sd}${z}`} p={[sd * 1.1, WH + 0.78 + (z === 0 ? 0.02 : 0), z]} r={0.35} s={[1.2, 0.3, 1.2]} c="#7BC47F" />
            ))
          )}
        {/* Chimney */}
        <Box p={[1.1, WH + 1.0, -0.7]} s={[0.4, 0.9, 0.4]} c="#A8654E" />
        <Box p={[1.1, WH + 1.48, -0.7]} s={[0.5, 0.08, 0.5]} c="#6B4428" />

        {/* Door */}
        <group position={[0, 0, D / 2 + 0.02]}>
          <Box p={[0, 0.58, 0]} s={[0.98, 1.16, 0.06]} c="#FAF6EE" />
          <Box p={[0, 0.5, 0.05]} s={[0.8, 1.0, 0.06]} c={door.primary} />
          <Cyl p={[0, 1.0, 0.05]} rt={0.4} h={0.06} c={door.primary} r={[Math.PI / 2, 0, 0]} />
          {doorId === 'door_smart_glass' && <Box p={[0, 0.62, 0.09]} s={[0.5, 0.7, 0.02]} c={door.secondary} emissive={door.secondary} />}
          {doorId === 'door_sage_dutch' && <Box p={[0, 0.5, 0.09]} s={[0.8, 0.03, 0.02]} c="#3F5E41" />}
          {doorId === 'door_oak' && <Box p={[0, 0.62, 0.09]} s={[0.5, 0.5, 0.02]} c="#74482A" />}
          <Ball p={[0.28, 0.5, 0.1]} r={0.045} c={door.secondary} />
          <Box p={[0, 0.04, 0.35]} s={[1.3, 0.08, 0.6]} c="#B7ADA0" />
          <pointLight position={[0, 1.3, 0.8]} intensity={0.6} distance={3.5} color="#FFD9A0" />
        </group>
        {/* Windows */}
        {[-1.3, 1.3].map((x) => (
          <group key={x} position={[x, 0.85, D / 2 + 0.02]}>
            <Box s={[0.74, 0.64, 0.06]} c="#FAF6EE" />
            <Box p={[0, 0, 0.04]} s={[0.6, 0.5, 0.03]} c="#BFE6FF" emissive="#8CCBF5" />
            <Box p={[0, 0, 0.065]} s={[0.04, 0.5, 0.02]} c="#FAF6EE" />
            <Box p={[0, 0, 0.065]} s={[0.6, 0.04, 0.02]} c="#FAF6EE" />
            <Box p={[0, -0.38, 0.1]} s={[0.8, 0.14, 0.18]} c="#8C5E3C" />
            {[-0.22, 0, 0.22].map((fx, i) => (
              <Ball key={fx} p={[fx, -0.28, 0.1]} r={0.07} c={['#F4A9C0', '#FDE68A', '#FCA5A5'][i]} />
            ))}
          </group>
        ))}
        <group position={[W / 2 + 0.02, 0.85, 0]} rotation={[0, Math.PI / 2, 0]}>
          <Box s={[0.74, 0.64, 0.06]} c="#FAF6EE" />
          <Box p={[0, 0, 0.04]} s={[0.6, 0.5, 0.03]} c="#BFE6FF" emissive="#8CCBF5" />
        </group>
      </group>

      {/* Mailbox */}
      <group position={[2.9, 0, D / 2 + 0.4]} rotation={[0, -0.4, 0]}>
        <Cyl p={[0, 0.4, 0]} rt={0.04} h={0.8} c="#8C5E3C" />
        {mailId === 'mailbox_birdhouse' ? (
          <>
            <Box p={[0, 0.95, 0]} s={[0.36, 0.3, 0.32]} c={mail.primary} />
            <Cone p={[0, 1.2, 0]} r={0.3} h={0.22} c={mail.secondary} seg={4} rot={[0, Math.PI / 4, 0]} />
            <Ball p={[0, 0.95, 0.17]} r={0.05} c="#2B2118" />
          </>
        ) : (
          <>
            <Box p={[0, 0.92, 0]} s={[0.3, 0.28, 0.46]} c={mail.primary} />
            <Cyl p={[0, 1.06, 0]} rt={0.15} h={0.46} c={mail.primary} r={[Math.PI / 2, 0, 0]} />
            <Box p={[0.18, 1.0, 0.05]} s={[0.02, 0.2, 0.1]} c="#F5C542" />
            {mailId === 'mailbox_solar' && <Box p={[0, 1.22, 0]} s={[0.26, 0.02, 0.36]} c="#2B4C7E" />}
          </>
        )}
      </group>
    </group>
  );
}

function GardenGround({ g }) {
  const half = g / 2;
  const margin = 2.3;
  const total = g + margin * 2;
  const tufts = useMemo(
    () =>
      Array.from({ length: 70 }).map((_, i) => {
        const a = seeded(i) * total - total / 2;
        const b = seeded(i + 99) * total - total / 2;
        return { x: a, z: b, s: 0.7 + seeded(i + 5) * 0.7 };
      }),
    [total]
  ).filter((t) => Math.abs(t.x) > half + 0.15 || Math.abs(t.z) > half + 0.15);

  const treeSpots = [
    [-half - 1.3, -half - 1.1, 0, 1.15],
    [half + 1.4, -half - 1.2, 1, 1.25],
    [-half - 1.4, 0.1 * g, 0, 0.95],
    [half + 1.4, 0.15 * g, 1, 1.1],
    [0.1 * g, -half - 1.4, 0, 1.05],
    [-0.25 * g, -half - 1.2, 1, 0.95],
    [-half - 1.3, half + 1.2, 1, 1.0],
  ];

  return (
    <group>
      <Box p={[0, -0.7, 0]} s={[total + 0.1, 1.1, total + 0.1]} c="#9A6B43" />
      <Box p={[0, -0.14, 0]} s={[total, 0.14, total]} c="#B7DE9C" />
      {/* Grass tufts */}
      <NoRay>
        {tufts.map((t, i) => (
          <group key={i} position={[t.x, 0, t.z]} scale={t.s}>
            <Cone p={[0, 0.12, 0]} r={0.04} h={0.26} c="#7FBF63" seg={4} />
            <Cone p={[0.07, 0.09, 0.03]} r={0.035} h={0.2} c="#6FB254" seg={4} rot={[0, 0, -0.3]} />
            <Cone p={[-0.06, 0.09, -0.03]} r={0.035} h={0.2} c="#8ACB6D" seg={4} rot={[0, 0, 0.3]} />
          </group>
        ))}
      </NoRay>
      {/* Trees */}
      {treeSpots.map(([x, z, kind, sc], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, i, 0]}>
          <Tree p={kind ? '#4F9C6B' : '#79B66B'} s={kind ? '#3F8A5C' : '#5FA25A'} kind={kind} scale={sc * 1.15} />
        </group>
      ))}
      {/* Flowerbeds along the front margin */}
      {[-0.28, 0.28].map((f, bi) => (
        <group key={f} position={[f * g, 0, half + 1.2]}>
          <Box p={[0, 0.1, 0]} s={[2.4, 0.2, 0.8]} c="#7A5338" />
          {Array.from({ length: 12 }).map((_, i) => (
            <group key={i} position={[-1 + (i % 6) * 0.4, 0.22, -0.2 + Math.floor(i / 6) * 0.4]}>
              <Cyl p={[0, 0.1, 0]} rt={0.012} h={0.2} c="#4E9A5B" />
              <Ball p={[0, 0.22, 0]} r={0.09} c={['#F4A9C0', '#FDE68A', '#C4B5FD', '#FCA5A5'][(i + bi) % 4]} />
            </group>
          ))}
        </group>
      ))}
      <Picket g={g} />
    </group>
  );
}

function EcoPatio({ g }) {
  const x = g / 2 + 1.2;
  return (
    <group position={[x, 0, 0.1 * g]}>
      <Box p={[0, 0.05, 0]} s={[1.9, 0.12, 3.2]} c="#D7A97A" />
      {[-1.35, -0.45, 0.45, 1.35].map((z) => (
        <Box key={z} p={[0, 0.115, z]} s={[1.9, 0.015, 0.03]} c="#B9854F" shadow={false} />
      ))}
      {[[-0.85, -1.5], [0.85, -1.5], [-0.85, 1.5], [0.85, 1.5]].map(([a, b], i) => (
        <Box key={i} p={[a, 1.05, b]} s={[0.1, 2, 0.1]} c="#8C5E3C" />
      ))}
      <Box p={[0, 2.1, 0]} s={[2.0, 0.08, 3.3]} c="#6B4428" />
      <Box p={[0, 2.17, 0]} s={[1.8, 0.05, 3.0]} c="#2B4C7E" />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Camera rig: orbit/zoom (clamped above the floor) + smooth follow           */
/* -------------------------------------------------------------------------- */

function CameraRig({ g, zone, visualPos, azimuthRef, startTarget }) {
  const controls = useRef();
  const camera = useThree((s) => s.camera);
  const desired = useMemo(() => new THREE.Vector3(), []);

  useLayoutEffect(() => {
    const dist = zone === 'indoor' ? 8 + g * 1.9 : 12 + g * 1.8;
    const az = zone === 'indoor' ? 0.62 : 0.45;
    const polar = 0.95;
    camera.position.set(
      startTarget.x + dist * Math.sin(polar) * Math.sin(az),
      0.6 + dist * Math.cos(polar),
      startTarget.z + dist * Math.sin(polar) * Math.cos(az)
    );
    camera.near = 0.5;
    camera.far = 200;
    camera.updateProjectionMatrix();
    if (controls.current) {
      controls.current.target.set(startTarget.x, 0.6, startTarget.z);
      controls.current.update();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zone, g]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    const lim = g / 2;
    desired.set(
      THREE.MathUtils.clamp(visualPos.current.x, -lim, lim),
      0.6,
      THREE.MathUtils.clamp(visualPos.current.z, -lim, lim)
    );
    const k = 1 - Math.exp(-3.2 * dt);
    const dx = (desired.x - c.target.x) * k;
    const dz = (desired.z - c.target.z) * k;
    c.target.x += dx;
    c.target.z += dz;
    camera.position.x += dx;
    camera.position.z += dz;
    if (camera.position.y < 1) camera.position.y = 1; // never below the floor
    c.update();
    azimuthRef.current = c.getAzimuthalAngle();
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.6}
      zoomSpeed={0.7}
      minDistance={6}
      maxDistance={zone === "indoor" ? 30 : 56}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI * 0.4}
      minAzimuthAngle={zone === 'indoor' ? 0.05 : -Infinity}
      maxAzimuthAngle={zone === 'indoor' ? Math.PI / 2 - 0.05 : Infinity}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Scene                                                                      */
/* -------------------------------------------------------------------------- */

function Scene(props) {
  const {
    zone,
    gridSize: g,
    plot,
    placed,
    pos,
    walking,
    footprint,
    doorTile,
    canDecorate,
    ghostItem,
    canPlaceAt,
    movingInstanceId,
    selectedPlacedId,
    adjacentStation,
    stationHints,
    azimuthRef,
    onTileClick,
    onItemClick,
    onCottageClick,
    canClickCottage,
  } = props;
  const half = g / 2;
  const tx = pos.x + 0.5 - half;
  const tz = pos.y + 0.5 - half;
  const visualPos = useRef(new THREE.Vector3(tx, 0, tz));
  const target = useMemo(() => ({ x: tx, z: tz }), [tx, tz]);
  const startTarget = useMemo(() => ({ x: tx, z: tz }), []); // eslint-disable-line react-hooks/exhaustive-deps

  const [hoverTile, setHoverTile] = useState(null);
  const [hoverItem, setHoverItem] = useState(null);
  useCursor(Boolean(hoverTile) || Boolean(hoverItem));

  const grassA = '#96CE7D';
  const grassB = '#89C46F';
  const showGhost = canDecorate && ghostItem && hoverTile;
  const ghostValid = showGhost ? canPlaceAt(hoverTile.x, hoverTile.y) : false;

  return (
    <>
      <color attach="background" args={[zone === 'indoor' ? '#F7E3C8' : '#CFEAF7']} />
      <hemisphereLight args={['#FFF1DA', zone === 'indoor' ? '#D9B48C' : '#A8D49A', 1.1]} />
      <ambientLight intensity={0.35} color="#FFE9D2" />
      <directionalLight
        position={[g * 0.7, g * 1.3 + 4, g * 0.6]}
        intensity={2.1}
        color="#FFE2B5"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
        shadow-camera-left={-(g / 2 + 4)}
        shadow-camera-right={g / 2 + 4}
        shadow-camera-top={g / 2 + 4}
        shadow-camera-bottom={-(g / 2 + 4)}
        shadow-camera-near={1}
        shadow-camera-far={g * 3 + 30}
      />

      <CameraRig g={g} zone={zone} visualPos={visualPos} azimuthRef={azimuthRef} startTarget={startTarget} />

      {zone === 'indoor' ? <IndoorRoom g={g} plot={plot} doorTile={doorTile} /> : <GardenGround g={g} />}

      {/* Garden grass tiles (also the click-to-walk surface) */}
      {zone === 'garden' && (
        <group>
          {Array.from({ length: g * g }).map((_, i) => {
            const x = i % g;
            const y = Math.floor(i / g);
            return (
              <mesh key={i} position={[x + 0.5 - half, -0.05, y + 0.5 - half]} receiveShadow>
                <boxGeometry args={[0.99, 0.1, 0.99]} />
                <meshStandardMaterial color={(x + y) % 2 ? grassA : grassB} flatShading roughness={1} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Invisible-but-pickable tile layer for indoor floors, plus hover state for both */}
      <group>
        {Array.from({ length: g * g }).map((_, i) => {
          const x = i % g;
          const y = Math.floor(i / g);
          return (
            <mesh
              key={i}
              position={[x + 0.5 - half, 0.0, y + 0.5 - half]}
              rotation={[-Math.PI / 2, 0, 0]}
              visible={false}
              onClick={(e) => {
                if (e.delta > 5) return;
                e.stopPropagation();
                onTileClick(x, y);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoverTile({ x, y });
              }}
              onPointerOut={() => setHoverTile((h) => (h && h.x === x && h.y === y ? null : h))}
            >
              <planeGeometry args={[1, 1]} />
            </mesh>
          );
        })}
      </group>

      {/* Hover highlight */}
      {hoverTile && (
        <NoRay position={[hoverTile.x + 0.5 - half, 0.045, hoverTile.y + 0.5 - half]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.92, 0.92]} />
            <meshBasicMaterial color={canDecorate ? '#FFD24D' : '#FFFFFF'} transparent opacity={canDecorate ? 0.4 : 0.22} depthWrite={false} />
          </mesh>
        </NoRay>
      )}

      {zone === 'garden' && (
        <CottageExterior g={g} footprint={footprint} ext={plot.houseExterior} onClick={onCottageClick} canClick={canClickCottage} />
      )}
      {zone === 'garden' && plot.plotTier?.ecoPatio && <EcoPatio g={g} />}

      {/* Placed items */}
      {placed.map((p) => {
        const item = CATALOG_BY_ID[p.itemId];
        if (!item) return null;
        const isSelected = selectedPlacedId === p.instanceId;
        const isMoving = movingInstanceId === p.instanceId;
        const hint = stationHints[p.itemId];
        return (
          <group
            key={p.instanceId}
            position={[p.x + 0.5 - half, 0, p.y + 0.5 - half]}
            onClick={(e) => {
              if (e.delta > 5) return;
              onItemClick(e, p);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoverItem(p.instanceId);
              setHoverTile({ x: p.x, y: p.y });
            }}
            onPointerOut={() => {
              setHoverItem((h) => (h === p.instanceId ? null : h));
              setHoverTile((h) => (h && h.x === p.x && h.y === p.y ? null : h));
            }}
          >
            <ItemModel itemId={p.itemId} variantIndex={p.variantIndex} />
            {(isSelected || isMoving) && (
              <NoRay>
                <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.48, 0.58, 24]} />
                  <meshBasicMaterial color={isMoving ? '#38BDF8' : '#FBBF24'} />
                </mesh>
              </NoRay>
            )}
            {hint && (hoverItem === p.instanceId || adjacentStation?.instanceId === p.instanceId) && !canDecorate && (
              <Html position={[0, 2.2, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
                <span className="whitespace-nowrap rounded-full bg-[#2D2A26] px-2 py-0.5 text-[10px] font-bold text-white shadow">
                  {adjacentStation?.instanceId === p.instanceId ? '✨ Press E — ' : ''}
                  {item.name}
                </span>
              </Html>
            )}
            {!hint && hoverItem === p.instanceId && (
              <Html position={[0, 1.4, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
                <span className="whitespace-nowrap rounded-full bg-[#2D2A26]/85 px-2 py-0.5 text-[10px] font-bold text-white">
                  {item.name}
                </span>
              </Html>
            )}
          </group>
        );
      })}

      {/* 3D ghost preview for Decorate mode */}
      {showGhost && (
        <GhostCtx.Provider value={{ valid: ghostValid }}>
          <NoRay position={[hoverTile.x + 0.5 - half, 0.01, hoverTile.y + 0.5 - half]}>
            <ItemModel itemId={ghostItem.itemId} variantIndex={ghostItem.variantIndex} />
          </NoRay>
        </GhostCtx.Provider>
      )}

      <Avatar3D
        key={`${zone}-${g}`}
        avatar={plot.avatar}
        facing={pos.facing}
        target={target}
        walking={walking}
        visualPos={visualPos}
      />
    </>
  );
}

export default function WorldScene(props) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      flat
      camera={{ fov: 32, position: [10, 14, 14], near: 0.5, far: 200 }}
      gl={{ antialias: true, preserveDrawingBuffer: false }}
      style={{ width: '100%', height: '100%', touchAction: 'none' }}
      onPointerMissed={() => {}}
    >
      <Scene key={`${props.zone}-${props.gridSize}`} {...props} />
    </Canvas>
  );
}

