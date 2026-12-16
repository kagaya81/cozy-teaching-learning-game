import React, { useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import CharacterModel from './CharacterModel.jsx';
import { poseRig, useRig } from './rig.js';

/*
  Pictures of the 3D character and props for the interface. One small hidden renderer draws each picture
  once and keeps it, so a shop page of outfits costs no more than a page of images.
*/

// What each picture looks at: [height, how much fits, turn].
const FRAMES = {
  full: [0.69, 1.52, 0.22],
  head: [1.03, 0.86, 0.2],
  hat: [1.1, 0.92, 0.4],
  glasses: [0.95, 0.74, 0.3],
  top: [0.55, 0.78, 0.3],
  bottom: [0.22, 0.62, 0.45],
  shoes: [0.1, 0.36, 0.7],
  bag: [0.52, 0.92, 2.55],
  front: [0.45, 0.82, 0.55],
  handheld: [0.63, 0.74, -0.35],
  fullBody: [0.69, 1.52, 0.35],
};

// The angle that shows an item best in the shop and wardrobe.
export const frameFor = (item) =>
  ['bag_toolpouch', 'bag_satchel', 'bag_tote'].includes(item.id) ? 'front' : item.id === 'glasses_field_goggles' ? 'top' : item.slot;

const pictures = new Map();
const waiting = [];
const wanted = new Map(); // how many pictures on screen need each key
const listeners = new Set();
const tell = () => listeners.forEach((fn) => fn());
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

function pictureKey(avatar, frame) {
  const worn = avatar.equipped || {};
  return JSON.stringify([
    frame,
    avatar.appearance,
    Object.entries(worn).filter(([, id]) => id).map(([slot, id]) => [slot, id, avatar.equippedVariants?.[id] || 0]).sort(),
  ]);
}

export function Lights({ shadows = false }) {
  return (
    <>
      <hemisphereLight args={['#FFFFFF', '#E6D8C4', 1.5]} />
      <ambientLight intensity={0.45} />
      <directionalLight
        position={[2.2, 4, 5]}
        intensity={1.75}
        color="#FFF6E8"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.02}
        shadow-camera-left={-1.6}
        shadow-camera-right={1.6}
        shadow-camera-top={1.8}
        shadow-camera-bottom={-1.6}
      />
    </>
  );
}

function aim(camera, [y, span], fov) {
  const d = span / 2 / Math.tan((fov * Math.PI) / 360);
  camera.near = 0.5;
  camera.far = 40;
  camera.updateProjectionMatrix();
  camera.position.set(0, y + d * 0.09, d);
  camera.lookAt(0, y, 0);
  camera.updateMatrixWorld();
}

// Looks at an object from a given turn and height, at the distance where it just fills the picture.
function fit(camera, object, { turn = 0.5, tilt = 0.42, focus, margin = 1.1 }) {
  object.updateWorldMatrix(true, true);
  const box = focus
    ? new THREE.Box3(new THREE.Vector3(...focus[0]), new THREE.Vector3(...focus[1]))
    : new THREE.Box3().setFromObject(object, true);
  if (box.isEmpty()) return;
  const back = new THREE.Vector3(Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt));
  const right = new THREE.Vector3(0, 1, 0).cross(back).normalize();
  const up = back.clone().cross(right);
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(
    (i) => new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)
  );
  const middle = (axis) => {
    const along = corners.map((c) => c.dot(axis));
    return (Math.min(...along) + Math.max(...along)) / 2;
  };
  const centre = right.clone().multiplyScalar(middle(right)).addScaledVector(up, middle(up)).addScaledVector(back, middle(back));
  const slope = Math.tan((camera.fov * Math.PI) / 360) / margin;
  const far = Math.max(
    ...corners.map((c) => {
      const p = c.clone().sub(centre);
      return p.dot(back) + Math.max(Math.abs(p.dot(right)), Math.abs(p.dot(up))) / slope;
    })
  );
  camera.near = Math.max(0.1, far - 40);
  camera.far = far + 60;
  camera.position.copy(centre).addScaledVector(back, far);
  camera.lookAt(centre);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

function Shooter() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  // React can replay renders. Only remove the queued request after rendering it.
  const job = useSyncExternalStore(subscribe, () => waiting[0] || null);
  const subject = useRef();

  useLayoutEffect(() => {
    if (!job) return undefined;
    if (job.fit) fit(camera, subject.current, job.fit);
    else aim(camera, FRAMES[job.frame] || FRAMES.full, camera.fov);
    gl.render(scene, camera);
    pictures.set(job.key, gl.domElement.toDataURL('image/png'));
    const t = setTimeout(() => {
      if (waiting[0] === job) waiting.shift();
      tell();
    }, 0);
    return () => clearTimeout(t);
  }, [job, gl, scene, camera]);

  return job ? (
    <group key={job.key} ref={subject} rotation={[0, job.fit ? 0 : (FRAMES[job.frame] || FRAMES.full)[2], 0]}>
      {job.draw()}
    </group>
  ) : null;
}

// Address of a picture, or undefined while it is being drawn. `makeJob` gives { draw, frame | fit }.
export function usePicture(key, makeJob) {
  const src = useSyncExternalStore(subscribe, () => pictures.get(key));
  const make = useRef(makeJob);
  make.current = makeJob;
  useEffect(() => {
    if (pictures.has(key)) return undefined;
    wanted.set(key, (wanted.get(key) || 0) + 1);
    if (!waiting.some((j) => j.key === key)) {
      waiting.push({ key, ...make.current() });
      tell();
    }
    return () => {
      // Nobody is looking any more: don't spend time drawing it.
      const left = wanted.get(key) - 1;
      wanted.set(key, left);
      const at = waiting.findIndex((j) => j.key === key);
      if (left < 1 && at >= 0) {
        waiting.splice(at, 1);
        if (at === 0) tell();
      }
    };
  }, [key]);
  return src;
}

export function Picture({ src, size, className = '' }) {
  return (
    <span className={`block shrink-0 ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      {src && <img src={src} alt="" width={size} height={size} draggable="false" className="block h-full w-full" />}
    </span>
  );
}

export class Quiet extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function PortraitStudio() {
  return (
    <div aria-hidden="true" style={{ position: 'fixed', left: -9999, top: 0, width: 256, height: 256, pointerEvents: 'none' }}>
      <Quiet>
        <Canvas flat frameloop="never" dpr={1} camera={{ fov: 12, near: 0.5, far: 40 }} gl={{ alpha: true, antialias: true }}>
          <Lights />
          <Shooter />
        </Canvas>
      </Quiet>
    </div>
  );
}

export function mergeLook(avatar, change) {
  if (!change) return avatar;
  return {
    appearance: { ...avatar.appearance, ...change.appearance },
    equipped: { ...avatar.equipped, ...change.equipped },
    equippedVariants: { ...avatar.equippedVariants, ...change.equippedVariants },
  };
}

export default function AvatarPortrait({ avatar, previewOverride, frame = 'full', size = 96, className = '' }) {
  const merged = mergeLook(avatar, previewOverride);
  // Close-ups of the head leave out whatever is in the hand.
  const look = ['head', 'hat', 'glasses'].includes(frame) ? mergeLook(merged, { equipped: { handheld: null } }) : merged;
  const key = pictureKey(look, frame);
  const src = usePicture(key, () => ({ frame, draw: () => <CharacterModel avatar={look} /> }));
  return <Picture src={src} size={size} className={className} />;
}

/* ------------------------------ live character ----------------------------- */

function Performer({ avatar, turn, waving, x = 0 }) {
  const rig = useRig();
  const root = useRef();
  useFrame((_, dt) => {
    poseRig(rig, Math.min(dt, 0.1), { waving, holding: Boolean(avatar.equipped?.handheld) });
    if (root.current) root.current.rotation.y += (turn.current - root.current.rotation.y) * Math.min(1, dt * 10);
  });
  return (
    <group position={[x, 0, 0]}>
      <group ref={root} rotation={[0, turn.current, 0]}>
        <CharacterModel avatar={avatar} rig={rig} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow>
        <circleGeometry args={[0.36, 40]} />
        <meshStandardMaterial color="#C4DAD8" />
      </mesh>
    </group>
  );
}

function StageCamera({ span, wide }) {
  const camera = useThree((s) => s.camera);
  const { width, height } = useThree((s) => s.size);
  useLayoutEffect(() => {
    const aspect = width / height;
    aim(camera, [0.68, Math.max(span, wide / aspect)], camera.fov);
  }, [camera, width, height, span, wide]);
  return null;
}

// Character you can turn by dragging. `cast` shows several side by side.
export function CharacterStage({ avatar, cast, waving = false, className = '', label = 'Your character. Drag to turn.' }) {
  const turn = useRef(0.2);
  const drag = useRef(null);
  const people = useMemo(() => cast || [{ avatar, waving }], [cast, avatar, waving]);
  return (
    <div
      role="img"
      aria-label={label}
      className={`cursor-grab touch-pan-y select-none active:cursor-grabbing ${className}`}
      onPointerDown={(e) => {
        drag.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (drag.current === null) return;
        turn.current += (e.clientX - drag.current) * 0.012;
        drag.current = e.clientX;
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    >
      <Quiet>
        <Canvas flat shadows="soft" dpr={[1, 2]} camera={{ fov: 14, near: 0.5, far: 40 }} gl={{ alpha: true, antialias: true }}>
          <StageCamera span={1.62} wide={people.length > 1 ? 2.1 : 1.1} />
          <Lights shadows />
          {people.map((p, i) => (
            <Performer key={i} avatar={p.avatar} waving={p.waving} turn={turn} x={(i - (people.length - 1) / 2) * 1.02} />
          ))}
        </Canvas>
      </Quiet>
    </div>
  );
}
