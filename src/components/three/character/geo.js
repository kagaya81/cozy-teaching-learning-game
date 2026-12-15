import * as THREE from 'three';

/*
  Modelling tools for the characters. Everything is built from two smooth surfaces, the head and
  the body, so eyes, pockets, zips and bands are cut from the surface they sit on and follow it
  exactly. Units are tiles; the character stands 1.3 tall, facing +z. Angle 0 is the front.
*/

const cache = new Map();
// Geometry is shared by every copy of a character (world, shop pictures, previews).
export function cached(key, build) {
  if (!cache.has(key)) cache.set(key, build());
  return cache.get(key);
}

const { lerp, smoothstep, clamp } = THREE.MathUtils;

/* ---------------------------------- head ---------------------------------- */

export const HEAD_Y = 1.0;
const HEAD = { a: 0.288, b: 0.262, c: 0.256, n: 2.35 };
const cheek = (y) => 1 + 0.055 * (1 - smoothstep(y, -0.16, 0.12)) - 0.1 * (1 - smoothstep(y, -0.262, -0.15));

// Point on the head at a compass angle and a tilt from the crown (0) to the chin (PI).
export function headAt(az, pol, k = 1) {
  const d = new THREE.Vector3(Math.sin(pol) * Math.sin(az), Math.cos(pol), Math.sin(pol) * Math.cos(az));
  const { a, b, c, n } = HEAD;
  const r = (Math.abs(d.x / a) ** n + Math.abs(d.y / b) ** n + Math.abs(d.z / c) ** n) ** (-1 / n);
  d.multiplyScalar(r);
  d.x *= cheek(d.y);
  return d.multiplyScalar(k);
}

// Point on the head at a compass angle and a height.
export function headRing(az, y, off = 0) {
  const { a, b, c, n } = HEAD;
  const m = (1 - Math.min(1, Math.abs(y / b)) ** n) ** (1 / n);
  const r = (Math.abs(Math.sin(az) / (a * cheek(y))) ** n + Math.abs(Math.cos(az) / c) ** n) ** (-1 / n) * m + off;
  return new THREE.Vector3(Math.sin(az) * r, y, Math.cos(az) * r);
}

export function headZ(x, y) {
  const { a, b, c, n } = HEAD;
  const s = 1 - Math.abs(x / (a * cheek(y))) ** n - Math.abs(y / b) ** n;
  return c * Math.max(0, s) ** (1 / n);
}

/* --------------------------------- grids ---------------------------------- */

function grid(rows, cols, point, { closed = false, uv = [1, 1] } = {}) {
  const pos = [];
  const uvs = [];
  const idx = [];
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= cols; j++) {
      const p = point(i / rows, j / cols);
      pos.push(p.x, p.y, p.z);
      uvs.push((j / cols) * uv[0], (i / rows) * uv[1]);
    }
  }
  const w = cols + 1;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const a = i * w + j;
      idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (closed) {
    // Join the seam so it doesn't show as a line.
    const nrm = g.attributes.normal;
    const v = new THREE.Vector3();
    const u = new THREE.Vector3();
    for (let i = 0; i <= rows; i++) {
      v.fromBufferAttribute(nrm, i * w).add(u.fromBufferAttribute(nrm, i * w + cols)).normalize();
      nrm.setXYZ(i * w, v.x, v.y, v.z);
      nrm.setXYZ(i * w + cols, v.x, v.y, v.z);
    }
  }
  return g;
}

export const headGeo = () =>
  cached('head', () => grid(28, 40, (v, u) => headAt(u * Math.PI * 2, v * Math.PI), { closed: true }));

// Round patch lying on the face: eyes, pupils, blush.
export const facePatch = (cx, cy, rx, ry, off, tilt = 0) =>
  cached(`fp${[cx, cy, rx, ry, off, tilt]}`, () =>
    grid(5, 28, (v, u) => {
      const t = u * Math.PI * 2;
      const ex = Math.cos(t) * rx * v;
      const ey = Math.sin(t) * ry * v;
      const x = cx + ex * Math.cos(tilt) - ey * Math.sin(tilt);
      const y = cy + ex * Math.sin(tilt) + ey * Math.cos(tilt);
      return new THREE.Vector3(x, y, headZ(x, y) + off + 0.003 * (1 - v * v));
    })
  );

// Line drawn on the face: brows, mouth, lashes.
export const faceLine = (pts, r, off = 0.002, taper = 0) =>
  cached(`fl${pts}|${r}|${off}|${taper}`, () =>
    tube(
      pts.map(([x, y, lift = 0]) => new THREE.Vector3(x, y, headZ(x, y) + off + lift)),
      pts.map((_, i) => r * (1 - taper * Math.abs((i / (pts.length - 1)) * 2 - 1) ** 2)),
      { seg: 8, rows: 14 }
    )
  );

// Band around the head between two heights, for goggles and visors.
export const headBand = (y0, y1, a0, a1, off) =>
  cached(`hb${[y0, y1, a0, a1, off]}`, () =>
    grid(5, 26, (v, u) => headRing(lerp(a0, a1, u), lerp(y1, y0, v), off + 0.012 * Math.sin(v * Math.PI)), {})
  );

/* ---------------------------------- hair ---------------------------------- */

// Hair adds height at the crown, so the top of the head reads as round and full.
const crown = (p) => {
  const across = Math.min(1, (p.x / 0.33) ** 2 + (p.z / 0.31) ** 2);
  if (p.y > 0) p.y += 0.082 * (1 - across) * smoothstep(p.y, 0, 0.12);
  return p;
};

// Hair cap. front/side/back say how far down it reaches (tilt from the crown).
export const hairCap = (front, side, back, k) =>
  cached(`cap${[front, side, back, k]}`, () => {
    const reach = (az) => {
      const t = Math.abs(Math.atan2(Math.sin(az), Math.cos(az))) / Math.PI;
      return t < 0.5 ? lerp(front, side, smoothstep(t, 0.12, 0.5)) : lerp(side, back, smoothstep(t, 0.5, 0.8));
    };
    return grid(
      18,
      44,
      (v, u) => {
        const az = u * Math.PI * 2;
        const edge = smoothstep(v, 0.8, 1);
        return crown(headAt(az, v * reach(az), lerp(k, 1.0, edge * edge)));
      },
      { closed: true }
    );
  });

// Lock of hair swept over the head. Each stop: [angle, tilt, distance from the head, radius].
export const lock = (stops, thick = 0.5) =>
  cached(`lk${stops}|${thick}`, () => {
    // Locks grow out of the cap: they start small and sunk in.
    const pts = stops.map(([az, pol, k], i) => crown(headAt(az, pol, i ? k : k - 0.07)));
    return tube(pts, stops.map((s, i) => (i ? s[3] : s[3] * 0.5)), { seg: 12, rows: 20, thick, outs: pts.map((p) => p.clone().normalize()) });
  });

/* ---------------------------------- tubes --------------------------------- */

// Smooth tube with a radius at each point. `thick` flattens it towards `outs`.
export function tube(pts, radii, { seg = 14, rows = 12, thick = 1, outs = null, cap = true } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const n = pts.length - 1;
  const at = (list, t) => {
    const f = clamp(t * n, 0, n);
    const i = Math.min(n - 1, Math.floor(f));
    return [list[i], list[i + 1], f - i];
  };
  const steps = [];
  for (let i = 0; i <= rows; i++) steps.push(i / rows);
  if (cap) steps.unshift(0), steps.push(1);
  const last = steps.length - 1;
  return grid(
    last,
    seg,
    (v, u) => {
      const i = Math.round(v * last);
      const t = steps[i];
      const p = curve.getPoint(t);
      const tan = curve.getTangent(clamp(t, 0.001, 0.999));
      const [r0, r1, f] = at(radii, t);
      const r = cap && (i === 0 || i === last) ? 0.0001 : lerp(r0, r1, f * f * (3 - 2 * f));
      let out = new THREE.Vector3(0, 0, 1);
      if (outs) {
        const [a, b, g] = at(outs, t);
        out = a.clone().lerp(b, g);
      } else if (Math.abs(tan.z) > 0.9) out.set(0, 1, 0);
      out.addScaledVector(tan, -out.dot(tan)).normalize();
      const side = new THREE.Vector3().crossVectors(tan, out);
      const th = u * Math.PI * 2;
      return p.addScaledVector(side, Math.cos(th) * r).addScaledVector(out, Math.sin(th) * r * thick);
    },
    { closed: true, uv: [1, 2] }
  );
}

export const tubeOf = (pts, radii, opts = {}) =>
  cached(`tb${pts}|${radii}|${JSON.stringify(opts)}`, () => tube(pts.map((p) => new THREE.Vector3(...p)), radii, opts));

/* ---------------------------------- body ---------------------------------- */

// Body shapes: rows of [height, half width, half depth].
export const TORSO = [
  [0.33, 0.148, 0.116],
  [0.345, 0.163, 0.129],
  [0.42, 0.168, 0.134],
  [0.52, 0.157, 0.128],
  [0.62, 0.138, 0.116],
  [0.68, 0.117, 0.1],
  [0.72, 0.085, 0.079],
  [0.745, 0.062, 0.062],
];
export const COAT = [[0.2, 0.172, 0.14], [0.26, 0.172, 0.14], ...TORSO.slice(1)];
export const HIPS = [
  [0.235, 0.05, 0.05],
  [0.25, 0.118, 0.09],
  [0.29, 0.142, 0.108],
  [0.34, 0.143, 0.108],
  [0.4, 0.13, 0.1],
];

function sample(shape, y) {
  let i = 0;
  while (i < shape.length - 2 && y > shape[i + 1][0]) i++;
  const p = [shape[Math.max(0, i - 1)], shape[i], shape[i + 1], shape[Math.min(shape.length - 1, i + 2)]];
  const t = clamp((y - p[1][0]) / (p[2][0] - p[1][0]), 0, 1);
  const spline = (k) => {
    const m1 = ((p[2][k] - p[0][k]) / (p[2][0] - p[0][0])) * (p[2][0] - p[1][0]);
    const m2 = ((p[3][k] - p[1][k]) / (p[3][0] - p[1][0])) * (p[2][0] - p[1][0]);
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p[1][k] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p[2][k] + (t3 - t2) * m2;
  };
  return [spline(1), spline(2)];
}

export function bodyAt(shape, angle, y, off = 0) {
  const [rx, rz] = sample(shape, y);
  const n = 2.3;
  const r = (Math.abs(Math.sin(angle) / (rx + off)) ** n + Math.abs(Math.cos(angle) / (rz + off)) ** n) ** (-1 / n);
  return new THREE.Vector3(Math.sin(angle) * r, y, Math.cos(angle) * r);
}

/*
  Piece of cloth on a body shape. Each row: [height, start angle, end angle], bottom to top.
  With no rows it wraps the whole way round.
*/
export const cloth = (shape, name, { rows = null, y0, y1, off = 0, cols = 40 } = {}) =>
  cached(`cl${name}|${rows}|${y0}|${y1}|${off}|${cols}`, () => {
    const bottom = rows ? rows[0][0] : y0 ?? shape[0][0];
    const top = rows ? rows[rows.length - 1][0] : y1 ?? shape[shape.length - 1][0];
    const span = (y) => {
      if (!rows) return [0, Math.PI * 2];
      let i = 0;
      while (i < rows.length - 2 && y > rows[i + 1][0]) i++;
      const t = clamp((y - rows[i][0]) / (rows[i + 1][0] - rows[i][0] || 1), 0, 1);
      return [lerp(rows[i][1], rows[i + 1][1], t), lerp(rows[i][2], rows[i + 1][2], t)];
    };
    const steps = Math.max(2, Math.ceil((top - bottom) / 0.02));
    return grid(
      steps,
      cols,
      (v, u) => {
        const y = lerp(top, bottom, v);
        const [a0, a1] = span(y);
        return bodyAt(shape, lerp(a0, a1, u), y, off);
      },
      { closed: !rows, uv: [3, 3] }
    );
  });

// Dome for hats: half widths, height, and how square the crown is.
export const dome = (rx, h, rz, n = 2.3, flat = 1) =>
  cached(`dm${[rx, h, rz, n, flat]}`, () =>
    grid(
      14,
      40,
      (v, u) => {
        const t = v * Math.PI * 0.5;
        const s = Math.sin(t) ** (2 / n);
        const c = Math.min(flat, Math.cos(t) ** (2 / n));
        return new THREE.Vector3(Math.sin(u * Math.PI * 2) * s * rx, c * h, Math.cos(u * Math.PI * 2) * s * rz);
      },
      { closed: true }
    )
  );

// Hat brim: inner ellipse to outer ellipse, with droop and extra length at the front.
export const brim = (rx, rz, out, { front = 0, droop = 0, side = 0 } = {}) =>
  cached(`br${[rx, rz, out, front, droop, side]}`, () =>
    grid(
      8,
      44,
      (v, u) => {
        const a = u * Math.PI * 2;
        const w = v < 0.5 ? v * 2 : 2 - v * 2; // over the top, then back underneath
        const reach = out + front * Math.max(0, Math.cos(a)) ** 2;
        const y = -droop * w * w + side * Math.abs(Math.sin(a)) ** 2 * w * w - (v > 0.5 ? 0.012 * (1 - Math.abs(v - 0.75)) : 0);
        return new THREE.Vector3(Math.sin(a) * (rx + reach * w), y, Math.cos(a) * (rz + reach * w));
      },
      { closed: true }
    )
  );

/* ------------------------------ flat emblems ------------------------------ */

export const leafGeo = () =>
  cached('leaf', () => {
    const s = new THREE.Shape();
    s.moveTo(-0.5, -0.5);
    s.bezierCurveTo(-0.65, 0.1, -0.2, 0.5, 0.5, 0.5);
    s.bezierCurveTo(0.55, -0.15, 0.1, -0.6, -0.5, -0.5);
    return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 10 });
  });

export const boltGeo = () =>
  cached('bolt', () => {
    const s = new THREE.Shape([[0.12, 0.55], [-0.3, -0.06], [-0.02, -0.06], [-0.12, -0.55], [0.3, 0.1], [0.03, 0.1]].map((p) => new THREE.Vector2(...p)));
    return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false });
  });

export const gearGeo = () =>
  cached('gear', () => {
    const pts = [];
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const r = i % 4 < 2 ? 0.5 : 0.39;
      pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
    }
    return new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.08, bevelEnabled: false });
  });

/* --------------------------------- fabric --------------------------------- */

const fabrics = {};
// Fine woven flecks, multiplied over the garment colour.
export function fabric(kind) {
  if (!fabrics[kind]) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < (kind === 'knit' ? 0 : 2600); i++) {
      const r = Math.abs(Math.sin(i * 91.7) * 43758.5) % 1;
      const q = Math.abs(Math.sin(i * 17.3 + 4) * 24634.6) % 1;
      ctx.fillStyle = i % 2 ? 'rgba(40,40,50,0.13)' : 'rgba(255,255,255,0.5)';
      if (kind === 'denim') ctx.fillRect(r * 128, q * 128, 1, 4);
      else ctx.fillRect(r * 128, q * 128, 3, 1);
    }
    if (kind === 'knit') {
      ctx.strokeStyle = 'rgba(110,80,40,0.2)';
      ctx.lineWidth = 2;
      for (let x = 4; x < 128; x += 8) {
        ctx.beginPath();
        for (let y = 0; y <= 128; y += 4) ctx.lineTo(x + (y % 8 ? 2 : -2), y);
        ctx.stroke();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    fabrics[kind] = t;
  }
  return fabrics[kind];
}
