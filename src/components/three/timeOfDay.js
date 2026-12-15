import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';

/* Sky, sun and sea colours through the day. `night` (0-1) drives windows, lamps and fireflies. */
const KEYS = [
  { h: 0, top: '#16204A', low: '#3B4A82', sea: '#274A7C', sun: '#9DB4FF', sunI: 0.85, hemi: '#8C9CE0', hemiI: 0.95, room: '#39355A', night: 1 },
  { h: 5.5, top: '#2A3568', low: '#7C6F9E', sea: '#3D5E90', sun: '#B7B8F0', sunI: 0.9, hemi: '#A7A6DC', hemiI: 0.95, room: '#5A4C6C', night: 0.85 },
  { h: 7, top: '#8FC3EC', low: '#FFD9B8', sea: '#6FB9CF', sun: '#FFD3A0', sunI: 1.8, hemi: '#FFE9D6', hemiI: 1.1, room: '#F7DCC0', night: 0.1 },
  { h: 9, top: '#7CC4F0', low: '#DDF3FB', sea: '#5CC3D6', sun: '#FFF0D2', sunI: 2.2, hemi: '#FFF7EA', hemiI: 1.25, room: '#F7E6CE', night: 0 },
  { h: 16, top: '#7CC4F0', low: '#E6F4F6', sea: '#5CC3D6', sun: '#FFEBC4', sunI: 2.2, hemi: '#FFF5E4', hemiI: 1.25, room: '#F7E3C8', night: 0 },
  { h: 18.2, top: '#7F8FD0', low: '#FFC08F', sea: '#7FA3C4', sun: '#FFC492', sunI: 1.75, hemi: '#FFDCE0', hemiI: 1.05, room: '#F2C6A2', night: 0.35 },
  { h: 19.5, top: '#2E3870', low: '#C5809A', sea: '#4A6298', sun: '#C9A8E8', sunI: 1.0, hemi: '#B0A4DC', hemiI: 1.0, room: '#6A5574', night: 0.8 },
  { h: 21, top: '#16204A', low: '#3B4A82', sea: '#274A7C', sun: '#9DB4FF', sunI: 0.85, hemi: '#8C9CE0', hemiI: 0.95, room: '#39355A', night: 1 },
  { h: 24, top: '#16204A', low: '#3B4A82', sea: '#274A7C', sun: '#9DB4FF', sunI: 0.85, hemi: '#8C9CE0', hemiI: 0.95, room: '#39355A', night: 1 },
];
const MODE_HOUR = { day: 11, sunset: 18.2, night: 22 };

function sample(hour) {
  const i = Math.max(1, KEYS.findIndex((k) => k.h >= hour));
  const a = KEYS[i - 1];
  const b = KEYS[i];
  const t = (hour - a.h) / (b.h - a.h || 1);
  const out = {};
  for (const key of Object.keys(a)) {
    out[key] =
      typeof a[key] === 'string'
        ? `#${new THREE.Color(a[key]).lerp(new THREE.Color(b[key]), t).getHexString()}`
        : a[key] + (b[key] - a[key]) * t;
  }
  return out;
}

export const TimeCtx = createContext(sample(11));
export const useSky = () => useContext(TimeCtx);

// mode: 'auto' follows the student's own clock.
export function useTimeOfDay(mode) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);
  const hour = MODE_HOUR[mode] ?? now.getHours() + now.getMinutes() / 60;
  return useMemo(() => sample(hour), [hour]);
}
