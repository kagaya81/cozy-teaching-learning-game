const e227 = {
  code: 'E227',
  title: 'Technologies for Integrated Digital Delivery',
  shortTitle: 'Integrated Digital Delivery',
  spineColor: '#4F46E5',
  accentColor: '#E0E7FF',
  spineTextColor: '#EEF2FF',
  masteryTrophyId: 'gold_e227',
  masteryItemId: 'trophy_item_e227',
  masteryItemName: 'Holographic Digital Twin Table',
  summary:
    'BCA IDD 4 pillars, ISO 19650 Common Data Environment (CDE) workflows, LiDAR reality capture, RFID/QR DfMA tracking, and openBIM standards (IFC, BCF, COBie).',
  contentCards: [
    {
      id: 'e227_c1',
      title: 'BCA IDD Pillars & ISO 19650 Common Data Environment',
      subtitle: 'Connecting Design, Fabrication, Construction, and Asset Management',
      tag: 'Digital Delivery',
      summary:
        'Integrated Digital Delivery (IDD) uses digital technologies to unite teams across the entire building lifecycle—Digital Design, Digital Fabrication, Digital Construction, and Digital Asset Delivery & Management—through a single source of truth.',
      keyPoints: [
        'ISO 19650 organizes the Common Data Environment (CDE) into 4 clear states: Work In Progress (WIP) → Shared → Published → Archive.',
        'Files remain inside WIP within a single discipline until checked, then move to Shared for multi-disciplinary coordination.',
        'Only approved, coordinated models enter Published for tender, DfMA fabrication, or site construction.',
      ],
      formula: {
        label: 'ISO 19650 CDE Lifecycle',
        expression: 'WIP (Author) → Shared (Coordinate) → Published (Construct) → Archive',
        notes: 'Every transition requires a formal QA/QC approval gate and status code.',
      },
    },
    {
      id: 'e227_c2',
      title: 'Reality Capture, DfMA Tracking & openBIM',
      subtitle: 'LiDAR point clouds, RFID/QR precast logistics, and IFC/BCF/COBie',
      tag: 'Field Tech & openBIM',
      summary:
        'Site-to-office loops pair Terrestrial Laser Scanning (LiDAR) and RFID/QR DfMA tracking with vendor-neutral openBIM exchange schemas so fabrication tolerances and FM handover data never get trapped in proprietary formats.',
      keyPoints: [
        'IFC (Industry Foundation Classes) exchanges full 3D geometry + semantic properties across differing software tools.',
        'BCF (BIM Collaboration Format) sends lightweight camera viewpoints, clash screenshots, and issue threads without resending huge 3D files.',
        'COBie spreadsheets capture structured asset data (serial numbers, warranties, maintenance schedules) for FM CMMS import.',
      ],
      formula: {
        label: 'openBIM Exchange Trio',
        expression: 'IFC (Model) + BCF (Issues) + COBie (Asset Handover)',
        notes: 'Paired with RFID/QR tags on PPVC/DfMA modules for real-time site delivery tracking.',
      },
    },
  ],
  quizzes: [
    {
      id: 'e227_q1',
      type: 'mcq',
      question:
        'Under ISO 19650 Common Data Environment (CDE) rules, which folder state holds models that have been internal-checked by an author and are ready for cross-discipline clash coordination (not yet approved for construction)?',
      options: ['Work In Progress (WIP)', 'Shared', 'Published', 'Archive'],
      correctIndex: 1,
      explanation:
        'The Shared state exposes verified discipline models to other consultants for coordination before final sign-off into Published.',
    },
    {
      id: 'e227_q2',
      type: 'mcq',
      question:
        'A contractor wants to compare an as-built concrete core against the design BIM to detect slab edge deviations before hoisting Prefabricated Prefinished Volumetric Construction (PPVC) modules. Which technology captures millimeter-accurate 3D geometry?',
      options: [
        'Terrestrial LiDAR Laser Scanning (Point Cloud)',
        'Passive Infrared Occupancy Sensors',
        'COBie CSV Spreadsheet Export',
        '2D PDF Redlining',
      ],
      correctIndex: 0,
      explanation:
        'Terrestrial LiDAR generates a dense 3D point cloud that overlays directly on the BIM to spot slab tolerances before crane hoisting.',
    },
    {
      id: 'e227_q3',
      type: 'numeric',
      question:
        'A DfMA factory ships 120 precast facade panels tagged with QR/RFID IDs. During morning crane hoisting, 96 panels have scanned "Installed" on the digital twin dashboard. What percentage of panels are installed?',
      unit: '%',
      expected: 80,
      tolerance: 0.5,
      hint: 'Compute (96 ÷ 120) × 100.',
      explanation: '96 / 120 × 100% = 80% installed.',
    },
  ],
  challenges: [
    {
      id: 'e227_ch1',
      title: 'DfMA Precast Facade Sync & Digital Handover Fix',
      difficulty: 'Intermediate',
      coinReward: 100,
      scenario:
        'Two critical bottlenecks hit your IDD project: (1) site teams are accidentally fabricating brackets from an outdated WIP model emailed directly by a drafter, and (2) the FM client needs lightweight clash tracking plus structured chiller warranty handover.',
      telemetry: [
        { label: 'Current Model Flow', value: 'Direct Email (Bypassing CDE)' },
        { label: 'Precast Tolerances', value: 'Unknown As-Built Beam Level' },
        { label: 'Handover Target', value: 'openBIM + CMMS Asset Data' },
      ],
      steps: [
        {
          prompt:
            'Step 1 — CDE Governance & Field Verification: How do you stop outdated fabrication and verify cast-in-situ beam clearances?',
          options: [
            'Enforce ISO 19650 CDE gating (only Published models issued for fabrication) and run a LiDAR point-cloud scan vs BIM tolerance check.',
            'Allow WhatsApp file sharing so teams get drawings faster without waiting for review.',
            'Skip site scanning and modify steel brackets with torches on site.',
          ],
          correctIndex: 0,
          explanation:
            'Mandatory CDE Published gating eliminates version mix-ups, and LiDAR scan-vs-BIM checks catch dimensional discrepancies before DfMA panels arrive.',
        },
        {
          prompt:
            'Step 2 — openBIM Collaboration & Handover: Which openBIM pair solves lightweight clash communication and structured FM handover?',
          options: [
            'Send 4 GB native models by USB every hour and paste warranty scans into Word.',
            'Use BCF for lightweight clash viewpoint issues and COBie for structured FM asset handover.',
            'Export everything as unindexed JPG screenshots.',
          ],
          correctIndex: 1,
          explanation:
            'BCF syncs exact clash cameras & comments quickly, while COBie delivers clean equipment metadata straight into the owner’s CMMS.',
        },
      ],
    },
  ],
};

export default e227;
