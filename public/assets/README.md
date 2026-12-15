# Pass 2 Asset Drop-In Directory

Pass 1 renders crisp, zero-missing-asset SVG & 2.5D Canvas visuals directly from `src/components/AvatarSvg.jsx` and `src/components/ItemSpriteSvg.jsx`.

For Pass 2 transparent PNG sprites, drop files matching item IDs (e.g., `hat_hardhat.png`, `station_bookshelf.png`, `garden_frangipani.png`) into this directory (`public/assets/`) and wire optional `spriteUrl` overrides in `src/data/catalog.js`.
