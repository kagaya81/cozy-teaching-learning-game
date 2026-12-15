const e225 = {
  code: 'E225',
  title: 'Building Electrical Systems',
  shortTitle: 'Electrical Systems',
  spineColor: '#D97706',
  accentColor: '#FEF3C7',
  spineTextColor: '#FFFBEB',
  masteryTrophyId: 'gold_e225',
  masteryItemId: 'trophy_item_e225',
  masteryItemName: 'Miniature Transformer & Neon Desk Lamp',
  summary:
    'Three-phase power distribution, maximum demand & power factor correction, earthing systems, and SS 638 protective device coordination.',
  contentCards: [
    {
      id: 'e225_c1',
      title: 'Three-Phase Power & Power Factor Correction',
      subtitle: 'Load sizing, kVA demand, and reactive power compensation',
      tag: 'Power Distribution',
      summary:
        'Commercial buildings distribute 400 V / 230 V three-phase AC power to chillers, lifts, and sub-main risers. Inductive motor loads lag current behind voltage, lowering Power Factor (cos φ) and increasing line current and cable I²R losses.',
      keyPoints: [
        'Balanced 3-phase real power: P = √3 × V_L × I_L × cos φ, while apparent power is S = √3 × V_L × I_L (in kVA).',
        'Correcting power factor from 0.75 toward ≥ 0.90 using automatic capacitor banks reduces kVA demand charges and frees transformer capacity.',
        'Harmonic-rich VSD loads require detuned reactor capacitor banks to prevent parallel resonance and overheating.',
      ],
      formula: {
        label: '3-Phase Line Current',
        expression: 'I_L = P / (√3 × V_L × cos φ)',
        notes: 'For Singapore 400 V 3-phase supply, √3 × 400 V ≈ 692.8 V.',
      },
    },
    {
      id: 'e225_c2',
      title: 'Circuit Protection, RCDs & Discrimination',
      subtitle: 'SS 638 overcurrent, earth fault protection, and selectivity',
      tag: 'Safety & Protection',
      summary:
        'Protective devices must isolate overloads, short circuits, and earth faults rapidly without blacking out upstream distribution boards. Correct time-current selectivity ensures only the faulted sub-circuit trips.',
      keyPoints: [
        'MCBs protect final sub-circuits (Type B/C/D trip curves match inrush currents); MCCBs handle higher fault levels at sub-main risers.',
        '30 mA Residual Current Devices (RCD / RCCB) detect earth-leakage imbalance between live and neutral within milliseconds to prevent electrocution.',
        'TN-S / TN-C-S earthing bonds exposed metallic parts so fault current triggers rapid disconnection while keeping touch voltage safe.',
      ],
      formula: {
        label: 'Earth Fault Loop Condition (SS 638)',
        expression: 'Z_s × I_a ≤ U_0  (230 V nominal)',
        notes: 'Lower loop impedance Z_s ensures instantaneous magnetic trip I_a clears faults fast.',
      },
    },
  ],
  quizzes: [
    {
      id: 'e225_q1',
      type: 'numeric',
      question:
        'A 3-phase chiller pump feeder delivers P = 55 kW at a line-to-line voltage of V_L = 400 V with a power factor of 0.85. Calculate the line current I_L (in Amperes).',
      unit: 'A',
      expected: 93.4,
      tolerance: 2.5,
      hint: 'Use I_L = 55,000 / (1.732 × 400 × 0.85).',
      explanation:
        'I_L = 55,000 W / (√3 × 400 V × 0.85) = 55,000 / 588.9 = 93.4 A.',
    },
    {
      id: 'e225_q2',
      type: 'mcq',
      question:
        'Which protective device is specifically required on general socket-outlet final circuits to protect occupants against direct or indirect electric shock from earth leakage?',
      options: [
        '30 mA Residual Current Device (RCD / RCCB)',
        '100 A HRC Cartridge Fuse',
        'Shunt Capacitor Bank Contactor',
        'Manual Rotary Isolator Switch',
      ],
      correctIndex: 0,
      explanation:
        'A 30 mA RCD monitors vector sum imbalance between phase and neutral conductors, tripping within ~40 ms on dangerous earth-leakage current.',
    },
    {
      id: 'e225_q3',
      type: 'mcq',
      question:
        'Installing a properly sized automatic capacitor bank at an inductive motor MCC raises power factor from 0.72 to 0.94. What happens to the upstream feeder line current for the same kW shaft load?',
      options: [
        'Line current increases because capacitors consume active kW',
        'Line current decreases, reducing cable voltage drop and I²R losses',
        'Line current remains unchanged because active kW is constant',
        'Supply frequency shifts from 50 Hz to 60 Hz',
      ],
      correctIndex: 1,
      explanation:
        'Capacitors supply reactive kVAr locally, lowering apparent kVA and upstream current I_L = P / (√3 V_L cos φ), which trims cable heating losses.',
    },
  ],
  challenges: [
    {
      id: 'e225_ch1',
      title: 'Office Riser Sub-Main Tripping & Low PF Audit',
      difficulty: 'Intermediate',
      coinReward: 90,
      scenario:
        'Facilities reports that Sub-Main Breaker DB-3B (100 A MCCB) keeps tripping during peak afternoon operation, and the utility bill shows a reactive power surcharge. Inspect the telemetry below and resolve both issues.',
      telemetry: [
        { label: 'Supply Voltage', value: '400 V 3-Phase' },
        { label: 'Active Load (P)', value: '54 kW' },
        { label: 'Measured PF', value: '0.73 lagging' },
        { label: 'Calculated Line Current', value: '106.8 A (Exceeds 100 A)' },
      ],
      steps: [
        {
          prompt:
            'Step 1 — Root Cause Diagnosis: Why is the 100 A MCCB tripping even though 54 kW on 400 V looks modest?',
          options: [
            'Poor power factor (0.73) inflates apparent power to 74 kVA, pushing line current to 106.8 A above the 100 A thermal trip.',
            'The supply voltage drifted up to 440 V, halving the breaker rating.',
            'RCD earth leakage always trips thermal overload relays above 50 kW.',
          ],
          correctIndex: 0,
          explanation:
            'Because I_L is inversely proportional to cos φ, 0.73 PF drives 106.8 A through a 100 A MCCB. Raising PF to 0.95 drops current to ~82 A!',
        },
        {
          prompt:
            'Step 2 — Engineering Fix: Which remedial measure fixes both the tripping current and utility surcharge without upsizing the riser cable?',
          options: [
            'Replace the 100 A MCCB with a 160 A MCCB on the same existing 25 mm² cable.',
            'Install a detuned automatic capacitor bank at DB-3B targeting cos φ ≥ 0.95 and verify upstream selectivity.',
            'Switch all three-phase motors onto a single phase to balance neutral current.',
          ],
          correctIndex: 1,
          explanation:
            'Upsizing a breaker without upsizing the cable creates a fire hazard! Local PFC cuts line current to ~82 A safely and eliminates the kVAr penalty.',
        },
      ],
    },
  ],
};

export default e225;
