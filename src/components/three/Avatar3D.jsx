import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

import { APPEARANCE_OPTIONS, getItemVariant } from '../../data/catalog.js';
import { Ball, Box, Capsule, Cone, Cyl, NoRay } from './models.jsx';

const FACING_ANGLE = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };

const find = (list, id) => list.find((o) => o.id === id) || list[0];

function shortestAngle(from, to) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function Hair({ style, color, hi }) {
  return (
    <group position={[0, 0.95, 0]}>
      {/* Cap, tilted back to reveal the forehead */}
      <mesh rotation={[-0.42, 0, 0]} castShadow scale={[1, 1, 1]}>
        <sphereGeometry args={[0.325, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshStandardMaterial color={color} flatShading roughness={0.8} />
      </mesh>
      {/* Back of head */}
      <Ball p={[0, -0.04, -0.1]} r={0.27} c={color} />
      {style === 'side_part' && (
        <Box p={[0.1, 0.2, 0.22]} s={[0.26, 0.09, 0.12]} c={hi} r={[0.3, 0, -0.35]} />
      )}
      {style === 'cozy_bob' && (
        <>
          <Capsule p={[-0.28, -0.12, -0.02]} r={0.11} len={0.2} c={color} />
          <Capsule p={[0.28, -0.12, -0.02]} r={0.11} len={0.2} c={color} />
          <Box p={[0, -0.12, -0.24]} s={[0.5, 0.34, 0.12]} c={color} />
        </>
      )}
      {style === 'ponytail' && (
        <>
          <Ball p={[0, 0.1, -0.32]} r={0.1} c={hi} />
          <Capsule p={[0, -0.08, -0.38]} r={0.08} len={0.22} c={color} rot={[0.25, 0, 0]} />
        </>
      )}
      {style === 'hair_twin_braids' && (
        <>
          <Capsule p={[-0.3, -0.25, -0.02]} r={0.07} len={0.34} c={color} />
          <Capsule p={[0.3, -0.25, -0.02]} r={0.07} len={0.34} c={color} />
          <Ball p={[-0.3, -0.52, -0.02]} r={0.06} c="#F4A9C0" />
          <Ball p={[0.3, -0.52, -0.02]} r={0.06} c="#F4A9C0" />
        </>
      )}
      {style === 'curly_puff' &&
        [0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = (i / 7) * Math.PI * 2;
          return <Ball key={i} p={[Math.cos(a) * 0.24, 0.17 + (i % 2) * 0.05, Math.sin(a) * 0.2 - 0.06]} r={0.12} c={i % 2 ? hi : color} />;
        })}
      {style === 'hair_architect_bun' && (
        <>
          <Ball p={[0, 0.36, -0.1]} r={0.14} c={color} />
          <Cyl p={[0, 0.25, -0.1]} rt={0.1} h={0.05} c="#5E8C61" />
        </>
      )}
      {style === 'hair_spiky_anime' &&
        [0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2;
          return (
            <Cone
              key={i}
              p={[Math.cos(a) * 0.2, 0.28, Math.sin(a) * 0.2 - 0.05]}
              r={0.08}
              h={0.28}
              c={i % 2 ? color : hi}
              seg={5}
              rot={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]}
            />
          );
        })}
    </group>
  );
}

function Hat({ id, v }) {
  const p = v.primary;
  const s = v.secondary;
  const top = 1.06;
  switch (id) {
    case 'hat_hardhat':
      return (
        <group position={[0, top, 0]}>
          <mesh castShadow rotation={[-0.15, 0, 0]}>
            <sphereGeometry args={[0.36, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={p} flatShading />
          </mesh>
          <Box p={[0, 0.17, 0.0]} s={[0.07, 0.04, 0.6]} c={s} />
          <Cyl p={[0, 0.01, 0.12]} rt={0.4} h={0.04} c={p} />
          <Box p={[0, 0.0, 0.36]} s={[0.4, 0.04, 0.2]} c={s} />
        </group>
      );
    case 'hat_beanie':
      return (
        <group position={[0, top - 0.02, 0]}>
          <mesh castShadow rotation={[-0.2, 0, 0]}>
            <sphereGeometry args={[0.35, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={p} flatShading />
          </mesh>
          <Cyl p={[0, -0.01, 0.03]} rt={0.37} h={0.1} c={s} />
          <Ball p={[0, 0.36, -0.06]} r={0.1} c={s} />
        </group>
      );
    case 'hat_vr':
      return (
        <group position={[0, 0.98, 0.23]}>
          <Box s={[0.6, 0.2, 0.2]} c={p} />
          <Box p={[0, 0, 0.105]} s={[0.5, 0.12, 0.02]} c={s} emissive={s} />
          <Box p={[0, 0.07, -0.3]} s={[0.62, 0.05, 0.05]} c={p} />
        </group>
      );
    case 'hat_mortarboard':
      return (
        <group position={[0, top + 0.05, 0]}>
          <Cyl p={[0, -0.03, 0]} rt={0.24} h={0.1} c={p} />
          <Box p={[0, 0.05, 0]} s={[0.7, 0.04, 0.7]} c={p} r={[0, Math.PI / 4, 0]} />
          <Cyl p={[0.2, 0.0, 0.2]} rt={0.012} h={0.2} c={s} seg={5} />
          <Ball p={[0.2, -0.1, 0.2]} r={0.04} c={s} />
        </group>
      );
    case 'hat_straw':
      return (
        <group position={[0, top - 0.04, 0]}>
          <Cyl p={[0, 0, 0]} rt={0.62} h={0.04} c={p} seg={18} />
          <mesh position={[0, 0.0, 0]} castShadow>
            <sphereGeometry args={[0.3, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={p} flatShading />
          </mesh>
          <Cyl p={[0, 0.06, 0]} rt={0.31} h={0.07} c={s} seg={14} />
        </group>
      );
    default:
      return null;
  }
}

function Glasses({ id, v }) {
  const p = v.primary;
  const s = v.secondary;
  const lens = id === 'glasses_sun' ? '#2B2B35' : id === 'glasses_ar' ? s : '#DDF1FF';
  return (
    <group position={[0, 0.96, 0.285]}>
      {[-0.115, 0.115].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {id === 'glasses_safety' ? (
            <Box s={[0.2, 0.13, 0.02]} c={lens} />
          ) : (
            <mesh rotation={[0, 0, 0]} castShadow>
              <torusGeometry args={[0.075, 0.014, 6, 14]} />
              <meshStandardMaterial color={p} flatShading />
            </mesh>
          )}
          {id !== 'glasses_safety' && (
            <mesh position={[0, 0, -0.005]}>
              <circleGeometry args={[0.07, 12]} />
              <meshStandardMaterial
                color={lens}
                transparent
                opacity={id === 'glasses_sun' ? 0.92 : 0.45}
                emissive={id === 'glasses_ar' ? s : '#000000'}
                emissiveIntensity={id === 'glasses_ar' ? 0.8 : 0}
              />
            </mesh>
          )}
        </group>
      ))}
      <Box s={[0.07, 0.016, 0.016]} c={p} />
      {id === 'glasses_safety' && <Box p={[0, 0.0, 0.0]} s={[0.46, 0.03, 0.02]} c={p} />}
    </group>
  );
}

function Bag({ id, v }) {
  const p = v.primary;
  const s = v.secondary;
  switch (id) {
    case 'bag_backpack':
      return (
        <group position={[0, 0.52, -0.25]}>
          <Box s={[0.34, 0.4, 0.2]} c={p} />
          <Box p={[0, -0.08, -0.11]} s={[0.24, 0.16, 0.04]} c={s} />
        </group>
      );
    case 'bag_blueprint_tube':
      return (
        <group position={[0, 0.52, -0.26]} rotation={[0, 0, 0.6]}>
          <Cyl rt={0.07} h={0.6} c={p} />
          <Cyl p={[0, 0.3, 0]} rt={0.075} h={0.04} c={s} />
          <Cyl p={[0, -0.3, 0]} rt={0.075} h={0.04} c={s} />
        </group>
      );
    case 'bag_toolpouch':
      return (
        <group position={[0.22, 0.36, 0.02]}>
          <Box s={[0.1, 0.18, 0.2]} c={p} />
          <Box p={[0.01, 0.1, 0]} s={[0.12, 0.03, 0.22]} c={s} />
        </group>
      );
    case 'bag_tote':
      return (
        <group position={[-0.28, 0.4, 0]}>
          <Box s={[0.1, 0.26, 0.3]} c={p} />
          <Box p={[0, 0.2, 0]} s={[0.03, 0.12, 0.14]} c={s} />
        </group>
      );
    default:
      return null;
  }
}

function Handheld({ id, v }) {
  const p = v.primary;
  const s = v.secondary;
  switch (id) {
    case 'hand_tablet':
      return (
        <group position={[0, -0.3, 0.1]} rotation={[0.3, 0, 0]}>
          <Box s={[0.22, 0.3, 0.03]} c={p} />
          <Box p={[0, 0, 0.018]} s={[0.18, 0.25, 0.01]} c={s} emissive={s} />
        </group>
      );
    case 'hand_scroll':
      return (
        <group position={[0, -0.3, 0.06]} rotation={[0, 0, Math.PI / 2]}>
          <Cyl rt={0.045} h={0.34} c={p} />
          <Cyl p={[0, 0.18, 0]} rt={0.055} h={0.03} c={s} />
          <Cyl p={[0, -0.18, 0]} rt={0.055} h={0.03} c={s} />
        </group>
      );
    case 'hand_coffee':
      return (
        <group position={[0, -0.3, 0.04]}>
          <Cyl rt={0.065} rb={0.05} h={0.13} c={p} />
          <Cyl p={[0, 0.06, 0]} rt={0.055} h={0.02} c="#5A3A22" />
          <Cyl p={[0.07, 0, 0]} rt={0.02} h={0.04} c={s} r={[0, 0, Math.PI / 2]} />
        </group>
      );
    case 'hand_lantern':
      return (
        <group position={[0, -0.34, 0.04]}>
          <Cyl rt={0.07} h={0.16} c={p} />
          <Ball p={[0, 0, 0]} r={0.07} c={s} emissive={s} />
          <Cyl p={[0, 0.1, 0]} rt={0.04} h={0.03} c="#4A4A55" />
          <pointLight intensity={0.6} distance={3} color={s} />
        </group>
      );
    default:
      return null;
  }
}

export default function Avatar3D({ avatar, facing = 'down', target, walking, visualPos }) {
  const root = useRef();
  const bob = useRef();
  const legL = useRef();
  const legR = useRef();
  const armL = useRef();
  const armR = useRef();
  const yaw = useRef(FACING_ANGLE[facing] ?? 0);
  const clock = useRef(0);
  const moving = useRef(false);

  const appearance = avatar?.appearance || {};
  const equipped = avatar?.equipped || {};
  const evars = avatar?.equippedVariants || {};
  const skin = find(APPEARANCE_OPTIONS.skinTones, appearance.skinTone);
  const hair = find(APPEARANCE_OPTIONS.hairColors, appearance.hairColor);
  const blush = find(APPEARANCE_OPTIONS.blushStyles, appearance.blush);
  const eyeStyle = appearance.eyeStyle || 'bright';
  const getVar = (id) => getItemVariant(id, evars[id] ?? 0);

  const fullBodyId = equipped.fullBody;
  const topId = fullBodyId ? null : equipped.top || 'top_starter_polo';
  const bottomId = fullBodyId ? null : equipped.bottom || 'bottom_starter_chinos';
  const shoesId = equipped.shoes || 'shoes_starter_sneakers';
  const topV = topId ? getVar(topId) : null;
  const botV = bottomId ? getVar(bottomId) : null;
  const fbV = fullBodyId ? getVar(fullBodyId) : null;
  const shoeV = getVar(shoesId);
  const isSkirt = bottomId === 'bottom_skirt';
  const isShorts = bottomId === 'bottom_shorts';

  useFrame((_, dt) => {
    const g = root.current;
    if (!g) return;
    const k = 1 - Math.exp(-13 * dt);
    const prev = g.position.clone();
    g.position.x += (target.x - g.position.x) * k;
    g.position.z += (target.z - g.position.z) * k;
    const speed = prev.distanceTo(g.position) / Math.max(dt, 1e-4);
    moving.current = speed > 0.6 || (walking && speed > 0.2);
    visualPos.current.copy(g.position);

    const wantYaw = FACING_ANGLE[facing] ?? 0;
    yaw.current += shortestAngle(yaw.current, wantYaw) * (1 - Math.exp(-14 * dt));
    g.rotation.y = yaw.current;

    clock.current += dt * (moving.current ? 13 : 2.2);
    const t = clock.current;
    const swing = moving.current ? Math.sin(t) * 0.7 : 0;
    if (legL.current) legL.current.rotation.x = swing;
    if (legR.current) legR.current.rotation.x = -swing;
    if (armL.current) armL.current.rotation.x = -swing * 0.9;
    if (armR.current) armR.current.rotation.x = swing * 0.9 + (equipped.handheld ? -0.5 : 0);
    if (bob.current) {
      bob.current.position.y = moving.current ? Math.abs(Math.sin(t)) * 0.07 : Math.sin(t) * 0.01;
      bob.current.rotation.z = moving.current ? Math.sin(t) * 0.05 : 0;
    }
  });

  const topColor = fbV?.primary || topV?.primary;
  const trimColor = fbV?.secondary || topV?.secondary;
  const legColor = botV?.primary || fbV?.primary;

  return (
    <NoRay>
      <group ref={root} position={[target.x, 0, target.z]}>
        {/* soft blob shadow */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.32, 16]} />
          <meshBasicMaterial color="#000" transparent opacity={0.18} />
        </mesh>
        <group ref={bob}>
          {/* Legs */}
          {[
            [legL, -0.1],
            [legR, 0.1],
          ].map(([ref, x]) => (
            <group key={x} ref={ref} position={[x, 0.3, 0]}>
              {!isSkirt && <Box p={[0, -0.08, 0]} s={[0.15, isShorts ? 0.12 : 0.2, 0.16]} c={legColor} />}
              {(isShorts || isSkirt) && <Box p={[0, -0.14, 0]} s={[0.12, 0.1, 0.13]} c={skin.hex} />}
              {isSkirt && <Box p={[0, -0.08, 0]} s={[0.12, 0.16, 0.13]} c={skin.hex} />}
              <Box p={[0, -0.22, 0.03]} s={[0.17, 0.1, 0.25]} c={shoeV.primary} />
              <Box p={[0, -0.26, 0.03]} s={[0.175, 0.03, 0.255]} c={shoeV.secondary} />
            </group>
          ))}
          {isSkirt && <Cone p={[0, 0.36, 0]} r={0.3} h={0.26} c={botV.primary} seg={10} />}
          {fullBodyId && <Cone p={[0, 0.36, 0]} r={0.27} h={0.2} c={fbV.primary} seg={10} />}

          {/* Torso */}
          <Capsule p={[0, 0.55, 0]} r={0.2} len={0.16} c={topColor} s={[1, 1, 0.85]} />
          <Cyl p={[0, 0.4, 0]} rt={0.215} h={0.05} c={botV?.primary || trimColor} seg={12} scale={[1, 1, 0.85]} />
          {topId === 'top_hivis' && (
            <>
              <Box p={[0, 0.58, 0.17]} s={[0.4, 0.05, 0.02]} c="#E5E7EB" />
              <Box p={[0, 0.5, 0.17]} s={[0.4, 0.05, 0.02]} c="#E5E7EB" />
            </>
          )}
          {topId === 'top_labcoat' && <Box p={[0, 0.5, 0.17]} s={[0.04, 0.34, 0.02]} c={trimColor} />}
          {topId === 'top_blazer' && <Box p={[0, 0.6, 0.17]} s={[0.14, 0.16, 0.02]} c="#F5EFE4" />}
          {topId === 'top_hoodie' && <Ball p={[0, 0.7, -0.14]} r={0.14} c={trimColor} s={[1.3, 0.8, 0.8]} />}
          {fullBodyId === 'costume_mascot' && (
            <>
              <Ball p={[0, 0.52, 0.12]} r={0.17} c={trimColor} s={[1, 1.1, 0.5]} />
              <Ball p={[0, 0.42, -0.26]} r={0.1} c={trimColor} />
            </>
          )}
          {fullBodyId && fullBodyId !== 'costume_mascot' && <Box p={[0, 0.45, 0.19]} s={[0.4, 0.05, 0.02]} c={trimColor} />}

          {/* Arms */}
          {[
            [armL, -0.27, 'L'],
            [armR, 0.27, 'R'],
          ].map(([ref, x, side]) => (
            <group key={side} ref={ref} position={[x, 0.66, 0]}>
              <Capsule p={[0, -0.1, 0]} r={0.06} len={0.12} c={topColor} />
              <Ball p={[0, -0.24, 0]} r={0.055} c={skin.hex} />
              {side === 'R' && equipped.handheld && <Handheld id={equipped.handheld} v={getVar(equipped.handheld)} />}
            </group>
          ))}

          {/* Head */}
          <Ball p={[0, 0.95, 0]} r={0.3} c={skin.hex} s={[1.05, 0.98, 1]} seg={20} />
          <Ball p={[-0.29, 0.93, 0]} r={0.045} c={skin.shadow} />
          <Ball p={[0.29, 0.93, 0]} r={0.045} c={skin.shadow} />
          {/* Eyes */}
          {[-0.11, 0.11].map((x) => (
            <group key={x} position={[x, 0.96, 0.27]}>
              <Ball
                r={0.045}
                c="#2B2118"
                s={eyeStyle === 'cozy' ? [1.3, 0.45, 0.6] : eyeStyle === 'focused' ? [1.2, 0.8, 0.6] : [1, 1.4, 0.6]}
              />
              {(eyeStyle === 'bright' || eyeStyle === 'starry') && <Ball p={[0.014, 0.025, 0.026]} r={0.016} c="#FFFFFF" />}
              {eyeStyle === 'starry' && <Ball p={[-0.014, -0.02, 0.026]} r={0.01} c="#FFFFFF" />}
            </group>
          ))}
          {eyeStyle === 'focused' && (
            <>
              <Box p={[-0.11, 1.03, 0.275]} s={[0.1, 0.014, 0.02]} c={hair.hex} r={[0, 0, 0.15]} />
              <Box p={[0.11, 1.03, 0.275]} s={[0.1, 0.014, 0.02]} c={hair.hex} r={[0, 0, -0.15]} />
            </>
          )}
          {/* Mouth */}
          <Ball p={[0, 0.84, 0.285]} r={0.03} c="#C86D51" s={[1.6, 0.5, 0.5]} />
          {/* Rosy cheeks */}
          {blush.id !== 'none' &&
            (blush.id === 'freckles'
              ? [-1, 1].flatMap((sx) =>
                  [0, 1, 2].map((i) => (
                    <Ball key={`${sx}${i}`} p={[sx * (0.15 + i * 0.03), 0.87 + (i % 2) * 0.03, 0.26]} r={0.015} c={blush.hex} />
                  ))
                )
              : [-0.18, 0.18].map((x) => <Ball key={x} p={[x, 0.87, 0.245]} r={0.06} c={blush.hex} s={[1.3, 0.8, 0.3]} />))}
          {/* Hair + accessories */}
          {fullBodyId !== 'costume_cleanroom' && (
            <Hair style={appearance.hairStyle || 'short_crop'} color={hair.hex} hi={hair.highlight} />
          )}
          {fullBodyId === 'costume_cleanroom' && (
            <mesh position={[0, 0.97, -0.02]} castShadow rotation={[-0.2, 0, 0]}>
              <sphereGeometry args={[0.34, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <meshStandardMaterial color={fbV.primary} flatShading />
            </mesh>
          )}
          {fullBodyId === 'costume_mascot' && (
            <>
              <Ball p={[-0.2, 1.3, -0.02]} r={0.1} c={fbV.primary} s={[0.8, 1.4, 0.6]} />
              <Ball p={[0.2, 1.3, -0.02]} r={0.1} c={fbV.primary} s={[0.8, 1.4, 0.6]} />
              <Ball p={[0, 0.87, 0.31]} r={0.06} c={fbV.secondary} s={[1.4, 0.9, 0.7]} />
            </>
          )}
          {equipped.hat && <Hat id={equipped.hat} v={getVar(equipped.hat)} />}
          {equipped.glasses && <Glasses id={equipped.glasses} v={getVar(equipped.glasses)} />}
          {equipped.bag && <Bag id={equipped.bag} v={getVar(equipped.bag)} />}
        </group>
      </group>
    </NoRay>
  );
}


