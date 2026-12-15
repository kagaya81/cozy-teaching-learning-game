const e229 = {
  code: 'E229',
  title: 'Design and Modelling for Building Services',
  shortTitle: 'Building Services Design',
  spineColor: '#2563EB',
  accentColor: '#DBEAFE',
  spineTextColor: '#EFF6FF',
  masteryTrophyId: 'gold_e229',
  masteryItemId: 'trophy_item_e229',
  masteryItemName: 'Drafting Table & Blueprint Roll',
  summary:
    'MEP ceiling void spatial hierarchy, gravity drainage gradients, duct & pipe continuity sizing (Q = A × v), velocity noise limits, and maintenance access.',
  contentCards: [
    {
      id: 'e229_c1',
      title: 'MEP Ceiling Plenum Spatial Hierarchy',
      subtitle: 'Coordinating gravity drains, large ductwork, piping & cable containment',
      tag: 'MEP Coordination',
      summary:
        'False ceiling voids have tight vertical clearance between structural soffit beams and architectural ceiling panels. Disciplines follow a strict routing hierarchy based on slope requirements, size, and flexibility.',
      keyPoints: [
        'Gravity-sloped sanitary and AHU condensate pipes (1:50 to 1:100 fall) take priority because they cannot dip below beams and bounce back up.',
        'Large rectangular ACMV supply/return ducts occupy the upper clear band, while pressurized water/fire pipes and electrical trays route beneath or beside them.',
        'Always model electrical cable trays ABOVE wet piping where feasible, and reserve clear pull-out zones for VAV boxes and fire dampers.',
      ],
      formula: {
        label: 'Gravity Pipe Fall Drop',
        expression: 'Drop (mm) = Length (mm) × Gradient (e.g. 1/100)',
        notes: 'A 20 m drain at 1:100 drops 200 mm vertically across the corridor!',
      },
    },
    {
      id: 'e229_c2',
      title: 'Duct & Pipe Sizing via Continuity Equation',
      subtitle: 'Balancing cross-sectional area, air velocity, friction & acoustic comfort',
      tag: 'Hydronic & Air Sizing',
      summary:
        'Every branch of an air-distribution or chilled-water network obeys mass/volume continuity. Undersizing ducts spikes velocity, static pressure loss, fan kW, and grille noise.',
      keyPoints: [
        'Volume flow rate Q (m³/s) equals cross-sectional area A (m²) multiplied by mean velocity v (m/s).',
        'Office main supply ducts typically target 5.0–7.5 m/s; branch runouts drop to 2.5–4.0 m/s to prevent whistling at diffusers.',
        'Avoid squashing ducts flatter than a 4:1 aspect ratio—high aspect ratios inflate perimeter friction and fan power.',
      ],
      formula: {
        label: 'Continuity Sizing Equation',
        expression: 'Q = A × v   ⇒   A = Q / v',
        notes: 'For rectangular ducts, equivalent diameter preserves equal friction per meter.',
      },
    },
  ],
  quizzes: [
    {
      id: 'e229_q1',
      type: 'numeric',
      question:
        'An office AHU branch carries Q = 1.8 m³/s of supply air and design acoustic guidelines cap duct air velocity at v = 6.0 m/s. What minimum cross-sectional duct area A (in m²) is required?',
      unit: 'm²',
      expected: 0.3,
      tolerance: 0.02,
      hint: 'Use A = Q / v = 1.8 / 6.0.',
      explanation: 'A = Q / v = 1.8 m³/s / 6.0 m/s = 0.30 m² (e.g., a 600 mm × 500 mm duct).',
    },
    {
      id: 'e229_q2',
      type: 'mcq',
      question:
        'When routing multiple MEP services through a congested corridor ceiling void, why do sanitary and condensate drains typically dictate vertical levels first?',
      options: [
        'They carry high-voltage power cables inside them',
        'They rely on continuous gravity slope and cannot easily offset up and down around beams',
        'They require the widest rectangular flanges in the building',
        'They must sit above the structural roof slab',
      ],
      correctIndex: 1,
      explanation:
        'Gravity drainage requires an unbroken downward gradient (e.g., 1:50–1:100); pressurized pipes and flexible conduits can offset much more easily.',
    },
    {
      id: 'e229_q3',
      type: 'mcq',
      question:
        'To squeeze under a deep structural transfer beam, a designer halves a branch duct’s cross-sectional area while keeping airflow Q constant. What happens to velocity and friction noise?',
      options: [
        'Velocity halves and the diffuser runs quieter',
        'Velocity doubles, sharply increasing pressure drop and aerodynamic noise',
        'Static pressure drops to zero',
        'Air temperature rises by 10 °C',
      ],
      correctIndex: 1,
      explanation:
        'By Q = A × v, halving A doubles velocity v, and pressure drop scales roughly with v² while aerodynamic noise escalates dramatically.',
    },
  ],
  challenges: [
    {
      id: 'e229_ch1',
      title: 'Tight 450 mm Corridor Ceiling Void 4-Service Allocation',
      difficulty: 'Intermediate',
      coinReward: 100,
      scenario:
        'A hospital ward corridor has only 450 mm clear height between structural beam soffit (FL +3,150 mm) and false ceiling (FL +2,700 mm). You must route a 250 mm tall insulated supply duct, 100 mm sloped gravity condensate pipe, 75 mm fire sprinkler main, and a 300 mm wide ELV cable tray.',
      telemetry: [
        { label: 'Available Clear Void', value: '450 mm vertical × 1,800 mm wide' },
        { label: 'Supply Duct (Insulated)', value: '600 × 250 mm' },
        { label: 'Gravity Drain Slope', value: '1:100 over 15 m (150 mm fall)' },
      ],
      steps: [
        {
          prompt:
            'Step 1 — Elevation & Separation Strategy: Which horizontal + vertical layout prevents wet-over-electrical risk and fits within 450 mm?',
          options: [
            'Stack all four services directly on top of one another in one column (total > 650 mm).',
            'Divide the 1,800 mm corridor width into parallel service zones: route the sloped gravity pipe in its own clear edge corridor, place ELV tray high on the dry side, and keep the 250 mm duct & sprinkler in adjacent lanes.',
            'Bend the gravity drain upward over the ductwork using two 90° elbows.',
          ],
          correctIndex: 1,
          explanation:
            'Parallel lane zoning uses the 1,800 mm corridor width so services never stack past 450 mm, while isolating wet pipes away from ELV trays.',
        },
        {
          prompt:
            'Step 2 — Access & Sizing Verification: Where must fire dampers and condensate cleanouts sit once the grid ceiling goes in?',
          options: [
            'Above solid plasterboard with zero access hatches to save cost.',
            'Directly aligned with dedicated hinged ceiling access panels and clear 400 mm lateral wrench space.',
            'Inside the structural column reinforcement cage.',
          ],
          correctIndex: 1,
          explanation:
            'Every fire damper, valve, and drain cleanout requires an accessible ceiling panel and unobstructed maintenance clearance.',
        },
      ],
    },
  ],
};

export default e229;
