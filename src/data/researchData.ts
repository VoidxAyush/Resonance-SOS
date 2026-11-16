export const PROJECT_META = {
  name: 'RESONANCE',
  subtitle: 'Smart Campus Emergency Response System',
  institution: 'Dayananda Sagar Academy of Technology and Management',
  shortInstitution: 'DSATM',
  location: 'Bangalore, Karnataka',
  coordinates: '12.8256° N, 77.5150° E',
  courseCode: 'BIDTC108',
  reportDate: '31 December 2026',
  tagline: 'We can’t stop every emergency. We can help someone find you.',
  team: ['Ayush Singh', 'Anuroopa Sri', 'Amrit Ranjan', 'Ayushi Pathak'],
} as const

export interface GoldenMinuteMetric {
  id: string
  value: number
  prefix?: string
  suffix?: string
  rangeLabel?: string
  decimals?: number
  title: string
  subtitle: string
  source: string
  accent: 'crimson' | 'emerald' | 'amber' | 'slate'
}

export const GOLDEN_MINUTE_METRICS: GoldenMinuteMetric[] = [
  {
    id: 'survival-drop',
    value: 10,
    rangeLabel: '7–10%',
    suffix: '%',
    title: 'Survival Loss / Min',
    subtitle: 'Drop in witnessed cardiac arrest survival for every minute without defibrillation.',
    source: 'StatPearls & PMC consensus reviews',
    accent: 'crimson',
  },
  {
    id: 'bystander-cpr',
    value: 4,
    rangeLabel: '3–4%',
    suffix: '%',
    title: 'With Bystander CPR',
    subtitle: 'Decline slows sharply; immediate bystander CPR doubles or triples survival odds.',
    source: 'PMC reviews',
    accent: 'emerald',
  },
  {
    id: 'defib-3min',
    value: 74,
    suffix: '%',
    title: '3-Min Defib Survival',
    subtitle: 'Peak survival probability when defibrillation is delivered within 3 minutes.',
    source: 'Singapore Medical Journal review',
    accent: 'emerald',
  },
  {
    id: 'nrhm-108',
    value: 33,
    suffix: ' min',
    title: '108 Ambulance Avg',
    subtitle: 'Actual NRHM combined pickup average vs. 20-minute urban standard.',
    source: 'NRHM Review (NHSRC)',
    accent: 'amber',
  },
]

export const WORLD_BANK_BENCHMARK = {
  avgResponse: '14 min 15 s',
  avgMinutes: 14.25,
  context: 'Average 108 response for road crash spots (World Bank India Road Safety PforR document).',
  isePosition:
    'Indian Society of Electrocardiology (2026): bystander CPR rates in India are "alarmingly low", and defibrillation within 3–7 min dramatically improves survival.',
  fccRule:
    'US FCC E911 vertical (z-axis) target: ±3 m for 80% of indoor calls, favouring dispatchable location (address + floor/room).',
} as const

export interface CampusIncident {
  id: string
  institution: string
  date: string
  reportedFailure: string
  delayTag: string
  source: string
}

export const CAMPUS_INCIDENTS: CampusIncident[] = [
  {
    id: 'gndu',
    institution: 'GNDU Amritsar',
    date: 'Dec 2026',
    delayTag: '20–30 min',
    reportedFailure:
      'Students said ambulance took 20–30 min, had no stretcher (injured student carried in a blanket); held ~10 min at the gate over an entry-permission requirement.',
    source: 'Hindustan Times; The Statesman; The Tribune',
  },
  {
    id: 'tiss',
    institution: 'TISS Mumbai',
    date: 'Sep 2026',
    delayTag: 'No ambulance',
    reportedFailure:
      'Student collapsed in class; peers said no ambulance on campus and doctor unavailable; a fellow student drove him to hospital in a private car.',
    source: 'The Quint; Deccan Chronicle; Daily Pioneer; Free Press Journal',
  },
  {
    id: 'iiit-ranchi',
    institution: 'IIIT Ranchi',
    date: 'Oct 2026',
    delayTag: '~45 min',
    reportedFailure:
      'Students alleged ~45 min to move the student to an ambulance; NHRC said it would examine alleged negligence.',
    source: 'The Statesman',
  },
  {
    id: 'bennett',
    institution: 'Bennett University',
    date: 'Dec 2026',
    delayTag: 'Delayed dispatch',
    reportedFailure:
      'Students alleged administration failed to arrange an ambulance in time after a fall.',
    source: 'Free Press Journal',
  },
  {
    id: 'sppu',
    institution: 'SPPU Pune',
    date: 'Mar 2026',
    delayTag: 'Locked driver',
    reportedFailure:
      'Seizure case; students said the campus ambulance was unavailable and the driver was asleep in a locked room.',
    source: 'Hindustan Times',
  },
  {
    id: 'rgnul',
    institution: 'RGNUL Punjab',
    date: 'May 2025',
    delayTag: 'Unanswered',
    reportedFailure:
      'Student found unconscious in hostel corridor ~10:45 PM; attempts to reach resident faculty and health centre reportedly unanswered.',
    source: 'Bar & Bench',
  },
  {
    id: 'nalsar',
    institution: 'NALSAR Hyderabad',
    date: 'Sep 2025',
    delayTag: 'Slow response',
    reportedFailure: 'Students said the night-duty doctor did not respond effectively.',
    source: 'The Hindu',
  },
  {
    id: 'sikkim',
    institution: 'Sikkim University',
    date: '2024',
    delayTag: 'Vehicle delay',
    reportedFailure:
      'Fact-finding committee recorded students’ distress over delayed arrival of vehicle/ambulance.',
    source: 'University office order',
  },
]

export interface PositioningMethod {
  id: string
  method: string
  accuracy: string
  precisionScore: number // 0–100 visual bar representation
  notes: string
  recommended?: boolean
}

export const INDOOR_POSITIONING: PositioningMethod[] = [
  {
    id: 'qr',
    method: 'Static QR Anchor (v1)',
    accuracy: 'Exact floor & corridor',
    precisionScore: 98,
    notes: 'No power or calibration; zero GPS drift; depends on tamper-evident sticker integrity.',
    recommended: true,
  },
  {
    id: 'ble',
    method: 'BLE Beacons (Phase 2)',
    accuracy: '1–3 m typical',
    precisionScore: 84,
    notes: 'Zone/room level (0.1–4.92 m observed range); low cost; periodic battery maintenance.',
  },
  {
    id: 'wifi',
    method: 'Wi-Fi RSS / RTT',
    accuracy: '1–2 m RTT · 0.09–7.6 m RSS',
    precisionScore: 76,
    notes: 'Requires 3+ RTT-compatible APs and campus hardware upgrades.',
  },
  {
    id: 'gps',
    method: 'GPS / GNSS',
    accuracy: '3–5 m outdoor only',
    precisionScore: 34,
    notes: 'Concrete attenuates signals indoors and vertical elevation (floor) is lost.',
  },
  {
    id: 'els',
    method: 'Android ELS (fused)',
    accuracy: '~50 m radius',
    precisionScore: 18,
    notes: 'Live in UP since Dec 2025; useful for 112 calls, cannot identify floor or corridor.',
  },
]

export type MatrixStatus = 'yes' | 'partial' | 'no'

export interface CompetitorRow {
  id: string
  solution: string
  isResonance?: boolean
  zeroAppVisitor: MatrixStatus
  floorAnchor: MatrixStatus
  smsIvrFallback: MatrixStatus
  campusDeskRoster: MatrixStatus
  autoEscalation: MatrixStatus
  summary: string
}

export const COMPETITOR_MATRIX: CompetitorRow[] = [
  {
    id: 'rave',
    solution: 'Rave Guardian',
    zeroAppVisitor: 'no',
    floorAnchor: 'no',
    smsIvrFallback: 'no',
    campusDeskRoster: 'yes',
    autoEscalation: 'partial',
    summary: 'Panic button & virtual escort; requires app install, institution subscription & GPS only.',
  },
  {
    id: 'safezone',
    solution: 'SafeZone (CriticalArc)',
    zeroAppVisitor: 'no',
    floorAnchor: 'partial',
    smsIvrFallback: 'no',
    campusDeskRoster: 'yes',
    autoEscalation: 'partial',
    summary: 'Strong command centre; app-dependent with custom-quoted institutional licence.',
  },
  {
    id: '112india',
    solution: '112 India (ERSS)',
    zeroAppVisitor: 'no',
    floorAnchor: 'no',
    smsIvrFallback: 'partial',
    campusDeskRoster: 'no',
    autoEscalation: 'partial',
    summary: 'Pan-India emergency dispatch & SHOUT volunteers; not campus/floor aware.',
  },
  {
    id: 'els',
    solution: 'Android ELS',
    zeroAppVisitor: 'yes',
    floorAnchor: 'no',
    smsIvrFallback: 'no',
    campusDeskRoster: 'no',
    autoEscalation: 'no',
    summary: 'OS-level ~50 m fused location; limited rollout; cannot pinpoint floor or corridor.',
  },
  {
    id: 'resonance',
    solution: 'RESONANCE (This Project)',
    isResonance: true,
    zeroAppVisitor: 'yes',
    floorAnchor: 'yes',
    smsIvrFallback: 'yes',
    campusDeskRoster: 'yes',
    autoEscalation: 'yes',
    summary: 'Dual-entry QR + App SOS, exact corridor anchor, SMS/IVR fallback & auto-escalation audit trail.',
  },
]

export interface PilotKPI {
  id: string
  target: string
  label: string
  rationale: string
}

export const PILOT_KPIS: PilotKPI[] = [
  {
    id: 'desk-ack',
    target: '< 30 s',
    label: 'Security-Desk Ack',
    rationale: 'Dashboard alarm removes call-relay delay.',
  },
  {
    id: 'resp-accept',
    target: '< 60 s',
    label: 'First Responder Accept',
    rationale: 'Escalates automatically at ~45 s if missed.',
  },
  {
    id: 'arrival',
    target: '< 3–5 min',
    label: 'Alert to Victim Arrival',
    rationale: 'Matches 3–7 min cardiac-arrest window.',
  },
  {
    id: 'loc-acc',
    target: '≥ 95%',
    label: 'Floor & Corridor Accuracy',
    rationale: 'Static QR removes verbal description error.',
  },
  {
    id: 'confirm',
    target: '< 10 s',
    label: 'Reporter Confirmation',
    rationale: 'Instant "Alert received" reduces helplessness.',
  },
]

export const PRIVACY_PILLARS = [
  {
    title: 'DPDP Act 2023 · s.7(f)',
    body: 'Explicitly permits processing personal data for legitimate use when responding to a medical emergency involving threat to life or immediate health.',
  },
  {
    title: 'DPDP Act 2023 · s.6 Consent',
    body: 'Free, specific, informed, unconditional and unambiguous consent for non-medical alerts and optional callback details.',
  },
  {
    title: 'Alert-Only Location Sharing',
    body: 'Zero background tracking. Location is captured ONLY during an active SOS and shared strictly with security and assigned responders.',
  },
  {
    title: 'UGC Safety Guidelines',
    body: 'Directly complements UGC recommendations for campus emergency notification systems, ready ambulances, and junction signage.',
  },
] as const

export interface FlowStep {
  step: string
  title: string
  description: string
  detail: string
}

export const SYSTEM_FLOW_STEPS: FlowStep[] = [
  {
    step: '01',
    title: 'SOS / SCAN',
    description: 'App: registered students. QR: visitors and no app.',
    detail: '2s hold-to-trigger prevents pocket dials while QR removes install/login friction.',
  },
  {
    step: '02',
    title: 'PINPOINT',
    description: 'Phone location or QR spot. Add the floor if you can.',
    detail: 'Static QR encodes dispatchable location: Building, Level, and Corridor.',
  },
  {
    step: '03',
    title: 'ALERT',
    description: 'Nearby responders + security. No reply? It escalates.',
    detail: 'Simultaneous dashboard alarm, push, SMS fallback, and automated voice call.',
  },
  {
    step: '04',
    title: 'RESPOND',
    description: 'One responder accepts and is guided to the spot.',
    detail: 'Reporter sees "Help is on the way" while route guidance locks to Block B.',
  },
]

export const RECIPIENT_TIERS = [
  {
    index: '01',
    title: 'SECURITY DESK',
    highlight: false,
    points: [
      'Every alert hits the command dashboard with a loud alarm.',
      'Shows exact building, level, timestamp, and callback number.',
      'Full timestamped audit trail for post-event review.',
    ],
  },
  {
    index: '02',
    title: 'ON-DUTY RESPONDERS',
    highlight: true,
    points: [
      'Alerts nearby guards, medical staff, and trained volunteers.',
      'Primary app notification with automatic SMS backup.',
      'Single-tap "I’m responding" prevents duplicate confusion.',
    ],
  },
  {
    index: '03',
    title: 'THE REPORTER',
    highlight: false,
    points: [
      'Instant confirmation: "Alert received" in under 10 seconds.',
      'Updates live to "Help is on the way" once accepted.',
      'Calm, actionable guidance prompt while waiting.',
    ],
  },
] as const

export interface DsatmBuilding {
  id: string
  code: string
  name: string
  shortName: string
  category: 'academic' | 'hostel' | 'medical' | 'amenity' | 'utility' | 'landmark'
  defaultFloor: string
  nodeLabel: string
  etaFromMedical: string
  etaFromGate: string
  pin: { x: number; y: number }
  labelPos: { x: number; y: number }
  /** SVG route path from 10A First Aid doorway (325, 404) strictly along campus walkways */
  routeFromMedical: string
  /** SVG route path from Main Gate Security Post (255, 514) strictly along campus walkways */
  routeFromGate: string
}

/**
 * Exact corridor geometry verified against DsatmKeyMap.tsx:
 * - 10A First Aid doorway pin: (325, 404) -> corridor y=412 -> central walkway x=266
 * - Main Gate post pin: (255, 514) -> front courtyard -> central walkway x=266
 * - Central north-south walkway: x=266 (clears #16 STP right edge 260, #1 A Block max 248, and right-col left edge 276)
 * - North perimeter driveway: y=70 (clears #4 C Block top 78 and #16 STP top 78)
 * - B/A Block central spine walkway: x=186 (clears #2 B Block right edge ~170 and #1 A Block left edge ~193)
 * - Front courtyard horizontal corridor: y=482 (clears #15 Ponds bottom 480 and #13 Parking interior)
 * - Every route terminates EXACTLY at the building's pin { x, y }.
 */
export const DSATM_KEY_MAP_BUILDINGS: DsatmBuilding[] = [
  {
    id: 'block-b',
    code: '2',
    name: "'B' Block",
    shortName: 'B BLOCK',
    category: 'academic',
    defaultFloor: 'Level 2 Corridor',
    nodeLabel: 'NODE: B-BLK • L2 CORRIDOR',
    etaFromMedical: '1m 55s',
    etaFromGate: '1m 20s',
    pin: { x: 145, y: 392 },
    labelPos: { x: 142, y: 396 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 482 L 184 482 L 184 392 L 145 392',
    routeFromGate: 'M 255 514 L 255 486 L 184 486 L 184 392 L 145 392',
  },
  {
    id: 'block-a',
    code: '1',
    name: "'A' Block",
    shortName: 'A BLOCK',
    category: 'academic',
    defaultFloor: 'Level 1 Wing',
    nodeLabel: 'NODE: A-BLK • L1 CORRIDOR',
    etaFromMedical: '1m 05s',
    etaFromGate: '0m 50s',
    pin: { x: 222, y: 400 },
    labelPos: { x: 222, y: 404 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 400 L 222 400',
    routeFromGate: 'M 255 514 L 266 486 L 266 400 L 222 400',
  },
  {
    id: 'soa',
    code: '3',
    name: 'School of Architecture',
    shortName: 'ARCH',
    category: 'academic',
    defaultFloor: 'Level 2 Studio',
    nodeLabel: 'NODE: SOA • L2 STUDIO',
    etaFromMedical: '2m 20s',
    etaFromGate: '2m 35s',
    pin: { x: 175, y: 230 },
    labelPos: { x: 175, y: 236 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 230 L 175 230',
    routeFromGate: 'M 255 514 L 266 486 L 266 230 L 175 230',
  },
  {
    id: 'block-c',
    code: '4',
    name: "'C' Block",
    shortName: 'C BLOCK',
    category: 'academic',
    defaultFloor: 'Level 3 Lab',
    nodeLabel: 'NODE: C-BLK • L3 LAB',
    etaFromMedical: '3m 05s',
    etaFromGate: '3m 20s',
    pin: { x: 136, y: 100 },
    labelPos: { x: 134, y: 104 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 70 L 136 70 L 136 100',
    routeFromGate: 'M 255 514 L 266 486 L 266 70 L 136 70 L 136 100',
  },
  {
    id: 'basketball',
    code: '5',
    name: 'Basketball Court',
    shortName: 'COURT',
    category: 'landmark',
    defaultFloor: 'Ground Open Court',
    nodeLabel: 'NODE: COURT • NORTH END',
    etaFromMedical: '2m 45s',
    etaFromGate: '3m 00s',
    pin: { x: 192, y: 148 },
    labelPos: { x: 192, y: 152 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 148 L 192 148',
    routeFromGate: 'M 255 514 L 266 486 L 266 148 L 192 148',
  },
  {
    id: 'girls-hostel',
    code: '6',
    name: 'Girls Hostel',
    shortName: 'G.HOSTEL',
    category: 'hostel',
    defaultFloor: 'Level 2 Corridor',
    nodeLabel: 'NODE: G-HOSTEL • L2',
    etaFromMedical: '2m 50s',
    etaFromGate: '3m 10s',
    pin: { x: 310, y: 112 },
    labelPos: { x: 310, y: 116 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 112 L 310 112',
    routeFromGate: 'M 255 514 L 266 486 L 266 112 L 310 112',
  },
  {
    id: 'boys-hostel',
    code: '7',
    name: 'Boys Hostel',
    shortName: 'B.HOSTEL',
    category: 'hostel',
    defaultFloor: 'Level 3 East Wing',
    nodeLabel: 'NODE: B-HOSTEL • L3',
    etaFromMedical: '2m 05s',
    etaFromGate: '2m 25s',
    pin: { x: 310, y: 196 },
    labelPos: { x: 310, y: 200 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 196 L 310 196',
    routeFromGate: 'M 255 514 L 266 486 L 266 196 L 310 196',
  },
  {
    id: 'library',
    code: '8',
    name: 'Library & Information Center',
    shortName: 'LIBRARY',
    category: 'academic',
    defaultFloor: 'Reading Hall L1',
    nodeLabel: 'NODE: LIBRARY • L1 HALL',
    etaFromMedical: '1m 25s',
    etaFromGate: '1m 45s',
    pin: { x: 298, y: 280 },
    labelPos: { x: 294, y: 284 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 280 L 298 280',
    routeFromGate: 'M 255 514 L 266 486 L 266 280 L 298 280',
  },
  {
    id: 'ro-plant',
    code: '8A',
    name: 'RO Plant',
    shortName: 'RO',
    category: 'utility',
    defaultFloor: 'Ground Utility',
    nodeLabel: 'NODE: RO-PLANT • G',
    etaFromMedical: '1m 35s',
    etaFromGate: '1m 55s',
    pin: { x: 332, y: 274 },
    labelPos: { x: 324, y: 274 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 238 L 332 238 L 332 274',
    routeFromGate: 'M 255 514 L 266 486 L 266 238 L 332 238 L 332 274',
  },
  {
    id: 'food-court',
    code: '9',
    name: 'Food Court',
    shortName: 'FOOD CT',
    category: 'amenity',
    defaultFloor: 'Ground Seating',
    nodeLabel: 'NODE: FOOD-CT • G',
    etaFromMedical: '0m 40s',
    etaFromGate: '1m 25s',
    pin: { x: 310, y: 342 },
    labelPos: { x: 308, y: 345 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 342 L 310 342',
    routeFromGate: 'M 255 514 L 266 486 L 266 342 L 310 342',
  },
  {
    id: 'sac',
    code: '10',
    name: 'Student Activity Centre',
    shortName: 'SAC',
    category: 'amenity',
    defaultFloor: 'Ground Main Hall',
    nodeLabel: 'NODE: SAC • HALL G',
    etaFromMedical: '0m 20s',
    etaFromGate: '1m 05s',
    pin: { x: 291, y: 386 },
    labelPos: { x: 288, y: 390 },
    routeFromMedical: 'M 325 404 L 325 412 L 291 412 L 291 386',
    routeFromGate: 'M 255 514 L 266 486 L 266 386 L 291 386',
  },
  {
    id: 'medical-center',
    code: '10A',
    name: 'First Aid & Medical Center',
    shortName: 'FIRST AID',
    category: 'medical',
    defaultFloor: 'Ground Bay',
    nodeLabel: 'NODE: 10A • MEDICAL BAY',
    etaFromMedical: '0m 00s',
    etaFromGate: '1m 10s',
    pin: { x: 325, y: 382 },
    labelPos: { x: 325, y: 382 },
    routeFromMedical: 'M 325 404 L 325 382',
    routeFromGate: 'M 255 514 L 266 486 L 266 412 L 325 412 L 325 382',
  },
  {
    id: 'auditorium',
    code: '11',
    name: 'Auditorium',
    shortName: 'AUDI',
    category: 'amenity',
    defaultFloor: 'Main Lobby',
    nodeLabel: 'NODE: AUDI • LOBBY',
    etaFromMedical: '0m 45s',
    etaFromGate: '0m 40s',
    pin: { x: 310, y: 440 },
    labelPos: { x: 310, y: 444 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 440 L 310 440',
    routeFromGate: 'M 255 514 L 266 486 L 266 440 L 310 440',
  },
  {
    id: 'amphitheatre',
    code: '12',
    name: 'Amphitheatre',
    shortName: 'AMPHI',
    category: 'landmark',
    defaultFloor: 'Open Steps',
    nodeLabel: 'NODE: AMPHI • STEPS',
    etaFromMedical: '1m 50s',
    etaFromGate: '2m 05s',
    pin: { x: 204, y: 306 },
    labelPos: { x: 204, y: 310 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 306 L 204 306',
    routeFromGate: 'M 255 514 L 266 486 L 266 306 L 204 306',
  },
  {
    id: 'parking',
    code: '13',
    name: 'Parking Area',
    shortName: 'PARKING',
    category: 'landmark',
    defaultFloor: 'Front Courtyard',
    nodeLabel: 'NODE: PARKING • ZONE 13',
    etaFromMedical: '1m 20s',
    etaFromGate: '0m 25s',
    pin: { x: 174, y: 496 },
    labelPos: { x: 174, y: 500 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 496 L 174 496',
    routeFromGate: 'M 255 514 L 255 496 L 174 496',
  },
  {
    id: 'generator',
    code: '14',
    name: 'Generator Room',
    shortName: 'GEN ROOM',
    category: 'utility',
    defaultFloor: 'South-West Edge',
    nodeLabel: 'NODE: GEN-14 • UTILITY',
    etaFromMedical: '2m 15s',
    etaFromGate: '0m 35s',
    pin: { x: 109, y: 528 },
    labelPos: { x: 109, y: 532 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 486 L 146 486 L 146 528 L 109 528',
    routeFromGate: 'M 255 514 L 222 528 L 109 528',
  },
  {
    id: 'water-body',
    code: '15',
    name: 'Water Body',
    shortName: 'POND',
    category: 'landmark',
    defaultFloor: 'A & B South Tips',
    nodeLabel: 'NODE: POND-15 • SOUTH',
    etaFromMedical: '1m 35s',
    etaFromGate: '0m 55s',
    pin: { x: 152, y: 460 },
    labelPos: { x: 152, y: 464 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 486 L 184 486 L 184 460 L 152 460',
    routeFromGate: 'M 255 514 L 255 486 L 184 486 L 184 460 L 152 460',
  },
  {
    id: 'stp',
    code: '16',
    name: 'Sewage Treatment Plant',
    shortName: 'STP',
    category: 'utility',
    defaultFloor: 'East Rear Zone',
    nodeLabel: 'NODE: STP-16 • REAR',
    etaFromMedical: '3m 10s',
    etaFromGate: '3m 30s',
    pin: { x: 244, y: 98 },
    labelPos: { x: 244, y: 102 },
    routeFromMedical: 'M 325 404 L 325 412 L 266 412 L 266 98 L 244 98',
    routeFromGate: 'M 255 514 L 266 486 L 266 98 L 244 98',
  },
]

export const DSATM_ZONES = [
  { id: 'library', name: 'LIBRARY', code: '8', floors: 'G + 3' },
  { id: 'block-a', name: 'A BLOCK', code: '1', floors: 'G + 4' },
  { id: 'block-b', name: 'B BLOCK', code: '2', floors: 'G + 5', activeNode: 'Level 2 Corridor' },
  { id: 'food-court', name: 'FOOD COURT', code: '9', floors: 'G + 1' },
  { id: 'medical-center', name: 'FIRST AID', code: '10A', floors: 'GROUND' },
] as const

export const REPORT_DISCLAIMER =
  'Research note: Indian incident details summarize published news reports of student allegations, not final inquiry findings. No DSATM-specific incident data was found. Pilot KPIs are proposed design targets to be validated in timed block drills. Regulatory notes summarize DPDP Act 2023 and UGC guidelines for research purposes and are not legal advice.'
