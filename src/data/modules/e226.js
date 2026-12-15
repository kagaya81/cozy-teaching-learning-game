const e226 = {
  code: 'E226',
  title: 'Smart Facilities Management',
  shortTitle: 'Smart Facilities Mgmt',
  spineColor: '#0D9488',
  accentColor: '#CCFBF1',
  spineTextColor: '#F0FDFA',
  masteryTrophyId: 'gold_e226',
  masteryItemId: 'trophy_item_e226',
  masteryItemName: 'Smart IoT Wall Control Panel',
  summary:
    'Condition-based & predictive maintenance (PdM), reliability metrics (MTBF/MTTR), CMMS work-order SLAs, and smart occupancy/IAQ analytics.',
  contentCards: [
    {
      id: 'e226_c1',
      title: 'Maintenance Strategies & Reliability Metrics',
      subtitle: 'Moving from Reactive firefighting to IoT Predictive Maintenance',
      tag: 'Asset Reliability',
      summary:
        'Smart FM combines Computerized Maintenance Management Systems (CMMS) with continuous IoT telemetry (vibration, thermal, current) to catch asset degradation before catastrophic downtime occurs.',
      keyPoints: [
        'Reactive (Run-to-Failure) works only for low-cost non-critical assets; Preventive (PM) follows fixed calendar hours; Predictive (PdM) triggers service from live sensor anomalies.',
        'MTBF (Mean Time Between Failures) measures reliability: Total Operating Time ÷ Number of Failures.',
        'MTTR (Mean Time To Repair) measures maintainability; Availability = MTBF ÷ (MTBF + MTTR).',
      ],
      formula: {
        label: 'Mean Time Between Failures',
        expression: 'MTBF = Total Uptime (hrs) / Number of Failures',
        notes: 'Higher MTBF + shorter MTTR pushes building uptime toward > 99.5%.',
      },
    },
    {
      id: 'e226_c2',
      title: 'CMMS Work Orders, SLAs & Smart Space Analytics',
      subtitle: 'Triaging priorities and optimizing space via occupancy & IAQ IoT',
      tag: 'Smart Operations',
      summary:
        'Automated CMMS workflows convert BMS/IoT alerts into prioritized work orders governed by Service Level Agreements (SLAs), while people-counting and IAQ sensors guide dynamic cleaning and HVAC scheduling.',
      keyPoints: [
        'Priority 1 (Critical/Safety) faults such as fire pump failure or chiller trip carry strict 15–30 minute response SLAs.',
        'Occupancy sensors detect "ghost bookings" when meeting rooms are reserved but vacant, freeing space and trimming unnecessary cooling.',
        'Washroom ammonia/CO₂/traffic counters trigger demand-based janitorial dispatch instead of rigid hourly rounds.',
      ],
      formula: {
        label: 'System Availability',
        expression: 'A = MTBF / (MTBF + MTTR) × 100%',
        notes: 'Predictive alerts slash MTTR by letting technicians pre-order exact spare bearings.',
      },
    },
  ],
  quizzes: [
    {
      id: 'e226_q1',
      type: 'numeric',
      question:
        'A campus booster pump operated for 1,800 running hours over a semester and experienced 3 unplanned failures. Calculate its Mean Time Between Failures (MTBF) in hours.',
      unit: 'hrs',
      expected: 600,
      tolerance: 5,
      hint: 'Divide total operating hours by number of failures.',
      explanation: 'MTBF = 1,800 hours / 3 failures = 600 hours.',
    },
    {
      id: 'e226_q2',
      type: 'mcq',
      question:
        'An IoT accelerometer on AHU-04 detects rising 2× shaft vibration harmonics 3 weeks before expected failure and automatically opens a bearing inspection ticket. Which maintenance strategy is this?',
      options: [
        'Corrective / Breakdown Maintenance',
        'Predictive Maintenance (PdM)',
        'Calendar-Based Time Preventive Maintenance',
        'Deferred Capital Replacement',
      ],
      correctIndex: 1,
      explanation:
        'Using live condition-monitoring trends (vibration spectrum) to schedule intervention just before failure is classic Predictive Maintenance (PdM).',
    },
    {
      id: 'e226_q3',
      type: 'mcq',
      question:
        'In a smart campus FM dashboard, room booking logs show 95% reserved hours for Studio Pods, but PIR + thermal occupancy sensors record actual presence at only 42%. What is the best FM action?',
      options: [
        'Build additional studio pods immediately',
        'Configure auto-release after 15 minutes of no occupancy and link HVAC setbacks to sensor presence',
        'Disable occupancy sensors so booking utilization looks higher',
        'Switch the chiller plant to run 24/7',
      ],
      correctIndex: 1,
      explanation:
        'Releasing ghost-booked rooms after 15 minutes recovers usable study capacity and prevents cooling empty rooms.',
    },
  ],
  challenges: [
    {
      id: 'e226_ch1',
      title: 'Campus Smart FM Operations Triage',
      difficulty: 'Intermediate',
      coinReward: 90,
      scenario:
        'You are the Duty Smart FM Engineer on Monday morning. Three simultaneous telemetry alerts arrive in your CMMS inbox. Prioritize the response and optimize operations.',
      telemetry: [
        { label: 'Alert A — Chiller 1 Oil Pressure', value: 'CRITICAL Trip (15-min SLA)' },
        { label: 'Alert B — AHU-02 Fan Bearing', value: 'Vibration +38% above baseline' },
        { label: 'Alert C — Studio Wing', value: '12 empty rooms booked all day' },
      ],
      steps: [
        {
          prompt:
            'Step 1 — SLA Triage: Which work order must be dispatched immediately as Priority 1 to protect building thermal load & safety?',
          options: [
            'Alert A: Chiller 1 critical oil-pressure trip — dispatch standby chiller start & technician immediately.',
            'Alert C: Send emails asking students to cancel calendar invites first.',
            'Alert B: Schedule AHU-02 bearing lube for next quarter.',
          ],
          correctIndex: 0,
          explanation:
            'A critical chiller trip threatens cooling across the whole building and breaches a 15-minute SLA, taking top dispatch priority over predictive and space alerts.',
        },
        {
          prompt:
            'Step 2 — Predictive & Space Action: How should Alert B and Alert C be handled in the CMMS?',
          options: [
            'Run AHU-02 until the fan seizes so warranty applies, and ignore empty bookings.',
            'Log a PdM work order to inspect & replace AHU-02 bearings during off-peak hours, and enable auto-release + BMS occupancy setback on unused studios.',
            'Turn off all IoT vibration sensors to eliminate false alarms.',
          ],
          correctIndex: 1,
          explanation:
            'Scheduled off-peak PdM bearing replacement avoids unplanned downtime, while occupancy-linked auto-release maximizes space and energy savings.',
        },
      ],
    },
  ],
};

export default e226;
