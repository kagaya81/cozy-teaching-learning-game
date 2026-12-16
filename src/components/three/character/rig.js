import { useMemo, useRef } from 'react';

/* Moving parts of a character, and the one function that poses them each frame. */
export function useRig() {
  const body = useRef();
  const head = useRef();
  const armL = useRef();
  const armR = useRef();
  const legL = useRef();
  const legR = useRef();
  const lids = useRef([]);
  const clock = useRef({ t: 0, wave: 0, next: 2 });
  return useMemo(() => ({ body, head, armL, armR, legL, legR, lids, clock }), []);
}

// Distance covered by one full left-right stride, in tiles.
const STRIDE = 1.45;

export function poseRig(rig, dt, { moving = false, travelled = 0, waving = false, holding = false } = {}) {
  const c = rig.clock.current;
  if (!rig.body.current || !rig.armL.current) return;
  c.t += dt;
  c.step = (c.step || 0) + (travelled / STRIDE) * Math.PI * 2;
  c.walk = (c.walk || 0) + ((moving ? 1 : 0) - (c.walk || 0)) * Math.min(1, dt * 10);
  c.wave += ((waving && !moving ? 1 : 0) - c.wave) * Math.min(1, dt * 7);

  const swing = Math.sin(c.step) * 0.62 * c.walk;
  const breath = Math.sin(c.t * 2.1);
  rig.legL.current.rotation.x = swing;
  rig.legR.current.rotation.x = -swing;
  rig.armL.current.rotation.x = -swing * 0.8 * (1 - c.wave) - c.wave * 0.66;
  rig.armL.current.rotation.z = -c.wave * (1.49 + Math.sin(c.t * 9) * 0.19) - breath * 0.012;
  rig.armR.current.rotation.x = swing * (holding ? 0.15 : 0.8);
  rig.armR.current.rotation.z = breath * 0.012;
  // A small rise as the legs pass each other, a slight sway, and a lean into the walk.
  rig.body.current.position.y = (0.5 + Math.cos(c.step * 2) * 0.5) * 0.014 * c.walk;
  rig.body.current.rotation.z = Math.cos(c.step) * 0.022 * c.walk;
  rig.body.current.rotation.x = 0.04 * c.walk;
  if (rig.head.current) {
    rig.head.current.position.y = breath * 0.003 * (1 - c.walk);
    rig.head.current.rotation.z = Math.sin(c.t * 0.7) * 0.02 * (1 - c.walk) + c.wave * 0.05;
  }

  // Blink every few seconds.
  const shut = c.t > c.next;
  if (c.t > c.next + 0.13) c.next = c.t + 2.2 + ((c.t * 7.3) % 2.6);
  for (const lid of rig.lids.current) if (lid) lid.visible = shut;
}
