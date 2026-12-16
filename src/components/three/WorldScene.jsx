import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useCursor } from '@react-three/drei';
import * as THREE from 'three';
import { CATALOG_BY_ID, getItemVariant } from '../../data/catalog.js';
import { GROWTH_MAX, growthOf, isPlant } from '../../data/dailyJobs.js';
import { getLocalDateKey } from '../../state/useGameStore.js';
import Avatar3D from './Avatar3D.jsx';
import Label3D from './Label3D.jsx';
import HostCharacter from './HostCharacter.jsx';
import ItemModel, { Ball, Box, Cone, Cyl, GhostCtx, M, NoRay, Tree } from './models.jsx';
import SiteBot3D from './SiteBot3D.jsx';
import Surroundings, { Backdrop, seeded } from './Surroundings.jsx';
import { TimeCtx, useSky, useTimeOfDay } from './timeOfDay.js';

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
        // Painted beadboard with a thin rail below the windows.
        ctx.fillStyle = '#B6C5AB';
        ctx.fillRect(0, 219, w, h - 219);
        for (let x = 0; x < w; x += 32) {
          ctx.fillStyle = '#809880';
          ctx.fillRect(x, 219, 2, 114);
          ctx.fillStyle = '#D8E1C8';
          ctx.fillRect(x + 2, 219, 2, 114);
        }
        ctx.fillStyle = '#70816D';
        ctx.fillRect(0, 215, w, 7);
        ctx.fillStyle = '#F6E3BA';
        ctx.fillRect(0, 211, w, 7);
      }
      const shade = ctx.createLinearGradient(0, 0, 0, h);
      shade.addColorStop(0, '#75442022');
      shade.addColorStop(0.35, '#FFF2CC12');
      shade.addColorStop(1, '#5F39253D');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, w, h);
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
      // Soft grain running along the boards.
      ctx.save();
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 24; i++) {
        const x = seeded(i) * 100;
        const y = seeded(i + 24) * h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + 15, y - 4, x + 27, y + 4, x + 56, y);
        ctx.stroke();
      }
      ctx.restore();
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

// 2x2 tiles on one canvas: alternate tiles are tinted slightly so the grid stays readable.
function makeFloorSheet(id, base, line, g) {
  const tile = makeFloorTexture(id, base, line);
  const sheet = canvasTex(256, 256, (ctx) => {
    for (let i = 0; i < 4; i++) {
      const x = (i % 2) * 128;
      const y = Math.floor(i / 2) * 128;
      ctx.drawImage(tile.image, x, y);
      if ((i % 2) + Math.floor(i / 2) === 1) {
        ctx.fillStyle = 'rgba(70,40,15,0.07)';
        ctx.fillRect(x, y, 128, 128);
      }
    }
  }, [g / 2, g / 2]);
  tile.dispose();
  return sheet;
}

function makeGrassSheet(g) {
  // Paint the entire plot once. The placement grid is drawn separately in Decorate.
  return canvasTex(1024, 1024, (ctx, w) => {
    ctx.fillStyle = '#94CA75';
    ctx.fillRect(0, 0, w, w);
    for (let i = 0; i < 90; i++) {
      const x = seeded(i) * w;
      const y = seeded(i + 100) * w;
      const wash = ctx.createRadialGradient(x, y, 0, x, y, 65 + seeded(i + 200) * 150);
      wash.addColorStop(0, i % 2 ? '#387F5936' : '#EBEF7944');
      wash.addColorStop(1, i % 2 ? '#387F5900' : '#EBEF7900');
      ctx.fillStyle = wash;
      ctx.fillRect(x - 220, y - 220, 440, 440);
    }
    ctx.scale(w / g, w / g);
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.018;
    for (let i = 0; i < g * g * 6; i++) {
      const x = seeded(400 + i) * g;
      const y = seeded(4000 + i) * g;
      ctx.strokeStyle = i % 2 ? '#53895277' : '#E3F594AA';
      ctx.beginPath();
      ctx.moveTo(x - 0.04, y - 0.05);
      ctx.lineTo(x, y);
      ctx.lineTo(x + 0.035, y - 0.075);
      ctx.stroke();
      if (i % 15 === 0) {
        ctx.fillStyle = i % 2 ? '#FFF4BE' : '#FFDC68';
        for (const dx of [-0.06, 0.015, 0.07]) {
          ctx.beginPath();
          ctx.arc(x + dx, y - 0.11 + dx * dx * 12, 0.027, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  });
}

function windowView(sky, mirrored) {
  return canvasTex(256, 256, (ctx) => {
    if (mirrored) {
      ctx.translate(256, 0);
      ctx.scale(-1, 1);
    }
    const grad = ctx.createLinearGradient(0, 0, 0, 214);
    grad.addColorStop(0, sky.top);
    grad.addColorStop(1, sky.low);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#FFF6C8';
    if (sky.night > 0.45) {
      for (let i = 0; i < 24; i++) ctx.fillRect(seeded(i) * 256, seeded(i + 24) * 145, 3, 3);
    } else {
      for (const [x, y, r] of [[40, 98, 20], [72, 90, 34], [101, 98, 19]]) {
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.65, 0, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    ctx.fillStyle = sky.sea;
    ctx.fillRect(0, 165, 256, 91);
    ctx.fillStyle = sky.night > 0.45 ? '#182B4D' : '#57977D';
    ctx.beginPath();
    ctx.moveTo(0, 130);
    ctx.quadraticCurveTo(80, 124, 152, 178);
    ctx.lineTo(0, 178);
    ctx.fill();
    ctx.fillStyle = '#fff8';
    for (let i = 0; i < 15; i++) ctx.fillRect(seeded(i) * 256, 183 + seeded(i + 15) * 68, 23, 2);
  });
}

function Window({ position, sun = false, rotation = [0, 0, 0], w = 1.0, h = 0.95 }) {
  const sky = useSky();
  const view = useMemo(() => windowView(sky, !sun), [sky, sun]);
  useEffect(() => () => view.dispose(), [view]);
  return (
    <NoRay position={position} rotation={rotation}>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={view} />
      </mesh>
      {sun && <mesh position={[0.18, 0.18, 0.003]}>
        <circleGeometry args={[0.1, 10]} />
        <meshBasicMaterial color={sky.night > 0.5 ? "#F4F1FF" : "#FFF7D6"} />
      </mesh>}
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
      <group position={[-0.26, -h / 2 - 0.09, 0.12]}>
        <Cyl p={[0, 0.08, 0]} rt={0.11} rb={0.075} h={0.16} c="#d87850" />
        {[-1, 0, 1].map((i) => (
          <Ball key={i} p={[i * 0.066, 0.21, 0]} rotation={[0, 0, -i * 0.8]}
            r={0.055} s={[0.9, 2, 0.72]} c={i ? '#57aa74' : '#88cc75'} />
        ))}
      </group>
      {/* Curtains */}
      <Cyl p={[0, h / 2 + 0.16, 0.12]} rt={0.02} h={w + 0.5} r={[0, 0, Math.PI / 2]} c="#C79A4B" />
      {[-1, 1].map((side) =>
        [0, 1, 2].map((k) => (
          <Cyl key={`${side}${k}`} p={[side * (w / 2 + 0.12 - k * 0.075), 0.02, 0.1]} rt={0.045} rb={0.055} h={h + 0.26} c={k % 2 ? '#F3C9B4' : '#F8D8C6'} />
        ))
      )}
    </NoRay>
  );
}

// Two scalloped strings follow the walls, leaving the floor free for furniture.
function FairyLights({ g }) {
  const { night } = useSky();
  const cord = useMemo(() => {
    const points = Array.from({ length: g * 4 + 1 }, (_, i) =>
      new THREE.Vector3(i / 4 - g / 2, 2.57 - 0.19 * Math.sin(i * Math.PI / 8) ** 2, 0)
    );
    return new THREE.CatmullRomCurve3(points);
  }, [g]);
  return (
    <NoRay>
      {[0, Math.PI / 2].map((angle) => (
        <group key={angle} rotation={[0, angle, 0]}>
          <group position={[0, 0, 0.22 - g / 2]}>
            <mesh>
              <tubeGeometry args={[cord, g * 8, 0.012, 5, false]} />
              <meshStandardMaterial color="#73482c" />
            </mesh>
            {Array.from({ length: g * 2 }, (_, i) => (
              <mesh key={i} position={cord.getPoint((i + 0.5) / (g * 2)).toArray()}>
                <sphereGeometry args={[0.061, 8, 6]} />
                <meshStandardMaterial color="#ffdb80" emissive="#ffbf55" emissiveIntensity={0.65 + night} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </NoRay>
  );
}

const IndoorRoom = React.memo(function IndoorRoom({ g, plot, doorTile }) {
  const half = g / 2;
  const wp = getItemVariant(plot.equippedIndoor?.wallpaper || 'wall_cream', 0);
  const fl = getItemVariant(plot.equippedIndoor?.flooring || 'floor_honey_oak', 0);
  const wallId = plot.equippedIndoor?.wallpaper || 'wall_cream';
  const floorId = plot.equippedIndoor?.flooring || 'floor_honey_oak';

  const wallTexBack = useMemo(() => makeWallTexture(wallId, wp.primary, wp.secondary, g), [wallId, wp.primary, wp.secondary, g]);

  const floor = useMemo(() => makeFloorSheet(floorId, fl.primary, fl.secondary, g), [floorId, fl.primary, fl.secondary, g]);
  const { night } = useSky();

  useEffect(() => () => wallTexBack.dispose(), [wallTexBack]);
  useEffect(() => () => floor.dispose(), [floor]);

  const winX = [1, 3, 5, 7].filter((i) => i < g - 0.5 && i !== 0).slice(0, g >= 8 ? 3 : 2);
  const matRef = useRef();
  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.emissiveIntensity = 0.2 + Math.sin(clock.elapsedTime * 2.4) * 0.12;
  });

  return (
    <group>
      <Box p={[0, -0.36, 0]} s={[g + 0.54, 0.09, g + 0.54]} c="#BF8354" />
      <Box p={[0, -0.92, 0]} s={[g + 0.54, 0.14, g + 0.54]} c="#593822" />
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
        <meshStandardMaterial map={wallTexBack} roughness={0.9} flatShading />
      </mesh>
      {/* Wall top caps */}
      <Box p={[0, WALL_H + 0.04, -half - 0.12]} s={[g + 0.6, 0.09, 0.33]} c="#8C5E3C" />
      <Box p={[-half - 0.12, WALL_H + 0.04, 0]} s={[0.33, 0.09, g + 0.6]} c="#8C5E3C" />

      <FairyLights g={g} />
      {/* Windows */}
      {winX.map((i) => (
        <Window sun={i === winX[0]} key={`b${i}`} position={[i + 0.5 - half, 1.6, -half + 0.01]} />
      ))}
      {(g >= 8 ? [2.5, 5.5] : [3.5]).map((z) => (
        <Window key={`l${z}`} position={[-half + 0.01, 1.6, z - half]} rotation={[0, Math.PI / 2, 0]} />
      ))}

      {/* Floor tiles with plank texture */}
      <NoRay>
        <mesh position={[0, -0.05, 0]} receiveShadow>
          <boxGeometry args={[g, 0.1, g]} />
          <meshStandardMaterial map={floor} roughness={0.75} />
        </mesh>
        {/* Skirting along the two back walls */}
        <Box p={[0, 0.07, -half + 0.03]} s={[g, 0.14, 0.06]} c="#FFF6E8" />
        <Box p={[-half + 0.03, 0.07, 0]} s={[0.06, 0.14, g]} c="#FFF6E8" />
      </NoRay>
      {/* Warm room light that comes up in the evening */}
      <pointLight position={[0, 2.6, 0]} intensity={2 + night * 9} distance={g * 2} color="#FFDBAB" />

      {/* Glowing garden exit mat */}
      <NoRay position={[doorTile.x + 0.5 - half, 0.02, doorTile.y + 0.5 - half]}>
        <mesh receiveShadow>
          <boxGeometry args={[0.9, 0.05, 0.9]} />
          <meshStandardMaterial ref={matRef} color="#E58A6C" emissive="#FFB37A" emissiveIntensity={0.6} flatShading />
        </mesh>
        <Box p={[0, 0.03, 0]} s={[0.66, 0.03, 0.66]} c="#F7D9A8" shadow={false} />
        <FloatingArrow />
        <pointLight position={[0, 0.6, 0]} intensity={0.35} distance={2.5} color="#FFC48A" />
      </NoRay>
      <Label3D position={[doorTile.x + 0.5 - half, 1.35, doorTile.y + 0.5 - half]} text="Garden" bg="#143C46" />
    </group>
  );
});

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

export const CottageExterior = React.memo(function CottageExterior({ g, footprint, ext, onClick, canClick, mailboxOnly = false }) {
  const roof = getItemVariant(ext?.roof || 'roof_terracotta', 0);
  const walls = getItemVariant(ext?.walls || 'walls_cedar', 0);
  const door = getItemVariant(ext?.door || 'door_oak', 0);
  const mail = getItemVariant(ext?.mailbox || 'mailbox_red', 0);
  const { night } = useSky();
  const glass = night > 0.4 ? { c: '#FFE3A0', emissive: '#FFC65C' } : { c: '#BFE6FF', emissive: '#5FA8D8' };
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
        visible={!mailboxOnly}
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
        {/* Round attic window tucked under the ridge */}
        <group position={[0, WH + 0.49, D / 2 + 0.37]}>
          <Cyl rt={0.34} h={0.09} r={[Math.PI / 2, 0, 0]} c="#fff1cd" />
          <Cyl p={[0, 0, 0.05]} rt={0.267} h={0.04} r={[Math.PI / 2, 0, 0]} {...glass} />
          <Box p={[0, 0, 0.08]} s={[0.045, 0.56, 0.04]} c="#fff1cd" />
          <Box p={[0, 0, 0.08]} s={[0.56, 0.045, 0.04]} c="#fff1cd" />
        </group>
        {/* Roof tile courses */}
        {roofId !== 'roof_green_sedum' &&
          [-1, 1].flatMap((sd) =>
            [0.18, 0.36, 0.54, 0.72, 0.9].map((f) => (
              <Box key={`${sd}${f}`} p={[sd * 2.35 * f, WH + 1.35 * (1 - f) + 0.015, 0]} s={[0.07, 0.05, D + 0.72]} r={[0, 0, -sd * slope]} c={roof.secondary} />
            ))
          )}
        <ChimneySmoke position={[1.1, WH + 1.6, -0.7]} />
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
          <pointLight position={[0, 1.1, 1.18]} intensity={0.25 + night * 1.8} distance={3.5 + night * 3} color="#FFCB85" />
        </group>
        {/* Windows */}
        {[-1.3, 1.3].map((x) => (
          <group key={x} position={[x, 0.85, D / 2 + 0.02]}>
            <Box s={[0.74, 0.64, 0.06]} c="#FAF6EE" />
            <Box p={[0, 0, 0.04]} s={[0.6, 0.5, 0.03]} {...glass} />
            <Box p={[0, 0, 0.065]} s={[0.04, 0.5, 0.02]} c="#FAF6EE" />
            <Box p={[0, 0, 0.065]} s={[0.6, 0.04, 0.02]} c="#FAF6EE" />
            <Box p={[0, -0.38, 0.1]} s={[0.8, 0.14, 0.18]} c="#8C5E3C" />
            <group position={[0, -0.39, 0.12]} scale={0.34}>
              <Daisies palette={x < 0 ? 1 : 0} />
            </group>
          </group>
        ))}
        <group position={[W / 2 + 0.02, 0.85, 0]} rotation={[0, Math.PI / 2, 0]}>
          <Box s={[0.74, 0.64, 0.06]} c="#FAF6EE" />
          <Box p={[0, 0, 0.04]} s={[0.6, 0.5, 0.03]} {...glass} />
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
});

function ChimneySmoke({ position }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    ref.current?.children.forEach((m, i) => {
      const t = (clock.elapsedTime * 0.22 + i / 4) % 1;
      m.position.set(Math.sin(t * 5 + i) * 0.12 + t * 0.35, t * 1.7, 0);
      m.scale.setScalar(0.08 + t * 0.22);
      m.material.opacity = 0.55 * Math.sin(Math.PI * t);
    });
  });
  return (
    <NoRay position={position}>
      <group ref={ref}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} scale={0.001}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshBasicMaterial color="#FFFFFF" transparent depthWrite={false} />
          </mesh>
        ))}
      </group>
    </NoRay>
  );
}

const DROPS = Array.from({ length: 14 }, (_, i) => i);
/* A ring of petals after the pour reaches the plant. */
function Bloom() {
  const ref = useRef();
  const t = useRef(0);
  useFrame((_, dt) => {
    if (t.current > 1.9) return;
    t.current += Math.min(dt, 0.1);
    ref.current?.children.forEach((m, i) => {
      const a = (i / DROPS.length) * Math.PI * 2;
      const k = (t.current - 0.84) * 1.5 - (i % 5) * 0.08;
      m.visible = k > 0 && k < 1;
      if (m.visible) m.position.set(Math.cos(a) * k * 0.9, 0.7 + Math.sin(k * Math.PI) * 1.1, Math.sin(a) * k * 0.9);
    });
  });
  return (
    <NoRay>
      <group ref={ref}>
        {DROPS.map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.07, 8, 6]} />
            <meshBasicMaterial color={['#F9A8C9', '#FFD166', '#FFFFFF'][i % 3]} />
          </mesh>
        ))}
      </group>
    </NoRay>
  );
}

/* Bobbing drop over plants that still need water today. */
function ThirstyDrop({ y }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = y + Math.sin(clock.elapsedTime * 2.6) * 0.06;
  });
  return (
    <NoRay>
      <group ref={ref} position={[0, y, 0]}>
        <mesh>
          <sphereGeometry args={[0.1, 14, 10]} />
          <meshBasicMaterial color="#4FB4F2" />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <coneGeometry args={[0.083, 0.18, 14]} />
          <meshBasicMaterial color="#4FB4F2" />
        </mesh>
        <mesh position={[-0.035, 0.02, 0.085]}>
          <sphereGeometry args={[0.025, 8, 6]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      </group>
    </NoRay>
  );
}

// Batch stems, leaves and petals into one draw call per bed.
function Daisies({ palette, base = 0.2 }) {
  const flowers = useRef();
  useLayoutEffect(() => {
    const mesh = flowers.current;
    const part = new THREE.Object3D();
    let index = 0;
    function paint(x, y, z, sx, sy, sz, angle, color) {
      part.position.set(x, y, z);
      part.scale.set(sx, sy, sz);
      part.rotation.set(0, angle, 0);
      part.updateMatrix();
      mesh.setMatrixAt(index, part.matrix);
      mesh.setColorAt(index++, new THREE.Color(color));
    }
    for (let i = 0; i < 12; i++) {
      const x = -1 + (i % 6) * 0.4;
      const z = i < 6 ? -0.18 : 0.18;
      const h = 0.22 + seeded(i + palette * 12) * 0.2;
      paint(x, h / 2, z, 0.022, h / 2, 0.022, 0, '#397a49');
      paint(x + 0.06, h / 2, z, 0.1, 0.034, 0.054, i, '#66b952');
      const color = ['#fff6d9', '#ff8296', '#bc9cff', '#ffad55'][(i + palette) % 4];
      for (let j = 0; j < 6; j++) {
        const a = j * Math.PI / 3 + i;
        paint(x + Math.cos(a) * 0.087, h, z - Math.sin(a) * 0.087, 0.083, 0.043, 0.053, a, color);
      }
      paint(x, h + 0.038, z, 0.067, 0.05, 0.067, 0, '#ffc332');
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [palette]);
  return (
    <NoRay position={[0, base, 0]}>
      <instancedMesh ref={flowers} args={[undefined, undefined, 12 * 9]} receiveShadow>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial />
      </instancedMesh>
    </NoRay>
  );
}

const GardenGround = React.memo(function GardenGround({ g, ecoPatio }) {
  const half = g / 2;
  const grass = useMemo(() => makeGrassSheet(g), [g]);
  useEffect(() => () => grass.dispose(), [grass]);

  const { night } = useSky();
  // Shared falloff texture avoids four extra real-time lights on phones.
  const glow = useMemo(() => canvasTex(128, 128, (ctx) => {
    const falloff = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    falloff.addColorStop(0, '#fff');
    falloff.addColorStop(0.45, '#ffffff55');
    falloff.addColorStop(1, '#ffffff00');
    ctx.fillStyle = falloff;
    ctx.fillRect(0, 0, 128, 128);
  }), []);
  useEffect(() => () => glow.dispose(), [glow]);

  const treeSpots = [
    [-half - 1.3, -half - 1.1, 0, 1.15],
    [half + 1.4, -half - 1.2, 1, 1.25],
    [-half - 1.4, 0.1 * g, 0, 0.95],
    [half + 1.4, (ecoPatio ? 0.38 : 0.15) * g, 1, 1.1], // clear of the patio when it is built
    [0.1 * g, -half - 1.4, 0, 1.05],
    [-0.25 * g, -half - 1.2, 1, 0.95],
    [-half - 1.3, half + 1.2, 1, 1.0],
  ];

  return (
    <group>
      <Surroundings g={g} half={half + 2.9} />
      <NoRay>
        <mesh position={[0, -0.045, 0]} receiveShadow>
          <boxGeometry args={[g, 0.1, g]} />
          <meshStandardMaterial map={grass} roughness={1} />
        </mesh>
      </NoRay>
      <NoRay>
        {[-1, 1].flatMap((side) => [-0.36, 0.28].map((offset) => (
          <group key={side + '/' + offset} position={[side * (half + 0.06), 0, g * offset]}>
            <Box p={[0, 0.41, 0]} s={[0.15, 0.82, 0.15]} c="#89553B" />
            <Cyl p={[0, 0.81, 0]} rt={0.18} rb={0.115} h={0.095} c="#364E4F" />
            <Cyl p={[0, 1, 0]} rt={0.15} rb={0.12} h={0.29} seg={6} c="#FFE3A4" emissive={night > 0.2 ? '#FFB448' : undefined} />
            <Cone p={[0, 1.23, 0]} r={0.24} h={0.21} seg={6} c="#375454" />
            <Ball p={[0, 1.35, 0]} r={0.045} c="#F6B749" />
            <sprite position={[0, 1, 0]} scale={[1.55, 1.55, 1]}>
              <spriteMaterial map={glow} opacity={night * 0.58} color="#FFB244" depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
            <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[4.6, 4.6]} />
              <meshBasicMaterial map={glow} transparent opacity={night * 0.42} color="#FFBE61" depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
          </group>
        )))}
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
          {[-1, 1].map((side) => (
            <Box key={side} p={[0, 0.18, side * 0.4]} s={[2.48, 0.12, 0.08]} c="#cd8954" />
          ))}
          <Daisies palette={bi} />
        </group>
      ))}
      {/* Keep loose wildflowers beyond the buildable tiles. */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (half + 0.58), 0, -g * 0.2]}
          rotation={[0, Math.PI / 2, 0]} scale={0.85}>
          <Daisies palette={side < 0 ? 0 : 1} base={0} />
        </group>
      ))}
      <Picket g={g} />
    </group>
  );
});

/* Small rooms and lawns for shop pictures. */
export function RoomSample({ g = 3, wallpaper = 'wall_cream', flooring = 'floor_honey_oak', windows = [] }) {
  const half = g / 2;
  const wp = getItemVariant(wallpaper, 0);
  const fl = getItemVariant(flooring, 0);
  const wall = useMemo(() => makeWallTexture(wallpaper, wp.primary, wp.secondary, g), [wallpaper, wp.primary, wp.secondary, g]);
  const floor = useMemo(() => makeFloorSheet(flooring, fl.primary, fl.secondary, g), [flooring, fl.primary, fl.secondary, g]);
  return (
    <group>
      <Box p={[0, -0.2, 0]} s={[g + 0.5, 0.3, g + 0.5]} c="#7C5032" />
      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[g, 0.1, g]} />
        <meshStandardMaterial map={floor} roughness={0.75} />
      </mesh>
      <mesh position={[0, WALL_H / 2, -half - 0.12]}>
        <boxGeometry args={[g + 0.5, WALL_H, 0.25]} />
        <meshStandardMaterial map={wall} roughness={0.9} />
      </mesh>
      <mesh position={[-half - 0.12, WALL_H / 2, 0]}>
        <boxGeometry args={[0.25, WALL_H, g + 0.5]} />
        <meshStandardMaterial map={wall} roughness={0.9} />
      </mesh>
      <Box p={[0, WALL_H + 0.04, -half - 0.12]} s={[g + 0.6, 0.09, 0.33]} c="#8C5E3C" />
      <Box p={[-half - 0.12, WALL_H + 0.04, 0]} s={[0.33, 0.09, g + 0.6]} c="#8C5E3C" />
      {windows.map((x) => (
        <Window key={x} position={[x + 0.5 - half, 1.6, -half + 0.01]} />
      ))}
    </group>
  );
}

export function LawnSample({ g }) {
  const grass = useMemo(() => makeGrassSheet(g), [g]);
  return (
    <group>
      <Box p={[0, -0.45, 0]} s={[g + 1, 0.7, g + 1]} c="#B98655" />
      <mesh position={[0, -0.045, 0]}>
        <boxGeometry args={[g + 1, 0.1, g + 1]} />
        <meshStandardMaterial map={grass} roughness={1} />
      </mesh>
      <Picket g={g} />
    </group>
  );
}

export const EcoPatio = React.memo(function EcoPatio({ g }) {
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
});

/* -------------------------------------------------------------------------- */
/* Camera rig: orbit/zoom (clamped above the floor) + smooth follow           */
/* -------------------------------------------------------------------------- */

function CameraRig({ g, zone, raised, visualPos, azimuthRef, startTarget }) {
  const controls = useRef();
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const { width, height } = useThree((s) => s.size);
  const lookY = zone === 'indoor' ? 0.1 : 0.6;
  const desired = useMemo(() => new THREE.Vector3(), []);

  useLayoutEffect(() => {
    const startX = zone === 'indoor' ? 0 : startTarget.x; // the room stays centred
    const dist = zone === 'indoor' ? 6.5 + g * 1.5 : 12 + g * 1.05;
    const az = 0; // straight on, so W walks directly away from the camera
    const polar = 0.95;
    camera.zoom = Math.min(1, Math.max(0.52, aspect / 1.25)); // step back on narrow phone screens
    camera.position.set(
      startX + dist * Math.sin(polar) * Math.sin(az),
      lookY + dist * Math.cos(polar),
      startTarget.z + dist * Math.sin(polar) * Math.cos(az)
    );
    camera.near = 0.5;
    camera.far = 200;
    camera.updateProjectionMatrix();
    if (controls.current) {
      controls.current.target.set(startX, lookY, startTarget.z);
      controls.current.update();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zone, g, aspect]);

  // Slide the picture up so the dock or the decorate tray doesn't cover it.
  useLayoutEffect(() => {
    camera.setViewOffset(width, height, 0, raised ? height * 0.13 : 34, width, height);
  }, [camera, width, height, raised]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    // Indoors the view stays near the middle of the room; outdoors it follows the student.
    const lim = zone === 'indoor' ? g * 0.12 : g / 2;
    desired.set(
      zone === 'indoor' ? 0 : THREE.MathUtils.clamp(visualPos.current.x, -lim, lim),
      lookY,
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
      minAzimuthAngle={zone === 'indoor' ? 0 : -Infinity}
      maxAzimuthAngle={zone === 'indoor' ? Math.PI / 2 - 0.05 : Infinity}
    />
  );
}

// Height of each fully grown plant, for placing labels above it.
const PLANT_TOP = {
  garden_sapling: 1.65,
  garden_frangipani: 1.5,
  garden_flowerbed: 0.55,
  garden_rain_bioswale: 0.5,
  garden_bamboo: 2,
  special_mystery_planter: 0.95,
};

/* -------------------------------------------------------------------------- */
/* Scene                                                                      */
/* -------------------------------------------------------------------------- */

const tileAt = (point, g) => ({
  x: THREE.MathUtils.clamp(Math.floor(point.x + g / 2), 0, g - 1),
  y: THREE.MathUtils.clamp(Math.floor(point.z + g / 2), 0, g - 1),
});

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
    nearby,
    stationHints,
    bot,
    host,
    avatar,
    plantFx,
    canTend,
    greet,
    remaining,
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
  const startTarget = useMemo(() => ({ x: tx, z: tz }), []); // eslint-disable-line react-hooks/exhaustive-deps

  const [hoverTile, setHoverTile] = useState(null);
  const [hoverItem, setHoverItem] = useState(null);
  useCursor(Boolean(hoverTile) || Boolean(hoverItem));

  const initialFx = useRef(plantFx);
  const today = getLocalDateKey();
  const sky = useSky();
  const showGhost = canDecorate && ghostItem && hoverTile;
  const ghostValid = showGhost ? canPlaceAt(hoverTile.x, hoverTile.y) : false;

  return (
    <>
      <Backdrop top={zone === 'indoor' ? sky.room : sky.top} low={zone === 'indoor' ? (sky.night > 0.5 ? '#766583' : '#EAB78B') : sky.low} />
      <hemisphereLight args={[sky.hemi, zone === 'indoor' ? '#D9B48C' : '#A8D49A', sky.hemiI * (zone === 'indoor' ? 1.35 : 1)]} />
      <ambientLight intensity={0.32 + sky.night * 0.11} color="#FFF0DC" />
      <directionalLight position={[-4, 3, 6]} intensity={0.12 + sky.night * 0.64} color="#FFE4DC" />
      <directionalLight
        position={[g * 0.7, g * 1.3 + 4, g * 0.6]}
        intensity={sky.sunI * (zone === 'indoor' ? 0.9 : 1)}
        color={sky.sun}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-radius={3}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
        shadow-camera-left={-(g / 2 + 5)}
        shadow-camera-right={g / 2 + 5}
        shadow-camera-top={g / 2 + 5}
        shadow-camera-bottom={-(g / 2 + 5)}
        shadow-camera-near={1}
        shadow-camera-far={g * 3 + 30}
      />

      <CameraRig g={g} zone={zone} raised={canDecorate} visualPos={visualPos} azimuthRef={azimuthRef} startTarget={startTarget} />

      {zone === 'indoor' ? <IndoorRoom g={g} plot={plot} doorTile={doorTile} /> : <GardenGround g={g} ecoPatio={plot.plotTier?.ecoPatio} />}

      {/* One invisible surface picks tiles for walking and placing, in both zones */}
      <mesh
        position={[0, 0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
        onClick={(e) => {
          if (e.delta > 5) return;
          e.stopPropagation();
          const t = tileAt(e.point, g);
          onTileClick(t.x, t.y);
        }}
        onPointerMove={(e) => {
          e.stopPropagation();
          const t = tileAt(e.point, g);
          setHoverTile((h) => (h && h.x === t.x && h.y === t.y ? h : t));
        }}
        onPointerOut={() => setHoverTile(null)}
      >
        <planeGeometry args={[g, g]} />
      </mesh>
      {canDecorate && <gridHelper args={[g, g, '#FFFFFF', '#FFFFFF']} position={[0, 0.02, 0]} raycast={() => {}} material-transparent material-opacity={0.35} />}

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
        const plant = zone === 'garden' && isPlant(p.itemId);
        const growth = growthOf(p);
        const thirsty = plant && canTend && p.wateredOn !== today;
        const isNear = nearby?.instanceId === p.instanceId;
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
            <group rotation={[0, (-(p.rot || 0) * Math.PI) / 2, 0]}>
              <ItemModel itemId={p.itemId} variantIndex={p.variantIndex} growth={plant ? growth : undefined} />
            </group>
            {thirsty && !canDecorate && <ThirstyDrop y={(PLANT_TOP[p.itemId] || 1) * (0.42 + 0.19 * growth) + 0.3} />}
            {plantFx?.bloomed && plantFx !== initialFx.current && plantFx.instanceId === p.instanceId && <Bloom key={plantFx.id} />}
            {(isSelected || isMoving) && (
              <NoRay>
                <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.48, 0.58, 24]} />
                  <meshBasicMaterial color={isMoving ? '#38BDF8' : '#FBBF24'} />
                </mesh>
              </NoRay>
            )}
            {!canDecorate && (hoverItem === p.instanceId || isNear) && (
              <Label3D
                position={[0, hint ? 2.25 : plant ? (PLANT_TOP[p.itemId] || 1) * (0.42 + 0.19 * growth) + 0.75 : 1.6, 0]}
                text={
                  isNear
                    ? nearby.prompt
                    : plant
                    ? `${item.name}: ${growth >= GROWTH_MAX ? 'in bloom' : `growing ${growth}/${GROWTH_MAX}`}`
                    : item.name
                }
                bg={isNear ? '#FFC93C' : '#143C46'}
                color={isNear ? '#143C46' : '#FFFFFF'}
              />
            )}
          </group>
        );
      })}

      {/* 3D ghost preview for Decorate mode */}
      {showGhost && (
        <GhostCtx.Provider value={{ valid: ghostValid }}>
          <NoRay position={[hoverTile.x + 0.5 - half, 0.01, hoverTile.y + 0.5 - half]}>
            <group rotation={[0, (-(ghostItem.rot || 0) * Math.PI) / 2, 0]}>
              <ItemModel itemId={ghostItem.itemId} variantIndex={ghostItem.variantIndex} />
            </group>
          </NoRay>
        </GhostCtx.Provider>
      )}

      {host && (
        <group
          onClick={(e) => {
            if (e.delta > 5) return;
            e.stopPropagation();
            host.onClick();
          }}
        >
          <HostCharacter
            avatar={plot.avatar}
            name={host.name}
            position={[host.x + 0.5 - half, 0, host.y + 0.5 - half]}
            visitor={visualPos}
            near={nearby?.kind === 'host'}
          />
        </group>
      )}

      {bot && (
        <group
          onClick={(e) => {
            if (e.delta > 5) return;
            e.stopPropagation();
            bot.onClick();
          }}
        >
          <SiteBot3D
            position={[bot.x + 0.5 - half, 0, bot.y + 0.5 - half]}
            lookAt={visualPos}
            done={bot.done}
            near={nearby?.kind === 'bot'}
          />
        </group>
      )}

      <Avatar3D
        key={`${zone}-${g}`}
        avatar={avatar}
        zone={zone}
        gridSize={g}
        walking={walking}
        visualPos={visualPos}
        remaining={remaining}
        greet={greet}
      />
    </>
  );
}

export default function WorldScene({ skyMode, ...props }) {
  const sky = useTimeOfDay(skyMode);
  return (
    <Canvas
      shadows="soft"
      dpr={[1, 1.75]}
      flat
      camera={{ fov: 32, position: [10, 14, 14], near: 0.5, far: 200 }}
      gl={{ antialias: true, preserveDrawingBuffer: false }}
      style={{ width: '100%', height: '100%', touchAction: 'none' }}
      onPointerMissed={() => {}}
    >
      <TimeCtx.Provider value={sky}>
        <Scene key={`${props.placeId}-${props.zone}-${props.gridSize}`} {...props} />
      </TimeCtx.Provider>
    </Canvas>
  );
}

