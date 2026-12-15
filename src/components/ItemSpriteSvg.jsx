import React from 'react';
import { getItemVariant } from '../data/catalog.js';

export function CottageExteriorSvg({ houseExterior, className = '' }) {
  const roof = getItemVariant(houseExterior?.roof || 'roof_terracotta', 0);
  const walls = getItemVariant(houseExterior?.walls || 'walls_cedar', 0);
  const door = getItemVariant(houseExterior?.door || 'door_oak', 0);
  const mailbox = getItemVariant(houseExterior?.mailbox || 'mailbox_red', 0);

  const isSolarRoof = houseExterior?.roof === 'roof_solar_pv';
  const isGreenRoof = houseExterior?.roof === 'roof_green_sedum';
  const isBrick = houseExterior?.walls === 'walls_brick';
  const isSmartDoor = houseExterior?.door === 'door_smart_glass';

  return (
    <svg viewBox="0 0 240 165" className={className} aria-label="Cottage exterior">
      {/* Ground shadow */}
      <ellipse cx="115" cy="154" rx="95" ry="10" fill="rgba(45,36,24,0.22)" />

      {/* Walls */}
      <rect
        x="34"
        y="68"
        width="156"
        height="84"
        rx="6"
        fill={walls.primary}
        stroke="#4A3221"
        strokeWidth="3.5"
      />
      {isBrick ? (
        <g stroke={walls.secondary} strokeWidth="1.5" opacity="0.55">
          <line x1="36" y1="88" x2="188" y2="88" />
          <line x1="36" y1="106" x2="188" y2="106" />
          <line x1="36" y1="124" x2="188" y2="124" />
        </g>
      ) : (
        <g stroke={walls.secondary} strokeWidth="1.4" opacity="0.45">
          <line x1="36" y1="90" x2="188" y2="90" />
          <line x1="36" y1="110" x2="188" y2="110" />
          <line x1="36" y1="130" x2="188" y2="130" />
        </g>
      )}

      {/* Windows */}
      <g>
        <rect x="48" y="88" width="32" height="28" rx="4" fill="#CFEAFB" stroke="#5A3B26" strokeWidth="3" />
        <line x1="64" y1="88" x2="64" y2="116" stroke="#5A3B26" strokeWidth="2.5" />
        <line x1="48" y1="102" x2="80" y2="102" stroke="#5A3B26" strokeWidth="2.5" />
        <rect x="45" y="114" width="38" height="6" rx="2" fill="#8C5E3C" />

        <rect x="144" y="88" width="32" height="28" rx="4" fill="#CFEAFB" stroke="#5A3B26" strokeWidth="3" />
        <line x1="160" y1="88" x2="160" y2="116" stroke="#5A3B26" strokeWidth="2.5" />
        <line x1="144" y1="102" x2="176" y2="102" stroke="#5A3B26" strokeWidth="2.5" />
        <rect x="141" y="114" width="38" height="6" rx="2" fill="#8C5E3C" />
      </g>

      {/* Chimney */}
      <rect x="148" y="22" width="20" height="30" rx="3" fill="#9E5742" stroke="#4A3221" strokeWidth="3" />
      <rect x="145" y="18" width="26" height="7" rx="2" fill="#7B4030" stroke="#4A3221" strokeWidth="2.5" />

      {/* Roof */}
      <path
        d="M16 74 L112 16 L208 74 Z"
        fill={roof.primary}
        stroke="#4A3221"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {isSolarRoof && (
        <g fill="#1E3A5F" stroke={roof.secondary} strokeWidth="1.5">
          <polygon points="75,46 112,26 149,46 164,62 60,62" opacity="0.9" />
          <line x1="112" y1="26" x2="112" y2="62" />
          <line x1="68" y1="53" x2="156" y2="53" />
        </g>
      )}
      {isGreenRoof && (
        <g fill={roof.secondary}>
          <circle cx="80" cy="55" r="9" />
          <circle cx="102" cy="44" r="10" />
          <circle cx="124" cy="45" r="9" />
          <circle cx="144" cy="56" r="8" />
          <circle cx="106" cy="41" r="2.5" fill="#FDE047" />
          <circle cx="136" cy="53" r="2.5" fill="#F9A8D4" />
        </g>
      )}
      {!isSolarRoof && !isGreenRoof && (
        <path
          d="M38 66 H186"
          stroke={roof.secondary}
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.6"
        />
      )}

      {/* Front Door */}
      <g>
        <path
          d="M94 152 V104 C94 94 130 94 130 104 V152 Z"
          fill={door.primary}
          stroke="#4A3221"
          strokeWidth="3"
        />
        {isSmartDoor ? (
          <rect x="100" y="106" width="24" height="32" rx="4" fill={door.secondary} opacity="0.85" />
        ) : (
          <circle cx="122" cy="126" r="3.2" fill={door.secondary} />
        )}
        <rect x="89" y="150" width="46" height="6" rx="2" fill="#A89F91" stroke="#4A3221" strokeWidth="2" />
      </g>

      {/* Mailbox on right */}
      <g transform="translate(202, 108)">
        <rect x="11" y="16" width="6" height="28" rx="2" fill="#7B5032" stroke="#4A3221" strokeWidth="2" />
        <rect x="2" y="2" width="24" height="16" rx="6" fill={mailbox.primary} stroke="#4A3221" strokeWidth="2.5" />
        <rect x="6" y="7" width="10" height="3" rx="1" fill={mailbox.secondary} />
      </g>
    </svg>
  );
}

export default function ItemSpriteSvg({ itemId, variantIndex = 0, size = 48, className = '' }) {
  const v = getItemVariant(itemId, variantIndex);

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      {(() => {
        switch (itemId) {
          case 'station_bookshelf':
            return (
              <g>
                <rect x="8" y="6" width="48" height="52" rx="5" fill={v.primary} stroke="#4A3221" strokeWidth="2.5" />
                <rect x="12" y="11" width="40" height="12" rx="1.5" fill={v.secondary} />
                <rect x="12" y="27" width="40" height="12" rx="1.5" fill={v.secondary} />
                <rect x="12" y="43" width="40" height="10" rx="1.5" fill={v.secondary} />
                {/* 9 colorful module books */}
                <rect x="14" y="12" width="6" height="11" rx="1" fill="#D97706" />
                <rect x="21" y="12" width="6" height="11" rx="1" fill="#0D9488" />
                <rect x="28" y="12" width="6" height="11" rx="1" fill="#4F46E5" />
                <rect x="35" y="12" width="6" height="11" rx="1" fill="#2563EB" />
                <rect x="42" y="13" width="7" height="10" rx="1" fill="#0284C7" />
                <rect x="15" y="28" width="7" height="11" rx="1" fill="#059669" />
                <rect x="23" y="28" width="7" height="11" rx="1" fill="#0EA5E9" />
                <rect x="31" y="28" width="7" height="11" rx="1" fill="#16A34A" />
                <rect x="39" y="28" width="8" height="11" rx="1" fill="#7C3AED" />
                <rect x="15" y="45" width="14" height="7" rx="1" fill="#E5D3B3" />
                <circle cx="44" cy="48" r="3" fill="#FACC15" />
              </g>
            );

          case 'station_wardrobe':
            return (
              <g>
                <rect x="11" y="7" width="42" height="50" rx="5" fill={v.primary} stroke="#4A3221" strokeWidth="2.5" />
                <line x1="32" y1="10" x2="32" y2="46" stroke="#4A3221" strokeWidth="2.2" />
                <rect x="15" y="12" width="13" height="28" rx="2" fill={v.secondary} opacity="0.55" />
                <rect x="36" y="12" width="13" height="28" rx="2" fill={v.secondary} opacity="0.55" />
                <circle cx="28" cy="27" r="2.2" fill="#FACC15" />
                <circle cx="36" cy="27" r="2.2" fill="#FACC15" />
                <rect x="14" y="45" width="36" height="8" rx="2" fill={v.secondary} />
              </g>
            );

          case 'station_vanity':
            return (
              <g>
                <rect x="12" y="34" width="40" height="22" rx="4" fill={v.primary} stroke="#4A3221" strokeWidth="2.5" />
                <ellipse cx="32" cy="21" rx="14" ry="15" fill={v.secondary} stroke={v.primary} strokeWidth="4" />
                <path d="M24 17 L30 11 M25 24 L36 13" stroke="#FFF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
                <rect x="17" y="40" width="30" height="6" rx="2" fill="#FAF6EE" opacity="0.5" />
                <circle cx="32" cy="43" r="2" fill="#4A3221" />
              </g>
            );

          case 'furn_starter_bed':
            return (
              <g>
                <rect x="10" y="10" width="44" height="46" rx="6" fill={v.secondary} stroke="#4A3221" strokeWidth="2.5" />
                <rect x="14" y="14" width="36" height="12" rx="3" fill="#FAF6EE" />
                <rect x="13" y="25" width="38" height="27" rx="4" fill={v.primary} stroke="#4A3221" strokeWidth="1.5" />
                <path d="M13 33 H51" stroke="#FAF6EE" strokeWidth="3" opacity="0.7" />
              </g>
            );

          case 'furn_starter_rug':
          case 'furn_plush_rug':
            return itemId === 'furn_plush_rug' ? (
              <g>
                <circle cx="32" cy="32" r="25" fill={v.primary} stroke={v.secondary} strokeWidth="4" />
                <circle cx="32" cy="32" r="14" fill="none" stroke={v.secondary} strokeWidth="2" strokeDasharray="4 3" />
              </g>
            ) : (
              <g>
                <rect x="7" y="13" width="50" height="38" rx="6" fill={v.primary} stroke={v.secondary} strokeWidth="3.5" />
                <rect x="14" y="20" width="36" height="24" rx="3" fill="none" stroke={v.secondary} strokeWidth="2" />
              </g>
            );

          case 'furn_cad_desk':
            return (
              <g>
                <rect x="8" y="30" width="48" height="24" rx="4" fill={v.primary} stroke="#4A3221" strokeWidth="2.4" />
                <rect x="12" y="13" width="18" height="14" rx="2" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
                <rect x="34" y="13" width="18" height="14" rx="2" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
                <rect x="14" y="15" width="14" height="10" fill={v.secondary} opacity="0.85" />
                <rect x="36" y="15" width="14" height="10" fill={v.secondary} opacity="0.85" />
              </g>
            );

          case 'furn_drafting_chair':
            return (
              <g>
                <rect x="20" y="12" width="24" height="20" rx="6" fill={v.primary} stroke="#2D2A26" strokeWidth="2" />
                <rect x="17" y="31" width="30" height="10" rx="4" fill={v.primary} stroke="#2D2A26" strokeWidth="2" />
                <path d="M32 41 V52 M20 53 H44" stroke={v.secondary} strokeWidth="3.5" strokeLinecap="round" />
              </g>
            );

          case 'furn_monstera':
            return (
              <g>
                <polygon points="21,36 43,36 40,54 24,54" fill={v.secondary} stroke="#4A3221" strokeWidth="2.2" />
                <ellipse cx="22" cy="24" rx="10" ry="7" transform="rotate(-25 22 24)" fill={v.primary} stroke="#2D4A32" strokeWidth="1.8" />
                <ellipse cx="42" cy="24" rx="10" ry="7" transform="rotate(25 42 24)" fill={v.primary} stroke="#2D4A32" strokeWidth="1.8" />
                <ellipse cx="32" cy="18" rx="9" ry="11" fill="#58A866" stroke="#2D4A32" strokeWidth="1.8" />
              </g>
            );

          case 'furn_floor_lamp':
            return (
              <g>
                <circle cx="32" cy="52" r="10" fill={v.secondary} stroke="#4A3221" strokeWidth="2" />
                <path d="M32 52 V24 C32 14 44 12 46 20" fill="none" stroke={v.secondary} strokeWidth="3.5" strokeLinecap="round" />
                <polygon points="36,20 54,20 50,31 40,31" fill={v.primary} stroke="#92400E" strokeWidth="2" />
              </g>
            );

          case 'furn_tea_table':
            return (
              <g>
                <ellipse cx="32" cy="34" rx="22" ry="15" fill={v.primary} stroke="#4A3221" strokeWidth="2.4" />
                <circle cx="26" cy="31" r="4" fill={v.secondary} stroke="#4A3221" strokeWidth="1.5" />
                <rect x="35" y="28" width="9" height="11" rx="2" fill="#FAF6EE" stroke="#4A3221" strokeWidth="1.5" />
              </g>
            );

          case 'furn_ac_split':
            return (
              <g>
                <rect x="8" y="18" width="48" height="18" rx="5" fill={v.primary} stroke="#334155" strokeWidth="2.2" />
                <line x1="14" y1="31" x2="50" y2="31" stroke="#64748B" strokeWidth="2.5" />
                <circle cx="48" cy="24" r="2" fill={v.secondary} />
                <path d="M22 41 Q20 46 24 49 M32 41 Q30 46 34 49 M42 41 Q40 46 44 49" fill="none" stroke={v.secondary} strokeWidth="2" strokeLinecap="round" />
              </g>
            );

          case 'furn_green_poster':
            return (
              <g>
                <rect x="12" y="10" width="40" height="38" rx="3" fill="#FAF6EE" stroke={v.primary} strokeWidth="4" />
                <circle cx="32" cy="27" r="10" fill={v.secondary} opacity="0.8" />
                <path d="M22 37 L32 23 L42 37 Z" fill="#FAF6EE" opacity="0.85" />
              </g>
            );

          case 'garden_stone_path':
          case 'garden_wood_deck':
            return itemId === 'garden_wood_deck' ? (
              <g>
                <rect x="6" y="10" width="52" height="44" rx="5" fill={v.primary} stroke={v.secondary} strokeWidth="2.5" />
                <line x1="8" y1="21" x2="56" y2="21" stroke={v.secondary} strokeWidth="2" />
                <line x1="8" y1="32" x2="56" y2="32" stroke={v.secondary} strokeWidth="2" />
                <line x1="8" y1="43" x2="56" y2="43" stroke={v.secondary} strokeWidth="2" />
              </g>
            ) : (
              <g>
                <ellipse cx="22" cy="23" rx="11" ry="8" fill={v.primary} stroke={v.secondary} strokeWidth="2" />
                <ellipse cx="43" cy="25" rx="10" ry="7" fill={v.primary} stroke={v.secondary} strokeWidth="2" />
                <ellipse cx="32" cy="42" rx="14" ry="9" fill={v.primary} stroke={v.secondary} strokeWidth="2" />
              </g>
            );

          case 'garden_sapling':
            return (
              <g>
                <rect x="28" y="34" width="8" height="20" rx="3" fill={v.secondary} stroke="#4A3221" strokeWidth="2" />
                <circle cx="32" cy="26" r="14" fill={v.primary} stroke="#2D5A34" strokeWidth="2.2" />
                <circle cx="26" cy="22" r="7" fill="#77C37A" />
              </g>
            );

          case 'garden_frangipani':
            return (
              <g>
                <rect x="27" y="36" width="10" height="20" rx="3" fill="#7C5132" stroke="#4A3221" strokeWidth="2" />
                <circle cx="32" cy="24" r="18" fill={v.primary} stroke="#2D5A34" strokeWidth="2.2" />
                <circle cx="22" cy="21" r="4" fill={v.secondary} />
                <circle cx="36" cy="15" r="4" fill={v.secondary} />
                <circle cx="42" cy="27" r="4" fill={v.secondary} />
                <circle cx="28" cy="30" r="3.5" fill={v.secondary} />
              </g>
            );

          case 'garden_flowerbed':
            return (
              <g>
                <rect x="8" y="28" width="48" height="24" rx="4" fill={v.secondary} stroke="#4A3221" strokeWidth="2.2" />
                <rect x="11" y="24" width="42" height="12" rx="3" fill="#4D7C3E" />
                <circle cx="19" cy="24" r="5.5" fill={v.primary} />
                <circle cx="32" cy="21" r="6" fill={v.primary} />
                <circle cx="45" cy="24" r="5.5" fill={v.primary} />
                <circle cx="32" cy="21" r="2" fill="#FFF" />
              </g>
            );

          case 'garden_rain_bioswale':
            return (
              <g>
                <ellipse cx="32" cy="36" rx="25" ry="16" fill="#B89B7A" stroke="#5A4632" strokeWidth="2" />
                <ellipse cx="32" cy="38" rx="19" ry="11" fill={v.secondary} opacity="0.85" />
                <path d="M18 32 L15 16 M22 33 L24 14 M44 33 L42 15 M48 32 L51 18" stroke={v.primary} strokeWidth="3" strokeLinecap="round" />
              </g>
            );

          case 'garden_bamboo':
            return (
              <g>
                <rect x="16" y="10" width="6" height="46" rx="2" fill={v.primary} stroke={v.secondary} strokeWidth="1.8" />
                <rect x="29" y="7" width="6" height="49" rx="2" fill={v.primary} stroke={v.secondary} strokeWidth="1.8" />
                <rect x="42" y="12" width="6" height="44" rx="2" fill={v.primary} stroke={v.secondary} strokeWidth="1.8" />
                <path d="M10 18 L24 14 M35 12 L52 16" stroke={v.secondary} strokeWidth="2.5" strokeLinecap="round" />
              </g>
            );

          case 'garden_pond':
            return (
              <g>
                <ellipse cx="32" cy="36" rx="25" ry="17" fill="#A39E93" stroke="#57534E" strokeWidth="2" />
                <ellipse cx="32" cy="36" rx="20" ry="13" fill={v.primary} />
                <circle cx="24" cy="35" r="5" fill="#4ADE80" />
                <circle cx="39" cy="39" r="6" fill="#22C55E" />
                <circle cx="39" cy="38" r="3" fill={v.secondary} />
              </g>
            );

          case 'garden_fence':
            return (
              <g>
                <rect x="8" y="28" width="48" height="7" fill={v.secondary} stroke="#4A3221" strokeWidth="1.5" />
                <polygon points="12,16 17,11 22,16 22,50 12,50" fill={v.primary} stroke="#4A3221" strokeWidth="2" />
                <polygon points="27,16 32,11 37,16 37,50 27,50" fill={v.primary} stroke="#4A3221" strokeWidth="2" />
                <polygon points="42,16 47,11 52,16 52,50 42,50" fill={v.primary} stroke="#4A3221" strokeWidth="2" />
              </g>
            );

          case 'garden_bench':
            return (
              <g>
                <rect x="10" y="18" width="44" height="14" rx="3" fill={v.primary} stroke="#4A3221" strokeWidth="2" />
                <rect x="10" y="34" width="44" height="10" rx="2" fill={v.primary} stroke="#4A3221" strokeWidth="2" />
                <line x1="15" y1="30" x2="15" y2="52" stroke={v.secondary} strokeWidth="3.5" />
                <line x1="49" y1="30" x2="49" y2="52" stroke={v.secondary} strokeWidth="3.5" />
              </g>
            );

          case 'garden_solar_lamp':
            return (
              <g>
                <rect x="29" y="24" width="6" height="30" rx="2" fill={v.secondary} />
                <rect x="23" y="13" width="18" height="14" rx="4" fill={v.primary} stroke={v.secondary} strokeWidth="2.5" />
                <polygon points="20,14 44,14 39,8 25,8" fill="#1E3A5F" stroke="#0F172A" strokeWidth="1.5" />
              </g>
            );

          case 'garden_rain_barrel':
            return (
              <g>
                <rect x="18" y="16" width="28" height="38" rx="7" fill={v.primary} stroke="#4A3221" strokeWidth="2.4" />
                <line x1="18" y1="27" x2="46" y2="27" stroke="#334155" strokeWidth="2.5" />
                <line x1="18" y1="42" x2="46" y2="42" stroke="#334155" strokeWidth="2.5" />
                <circle cx="32" cy="19" r="5" fill={v.secondary} />
              </g>
            );

          case 'garden_wind_turbine':
            return (
              <g>
                <rect x="29" y="32" width="6" height="24" rx="2" fill="#475569" />
                <ellipse cx="32" cy="22" rx="11" ry="15" fill={v.primary} stroke={v.secondary} strokeWidth="2.5" />
                <path d="M23 14 C34 18 30 28 41 31" fill="none" stroke={v.secondary} strokeWidth="2.5" />
              </g>
            );

          case 'special_mystery_planter':
            return (
              <g>
                <polygon points="18,44 46,44 41,56 23,56" fill="#9A6B4C" stroke="#4A3221" strokeWidth="2" />
                <polygon points="32,8 50,24 44,44 20,44 14,24" fill={v.secondary} fillOpacity="0.55" stroke="#475569" strokeWidth="2" />
                <circle cx="32" cy="31" r="9" fill={v.primary} />
                <circle cx="28" cy="25" r="3" fill="#FDE047" />
              </g>
            );

          case 'trophy_item_e225':
            return (
              <g>
                <rect x="14" y="42" width="36" height="12" rx="3" fill={v.secondary} stroke="#1E293B" strokeWidth="2" />
                <rect x="19" y="20" width="12" height="22" rx="2" fill="#B45309" stroke="#451A03" strokeWidth="2" />
                <rect x="36" y="13" width="8" height="29" rx="4" fill={v.primary} stroke="#92400E" strokeWidth="2" />
                <circle cx="40" cy="21" r="6" fill="#FDE047" opacity="0.5" />
              </g>
            );

          case 'trophy_item_e226':
            return (
              <g>
                <rect x="10" y="14" width="44" height="34" rx="5" fill={v.secondary} stroke="#0F172A" strokeWidth="2.5" />
                <rect x="15" y="19" width="34" height="20" rx="2" fill="#0F172A" />
                <path d="M18 33 L25 27 L31 31 L40 22 L46 26" fill="none" stroke={v.primary} strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="44" cy="43" r="2" fill={v.primary} />
              </g>
            );

          case 'trophy_item_e227':
            return (
              <g>
                <rect x="12" y="38" width="40" height="14" rx="4" fill="#8C5E3C" stroke="#4A3221" strokeWidth="2" />
                <polygon points="32,10 49,21 32,32 15,21" fill={v.secondary} fillOpacity="0.85" stroke={v.primary} strokeWidth="2" />
                <polygon points="32,16 42,22 32,28 22,22" fill={v.primary} />
              </g>
            );

          case 'trophy_item_e229':
            return (
              <g>
                <rect x="10" y="16" width="44" height="30" rx="3" fill={v.secondary} stroke="#4A3221" strokeWidth="2" />
                <rect x="15" y="20" width="34" height="22" rx="1" fill={v.primary} />
                <path d="M19 26 H45 M19 32 H38 M29 22 V39" stroke="#DBEAFE" strokeWidth="1.5" />
                <rect x="14" y="47" width="36" height="7" rx="3" fill="#FAF6EE" stroke={v.primary} strokeWidth="1.5" />
              </g>
            );

          case 'trophy_item_e301':
            return (
              <g>
                <rect x="12" y="14" width="40" height="36" rx="4" fill={v.secondary} stroke="#334155" strokeWidth="2.2" />
                <line x1="16" y1="22" x2="48" y2="22" stroke={v.primary} strokeWidth="3.5" />
                <line x1="16" y1="30" x2="48" y2="30" stroke={v.primary} strokeWidth="3.5" />
                <line x1="16" y1="38" x2="48" y2="38" stroke={v.primary} strokeWidth="3.5" />
                <circle cx="46" cy="46" r="5" fill="#FACC15" stroke="#334155" strokeWidth="1.5" />
              </g>
            );

          case 'trophy_item_e315':
            return (
              <g>
                <rect x="12" y="34" width="24" height="16" rx="2" fill="#1E3A5F" stroke={v.secondary} strokeWidth="2" />
                <line x1="24" y1="34" x2="24" y2="50" stroke="#93C5FD" strokeWidth="1.5" />
                <rect x="44" y="26" width="5" height="28" fill={v.secondary} />
                <circle cx="46.5" cy="24" r="10" fill={v.primary} opacity="0.85" stroke="#065F46" strokeWidth="2" />
              </g>
            );

          case 'trophy_item_e382':
            return (
              <g>
                <rect x="12" y="22" width="40" height="26" rx="5" fill={v.secondary} stroke="#334155" strokeWidth="2.2" />
                <circle cx="25" cy="35" r="8" fill={v.primary} stroke="#0369A1" strokeWidth="2" />
                <rect x="37" y="28" width="11" height="14" rx="2" fill="#0EA5E9" />
                <circle cx="32" cy="14" r="6" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="2" />
              </g>
            );

          case 'trophy_item_e384':
            return (
              <g>
                <rect x="14" y="10" width="36" height="44" rx="4" fill={v.secondary} stroke="#4A3221" strokeWidth="2.2" />
                <circle cx="25" cy="22" r="8" fill={v.primary} />
                <circle cx="39" cy="24" r="8" fill="#16A34A" />
                <circle cx="26" cy="38" r="8" fill="#16A34A" />
                <circle cx="38" cy="39" r="7" fill="#4ADE80" />
                <circle cx="32" cy="29" r="3" fill="#FDE047" />
              </g>
            );

          case 'trophy_item_e388':
            return (
              <g>
                <rect x="18" y="38" width="28" height="18" rx="3" fill={v.secondary} stroke="#475569" strokeWidth="2" />
                <polygon points="32,10 48,19 48,34 32,42 16,34 16,19" fill={v.primary} fillOpacity="0.85" stroke="#4C1D95" strokeWidth="2" />
                <path d="M16 19 L32 28 L48 19 M32 28 V42" fill="none" stroke="#EDE9FE" strokeWidth="1.8" />
              </g>
            );

          case 'trophy_item_platinum':
            return (
              <g>
                <rect x="16" y="42" width="32" height="14" rx="4" fill="#334155" stroke="#0F172A" strokeWidth="2" />
                <path d="M22 14 H42 L39 30 C39 36 25 36 25 30 Z" fill={v.primary} stroke="#38BDF8" strokeWidth="2.2" />
                <rect x="29" y="34" width="6" height="8" fill={v.secondary} />
                <polygon points="32,6 35,12 41,13 36,17 37,23 32,20 27,23 28,17 23,13 29,12" fill={v.secondary} />
              </g>
            );

          default:
            return (
              <rect x="14" y="14" width="36" height="36" rx="8" fill={v.primary} stroke="#4A3221" strokeWidth="2.5" />
            );
        }
      })()}
    </svg>
  );
}
