const e382 = {
  code: 'E382',
  title: 'Building Air-Conditioning and Mechanical Ventilation',
  shortTitle: 'Building ACMV',
  spineColor: '#0EA5E9',
  accentColor: '#E0F2FE',
  spineTextColor: '#F0F9FF',
  masteryTrophyId: 'gold_e382',
  masteryItemId: 'trophy_item_e382',
  masteryItemName: 'Precision Air-Flow Diffuser & Chiller Model',
  summary:
    'Vapour-compression refrigeration, chilled water & condenser loops, psychrometric cooling & dehumidification, sensible heat math, and SS 553 IAQ ventilation.',
  contentCards: [
    {
      id: 'e382_c1',
      title: 'Chilled Water Plant & Refrigeration Loops',
      subtitle: 'Evaporator, compressor, condenser, expansion valve & Low ΔT Syndrome',
      tag: 'Chiller Plant',
      summary:
        'Central water-cooled ACMV systems circulate chilled water (typically 6.7 °C supply / 12.2 °C return, ΔT = 5.5 °C) to AHUs, while rejecting heat via a condenser water loop to evaporative cooling towers.',
      keyPoints: [
        'Four stages of vapour-compression: Evaporator (absorbs heat from CHW) → Compressor (raises pressure/temp) → Condenser (rejects heat to CW) → Expansion Valve (drops pressure).',
        'Sensible hydronic cooling capacity: Q = ṁ × c_p × ΔT (water c_p ≈ 4.186 kJ/kg·K).',
        '"Low ΔT Syndrome" happens when fouled coils, bypassing 3-way valves, or leaky control valves send cold water back early—forcing extra chillers & pumps ON unnecessarily.',
      ],
      formula: {
        label: 'Chilled Water Heat Transfer',
        expression: 'Q (kW) = ṁ (kg/s) × 4.186 × (T_return − T_supply)',
        notes: 'Maintaining design ΔT (5.5 °C) keeps pump kW low via the cube law (P ∝ N³).',
      },
    },
    {
      id: 'e382_c2',
      title: 'Psychrometrics, Dehumidification & SS 553 IAQ',
      subtitle: 'Sensible vs latent cooling across humid tropical outdoor air',
      tag: 'Psychrometrics & IAQ',
      summary:
        'In hot-humid climates (e.g., 32 °C DB / 75% RH outdoors), nearly half of AHU cooling energy goes to removing moisture (latent cooling) rather than just lowering air temperature (sensible cooling).',
      keyPoints: [
        'To dehumidify air, the AHU cooling coil surface must sit BELOW the air’s Dew Point temperature so water vapour condenses into the drain pan.',
        'SS 553 specifies minimum outdoor fresh air rates (L/s per person + L/s per m²) to dilute CO₂, VOCs, and bioeffluents while keeping indoor RH around 50–65%.',
        'Total Enthalpy Wheels (Energy Recovery Wheels) pre-cool and pre-dehumidify incoming humid outdoor air using cool exhaust air.',
      ],
      formula: {
        label: 'Cooling Coil Path',
        expression: 'T_coil < T_dew_point ⇒ Sensible (↓DB) + Latent (↓Moisture ω)',
        notes: 'Raising CHW supply temperature too high without checking coil contact loses dehumidification!',
      },
    },
  ],
  quizzes: [
    {
      id: 'e382_q1',
      type: 'numeric',
      question:
        'A chilled-water AHU coil receives mass flow ṁ = 10 kg/s of water entering at 7.0 °C and leaving at 12.5 °C (c_p = 4.186 kJ/kg·K). Calculate the cooling heat transfer rate Q (in kW).',
      unit: 'kW',
      expected: 230.2,
      tolerance: 4,
      hint: 'Use Q = 10 × 4.186 × (12.5 − 7.0).',
      explanation: 'Q = 10 × 4.186 × 5.5 = 230.23 kW.',
    },
    {
      id: 'e382_q2',
      type: 'mcq',
      question:
        'On a psychrometric chart, warm humid outdoor air passes across an AHU chilled-water coil whose surface temperature is below the air’s dew point. What happens to Dry-Bulb (DB) temperature and Humidity Ratio (ω)?',
      options: [
        'DB drops and Humidity Ratio ω increases',
        'Both DB and Humidity Ratio ω decrease as moisture condenses',
        'DB stays constant while Humidity Ratio ω rises',
        'Both DB and Humidity Ratio ω increase',
      ],
      correctIndex: 1,
      explanation:
        'Cooling below the dew point removes both sensible heat (lower DB) and latent heat via condensation (lower moisture content ω).',
    },
    {
      id: 'e382_q3',
      type: 'mcq',
      question:
        'What is a classic symptom and energy penalty of "Low ΔT Syndrome" in a central chilled-water plant?',
      options: [
        'Chilled-water pumps speed up to push extra flow, forcing a second chiller online even at partial building load',
        'Cooling tower fans stop running permanently',
        'Supply air freezes inside AHU ducts',
        'Indoor CO₂ levels drop to zero ppm',
      ],
      correctIndex: 0,
      explanation:
        'Because Q = ṁ c_p ΔT, halving ΔT requires double the water flow ṁ for the same cooling—wasting pump power and tripping an extra chiller at low load.',
    },
  ],
  challenges: [
    {
      id: 'e382_ch1',
      title: 'Humid Office Floor (72% RH) & Low ΔT Plant Audit',
      difficulty: 'Advanced',
      coinReward: 110,
      scenario:
        'Tenants on Level 8 complain the office feels "cold yet clammy" (21.5 °C DB, 72% RH) with musty condensation near diffusers, while the basement plant shows CHW ΔT collapsed to 2.6 °C.',
      telemetry: [
        { label: 'Level 8 Room Condition', value: '21.5 °C DB / 72% RH (Target ≤ 60%)' },
        { label: 'CHW Supply / Return', value: '9.5 °C Supply / 12.1 °C Return (ΔT 2.6 °C)' },
        { label: 'AHU Bypass Valve', value: '3-Way Valve Stuck 45% Bypassing' },
      ],
      steps: [
        {
          prompt:
            'Step 1 — Root Cause Check: Why is Level 8 clammy at 72% RH while CHW ΔT is only 2.6 °C?',
          options: [
            'Supply CHW temperature drifted up to 9.5 °C (weakening latent condensation) while the stuck bypassing valve lets uncooled supply water mix straight back into the return header.',
            'Too much fresh outdoor air is being dehumidified to 20% RH.',
            'The office ceiling LEDs are absorbing humidity.',
          ],
          correctIndex: 0,
          explanation:
            '9.5 °C water barely reaches dew point for tropical moisture removal, and a bypassing 3-way valve destroys plant ΔT.',
        },
        {
          prompt:
            'Step 2 — Corrective Engineering Action: Which fix restores comfort (≤ 60% RH) and plant ΔT (5.5 °C)?',
          options: [
            'Lower the thermostat setpoint to 18 °C without touching the plant.',
            'Reset CHW supply back to design 6.7 °C for deep dehumidification, repair/convert the stuck valve to a tight-shutoff 2-way modulating valve, and balance coil flow.',
            'Turn off all fresh air intake dampers permanently (violating SS 553).',
          ],
          correctIndex: 1,
          explanation:
            '6.7 °C coil water restores latent moisture removal while eliminating bypass flow immediately recovers design 5.5 °C ΔT and pump savings!',
        },
      ],
    },
  ],
};

export default e382;
