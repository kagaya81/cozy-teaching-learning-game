const e384 = {
  code: 'E384',
  title: 'Green Building Technology and Design',
  shortTitle: 'Green Building Design',
  spineColor: '#16A34A',
  accentColor: '#DCFCE7',
  spineTextColor: '#F0FDF4',
  masteryTrophyId: 'gold_e384',
  masteryItemId: 'trophy_item_e384',
  masteryItemName: 'Living Green Wall & Rooftop Planter',
  summary:
    'Tropical passive design, North-South orientation, solar shading, ETTV facade heat gain, BCA Green Mark 2021, high-SRI cool roofs, vertical greenery & ABC Waters.',
  contentCards: [
    {
      id: 'e384_c1',
      title: 'Tropical Passive Design & Envelope Thermal Transfer (ETTV)',
      subtitle: 'Orientation, shading multipliers, WWR, and Low-E glazing SHGC',
      tag: 'Passive Envelope',
      summary:
        'In equatorial climates, keeping heat out through the building skin is far cheaper than pumping it out via chillers. Singapore’s ETTV metric quantifies average heat gain through the external facade.',
      keyPoints: [
        'ETTV combines three components: Heat Conduction through opaque walls + Heat Conduction through glass + Solar Radiation through glass.',
        'Solar radiation through windows (controlled by WWR × Shading Coefficient × CF) dominates ETTV—often exceeding 75% of facade heat gain!',
        'Orienting long building facades North–South avoids intense low-angle East/West sun, while horizontal sunshades + double Low-E glazing (low SHGC, high VLT) admit daylight without heat.',
      ],
      formula: {
        label: 'ETTV Simplified Structure',
        expression: 'ETTV = 12(1−WWR)U_w + 3.4(WWR)U_f + 211(WWR)(CF)(SC)',
        notes: 'Notice the huge 211 solar radiation factor—cutting WWR, SC, or adding deep overhangs slashes ETTV!',
      },
    },
    {
      id: 'e384_c2',
      title: 'Green Mark 2021, Biophilic Greenery & ABC Waters',
      subtitle: 'Urban Heat Island mitigation, cool roofs, and storm-resilient landscapes',
      tag: 'Biophilic & Urban Eco',
      summary:
        'Modern green buildings weave ecology into architecture: vegetated sky-terraces, high-SRI cool roofs, and Active, Beautiful, Clean (ABC) Waters rain gardens restore natural cooling and hydrology.',
      keyPoints: [
        'High-SRI (Solar Reflectance Index) cool roofs and extensive green roofs slash roof surface temperatures by 15–30 °C, reducing Urban Heat Island (UHI) effect.',
        'Vertical greenery walls shade concrete slabs via evapotranspiration while boosting occupant well-being (biophilia).',
        'ABC Waters bioretention swales & rain gardens detain stormwater runoff and filter sediments/pollutants before discharge.',
      ],
      formula: {
        label: 'Envelope & UHI Synergy',
        expression: 'Low ETTV + High-SRI / Green Roof + Cross-Ventilation = SLE Ready',
        notes: 'Green Mark 2021 also tracks Whole Life Carbon, Intelligence, Health & Resilience.',
      },
    },
  ],
  quizzes: [
    {
      id: 'e384_q1',
      type: 'mcq',
      question:
        'In the Envelope Thermal Transfer Value (ETTV) equation for tropical commercial buildings, which component normally contributes the largest share of perimeter heat gain?',
      options: [
        'Heat conduction through insulated concrete walls',
        'Direct solar radiation transmitted through fenestration (glass)',
        'Heat conduction through timber doors',
        'Groundwater heat exchange in basement piles',
      ],
      correctIndex: 1,
      explanation:
        'The solar radiation term 211(WWR)(CF)(SC) carries by far the highest coefficient in ETTV—making glazing SHGC, WWR, and external shading critical.',
    },
    {
      id: 'e384_q2',
      type: 'mcq',
      question:
        'When massing a tropical studio building near the equator, how should the longest glazed facades ideally be oriented to minimize low-angle afternoon solar heat gain?',
      options: [
        'Facing direct East and West',
        'Facing North and South, with service cores/blank walls buffering East & West',
        'Facing 45° South-West across the full length',
        'Orientation makes no difference near the equator',
      ],
      correctIndex: 1,
      explanation:
        'North and South facades receive high-angle sun that is easy to shade with modest overhangs, whereas low-angle West sun strikes deep into interiors.',
    },
    {
      id: 'e384_q3',
      type: 'numeric',
      question:
        'A west facade has Window-to-Wall Ratio WWR = 0.60, U_w = 1.5, U_f = 2.0, CF = 1.0, and Shading Coefficient SC = 0.50. Using ETTV = 12(1−WWR)U_w + 3.4(WWR)U_f + 211(WWR)(CF)(SC), compute the ETTV (in W/m²).',
      unit: 'W/m²',
      expected: 74.58,
      tolerance: 1.5,
      hint: 'Compute 12(0.4)(1.5) + 3.4(0.6)(2.0) + 211(0.6)(1.0)(0.5).',
      explanation:
        'Wall = 7.20 + Glass conduction = 4.08 + Solar radiation = 63.30 → Total ETTV = 74.58 W/m² (well over typical 35–45 W/m² targets!).',
    },
  ],
  challenges: [
    {
      id: 'e384_ch1',
      title: 'West-Facing Curtain Wall ETTV & Biophilic Roof Redesign',
      difficulty: 'Intermediate',
      coinReward: 110,
      scenario:
        'A proposed creative studio hub shows a failing ETTV of 68 W/m² (target ≤ 40 W/m²) due to a 70% unshaded clear-glass West facade and a dark asphalt roof driving up top-floor cooling load and stormwater runoff.',
      telemetry: [
        { label: 'West Facade WWR', value: '0.70 unshaded clear glass (SC 0.72)' },
        { label: 'Current ETTV', value: '68 W/m² (Fail — Max 40 W/m²)' },
        { label: 'Roof Finish', value: 'Dark bitumen (High heat absorption)' },
      ],
      steps: [
        {
          prompt:
            'Step 1 — Facade ETTV Rescue: Which passive architectural package drops ETTV below 40 W/m² while preserving quality daylight?',
          options: [
            'Lower West WWR to 0.35 with vertical/egg-crate shading fins, upgrade to double Low-E glazing (SC ≤ 0.32, high VLT), and add a living green trellis screen.',
            'Increase West glass WWR to 0.95 with single clear glass.',
            'Paint the interior gypsum ceiling black.',
          ],
          correctIndex: 0,
          explanation:
            'Cutting West WWR + external vertical fins + selective Low-E glass slashes the dominant solar radiation term by over 70% while maintaining glare-free daylight!',
        },
        {
          prompt:
            'Step 2 — Roof & Stormwater Integration: Which rooftop & ground intervention tackles Urban Heat Island AND stormwater runoff together?',
          options: [
            'Cover the roof in bare black gravel.',
            'Combine an extensive sedum Green Roof / High-SRI cool zone with rainwater harvesting feeding ground-level ABC Waters bioretention rain gardens.',
            'Pave all surrounding courtyard grass into smooth concrete.',
          ],
          correctIndex: 1,
          explanation:
            'Green/high-SRI roofs cool the top slab and mitigate UHI while ABC Waters rain gardens detain and bio-filter tropical storm peaks.',
        },
      ],
    },
  ],
};

export default e384;
