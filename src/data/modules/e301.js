const e301 = {
  code: 'E301',
  title: 'Intelligent Systems for Building',
  shortTitle: 'Intelligent Building Systems',
  spineColor: '#0284C7',
  accentColor: '#E0F2FE',
  spineTextColor: '#F0F9FF',
  masteryTrophyId: 'gold_e301',
  masteryItemId: 'trophy_item_e301',
  masteryItemName: 'Automated Smart Blind & Sensor Kit',
  summary:
    'Building Management System (BMS) 3-tier architecture, DDC I/O point types (AI/AO/DI/DO), BACnet/KNX/DALI protocols, PID loops, and demand-controlled ventilation.',
  contentCards: [
    {
      id: 'e301_c1',
      title: 'BMS Architecture, DDC I/O Points & Open Protocols',
      subtitle: 'Field devices, Direct Digital Controllers, and BACnet/Modbus/DALI',
      tag: 'BMS & Protocols',
      summary:
        'An Intelligent Building integrates HVAC, lighting, metering, and security through a 3-tier BMS: Field Level (sensors/actuators), Automation Level (DDC controllers), and Management Level (central supervisor workstations).',
      keyPoints: [
        'AI (Analog Input) reads continuous signals like temperature/CO₂/4–20 mA pressure; AO (Analog Output) modulates 0–10 V valves & VFDs.',
        'DI (Digital Input) monitors ON/OFF status (fan differential pressure switch, trip alarm); DO (Digital Output) commands start/stop relays.',
        'Open standards—BACnet (HVAC supervisory), Modbus (power meters), KNX/DALI (smart lighting & shading)—avoid single-vendor lock-in.',
      ],
      formula: {
        label: '4 DDC Point Quadrants',
        expression: 'AI (Sense) | AO (Modulate 0–10V) | DI (Status) | DO (Start/Stop)',
        notes: 'Every BMS point schedule maps physical terminal blocks directly to graphics & alarms.',
      },
    },
    {
      id: 'e301_c2',
      title: 'Closed-Loop PID Control, DCV & Daylight Harvesting',
      subtitle: 'Eliminating actuator hunting while matching indoor load in real time',
      tag: 'Smart Control Logic',
      summary:
        'Smart buildings continuously adapt ventilation and lighting to occupant density and sunlight rather than running static schedules, cutting wasted fan and luminaire kW.',
      keyPoints: [
        'PID (Proportional-Integral-Derivative) loops balance fast response (P), zero steady-state offset (I), and overshoot damping (D). Excessive P gain causes "hunting" oscillation.',
        'Demand-Controlled Ventilation (DCV) uses indoor CO₂ sensors (~800–1,000 ppm target) to modulate outdoor air dampers only when rooms are occupied.',
        'DALI daylight harvesting dims perimeter LED fixtures continuously as natural daylight lux rises, plus automated blinds cut west solar glare.',
      ],
      formula: {
        label: 'PID Controller Output',
        expression: 'u(t) = K_p·e(t) + K_i·∫e(t)dt + K_d·de/dt',
        notes: 'Overly aggressive K_p causes valves and dampers to cycle endlessly ("hunting").',
      },
    },
  ],
  quizzes: [
    {
      id: 'e301_q1',
      type: 'mcq',
      question:
        'A DDC controller sends a continuous 0–10 V DC signal to modulate a chilled-water two-way control valve from 0% to 100% open. Which BMS I/O point type is used?',
      options: [
        'AI (Analog Input)',
        'AO (Analog Output)',
        'DI (Digital Input)',
        'DO (Digital Output)',
      ],
      correctIndex: 1,
      explanation:
        'Modulating a continuous actuator from the controller is an Analog Output (AO), whereas reading a continuous sensor is an Analog Input (AI).',
    },
    {
      id: 'e301_q2',
      type: 'mcq',
      question:
        'Which open, ASHRAE-standardized building automation protocol is specifically designed so multi-vendor HVAC chillers, AHUs, and VAV controllers exchange objects seamlessly over IP?',
      options: ['BACnet/IP', 'HTML5 CSS Grid', 'Proprietary RS-232 Binary', 'HDMI CEC'],
      correctIndex: 0,
      explanation:
        'BACnet (ISO 16484-5) is the industry-standard open protocol for interoperable HVAC and building automation networks.',
    },
    {
      id: 'e301_q3',
      type: 'numeric',
      question:
        'A perimeter smart office zone targets 500 lux on desks. Afternoon daylight delivers 350 lux at the window row, so the DALI controller dims the 100 W LED zone linearly to supply only the remaining 150 lux. What percentage of full LED power is consumed?',
      unit: '%',
      expected: 30,
      tolerance: 1,
      hint: 'Compute (150 lux needed ÷ 500 lux total) × 100.',
      explanation:
        '150 / 500 = 0.30 → 30% LED power (saving 70% lighting energy during bright daylight).',
    },
  ],
  challenges: [
    {
      id: 'e301_ch1',
      title: 'Smart Lecture Theatre BMS Commissioning',
      difficulty: 'Intermediate',
      coinReward: 100,
      scenario:
        'During commissioning of a 200-seat smart lecture theatre, you discover: (1) the AHU outdoor air damper stays 100% open even when only 15 students sit inside, (2) the chilled-water valve oscillates rapidly between 10% and 90% ("hunting"), and (3) perimeter LEDs stay at 100% despite bright afternoon daylight.',
      telemetry: [
        { label: 'Theatre CO₂ (15 pax)', value: '470 ppm (Set point 850 ppm)' },
        { label: 'CHW Valve Signal', value: 'Cycling 10% ↔ 90% every 45 s' },
        { label: 'Daylight Desk Lux', value: '620 lux (Target 400 lux)' },
      ],
      steps: [
        {
          prompt:
            'Step 1 — PID Hunting & Ventilation Fix: How do you stabilize the oscillating valve and stop over-ventilating an almost empty hall?',
          options: [
            'Lower excessive Proportional gain (K_p) / tune integral time on the PID loop, and activate CO₂ Demand-Controlled Ventilation (DCV) to throttle outside air until CO₂ approaches 850 ppm.',
            'Lock the chilled-water valve manually at 50% and remove the CO₂ sensor.',
            'Increase Proportional gain K_p to 10× so the valve reacts even faster.',
          ],
          correctIndex: 0,
          explanation:
            'Detuning excessive P gain stops actuator wear & hunting, while CO₂ DCV slashes cooling energy wasted conditioning unnecessary humid outdoor air.',
        },
        {
          prompt:
            'Step 2 — Lighting & Glare Integration: What DALI + motorized blind logic solves afternoon glare and full-power LED waste?',
          options: [
            'Close blinds permanently 24/7 and run LEDs at 100%.',
            'Link rooftop solar irradiance sensors to tilt motorized blinds against direct glare while running closed-loop DALI daylight dimming at 400 lux.',
            'Switch off all lights whenever anyone enters the theatre.',
          ],
          correctIndex: 1,
          explanation:
            'Automated glare-tracking blinds plus closed-loop DALI dimming harvests natural light comfortably and slashes lighting electricity.',
        },
      ],
    },
  ],
};

export default e301;
