# Project: Cozy Teaching & Learning Game (`cozy-teaching-learning-game`)

- **Repository:** `cozy-teaching-learning-game` (GitHub)
- **Hosting:** Render Static Site (`Build Command: npm install && npm run build`, `Publish Directory: dist`)

## 1. Vision & Core Gameplay Loop
An Animal Crossing–inspired, browser-based teaching and learning game built for Built Environment & Building Services students. Each student owns a personal **Cottage + Outdoor Garden Plot** that grows and improves as they study, complete quizzes, solve technical challenges, customize their character, and log in daily.

### Core Loop
1. **Daily Sign-In Bonus:** Upon opening the game each day, a cozy **Daily Check-In Calendar Modal** pops up, awarding escalating daily Coins (Day 1 to Day 7 streak) and keeping students returning regularly.
2. **Bookshelf Module Hub (Inside the Cottage):** Inside the student's house sits an interactive **Study Bookshelf**. Walking up to and interacting with the bookshelf opens a visual **Library Shelf UI** displaying **9 distinct color-coded books**, each representing one core module.
3. **Learn, Quiz & Challenge:** Selecting a book opens that module's workspace containing:
   - **Study Notes / Micro-Cards:** Bite-sized technical concepts, formulas, or system diagrams.
   - **Module Quizzes:** Multiple-choice, numeric calculation, and conceptual check questions.
   - **Applied Challenges:** Practical scenario or troubleshooting challenges (e.g., sizing/load checks, BIM/IDD workflows, ACMV/electrical fault diagnosis, Green Mark sustainability trade-offs).
4. **Earn Coins & PS5-Style Trophies:**
   - Every quiz/challenge attempt awards **Coins** (base participation reward + accuracy & first-time completion bonuses) so students are rewarded for effort as well as mastery.
   - Milestones unlock **PS5-style Trophies (Bronze, Silver, Gold, Platinum)** with slide-in toast notifications and exclusive physical display trophies for the student's house or garden.
5. **Customize Avatar, House & Garden:** Students spend Coins at the **Catalog Shop** to buy clothing/accessories, indoor furniture, wallpapers/flooring, house exterior upgrades, outdoor garden plants, eco-tech garden items, and plot/room expansions.
6. **Classmate Plot Visits (Async "Dream Plot"):** Students generate a shareable **Plot Link** (URL-compressed JSON snapshot) so peers can visit their cottage and garden in read-only **Visit Mode**, inspect their custom outfit and unlocked trophies, and water plants once per day for a small shared Coin bonus.

---

## 2. Curriculum & Bookshelf Module Catalog (9 Books)

Interacting with the **Home Bookshelf** displays 9 clickable books on wooden shelves, color-coded by domain:

| Code | Module Title | Book Spine Theme | Exclusive Mastery Trophy / Unlockable Item |
| :--- | :--- | :--- | :--- |
| **E225** | Building Electrical Systems | Amber / Yellow | Miniature Transformer & Neon Desk Lamp |
| **E226** | Smart Facilities Management | Teal / Cyan | Smart IoT Wall Control Panel |
| **E227** | Technologies for Integrated Digital Delivery | Indigo / Violet | Holographic Digital Twin Table |
| **E229** | Design and Modelling for Building Services | Blue | Drafting Table & Blueprint Roll |
| **E301** | Intelligent Systems for Building | Electric Blue | Automated Smart Blind & Sensor Kit |
| **E315** | Energy Management and Sustainability | Emerald Green | Backyard Solar Panel & Wind Turbine |
| **E382** | Building Air-Conditioning and Mechanical Ventilation | Sky Blue / Frost | Precision Air-Flow Diffuser & Chiller Model |
| **E384** | Green Building Technology and Design | Forest / Leaf Green | Living Green Wall & Rooftop Planter |
| **E388** | Building Information Modelling | Purple | 3D BIM Structural Model Pedestal |

*Note: Each module in `src/data/modules/` holds its own `contentCards`, `quizzes`, and `challenges` arrays so new topics, calculations, or case studies can be added independently per module without touching core game code.*

---

## 3. Economy, Daily Sign-In & Progression Rules

### Daily Sign-In Streak (`DailyLoginModal.jsx`)
- Checks local date (`YYYY-MM-DD`) on startup.
- **7-Day Escalating Reward Cycle:**
  - Day 1: **+30 Coins**
  - Day 2: **+40 Coins**
  - Day 3: **+50 Coins**
  - Day 4: **+60 Coins**
  - Day 5: **+80 Coins**
  - Day 6: **+100 Coins**
  - Day 7: **+150 Coins + Mystery Garden Planter**
- Missing a day resets the streak counter cleanly without penalizing existing Coins or items.

### Learning Rewards
- **Reading a Content Card (First Time):** +15 Coins
- **Quiz Attempt:** +10 Coins base + +15 Coins per correct answer (+30 Bonus on >=80% score)
- **Applied Challenge Completion:** +60 to +120 Coins depending on difficulty
- **Daily Friend Garden Watering (Visit Mode):** +15 Coins (max 2 classmate plots per day, unlocked after completing at least 1 quiz/challenge that day)

### House & Garden Upgrades
- **Starter Plot:** 6x6 Cottage Interior (with pre-placed Bookshelf, Wardrobe Closet, Vanity Mirror, Bed, and Rug) + 12x12 Outdoor Garden.
- **Purchasable Expansions:**
  - Garden Expansion Tier 1 (12x12 to 16x16): 400 Coins
  - Cottage Room Expansion (6x6 to 8x8): 500 Coins
  - Outdoor Eco-Patio Add-on: 650 Coins

---

## 4. PS5-Style Trophy & Achievement System

### Trophy Tiers & Progression
- **Bronze Trophies (Starter Milestones):**
  - *First Steps on Site:* Complete your very first quiz or challenge (+25 Coins)
  - *Bookworm:* Read at least 1 content card from 5 different module books (+25 Coins)
  - *Green Thumb:* Plant your first 3 garden items (+25 Coins)
  - *Consistent Learner:* Reach a 3-day daily sign-in streak (+25 Coins)
  - *Style Check:* Equip your first purchased outfit or accessory (+25 Coins)
- **Silver Trophies (Mastery & Dedication):**
  - *Ace Engineer:* Score 100% on any module quiz (+60 Coins)
  - *Problem Solver:* Complete applied challenges across any 3 modules (+60 Coins)
  - *Weekly Regular:* Reach a 7-day daily sign-in streak (+60 Coins)
  - *Interior Designer:* Expand either your cottage room or outdoor garden (+60 Coins)
- **Gold Trophies (1 per Module — 9 Total):**
  - Awarded upon completing 100% of content cards, quizzes, and challenges in a module (+150 Coins each + signature display item):
    - *E225 Master: High-Voltage Hero* (Unlocks Miniature Transformer Lamp)
    - *E226 Master: Smart Ops Specialist* (Unlocks Smart IoT Wall Panel)
    - *E227 Master: IDD Integrator* (Unlocks Holographic Digital Twin Table)
    - *E229 Master: Services Modeller* (Unlocks Drafting Table & Blueprint Roll)
    - *E301 Master: Intelligent Controls Architect* (Unlocks Automated Smart Sensor Kit)
    - *E315 Master: Sustainability Champion* (Unlocks Backyard Solar & Wind Unit)
    - *E382 Master: Climate & Airflow Pro* (Unlocks Precision Chiller & Diffuser Model)
    - *E384 Master: Green Building Pioneer* (Unlocks Living Green Wall Planter)
    - *E388 Master: BIM Coordinator* (Unlocks 3D BIM Structural Pedestal)
- **Platinum Trophy (Ultimate Completion):**
  - *Master of the Built Environment:* Automatically unlocks when all Bronze, Silver, and 9 Module Gold Trophies are earned (+500 Coins + Grand Master Garden Statue).

### Architecture & UI Behavior
- `src/data/trophies.js`: Declarative list of all trophies (`id`, `tier`, `title`, `description`, `coinReward`, `unlockFurnitureId`, `conditionType`, `targetValue`).
- `useGameStore.js`: Runs a lightweight `checkTrophies()` evaluator after every quiz completion, challenge completion, daily login, wardrobe change, or plot purchase; stores `unlockedTrophies` (`{ id, unlockedAt }`) in `localStorage` and includes them in shared Plot Visit URLs.
- `src/components/TrophyToast.jsx`: Non-blocking PS5-style slide-in banner displaying tier badge, trophy name, and Coin reward whenever a new trophy unlocks.
- `src/components/TrophyCabinetModal.jsx`: Filterable trophy showcase showing overall completion percentage, tier counts, and unlocked/locked progress bars.

---

## 5. Character Wardrobe, Avatar Appearance & House Exterior Customization

### Interactive Furniture Inside the Cottage
Alongside the **Study Bookshelf**, the student's cottage includes two additional interactive stations:
1. **Wardrobe Closet (`WardrobeModal.jsx`):** Lets students equip and mix-and-match owned clothing across **7 wearable slots**:
   - `hat` (Hard hats, caps, beanies, mortarboard, VR headset)
   - `glasses` (Eyeglasses, safety goggles, smart AR glasses, sunglasses)
   - `top` (Hoodies, blazers, lab coats, high-vis safety vests, casual tees)
   - `bottom` (Cargo pants, jeans, chinos, skirts, shorts)
   - `shoes` (Sneakers, safety boots, loafers)
   - `bag` (Blueprint tube, laptop backpack, tool pouch, tote bag)
   - `handheld` (BIM tablet, rolled blueprints, coffee cup, solar lantern)
   - *Note:* Items tagged `isFullBody: true` (e.g., Cleanroom Suit, Site Coveralls, Mascot Costume) temporarily override `top` + `bottom` while equipped.
2. **Vanity Mirror (`AppearanceModal.jsx`):** Free customization of base character appearance (**hairstyle**, **hair color**, **skin tone**, **eye style**, and **blush**), plus unlockable special hairstyles bought with Coins.

### Expanded Shop Categories (`src/data/catalog.js`)
Organize the **Catalog Shop** (`ShopDrawer.jsx`) into clear tabs:
- **Outfits & Gear:** Tops, Bottoms, Full-Body Costumes, Hats, Glasses, Shoes, Bags, Handheld Props (with live avatar preview before buying).
- **Indoor Furniture:** Housewares (desks, chairs, beds), Tabletop items (monitors, lamps, plants), Wall/Ceiling decor (AC units, smart panels, posters), Wallpaper & Flooring.
- **Garden & Eco-Tech:** Trees, flowerbeds, fences, stone/wood paths, benches, solar lamps, rain gardens, mini wind turbines.
- **House Exterior & Expansions:** Roof styles (terracotta, solar roof, green roof), Wall siding (wood, brick, modern concrete), Doors, Mailboxes, and Room/Garden grid expansions.

### Color Variant Swatches
- Furniture and clothing items in `catalog.js` support an optional `variants` array of CSS tint/palette presets (e.g., `["Oak", "Walnut", "White", "Sage", "Navy"]`).
- Students can toggle color variants in the Wardrobe or when placing furniture so a single base asset yields multiple distinct looks.

---

## 6. Technical Architecture & Deployment (GitHub + Render)

- **Stack:** React + Vite + Tailwind CSS (2.5D top-down tile grid renderer for crisp visuals, smooth movement, and easy transparent PNG sprite integration).
- **Deployment Target:** GitHub repository auto-deployed as a **Render Static Site**:
  - **Build Command:** `npm install && npm run build`
  - **Publish Directory:** `dist`
- **Persistence & Zero-Backend Social Visits:**
  - Auto-save full student progress (`coins`, `loginStreak`, `lastLoginDate`, `moduleProgress`, `unlockedTrophies`, `inventory`, `placedItems`, `plotTier`, `houseExterior`, `avatar`) to `localStorage`.
  - Include **Export / Import Save JSON** so students can back up or switch devices anytime.
  - Encode plot layout, house exterior, avatar outfit, and unlocked trophies into a compressed URL hash (`lz-string`) for **Shareable Plot Visit Links** without needing a paid backend server.

---

## 7. Modular File Structure (Low-Token Iteration Rules)
Keep content, state, rendering, and modals strictly separated so features can be added one by one without rewriting large files:

```text
public/
  assets/                  # Transparent PNG sprites (chibi student, outfits, bookshelf, cottage, trees, trophies)
src/
  data/
    catalog.js             # Outfits, accessories, furniture, eco-items, house exteriors, expansions & trophies
    dailyRewards.js        # 7-day daily sign-in reward table
    trophies.js            # PS5-style Bronze, Silver, Gold & Platinum trophy definitions
    modules/
      index.js             # Registry of all 9 modules (E225 to E388)
      e225.js              # E225 Building Electrical Systems (content, quizzes, challenges)
      e226.js              # E226 Smart Facilities Management
      e227.js              # E227 Technologies for Integrated Digital Delivery
      e229.js              # E229 Design and Modelling for Building Services
      e301.js              # E301 Intelligent Systems for Building
      e315.js              # E315 Energy Management and Sustainability
      e382.js              # E382 Building Air-Conditioning and Mechanical Ventilation
      e384.js              # E384 Green Building Technology and Design
      e388.js              # E388 Building Information Modelling
  state/
    useGameStore.js        # Centralized state, coin transactions, trophy checks, daily streak & localStorage sync
  components/
    PlotCanvas.jsx         # 2.5D top-down grid (cottage + garden), layered chibi avatar & item placement
    BookshelfModal.jsx     # Interactive 9-book shelf selector when clicking the home Bookshelf
    ModuleWorkspace.jsx    # Tabs inside a chosen book: Study Content, Quizzes, and Challenges
    WardrobeModal.jsx      # 7-slot outfit & accessory equipping modal with live chibi preview
    AppearanceModal.jsx    # Vanity mirror customization (hair, skin, eyes, blush)
    DailyLoginModal.jsx    # Daily sign-in streak popup & coin claim animation
    TrophyToast.jsx        # PS5-style slide-in trophy unlock notification banner
    TrophyCabinetModal.jsx # Trophy collection showcase & completion percentage tracker
    ShopDrawer.jsx         # Filterable shop (Outfits, Indoor, Garden, Exteriors, Expansions)
    VisitHud.jsx           # Read-only classmate visit mode banner + "Water Garden" button
  utils/
    shareCode.js           # lz-string compression/decompression for classmate plot visit links
```

---

## 8. Living Garden, Daily Jobs & Pip

All balance numbers live in `src/data/dailyJobs.js`.

- **Watering can (max 5):** refilled by studying. A new study card gives 1, each correct quiz answer gives 1, a solved challenge gives 2, and a right answer to Pip gives 1. Each new day tops it up to at least 2.
- **Growing plants:** saplings, frangipani, flowerbeds, rain gardens, bamboo and the mystery planter grow through 4 sizes. Each can be watered once a day: +5 Coins, +30 on reaching full bloom. Growth is stored on the placed item, so it shows in visit links. Plants in older saves count as fully grown.
- **Pip the site bot:** waits in the garden with up to 3 multiple-choice questions a day, taken from the module quizzes (+15 Coins each). Missed questions are asked first on a later day.
- **Today's jobs:** one study job, one question for Pip, one garden job. +20 Coins each and +40 for all three.
- **Sky:** follows the student's own clock. The sky button fixes it to day, sunset or night.
- **Decorating:** placed items can be rotated (button or R).

---

## 9. Interface Guide

- **The world is the screen.** The 3D view fills the window. Status sits at the top, one dock at the bottom, and everything else opens as a `Sheet` (`src/components/ui.jsx`).
- **Colours** are tokens in `src/index.css`: ink (text), sea (selected), sun (the one main action on a screen), leaf (right, done), coral (wrong, delete), mist (quiet surfaces). Use the tokens, not new hex values. Module colours belong to the books only.
- **Type:** Gabarito for titles and buttons, Atkinson Hyperlegible Next for reading. Both are bundled, so the game needs no outside font service. Nothing is smaller than 13px.
- **Formulas:** write `V_L` in module content and `MathText` shows a real subscript.
- **Wording:** sentence case, plain verbs, and say what a button does. Avoid technical terms such as JSON or localStorage.

---

## 10. Characters

- **Alex and Chloe** come from the concept art. A new game starts by choosing one, in their Default Base outfit: grey hoodie, khakis and brown boots, or teal zip sweater, rolled denim and tan boots. Both base outfits are free for everyone.
- Data is in `src/data/catalog.js`: `CHARACTERS` (starting looks), `LOOKS` (the four complete outfits) and the items themselves.
- The 3D model is in `src/components/three/character/`. `geo.js` has the head and body surfaces, `Head.jsx` the face and hair, `Clothes.jsx` the garments, `Gear.jsx` hats, glasses, bags and tools, and `rig.js` the movement.
- To add an item: add it to the catalog, then add a `case` for its id in `Clothes.jsx` or `Gear.jsx`. Its shop and wardrobe pictures are drawn from the model automatically by `Portrait.jsx`.
- **Camera:** both rooms open looking straight on. `CameraRig` in `WorldScene.jsx` sets the angle (`az`), tilt (`polar`) and distance (`dist`). Players can still drag to turn.
- **Item pictures:** `ItemPicture.jsx` draws each prop from the model that gets placed, in the chosen colour. A new prop only needs its model in `models.jsx`; the picture frames itself. Add it to `VIEWS` only if it looks better from another side.

---

## 11. Visits

- A visit link holds a copy of the friend's home from when it was made. There is no server, so visits are not live and nothing is sent back to the friend.
- The visitor walks around as themselves. The friend's character stands outside, and indoors when the visitor goes in (`HostCharacter.jsx`, placed by `hostSpot` in `spots.js`).
- Talking to the friend shows their message (up to 80 characters, set on the Visit screen) and offers one question from a book they have mastered: +15 Coins and 1 water, one per friend and two friends a day. Pip repeats missed ones.
