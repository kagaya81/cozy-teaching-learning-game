import React from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { cached, fabric } from './geo.js';

/* Mesh helpers. Geometry is shared, so nothing here disposes it. */

// Shade grazing angles in warm ink, keeping the original lighting and fabric detail.
// This shares the standard material pass across the world and portrait renderers.
function inkEdges(shader) {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `float facing = abs(dot(normal, normalize(vViewPosition)));
     float ink = 1.0 - smoothstep(0.12, 0.46, facing);
     outgoingLight *= mix(vec3(1.0), vec3(0.43, 0.28, 0.24), ink);
     #include <opaque_fragment>`
  );
}

export function Mat({ c, tex, two, glow, rough = 0.82, ...rest }) {
  return (
    <meshStandardMaterial
      onBeforeCompile={inkEdges}
      color={c}
      roughness={rough}
      map={tex ? fabric(tex) : null}
      side={two ? THREE.DoubleSide : THREE.FrontSide}
      emissive={glow || '#000000'}
      emissiveIntensity={glow ? 0.7 : 0}
      {...rest}
    />
  );
}

export function Piece({ g, c, tex, two, glow, rough, mat, shadow = true, children, ...rest }) {
  return (
    <mesh geometry={g} dispose={null} castShadow={shadow} receiveShadow {...rest}>
      {children || <Mat c={c} tex={tex} two={two} glow={glow} rough={rough} {...mat} />}
    </mesh>
  );
}

export const boxOf = (w, h, d, r = 0.012) =>
  cached(`bx${[w, h, d, r]}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w * 0.48, h * 0.48, d * 0.48)));
export const ballOf = (seg = 20) => cached(`bl${seg}`, () => new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)));
export const cylOf = (rt, rb, h, seg = 20) => cached(`cy${[rt, rb, h, seg]}`, () => new THREE.CylinderGeometry(rt, rb, h, seg));
export const ringOf = (r, t, arc = Math.PI * 2) => cached(`rg${[r, t, arc]}`, () => new THREE.TorusGeometry(r, t, 10, 28, arc));

export const Box = ({ s, r, p, ...rest }) => <Piece g={boxOf(...s, r)} position={p} {...rest} />;
export const Ball = ({ r, p, s = [1, 1, 1], ...rest }) => (
  <Piece g={ballOf()} position={p} scale={[r * s[0], r * s[1], r * s[2]]} {...rest} />
);
export const Cyl = ({ rt, rb = rt, h, p, ...rest }) => <Piece g={cylOf(rt, rb, h)} position={p} {...rest} />;
export const Ring = ({ r, t, arc, p, ...rest }) => <Piece g={ringOf(r, t, arc)} position={p} {...rest} />;
