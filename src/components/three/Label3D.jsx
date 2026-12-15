import React, { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

const noRay = () => {};

/* Pill label drawn on a sprite, so it always faces the camera at a constant on-screen size. */
export default function Label3D({ position, text, bg = '#143C46', color = '#FFFFFF', px = 24 }) {
  const viewH = useThree((s) => s.size.height);
  const fov = useThree((s) => s.camera.fov);
  const { texture, aspect } = useMemo(() => {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    const font = "700 30px 'Gabarito Variable', system-ui, sans-serif";
    ctx.font = font;
    c.width = Math.ceil(ctx.measureText(text).width) + 48;
    c.height = 60;
    ctx.font = font;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(2, 2, c.width - 4, 56, 28);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, c.width / 2, 32);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { texture: t, aspect: c.width / c.height };
  }, [text, bg, color]);
  useEffect(() => () => texture.dispose(), [texture]);
  const h = (px / viewH) * 2 * Math.tan(THREE.MathUtils.degToRad(fov / 2));
  return (
    <sprite position={position} scale={[h * aspect, h, 1]} renderOrder={20} raycast={noRay}>
      <spriteMaterial map={texture} sizeAttenuation={false} depthTest={false} transparent fog={false} />
    </sprite>
  );
}
