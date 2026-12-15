import React from 'react';
import { APPEARANCE_OPTIONS, CATALOG_BY_ID, getItemVariant } from '../data/catalog.js';

function findOption(list, id) {
  return list.find((o) => o.id === id) || list[0];
}

export default function AvatarSvg({
  avatar,
  size = 80,
  facing = 'down',
  isWalking = false,
  previewOverride = null,
  className = '',
}) {
  const appearance = {
    ...(avatar?.appearance || {}),
    ...(previewOverride?.appearance || {}),
  };

  const equipped = {
    ...(avatar?.equipped || {}),
    ...(previewOverride?.equipped || {}),
  };

  const equippedVariants = {
    ...(avatar?.equippedVariants || {}),
    ...(previewOverride?.equippedVariants || {}),
  };

  const skin = findOption(APPEARANCE_OPTIONS.skinTones, appearance.skinTone);
  const hairCol = findOption(APPEARANCE_OPTIONS.hairColors, appearance.hairColor);
  const blushOpt = findOption(APPEARANCE_OPTIONS.blushStyles, appearance.blush);

  const activeFullBody = equipped.fullBody;
  const topId = activeFullBody ? null : equipped.top || 'top_starter_polo';
  const bottomId = activeFullBody ? null : equipped.bottom || 'bottom_starter_chinos';
  const shoesId = equipped.shoes || 'shoes_starter_sneakers';
  const hatId = equipped.hat;
  const glassesId = equipped.glasses;
  const bagId = equipped.bag;
  const handheldId = equipped.handheld;

  const getVar = (id) => getItemVariant(id, equippedVariants[id] ?? 0);

  const topVar = topId ? getVar(topId) : null;
  const bottomVar = bottomId ? getVar(bottomId) : null;
  const fullBodyVar = activeFullBody ? getVar(activeFullBody) : null;
  const shoesVar = getVar(shoesId);
  const hatVar = hatId ? getVar(hatId) : null;
  const glassesVar = glassesId ? getVar(glassesId) : null;
  const bagVar = bagId ? getVar(bagId) : null;
  const handVar = handheldId ? getVar(handheldId) : null;

  const isBackView = facing === 'up';
  const flipX = facing === 'left' ? -1 : 1;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 120"
      className={`${isWalking ? 'animate-chibi-walk' : ''} ${className}`}
      style={{ overflow: 'visible' }}
      aria-label="Student chibi avatar"
    >
      <g transform={`translate(50, 0) scale(${flipX}, 1) translate(-50, 0)`}>
        {/* Ground shadow */}
        <ellipse cx="50" cy="111" rx="22" ry="6" fill="rgba(45, 36, 24, 0.22)" />

        {/* Back hair layer (behind head & shoulders) */}
        {(appearance.hairStyle === 'cozy_bob' ||
          appearance.hairStyle === 'ponytail' ||
          appearance.hairStyle === 'hair_twin_braids' ||
          appearance.hairStyle === 'curly_puff') && (
          <g fill={hairCol.hex}>
            {appearance.hairStyle === 'cozy_bob' && (
              <path d="M26 36 C24 58 28 67 36 68 L64 68 C72 67 76 58 74 36 Z" />
            )}
            {appearance.hairStyle === 'ponytail' && (
              <path d="M68 35 C80 37 83 54 76 67 C71 62 71 50 67 44 Z" />
            )}
            {appearance.hairStyle === 'hair_twin_braids' && (
              <>
                <rect x="25" y="45" width="8" height="27" rx="4" />
                <rect x="67" y="45" width="8" height="27" rx="4" />
                <circle cx="29" cy="69" r="3.5" fill="#EAB308" />
                <circle cx="71" cy="69" r="3.5" fill="#EAB308" />
              </>
            )}
            {appearance.hairStyle === 'curly_puff' && (
              <>
                <circle cx="27" cy="40" r="10" />
                <circle cx="73" cy="40" r="10" />
                <circle cx="32" cy="24" r="11" />
                <circle cx="68" cy="24" r="11" />
                <circle cx="50" cy="19" r="13" />
              </>
            )}
          </g>
        )}

        {/* Back bags (Backpack / Blueprint tube behind shoulders) */}
        {bagId === 'bag_backpack' && bagVar && (
          <g>
            <rect
              x="25"
              y="62"
              width="50"
              height="27"
              rx="8"
              fill={bagVar.primary}
              stroke="#2D2A26"
              strokeWidth="2"
            />
            <rect x="33" y="71" width="34" height="12" rx="4" fill={bagVar.secondary} />
          </g>
        )}
        {bagId === 'bag_blueprint_tube' && bagVar && (
          <g transform="rotate(-24 50 74)">
            <rect
              x="21"
              y="67"
              width="58"
              height="11"
              rx="5"
              fill={bagVar.primary}
              stroke="#2D2A26"
              strokeWidth="2"
            />
            <rect x="21" y="67" width="8" height="11" rx="3" fill={bagVar.secondary} />
          </g>
        )}

        {/* Legs (skin) */}
        <rect x="38" y="88" width="9" height="15" rx="4" fill={skin.shadow} />
        <rect x="53" y="88" width="9" height="15" rx="4" fill={skin.shadow} />

        {/* Shoes */}
        <g stroke="#2D2A26" strokeWidth="2">
          {shoesId === 'shoes_boots' ? (
            <>
              <rect x="35" y="98" width="14" height="12" rx="4" fill={shoesVar.primary} />
              <rect x="51" y="98" width="14" height="12" rx="4" fill={shoesVar.primary} />
              <rect x="35" y="106" width="14" height="4" rx="2" fill={shoesVar.secondary} />
              <rect x="51" y="106" width="14" height="4" rx="2" fill={shoesVar.secondary} />
            </>
          ) : (
            <>
              <rect x="35" y="101" width="14" height="9" rx="4.5" fill={shoesVar.primary} />
              <rect x="51" y="101" width="14" height="9" rx="4.5" fill={shoesVar.primary} />
              <path d="M36 107 H48 M52 107 H64" stroke={shoesVar.secondary} strokeWidth="2.5" />
            </>
          )}
        </g>

        {/* Bottoms OR Full-Body bottom */}
        {activeFullBody ? (
          <g stroke="#2D2A26" strokeWidth="2">
            <path
              d="M35 80 H65 L64 99 H52 V88 H48 V99 H36 Z"
              fill={fullBodyVar.primary}
              strokeLinejoin="round"
            />
          </g>
        ) : bottomId === 'bottom_skirt' ? (
          <g stroke="#2D2A26" strokeWidth="2">
            <path d="M34 79 H66 L70 96 H30 Z" fill={bottomVar.primary} strokeLinejoin="round" />
            <path d="M32 92 H68" stroke={bottomVar.secondary} strokeWidth="2" />
            <path d="M43 80 V95 M50 80 V95 M57 80 V95" stroke={bottomVar.secondary} strokeWidth="1.4" />
          </g>
        ) : bottomId === 'bottom_shorts' ? (
          <g stroke="#2D2A26" strokeWidth="2">
            <path
              d="M35 79 H65 L64 92 H52 V86 H48 V92 H36 Z"
              fill={bottomVar.primary}
              strokeLinejoin="round"
            />
          </g>
        ) : (
          <g stroke="#2D2A26" strokeWidth="2">
            <path
              d="M35 79 H65 L63 100 H52 V88 H48 V100 H37 Z"
              fill={bottomVar.primary}
              strokeLinejoin="round"
            />
            {bottomId === 'bottom_cargo' && (
              <>
                <rect x="35.5" y="87" width="5" height="6" rx="1" fill={bottomVar.secondary} />
                <rect x="59.5" y="87" width="5" height="6" rx="1" fill={bottomVar.secondary} />
              </>
            )}
          </g>
        )}

        {/* Arms (behind/beside torso) */}
        <g stroke="#2D2A26" strokeWidth="2">
          <rect
            x="25"
            y="62"
            width="10"
            height="19"
            rx="5"
            fill={
              activeFullBody
                ? fullBodyVar.primary
                : topId === 'top_hivis'
                ? topVar.secondary
                : topVar.primary
            }
          />
          <rect
            x="65"
            y="62"
            width="10"
            height="19"
            rx="5"
            fill={
              activeFullBody
                ? fullBodyVar.primary
                : topId === 'top_hivis'
                ? topVar.secondary
                : topVar.primary
            }
          />
          {/* Hands */}
          <circle cx="30" cy="81" r="4.2" fill={skin.hex} />
          <circle cx="70" cy="81" r="4.2" fill={skin.hex} />
        </g>

        {/* Torso: Full-body costume OR Top */}
        {activeFullBody ? (
          <g stroke="#2D2A26" strokeWidth="2">
            <rect x="33" y="58" width="34" height="25" rx="8" fill={fullBodyVar.primary} />
            {activeFullBody === 'costume_cleanroom' && (
              <>
                <line x1="50" y1="59" x2="50" y2="83" stroke={fullBodyVar.secondary} strokeWidth="2.5" />
                <rect x="38" y="65" width="7" height="5" rx="1.5" fill={fullBodyVar.secondary} />
              </>
            )}
            {activeFullBody === 'costume_coveralls' && (
              <>
                <rect x="36" y="68" width="28" height="4" fill={fullBodyVar.secondary} stroke="none" />
                <line x1="50" y1="60" x2="50" y2="83" stroke="#1E293B" strokeWidth="1.8" />
              </>
            )}
            {activeFullBody === 'costume_mascot' && (
              <ellipse cx="50" cy="72" rx="10" ry="9" fill={fullBodyVar.secondary} stroke="none" />
            )}
          </g>
        ) : (
          <g stroke="#2D2A26" strokeWidth="2">
            <rect x="33" y="58" width="34" height="24" rx="8" fill={topVar.primary} />
            {topId === 'top_starter_polo' && (
              <>
                <path d="M43 59 L50 65 L57 59" fill="none" stroke={topVar.secondary} strokeWidth="2.5" />
                <circle cx="57" cy="68" r="2.2" fill={topVar.secondary} stroke="none" />
              </>
            )}
            {topId === 'top_cardigan' && (
              <>
                <path d="M44 59 L50 67 L56 59" fill={topVar.secondary} stroke="none" />
                <line x1="50" y1="67" x2="50" y2="81" stroke="#2D2A26" strokeWidth="1.8" />
                <circle cx="47" cy="72" r="1.4" fill="#2D2A26" stroke="none" />
                <circle cx="47" cy="77" r="1.4" fill="#2D2A26" stroke="none" />
              </>
            )}
            {topId === 'top_hivis' && (
              <>
                <rect x="35" y="66" width="30" height="3.5" fill="#F8FAFC" stroke="none" />
                <rect x="35" y="73" width="30" height="3.5" fill="#F8FAFC" stroke="none" />
                <path d="M45 59 L50 66 L55 59" fill={topVar.secondary} stroke="none" />
              </>
            )}
            {topId === 'top_blazer' && (
              <>
                <path d="M42 59 L50 71 L58 59" fill="#FAF6EE" stroke="#2D2A26" strokeWidth="1.5" />
                <rect x="55" y="66" width="6" height="2.5" rx="1" fill={topVar.secondary} stroke="none" />
              </>
            )}
            {topId === 'top_labcoat' && (
              <>
                <line x1="50" y1="60" x2="50" y2="82" stroke="#94A3B8" strokeWidth="1.6" />
                <rect x="55" y="67" width="6" height="5" rx="1" fill={topVar.secondary} stroke="none" />
              </>
            )}
            {topId === 'top_hoodie' && (
              <>
                <path d="M39 74 H61 V81 H39 Z" fill={topVar.secondary} opacity="0.45" stroke="none" />
                <line x1="46" y1="61" x2="46" y2="69" stroke={topVar.secondary} strokeWidth="2" />
                <line x1="54" y1="61" x2="54" y2="69" stroke={topVar.secondary} strokeWidth="2" />
              </>
            )}
          </g>
        )}

        {/* Tool belt or Tote bag at hip */}
        {bagId === 'bag_toolpouch' && bagVar && (
          <g stroke="#2D2A26" strokeWidth="1.8">
            <rect x="32" y="77" width="36" height="5" rx="2" fill={bagVar.primary} />
            <rect x="57" y="76" width="9" height="10" rx="2" fill={bagVar.secondary} />
          </g>
        )}
        {bagId === 'bag_tote' && bagVar && (
          <g stroke="#2D2A26" strokeWidth="1.8">
            <path d="M62 72 C64 65 71 65 71 74" fill="none" stroke={bagVar.secondary} strokeWidth="2" />
            <rect x="59" y="74" width="14" height="15" rx="3" fill={bagVar.primary} />
            <circle cx="66" cy="81" r="2.5" fill={bagVar.secondary} stroke="none" />
          </g>
        )}

        {/* Neck & Chibi Head */}
        <rect x="46" y="53" width="8" height="8" rx="3" fill={skin.shadow} />
        <circle cx="26" cy="40" r="4.5" fill={skin.shadow} stroke="#2D2A26" strokeWidth="1.8" />
        <circle cx="74" cy="40" r="4.5" fill={skin.shadow} stroke="#2D2A26" strokeWidth="1.8" />

        <rect
          x="26"
          y="16"
          width="48"
          height="42"
          rx="20"
          fill={skin.hex}
          stroke="#2D2A26"
          strokeWidth="2.2"
        />

        {/* Face features (hidden when facing up) */}
        {!isBackView ? (
          <g>
            {/* Blush / Freckles */}
            {blushOpt.id === 'freckles' ? (
              <g fill={blushOpt.hex} opacity="0.85">
                <circle cx="34" cy="44" r="1.1" />
                <circle cx="37" cy="46" r="1.1" />
                <circle cx="39" cy="43.5" r="1.1" />
                <circle cx="61" cy="43.5" r="1.1" />
                <circle cx="63" cy="46" r="1.1" />
                <circle cx="66" cy="44" r="1.1" />
              </g>
            ) : (
              blushOpt.id !== 'none' && (
                <g fill={blushOpt.hex} opacity="0.55">
                  <ellipse cx="35" cy="44.5" rx="4.5" ry="2.6" />
                  <ellipse cx="65" cy="44.5" rx="4.5" ry="2.6" />
                </g>
              )
            )}

            {/* Eyes */}
            {appearance.eyeStyle === 'cozy' ? (
              <g stroke="#2D2A26" strokeWidth="2.4" fill="none" strokeLinecap="round">
                <path d="M35 39 Q39 35 43 39" />
                <path d="M57 39 Q61 35 65 39" />
              </g>
            ) : appearance.eyeStyle === 'focused' ? (
              <g>
                <rect x="35.5" y="36" width="6.5" height="5.5" rx="2.5" fill="#2D2A26" />
                <rect x="58" y="36" width="6.5" height="5.5" rx="2.5" fill="#2D2A26" />
                <circle cx="37.5" cy="37.6" r="1.3" fill="#FFF" />
                <circle cx="60" cy="37.6" r="1.3" fill="#FFF" />
                <path d="M34 33 L42 34.5 M66 33 L58 34.5" stroke="#2D2A26" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            ) : appearance.eyeStyle === 'starry' ? (
              <g>
                <ellipse cx="39" cy="38.5" rx="3.8" ry="4.6" fill="#2D2A26" />
                <ellipse cx="61" cy="38.5" rx="3.8" ry="4.6" fill="#2D2A26" />
                <circle cx="37.8" cy="36.8" r="1.5" fill="#FFF" />
                <circle cx="59.8" cy="36.8" r="1.5" fill="#FFF" />
                <circle cx="40.3" cy="40.2" r="0.9" fill="#FDE047" />
                <circle cx="62.3" cy="40.2" r="0.9" fill="#FDE047" />
              </g>
            ) : (
              <g>
                <ellipse cx="39" cy="38.5" rx="3.6" ry="4.4" fill="#2D2A26" />
                <ellipse cx="61" cy="38.5" rx="3.6" ry="4.4" fill="#2D2A26" />
                <circle cx="37.8" cy="36.8" r="1.4" fill="#FFF" />
                <circle cx="59.8" cy="36.8" r="1.4" fill="#FFF" />
              </g>
            )}

            {/* Friendly Smile */}
            <path
              d="M46 47.5 Q50 51 54 47.5"
              fill="none"
              stroke="#2D2A26"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        ) : (
          /* Back of head full hair coverage when facing UP */
          <rect
            x="25.5"
            y="16"
            width="49"
            height="42"
            rx="20"
            fill={hairCol.hex}
            stroke="#2D2A26"
            strokeWidth="2"
          />
        )}

        {/* Front Hair / Bangs */}
        <g fill={hairCol.hex} stroke="#2D2A26" strokeWidth="1.9" strokeLinejoin="round">
          {appearance.hairStyle === 'short_crop' && (
            <path d="M25 32 C25 14 75 14 75 32 C70 25 60 28 52 24 C45 29 33 25 25 32 Z" />
          )}
          {appearance.hairStyle === 'cozy_bob' && (
            <path d="M24 34 C24 12 76 12 76 34 C71 29 64 29 58 26 C48 31 35 28 24 34 Z" />
          )}
          {appearance.hairStyle === 'side_part' && (
            <path d="M24 34 C24 12 76 12 76 33 C67 24 55 25 46 31 C38 26 30 29 24 34 Z" />
          )}
          {appearance.hairStyle === 'curly_puff' && (
            <path d="M25 31 C28 16 72 16 75 31 C67 26 59 29 50 25 C41 29 33 26 25 31 Z" />
          )}
          {appearance.hairStyle === 'ponytail' && (
            <path d="M25 32 C25 13 75 13 75 32 C66 25 56 26 50 24 C42 27 32 25 25 32 Z" />
          )}
          {appearance.hairStyle === 'hair_architect_bun' && (
            <>
              <circle cx="50" cy="11" r="9.5" />
              <path d="M25 33 C25 14 75 14 75 33 C65 25 55 28 50 24 C43 28 33 26 25 33 Z" />
            </>
          )}
          {appearance.hairStyle === 'hair_twin_braids' && (
            <path d="M25 34 C25 13 75 13 75 34 C66 26 54 27 50 24 C45 27 33 26 25 34 Z" />
          )}
          {appearance.hairStyle === 'hair_spiky_anime' && (
            <path d="M23 34 L28 17 L38 22 L46 11 L56 20 L67 13 L73 23 L77 34 L67 27 L58 31 L50 24 L42 32 L32 27 Z" />
          )}
        </g>

        {/* Glasses (only visible from front/side) */}
        {!isBackView && glassesId && glassesVar && (
          <g>
            {glassesId === 'glasses_round' && (
              <g stroke={glassesVar.primary} strokeWidth="2" fill="rgba(220,238,248,0.28)">
                <circle cx="39" cy="38.5" r="7" />
                <circle cx="61" cy="38.5" r="7" />
                <line x1="46" y1="38.5" x2="54" y2="38.5" />
              </g>
            )}
            {glassesId === 'glasses_safety' && (
              <g>
                <rect
                  x="29"
                  y="32"
                  width="42"
                  height="13"
                  rx="5"
                  fill={glassesVar.primary}
                  fillOpacity="0.45"
                  stroke={glassesVar.secondary}
                  strokeWidth="2"
                />
              </g>
            )}
            {glassesId === 'glasses_ar' && (
              <g>
                <path
                  d="M28 33 H72 L69 44 H55 L50 40 L45 44 H31 Z"
                  fill={glassesVar.primary}
                  fillOpacity="0.58"
                  stroke={glassesVar.secondary}
                  strokeWidth="2"
                />
                <circle cx="66" cy="37" r="1.5" fill="#FFF" />
              </g>
            )}
            {glassesId === 'glasses_sun' && (
              <g stroke={glassesVar.primary} strokeWidth="2.2" fill={glassesVar.secondary}>
                <rect x="30" y="33" width="16" height="11" rx="3.5" />
                <rect x="54" y="33" width="16" height="11" rx="3.5" />
                <line x1="46" y1="37" x2="54" y2="37" />
              </g>
            )}
          </g>
        )}

        {/* Hats (or Mascot leaf sprout if no hat) */}
        {hatId && hatVar ? (
          <g stroke="#2D2A26" strokeWidth="2" strokeLinejoin="round">
            {hatId === 'hat_hardhat' && (
              <>
                <path d="M23 26 C23 9 77 9 77 26 Z" fill={hatVar.primary} />
                <rect x="44" y="10" width="12" height="13" rx="3" fill={hatVar.secondary} />
                <path d="M20 26 H80" strokeWidth="3.5" strokeLinecap="round" />
              </>
            )}
            {hatId === 'hat_beanie' && (
              <>
                <path d="M25 26 C25 9 75 9 75 26 Z" fill={hatVar.primary} />
                <rect x="24" y="21" width="52" height="7" rx="3.5" fill={hatVar.secondary} />
                <circle cx="50" cy="9" r="4.5" fill={hatVar.secondary} />
              </>
            )}
            {hatId === 'hat_vr' && (
              <>
                <rect x="24" y="22" width="52" height="8" rx="4" fill={hatVar.primary} />
                <rect x="28" y="28" width="44" height="16" rx="5" fill={hatVar.primary} />
                <rect x="33" y="32" width="34" height="8" rx="3" fill={hatVar.secondary} stroke="none" />
              </>
            )}
            {hatId === 'hat_mortarboard' && (
              <>
                <rect x="32" y="18" width="36" height="9" rx="2" fill={hatVar.primary} />
                <polygon points="50,5 80,15 50,24 20,15" fill={hatVar.primary} />
                <path d="M74 16 V29" stroke={hatVar.secondary} strokeWidth="2.5" />
                <circle cx="74" cy="30" r="2.5" fill={hatVar.secondary} stroke="none" />
              </>
            )}
            {hatId === 'hat_straw' && (
              <>
                <ellipse cx="50" cy="24" rx="34" ry="6" fill={hatVar.primary} />
                <path d="M31 23 C33 11 67 11 69 23 Z" fill={hatVar.primary} />
                <rect x="32" y="19" width="36" height="4" fill={hatVar.secondary} stroke="none" />
              </>
            )}
          </g>
        ) : (
          activeFullBody === 'costume_mascot' && (
            <g stroke="#2D2A26" strokeWidth="1.8">
              <path d="M50 16 V7" fill="none" strokeWidth="2.2" />
              <ellipse cx="44" cy="8" rx="6" ry="3.5" transform="rotate(-20 44 8)" fill="#6DB367" />
              <ellipse cx="56" cy="8" rx="6" ry="3.5" transform="rotate(20 56 8)" fill="#86CC7A" />
            </g>
          )
        )}

        {/* Handheld Props */}
        {handheldId && handVar && (
          <g stroke="#2D2A26" strokeWidth="1.8">
            {handheldId === 'hand_tablet' && (
              <g transform="translate(65, 68) rotate(-8)">
                <rect x="0" y="0" width="16" height="20" rx="2.5" fill={handVar.primary} />
                <rect x="2.5" y="2.5" width="11" height="14" rx="1" fill={handVar.secondary} stroke="none" />
              </g>
            )}
            {handheldId === 'hand_scroll' && (
              <g transform="translate(66, 65) rotate(16)">
                <rect x="0" y="0" width="8" height="24" rx="3" fill={handVar.primary} />
                <rect x="-0.5" y="10" width="9" height="4" fill={handVar.secondary} stroke="none" />
              </g>
            )}
            {handheldId === 'hand_coffee' && (
              <g transform="translate(67, 71)">
                <polygon points="1,4 13,4 11,17 3,17" fill={handVar.primary} />
                <rect x="0" y="2" width="14" height="3" rx="1" fill={handVar.secondary} />
                <line x1="7" y1="-3" x2="7" y2="2" stroke="#5E8C61" strokeWidth="2" />
              </g>
            )}
            {handheldId === 'hand_lantern' && (
              <g transform="translate(67, 71)">
                <path d="M3 4 C3 0 11 0 11 4" fill="none" stroke={handVar.secondary} />
                <rect x="1" y="4" width="12" height="14" rx="3" fill={handVar.secondary} />
                <rect x="3" y="6" width="8" height="9" rx="2" fill={handVar.primary} stroke="none" />
              </g>
            )}
          </g>
        )}
      </g>
    </svg>
  );
}

export function describeEquippedCount(avatar) {
  const eq = avatar?.equipped || {};
  return Object.values(eq).filter((id) => Boolean(id && !CATALOG_BY_ID[id]?.starter)).length;
}
