import React, { memo } from 'react';
import { APPEARANCE_OPTIONS, getItemVariant } from '../../../data/catalog.js';
import { Arm, Hips, Leg, Top, bottomSpec, costumeSpec, shoeSpec, topSpec } from './Clothes.jsx';
import { Bag, CostumeHood, Glasses, Handheld, Hat, MascotExtras, isOpenHat } from './Gear.jsx';
import Head from './Head.jsx';
import { Cyl } from './Parts.jsx';

const find = (list, id) => list.find((o) => o.id === id) || list[0];

/*
  The student, dressed from their saved look. `rig` is an optional object of refs
  (body, head, armL, armR, legL, legR, lids) that the caller animates.
*/
const NO_RIG = {};

function CharacterModel({ avatar, rig = NO_RIG, handProp }) {
  const look = avatar?.appearance || {};
  const worn = avatar?.equipped || {};
  const variant = (id) => getItemVariant(id, avatar?.equippedVariants?.[id] ?? 0);

  const skin = find(APPEARANCE_OPTIONS.skinTones, look.skinTone);
  const hair = find(APPEARANCE_OPTIONS.hairColors, look.hairColor);
  const blush = find(APPEARANCE_OPTIONS.blushStyles, look.blush);

  const costume = worn.fullBody ? costumeSpec(worn.fullBody, variant(worn.fullBody)) : null;
  const topId = worn.top || 'top_base_hoodie';
  const bottomId = worn.bottom || 'bottom_base_khaki';
  const shoesId = worn.shoes || 'shoes_base_brown';
  const top = costume ? costume.top : topSpec(topId, variant(topId));
  const legs = costume ? costume.legs : bottomSpec(bottomId, variant(bottomId));
  const shoe = shoeSpec(shoesId, variant(shoesId));
  const headwear = costume && (costume.hood || costume.mascot);

  return (
    <group ref={rig.body}>
      {[-1, 1].map((s) => (
        <group key={s} ref={s < 0 ? rig.legL : rig.legR} position={[s * 0.078, 0.3, 0]}>
          <Leg spec={legs} skin={skin.hex} shoe={shoe} side={s} />
        </group>
      ))}
      <Hips spec={legs} />
      <Top spec={top} />
      {[-1, 1].map((s) => (
        <group key={s} ref={s < 0 ? rig.armL : rig.armR} position={[s * 0.112, 0.655, 0]}>
          <group scale={[s, 1, 1]}>
            <Arm spec={top} skin={skin.hex} pose={s > 0 && (handProp || worn.handheld) ? 'hold' : 'rest'}>
              {s > 0 && (handProp || (worn.handheld && <Handheld id={worn.handheld} v={variant(worn.handheld)} />))}
            </Arm>
          </group>
        </group>
      ))}
      {worn.bag && <Bag id={worn.bag} v={variant(worn.bag)} />}

      <group ref={rig.head}>
        <Cyl rt={0.05} h={0.06} p={[0, 0.745, 0]} c={skin.shadow} />
        <Head
          appearance={look}
          skin={skin}
          hair={hair}
          blush={blush}
          hat={!isOpenHat(worn.hat)}
          hood={Boolean(headwear)}
          lidsRef={rig.lids}
        />
        {costume?.hood && <CostumeHood c={top.c} trim={top.trim} />}
        {worn.hat && !headwear && <Hat id={worn.hat} v={variant(worn.hat)} />}
        {worn.glasses && worn.glasses !== 'glasses_field_goggles' && <Glasses id={worn.glasses} v={variant(worn.glasses)} />}
      </group>
      {worn.glasses === 'glasses_field_goggles' && <Glasses id={worn.glasses} v={variant(worn.glasses)} />}
      {costume?.mascot && <MascotExtras c={top.c} trim={top.trim} />}
    </group>
  );
}

// Walking re-renders the world on every tile; the character itself only changes with its look.
export default memo(CharacterModel);
