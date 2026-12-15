const e388 = {
  code: 'E388',
  title: 'Building Information Modelling',
  shortTitle: 'Building Info Modelling',
  spineColor: '#7C3AED',
  accentColor: '#EDE9FE',
  spineTextColor: '#F5F3FF',
  masteryTrophyId: 'gold_e388',
  masteryItemId: 'trophy_item_e388',
  masteryItemName: '3D BIM Structural Model Pedestal',
  summary:
    'Parametric BIM families (Type vs Instance), Level of Development (LOD 100–500), federated shared coordinates, clash matrices, and 4D/5D/6D BIM.',
  contentCards: [
    {
      id: 'e388_c1',
      title: 'Parametric Families & Level of Development (LOD 100–500)',
      subtitle: 'Type vs Instance parameters and trustworthy model maturity',
      tag: 'BIM Authoring',
      summary:
        'Unlike dumb 2D CAD lines, BIM objects are parametric databases carrying geometry plus structured engineering attributes whose reliability evolves along the LOD framework.',
      keyPoints: [
        'Type Parameters apply identically to every instance of a family type (e.g., Door Width, Fire Rating); Instance Parameters vary per individual placement (e.g., Door Mark, Sill Height).',
        'LOD 100 (Conceptual massing) → LOD 200 (Approximate geometry) → LOD 300 (Accurate design size/location) → LOD 350 (Interface details for coordination) → LOD 400 (Fabrication/Shop) → LOD 500 (Field-verified As-Built for FM).',
        'Over-modelling tiny bolts at LOD 200 bloats files without adding decision value—always match LOD to the project milestone!',
      ],
      formula: {
        label: 'LOD Progression Ladder',
        expression: '100 (Concept) → 200 (Approx) → 300 (Design) → 350 (Coord) → 400 (Fab) → 500 (As-Built)',
        notes: 'LOD 350 includes hangers, brackets & access zones essential for MEP clash checks.',
      },
    },
    {
      id: 'e388_c2',
      title: 'Federated Models, Clash Matrices & 4D/5D/6D BIM',
      subtitle: 'Coordinating multi-discipline models via shared coordinates and schedules',
      tag: 'Coordination & nD BIM',
      summary:
        'Each discipline authors its own native model anchored to a common Survey Point / Shared Coordinates origin, then links them into a Federated Model for automated clash detection and nD workflows.',
      keyPoints: [
        'Hard Clash: two solid objects physically intersect (e.g., steel beam piercing a chilled-water pipe).',
        'Soft / Clearance Clash: an element violates maintenance, insulation, or headroom clearance (e.g., blocking an AHU filter pull-out zone).',
        '4D BIM links elements to Construction Time schedules; 5D BIM extracts Quantity Take-Off & Cost; 6D BIM powers Lifecycle FM & Sustainability.',
      ],
      formula: {
        label: 'nD BIM Dimensions',
        expression: '3D (Geometry) + 4D (Schedule) + 5D (Cost QTO) + 6D (Operations/Carbon)',
        notes: 'A disciplined Clash Matrix prioritizes Structure vs Main MEP before minor conduits.',
      },
    },
  ],
  quizzes: [
    {
      id: 'e388_q1',
      type: 'mcq',
      question:
        'In a BIM door family, you need to update the fire-rating specification from 30-min to 60-min across all 45 identical stairwell doors in one edit, while keeping each door’s unique tag (D-01, D-02...) separate. How should those two parameters be configured?',
      options: [
        'Fire Rating as a Type Parameter; Door Mark as an Instance Parameter',
        'Fire Rating as an Instance Parameter; Door Mark as a Type Parameter',
        'Both as global project text notes',
        'Explode every door family into 2D lines',
      ],
      correctIndex: 0,
      explanation:
        'Type parameters propagate changes uniformly across every door of that type, while Instance parameters stay unique per door placement.',
    },
    {
      id: 'e388_q2',
      type: 'mcq',
      question:
        'A federated clash report flags that an electrical riser conduit passes through the 800 mm empty maintenance pull-out box modeled in front of an AHU coil access door. What kind of clash is this?',
      options: [
        'Hard Geometric Clash',
        'Soft / Clearance Clash',
        '4D Temporal Schedule Lag',
        'Survey Coordinate Drift',
      ],
      correctIndex: 1,
      explanation:
        'Nothing collides with solid metal yet, but violating the maintenance access zone is a classic Soft/Clearance clash that would trap technicians later.',
    },
    {
      id: 'e388_q3',
      type: 'numeric',
      question:
        'A BIM Clash Detection run finds 80 total clashes in the basement plantroom: 35 are resolved by rerouting pipes, 25 by adjusting beam openings, and the remainder are pending review. How many clashes remain unresolved?',
      unit: 'clashes',
      expected: 20,
      tolerance: 0.5,
      hint: 'Subtract (35 + 25) from 80.',
      explanation: '80 − (35 + 25) = 20 clashes remaining for the next BIM coordination meeting.',
    },
  ],
  challenges: [
    {
      id: 'e388_ch1',
      title: 'Federated Basement Plantroom Clash Matrix Audit',
      difficulty: 'Advanced',
      coinReward: 120,
      scenario:
        'You are leading the weekly BIM coordination session. When linking Architecture, Structure, and MEP models into the Federated Model, the MEP model floats 40 meters sideways, and 42 clashes appear in the basement chiller plantroom.',
      telemetry: [
        { label: 'MEP Model Origin', value: 'Offset +40 m from Structural Grid A1' },
        { label: 'Clash A', value: '400 mm CHW Header piercing RC Transfer Beam' },
        { label: 'Clash B', value: 'Cable Tray crossing Chiller Tube Pull Zone' },
      ],
      steps: [
        {
          prompt:
            'Step 1 — Coordinate Alignment: Before running any formal clash report, how should you fix the 40 m floating MEP model?',
          options: [
            'Acquire and publish identical Shared Coordinates (Survey Point + Project Base Point) from the master site control model.',
            'Manually drag all 3,000 MEP pipes 40 m sideways by eye in 3D view.',
            'Set clash tolerance to 50 meters so clashes disappear.',
          ],
          correctIndex: 0,
          explanation:
            'Publishing consistent Shared Coordinates anchors every discipline mathematically to the exact survey origin without distorting local model layouts.',
        },
        {
          prompt:
            'Step 2 — Clash Matrix Resolution: How do you resolve Clash A (Hard Clash with RC Beam) and Clash B (Soft Clearance Clash)?',
          options: [
            'Chop the structural RC beam on site and tell maintenance crews to remove chiller tubes through the wall.',
            'Issue BCF clash tickets: coordinate an approved structural beam penetration sleeve or drop the CHW header under the beam (Hard Clash), and reroute the cable tray clear of the chiller tube-pull clearance box (Soft Clash) at LOD 350.',
            'Hide the Structural model during clash detection.',
          ],
          correctIndex: 1,
          explanation:
            'Addressing Hard clashes with engineered beam sleeves/offsets and protecting LOD 350 maintenance envelopes ensures smooth site installation and lifetime serviceability!',
        },
      ],
    },
  ],
};

export default e388;
