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

export function poseRig(rig, dt, { moving = false, travelled = 0, waving = false, holding = false, pour = 0, cheer = 0, glance = 0 } = {}) {
  const c = rig.clock.current;
  if (!rig.body.current || !rig.armL.current) return;
  c.t += dt;
  c.step = (c.step || 0) + (travelled / STRIDE) * Math.PI * 2;
  c.walk = (c.walk || 0) + ((moving ? 1 : 0) - (c.walk || 0)) * Math.min(1, dt * 10);
  c.wave += ((waving && !moving ? 1 : 0) - c.wave) * Math.min(1, dt * 7);

  const swing = Math.sin(c.step) * 0.62 * c.walk;
  // One hop with a parabolic flight and a soft landing. Keep the planted foot grounded.
  const lift = 4 * cheer * (1 - cheer);
  const stride = Math.cos(c.step) * c.walk;
  rig.legL.current.position.y = 0.3 + Math.max(0, stride) * 0.048;
  rig.legR.current.position.y = 0.3 + Math.max(0, -stride) * 0.048;
  const breath = Math.sin(c.t * 2.1);
  rig.legL.current.rotation.x = swing;
  rig.legR.current.rotation.x = -swing;
  rig.armL.current.rotation.x = -swing * 0.8 * (1 - c.wave) - c.wave * 0.66;
  rig.armL.current.rotation.z = -c.wave * (1.49 + Math.sin(c.t * 9) * 0.19) - breath * 0.012 - lift * 1.36 - pour * 0.35;
  rig.armR.current.rotation.x = swing * (holding ? 0.15 : 0.8) - pour * 0.23;
  rig.armR.current.rotation.z = breath * 0.012 + lift * (holding ? 0.34 : 1.36);
  // A small rise as the legs pass each other, a slight sway, and a lean into the walk.
  rig.body.current.position.y = (0.5 + Math.cos(c.step * 2) * 0.5) * 0.018 * c.walk + lift * 0.24;
  rig.body.current.rotation.z = stride * 0.042 - pour * 0.06;
  rig.body.current.rotation.x = 0.07 * c.walk + pour * 0.16;
  if (rig.head.current) {
    const head = rig.head.current;
    // The head group shares the model origin. Compensate so the neck stays attached.
    const nod = 0.022 * Math.sin(2 * c.step) * c.walk + pour * 0.12 - lift * 0.09;
    head.rotation.x = nod;
    head.rotation.y = glance;
    head.position.y = breath * 0.006 * (1 - c.walk);
    head.position.z = -Math.sin(nod) * 0.74;
    rig.head.current.rotation.z = Math.sin(c.t * 0.7) * 0.02 * (1 - c.walk) + c.wave * 0.05;
  }

  // Blink every few seconds.
  const shut = c.t > c.next;
  if (c.t > c.next + 0.13) c.next = c.t + 2.2 + ((c.t * 7.3) % 2.6);
  for (const lid of rig.lids.current) if (lid) lid.visible = shut;
}
