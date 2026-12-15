const e315 = {
  code: 'E315',
  title: 'Energy Management and Sustainability',
  shortTitle: 'Energy & Sustainability',
  spineColor: '#059669',
  accentColor: '#D1FAE5',
  spineTextColor: '#ECFDF5',
  masteryTrophyId: 'gold_e315',
  masteryItemId: 'trophy_item_e315',
  masteryItemName: 'Backyard Solar Panel & Wind Turbine',
  summary:
    'Energy Use Intensity (EUI), ASHRAE Level I–III audits, chiller plant kW/RT benchmarks, rooftop solar PV yield, carbon accounting, and simple payback.',
  contentCards: [
    {
      id: 'e315_c1',
      title: 'Energy Use Intensity (EUI) & Chiller Plant Benchmarking',
      subtitle: 'Measuring whole-building kWh/m²·yr and tropical cooling plant kW/RT',
      tag: 'Energy Audits',
      summary:
        'In tropical commercial buildings, ACMV typically accounts for 50–60% of total electricity consumption. Energy audits establish baselines using Energy Use Intensity (EUI) and subsystem kW/RT efficiency.',
      keyPoints: [
        'EUI = Annual Building Electricity (kWh/yr) ÷ Gross Floor Area (m²). Singapore Green Mark Super Low Energy (SLE) offices target dramatic reductions below national benchmarks.',
        'Total Chiller Plant Efficiency (kW/RT) sums Chiller + CHW Pump + CW Pump + Cooling Tower fan kW divided by Cooling Tons (RT); world-class tropical plants achieve ≤ 0.62 kW/RT.',
        'ASHRAE Level I (Walk-through), Level II (Energy Survey & Engineering Analysis), and Level III (Capital-Intensive Investment Grade) scale audit depth to ROI.',
      ],
      formula: {
        label: 'Building EUI & Plant Efficiency',
        expression: 'EUI = Annual kWh / GFA (m²)   |   Efficiency = Total Plant kW / RT',
        notes: 'Lower EUI and lower kW/RT mean less electricity per square meter and per ton of cooling.',
      },
    },
    {
      id: 'e315_c2',
      title: 'Solar PV, Peak Demand Shaving & Payback Economics',
      subtitle: 'Decarbonization hierarchy, Scope 2 emissions, and financial ROI',
      tag: 'Renewables & Carbon',
      summary:
        'Effective energy management follows the hierarchy: Reduce Demand (passive/schedules) → Improve Efficiency (VSDs, LED, plant optimization) → Harvest Renewables (rooftop/BIPV solar).',
      keyPoints: [
        'Grid Emission Factor (GEF, ~0.41 kg CO₂/kWh in Singapore) converts annual kWh savings directly into tCO₂e carbon abatement.',
        'Simple Payback Period = Net Capital Cost ÷ Annual Energy Cost Savings ($/yr), guiding prioritization between zero-cost operational fixes and CapEx retrofits.',
        'Matching rooftop Solar PV generation curves with midday peak chiller demand shaves grid peak kW and lowers utility demand charges.',
      ],
      formula: {
        label: 'Simple Payback & Carbon Saved',
        expression: 'Payback (yrs) = CapEx / Annual Savings   |   CO₂ = kWh × GEF',
        notes: 'Zero/low-cost BMS setpoint & schedule tuning often yields < 1 year payback!',
      },
    },
  ],
  quizzes: [
    {
      id: 'e315_q1',
      type: 'numeric',
      question:
        'A 20,000 m² commercial office building consumes 3,200,000 kWh of electricity over a full year. Calculate its Energy Use Intensity (EUI) in kWh/m²·yr.',
      unit: 'kWh/m²·yr',
      expected: 160,
      tolerance: 2,
      hint: 'Divide 3,200,000 kWh by 20,000 m².',
      explanation: 'EUI = 3,200,000 / 20,000 = 160 kWh/m²·yr.',
    },
    {
      id: 'e315_q2',
      type: 'mcq',
      question:
        'An Energy Audit compares two water-cooled chiller plants operating at 500 RT cooling load: Plant A runs at 0.88 kW/RT while Plant B runs at 0.60 kW/RT. Which statement is true?',
      options: [
        'Plant A is more efficient because higher kW/RT means higher output',
        'Plant B uses 0.28 kW less electricity for every refrigeration ton (saving 140 kW continuously)',
        'Both plants consume identical electricity at 500 RT',
        'kW/RT measures outdoor air relative humidity',
      ],
      correctIndex: 1,
      explanation:
        'At 500 RT, Plant B draws 300 kW vs Plant A’s 440 kW—saving 140 kW continuously!',
    },
    {
      id: 'e315_q3',
      type: 'numeric',
      question:
        'An ECM retrofit installing VSDs on chilled-water pumps costs $45,000 and saves $15,000 per year in electricity bills. What is the simple payback period in years?',
      unit: 'yrs',
      expected: 3,
      tolerance: 0.1,
      hint: 'Simple Payback = CapEx / Annual Savings.',
      explanation: '$45,000 / $15,000 per year = 3.0 years simple payback.',
    },
  ],
  challenges: [
    {
      id: 'e315_ch1',
      title: 'Commercial Tower Super Low Energy (SLE) Retrofit Plan',
      difficulty: 'Intermediate',
      coinReward: 110,
      scenario:
        'Your team has a $220,000 retrofit budget to drop an office tower’s EUI from 185 to ≤ 115 kWh/m²·yr. Review the building’s energy breakdown and select the best-ROI first wave.',
      telemetry: [
        { label: 'Chiller Plant Share', value: '56% of total kWh (0.91 kW/RT)' },
        { label: 'Basement Carpark Fans', value: 'Running 24/7 at 100% speed' },
        { label: 'Rooftop Solar Potential', value: '180 kWp unshaded deck' },
      ],
      steps: [
        {
          prompt:
            'Step 1 — Highest-Impact Energy Conservation Measure: Which efficiency measure tackles the largest load first with rapid payback?',
          options: [
            'Install decorative lobby fountain pumps.',
            'Optimize chiller plant (variable speed drives on pumps/towers + condenser reset + CO-controlled carpark fan VFDs) before sizing rooftop solar.',
            'Paint basement walls darker so lights look dimmer.',
          ],
          correctIndex: 1,
          explanation:
            'Following the energy hierarchy—slashing 56% chiller load & 24/7 fan waste first—cuts baseline demand dramatically so rooftop solar covers a larger fraction!',
        },
        {
          prompt:
            'Step 2 — Verification & Carbon Reporting: After commissioning the retrofits and 180 kWp rooftop PV, how should the FM team verify SLE compliance?',
          options: [
            'Estimate annual savings once by guessing utility tariffs.',
            'Track sub-metered M&V kWh/m²·yr (EUI) and plant kW/RT for 12 months, applying the grid emission factor to report verified tCO₂e savings.',
            'Turn off sub-meters after commissioning week.',
          ],
          correctIndex: 1,
          explanation:
            'Measurement & Verification (M&V) across a full year confirms sustained EUI reduction, plant kW/RT stability, and auditable Scope 2 CO₂ abatement.',
        },
      ],
    },
  ],
};

export default e315;
