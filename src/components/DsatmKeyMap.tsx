import { useState } from 'react'
import { motion } from 'framer-motion'
import { Crosshair, Box, Square, Navigation2 } from 'lucide-react'
import { DSATM_KEY_MAP_BUILDINGS, type DsatmBuilding } from '../data/researchData'
import { soundEngine } from '../utils/soundEngine'
import { cn } from '../utils/cn'

interface DsatmKeyMapProps {
  selectedId: string
  onSelectBuilding: (building: DsatmBuilding) => void
  alertState: 'idle' | 'alert_sent' | 'escalated' | 'responding'
  dispatchOrigin: 'medical' | 'gate'
  onChangeOrigin: (origin: 'medical' | 'gate') => void
}

export function DsatmKeyMap({
  selectedId,
  onSelectBuilding,
  alertState,
  dispatchOrigin,
  onChangeOrigin,
}: DsatmKeyMapProps) {
  const [isTilted, setIsTilted] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [pointerTilt, setPointerTilt] = useState({ rx: 0, ry: 0, active: false })

  const selected =
    DSATM_KEY_MAP_BUILDINGS.find((b) => b.id === selectedId) ?? DSATM_KEY_MAP_BUILDINGS[0]
  const hovered = hoveredId
    ? DSATM_KEY_MAP_BUILDINGS.find((b) => b.id === hoveredId) ?? null
    : null
  const activePreview = hovered ?? selected

  const isAlertActive = alertState === 'alert_sent' || alertState === 'escalated'
  const isResponding = alertState === 'responding'

  const routePath =
    dispatchOrigin === 'medical' ? selected.routeFromMedical : selected.routeFromGate

  const getFill = (id: string, isMedical = false) => {
    if (id === selectedId) {
      if (isResponding) return 'rgba(16, 185, 129, 0.28)'
      if (isAlertActive) return 'rgba(239, 68, 68, 0.34)'
      return 'rgba(239, 68, 68, 0.18)'
    }
    if (id === hoveredId) return 'rgba(244, 244, 245, 0.14)'
    if (isMedical) return 'rgba(16, 185, 129, 0.2)'
    return 'rgba(24, 24, 27, 0.92)'
  }

  const getStroke = (id: string, isMedical = false) => {
    if (id === selectedId) {
      if (isResponding) return '#10B981'
      return '#EF4444'
    }
    if (id === hoveredId) return '#E4E4E7'
    if (isMedical) return '#10B981'
    return '#3F3F46'
  }

  const pick = (id: string) => {
    const found = DSATM_KEY_MAP_BUILDINGS.find((b) => b.id === id)
    if (found) onSelectBuilding(found)
  }

  const interactiveProps = (id: string) => ({
    role: 'button' as const,
    tabIndex: 0,
    'data-cursor': 'INSPECT',
    onClick: () => pick(id),
    onMouseEnter: () => {
      setHoveredId(id)
      soundEngine.playHoverTick()
    },
    onMouseLeave: () => setHoveredId(null),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        pick(id)
      }
    },
    className: 'cursor-pointer transition-all duration-200 focus:outline-none',
  })

  const handleStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setPointerTilt({ rx: -ny * 7, ry: nx * 8, active: true })
  }

  const handleStageLeave = () => {
    setPointerTilt({ rx: 0, ry: 0, active: false })
  }

  const activeEta =
    dispatchOrigin === 'medical' ? activePreview.etaFromMedical : activePreview.etaFromGate

  return (
    <div className="flex h-full flex-col bg-[#0A0A0D]">
      {/* Map HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/90 px-4 py-2">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-zinc-300 uppercase">
          <Crosshair className="h-3.5 w-3.5 text-red-500" />
          <span>DSATM KEY MAP // 16-ZONE VECTOR</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Route Origin Switch */}
          <div className="flex border border-zinc-800 bg-zinc-950 p-0.5 font-mono text-[10px] tracking-wider uppercase">
            <button
              type="button"
              onClick={() => {
                soundEngine.playHoverTick()
                onChangeOrigin('medical')
              }}
              className={cn(
                'min-h-[44px] px-3 transition-colors sm:min-h-[34px]',
                dispatchOrigin === 'medical'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'text-zinc-400 hover:text-zinc-200',
              )}
            >
              10A First Aid
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playHoverTick()
                onChangeOrigin('gate')
              }}
              className={cn(
                'min-h-[44px] px-3 transition-colors sm:min-h-[34px]',
                dispatchOrigin === 'gate'
                  ? 'bg-zinc-800 text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200',
              )}
            >
              Main Gate
            </button>
          </div>

          {/* 2D / 2.5D Toggle */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playHoverTick()
              setIsTilted((t) => !t)
            }}
            className={cn(
              'inline-flex min-h-[44px] items-center gap-1.5 border px-3 font-mono text-[10px] tracking-wider uppercase transition-colors sm:min-h-[34px]',
              isTilted
                ? 'border-red-500/50 bg-red-500/15 text-red-300'
                : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:text-zinc-100',
            )}
          >
            {isTilted ? <Box className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
            {isTilted ? '2.5D' : '2D FLAT'}
          </button>
        </div>
      </div>

      {/* Dedicated Non-Overlapping Telemetry Sub-Header (Zero clipping on 375px–1440px) */}
      <div className="flex items-center justify-between gap-3 border-b border-zinc-800/70 bg-[#0C0C10] px-4 py-2.5">
        <div className="min-w-0">
          <div className="font-mono text-[9px] tracking-[0.16em] text-zinc-400 uppercase">
            {hovered ? 'INSPECTING NODE' : 'LOCKED TARGET'} · #{activePreview.code}
          </div>
          <div className="truncate font-display text-xl font-extrabold leading-tight tracking-wide text-zinc-100 uppercase">
            {activePreview.name}
          </div>
          <div className="font-mono text-[10px] text-red-400">
            {activePreview.defaultFloor} · ETA {activeEta} ({dispatchOrigin === 'medical' ? '10A' : 'GATE'})
          </div>
        </div>

        {/* True Orientation Compass Rose (from DSATM signboard: E up, W down, N left, S right) */}
        <div
          className="flex h-14 w-14 shrink-0 flex-col items-center justify-center border border-zinc-800 bg-[#09090B] font-mono text-[8px] font-bold text-zinc-400"
          title="True DSATM Key Map orientation: East is Up"
        >
          <span className="leading-none text-red-400">E</span>
          <div className="flex w-full items-center justify-between px-1">
            <span>N</span>
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-zinc-200" fill="currentColor">
              <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8Z" />
              <circle cx="12" cy="12" r="2" fill="#EF4444" />
            </svg>
            <span>S</span>
          </div>
          <span className="leading-none">W</span>
        </div>
      </div>

      {/* Interactive SVG Canvas + Glassmorphic Radar Stage */}
      <div
        onPointerMove={handleStageMove}
        onPointerLeave={handleStageLeave}
        className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0A0A0E] via-[#09090B] to-[#0C0C10] p-3 sm:p-4 blueprint-dots"
      >
        {/* Corner HUD Reticles */}
        <span className="pointer-events-none absolute top-2 left-2 h-3 w-3 border-t border-l border-red-500/60" />
        <span className="pointer-events-none absolute top-2 right-2 h-3 w-3 border-t border-r border-red-500/60" />
        <span className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b border-l border-red-500/60" />
        <span className="pointer-events-none absolute right-2 bottom-2 h-3 w-3 border-r border-b border-red-500/60" />

        {/* Rotating Radar Sweep Beam */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          aria-hidden="true"
        >
          <div
            className={cn(
              'h-[620px] w-[620px] shrink-0 rounded-full opacity-35',
              isAlertActive ? 'animate-radar-sweep-fast opacity-55' : 'animate-radar-sweep',
            )}
            style={{
              background: isResponding
                ? 'conic-gradient(from 0deg, transparent 0deg, rgba(16,185,129,0.28) 38deg, transparent 60deg)'
                : 'conic-gradient(from 0deg, transparent 0deg, rgba(239,68,68,0.26) 36deg, transparent 58deg)',
            }}
          />
        </div>
        {/* SVG Faithful DSATM Key Map */}
        <div
          className="relative flex w-full max-w-[440px] items-center justify-center"
          style={{ perspective: '1000px' }}
        >
          <svg
            viewBox="55 45 335 555"
            className={cn(
              'h-auto w-full max-h-[480px] will-change-transform',
              pointerTilt.active ? 'transition-none' : 'transition-transform duration-500 ease-out',
            )}
            style={{
              transform: isTilted
                ? `rotateX(${24 + pointerTilt.rx}deg) rotateY(${pointerTilt.ry}deg) rotateZ(-2.5deg) scale(0.95)`
                : `rotateX(${pointerTilt.rx * 0.55}deg) rotateY(${pointerTilt.ry * 0.55}deg) scale(1)`,
            }}
            role="img"
            aria-label="Interactive DSATM Campus Key Map with clickable buildings 1 to 16"
          >
            <defs>
              <filter id="dsatmGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Campus Perimeter Boundary & Tree-Lined Driveway */}
            <path
              d="M 80 62 L 362 62 L 362 478 L 80 578 Z"
              fill="#0E0E12"
              stroke="#27272A"
              strokeWidth="2"
            />
            <path
              d="M 90 70 L 352 70 L 352 472 L 90 564 Z"
              fill="#121217"
              stroke="#1E2923"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />

            {/* Subtle Trees Along Perimeter (matching signboard aesthetic) */}
            {[86, 130, 174, 218, 262, 306, 350, 394, 438].map((y) => (
              <g key={`tree-l-${y}`} opacity="0.55">
                <circle cx="85" cy={y} r="3.2" fill="#14532D" />
                <circle cx="357" cy={Math.min(y, 464)} r="3.2" fill="#14532D" />
              </g>
            ))}
            {[118, 162, 206, 250, 294, 338].map((x) => (
              <circle key={`tree-t-${x}`} cx={x} cy="66" r="3.2" fill="#14532D" opacity="0.55" />
            ))}

            {/* Central Tree-Lined Walkway Corridor (x=259..273, route centerline x=266) */}
            <rect x="261" y="64" width="12" height="422" fill="#1A1A20" />
            <line
              x1="266"
              y1="70"
              x2="266"
              y2="482"
              stroke="#3F3F46"
              strokeWidth="1"
              strokeDasharray="5 5"
            />
            {/* Cross walkway between B/A blocks (route centerline x=184) */}
            <path d="M 176 318 L 194 318 L 194 484 L 174 484 Z" fill="#1A1A20" />

            {/* 13: PARKING AREA */}
            <g {...interactiveProps('parking')}>
              <path
                d="M 122 470 L 258 470 L 348 470 L 122 548 Z"
                fill={selectedId === 'parking' ? 'rgba(239,68,68,0.14)' : '#141418'}
                stroke={selectedId === 'parking' ? '#EF4444' : '#27272A'}
                strokeWidth="1"
              />
              <text
                x="170"
                y="500"
                fill="#71717A"
                fontSize="8.5"
                fontFamily="JetBrains Mono"
                fontWeight="600"
                textAnchor="middle"
              >
                13 · PARKING
              </text>
            </g>

            {/* 14: GENERATOR ROOM (far south-west edge) */}
            <g {...interactiveProps('generator')}>
              <polygon
                points="94,500 124,492 124,552 94,562"
                fill={getFill('generator')}
                stroke={getStroke('generator')}
                strokeWidth="1.5"
              />
              <text
                x="109"
                y="530"
                fill="#A1A1AA"
                fontSize="8"
                fontFamily="JetBrains Mono"
                fontWeight="700"
                textAnchor="middle"
              >
                14
              </text>
            </g>

            {/* 4: 'C' BLOCK (L-shape wrapping Basketball Court) */}
            <g {...interactiveProps('block-c')}>
              <path
                d="M 108 78 L 218 78 L 218 118 L 156 118 L 156 172 L 108 172 Z"
                fill={getFill('block-c')}
                stroke={getStroke('block-c')}
                strokeWidth={selectedId === 'block-c' ? '2.2' : '1.5'}
              />
              <text x="134" y="106" fill="#E4E4E7" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700">
                4 · C
              </text>
            </g>

            {/* 5: BASKETBALL COURT */}
            <g {...interactiveProps('basketball')}>
              <rect
                x="166"
                y="126"
                width="52"
                height="44"
                fill={selectedId === 'basketball' ? 'rgba(239,68,68,0.2)' : '#1C1C22'}
                stroke={getStroke('basketball')}
                strokeWidth="1.5"
              />
              <rect x="171" y="131" width="42" height="34" fill="none" stroke="#52525B" strokeWidth="0.9" />
              <circle cx="192" cy="148" r="5" fill="none" stroke="#52525B" strokeWidth="0.9" />
              <text x="192" y="151" fill="#D4D4D8" fontSize="8" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                5
              </text>
            </g>

            {/* 16: SEWAGE TREATMENT PLANT */}
            <g {...interactiveProps('stp')}>
              <rect
                x="228"
                y="78"
                width="32"
                height="42"
                fill={getFill('stp')}
                stroke={getStroke('stp')}
                strokeWidth="1.4"
              />
              <text x="244" y="102" fill="#A1A1AA" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                16
              </text>
            </g>

            {/* 3: SCHOOL OF ARCHITECTURE (stepped/cruciform shape) */}
            <g {...interactiveProps('soa')}>
              <path
                d="M 122 192 L 154 192 L 154 180 L 198 180 L 198 192 L 228 192 L 228 268 L 198 268 L 198 282 L 154 282 L 154 268 L 122 268 Z"
                fill={getFill('soa')}
                stroke={getStroke('soa')}
                strokeWidth={selectedId === 'soa' ? '2.2' : '1.5'}
              />
              <text x="175" y="232" fill="#E4E4E7" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                3
              </text>
              <text x="175" y="246" fill="#71717A" fontSize="7.5" fontFamily="JetBrains Mono" textAnchor="middle">
                ARCH
              </text>
            </g>

            {/* 12: AMPHITHEATRE (concentric rings) */}
            <g {...interactiveProps('amphitheatre')}>
              <circle
                cx="204"
                cy="306"
                r="23"
                fill={getFill('amphitheatre')}
                stroke={getStroke('amphitheatre')}
                strokeWidth="1.5"
              />
              <circle cx="204" cy="306" r="17" fill="none" stroke="#3F3F46" strokeWidth="1" />
              <circle cx="204" cy="306" r="11" fill="none" stroke="#3F3F46" strokeWidth="1" />
              <text x="204" y="309" fill="#E4E4E7" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                12
              </text>
            </g>

            {/* 2: 'B' BLOCK (curved left wing) */}
            <g {...interactiveProps('block-b')}>
              <path
                d="M 140 306 C 118 355 110 412 120 462 L 166 446 C 166 402 172 356 180 318 Z"
                fill={getFill('block-b')}
                stroke={getStroke('block-b')}
                strokeWidth={selectedId === 'block-b' ? '2.5' : '1.6'}
              />
              <text x="145" y="394" fill="#F4F4F5" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                2
              </text>
              <text x="145" y="407" fill="#A1A1AA" fontSize="7.5" fontFamily="JetBrains Mono" fontWeight="600" textAnchor="middle">
                B BLK
              </text>
            </g>

            {/* 1: 'A' BLOCK (curved right wing) */}
            <g {...interactiveProps('block-a')}>
              <path
                d="M 206 334 C 194 378 190 424 196 472 L 244 464 C 250 420 250 374 244 328 Z"
                fill={getFill('block-a')}
                stroke={getStroke('block-a')}
                strokeWidth={selectedId === 'block-a' ? '2.5' : '1.6'}
              />
              <text x="221" y="402" fill="#F4F4F5" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                1
              </text>
              <text x="221" y="415" fill="#A1A1AA" fontSize="7.5" fontFamily="JetBrains Mono" fontWeight="600" textAnchor="middle">
                A BLK
              </text>
            </g>

            {/* 15: WATER BODIES (south triangular ponds on B & A blocks) */}
            <g {...interactiveProps('water-body')}>
              <polygon
                points="120,462 166,446 164,466"
                fill="rgba(56, 189, 248, 0.25)"
                stroke="#38BDF8"
                strokeWidth="1"
              />
              <polygon
                points="196,472 244,464 206,480"
                fill="rgba(56, 189, 248, 0.25)"
                stroke="#38BDF8"
                strokeWidth="1"
              />
              <text x="150" y="460" fill="#7DD3FC" fontSize="6.5" fontFamily="JetBrains Mono" fontWeight="700">
                15
              </text>
            </g>

            {/* 6: GIRLS HOSTEL */}
            <g {...interactiveProps('girls-hostel')}>
              <rect
                x="276"
                y="76"
                width="68"
                height="74"
                fill={getFill('girls-hostel')}
                stroke={getStroke('girls-hostel')}
                strokeWidth={selectedId === 'girls-hostel' ? '2.2' : '1.5'}
              />
              <text x="310" y="112" fill="#E4E4E7" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                6
              </text>
              <text x="310" y="124" fill="#71717A" fontSize="6.5" fontFamily="JetBrains Mono" textAnchor="middle">
                G.HOSTEL
              </text>
            </g>

            {/* 7: BOYS HOSTEL */}
            <g {...interactiveProps('boys-hostel')}>
              <rect
                x="276"
                y="162"
                width="68"
                height="70"
                fill={getFill('boys-hostel')}
                stroke={getStroke('boys-hostel')}
                strokeWidth={selectedId === 'boys-hostel' ? '2.2' : '1.5'}
              />
              <text x="310" y="196" fill="#E4E4E7" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                7
              </text>
              <text x="310" y="208" fill="#71717A" fontSize="6.5" fontFamily="JetBrains Mono" textAnchor="middle">
                B.HOSTEL
              </text>
            </g>

            {/* 8: LIBRARY & 8A: RO PLANT */}
            <g {...interactiveProps('library')}>
              <rect
                x="276"
                y="246"
                width="44"
                height="66"
                fill={getFill('library')}
                stroke={getStroke('library')}
                strokeWidth={selectedId === 'library' ? '2.2' : '1.5'}
              />
              <text x="298" y="280" fill="#E4E4E7" fontSize="10" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                8
              </text>
              <text x="298" y="292" fill="#71717A" fontSize="6" fontFamily="JetBrains Mono" textAnchor="middle">
                LIB
              </text>
            </g>
            <g {...interactiveProps('ro-plant')}>
              <rect
                x="320"
                y="246"
                width="24"
                height="66"
                fill={getFill('ro-plant')}
                stroke={getStroke('ro-plant')}
                strokeWidth="1.2"
              />
              <text x="332" y="282" fill="#A1A1AA" fontSize="7" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                8A
              </text>
            </g>

            {/* 9: FOOD COURT */}
            <g {...interactiveProps('food-court')}>
              <rect
                x="276"
                y="324"
                width="68"
                height="36"
                fill={getFill('food-court')}
                stroke={getStroke('food-court')}
                strokeWidth={selectedId === 'food-court' ? '2.2' : '1.5'}
              />
              <text x="310" y="345" fill="#E4E4E7" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                9 · FOOD CT
              </text>
            </g>

            {/* 10: SAC & 10A: FIRST AID & MEDICAL CENTER */}
            <g {...interactiveProps('sac')}>
              <rect
                x="276"
                y="366"
                width="30"
                height="40"
                fill={getFill('sac')}
                stroke={getStroke('sac')}
                strokeWidth="1.4"
              />
              <text x="291" y="389" fill="#D4D4D8" fontSize="8" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                10
              </text>
            </g>
            <g {...interactiveProps('medical-center')}>
              <rect
                x="306"
                y="366"
                width="38"
                height="32"
                fill={getFill('medical-center', true)}
                stroke={getStroke('medical-center', true)}
                strokeWidth="1.8"
              />
              <text x="325" y="380" fill="#6EE7B7" fontSize="7.5" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                10A
              </text>
              <text x="325" y="390" fill="#10B981" fontSize="5.8" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                + MED
              </text>
            </g>

            {/* 11: AUDITORIUM */}
            <g {...interactiveProps('auditorium')}>
              <rect
                x="276"
                y="416"
                width="68"
                height="46"
                fill={getFill('auditorium')}
                stroke={getStroke('auditorium')}
                strokeWidth={selectedId === 'auditorium' ? '2.2' : '1.5'}
              />
              <text x="310" y="440" fill="#E4E4E7" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                11
              </text>
              <text x="310" y="451" fill="#71717A" fontSize="6.5" fontFamily="JetBrains Mono" textAnchor="middle">
                AUDI
              </text>
            </g>

            {/* Angled BANGALORE TO KANAKAPURA HIGHWAY */}
            <g transform="rotate(-19.5 225 540)">
              <rect x="64" y="528" width="325" height="24" fill="#18181B" stroke="#3F3F46" strokeWidth="1.2" />
              <line
                x1="70"
                y1="540"
                x2="383"
                y2="540"
                stroke="#71717A"
                strokeWidth="1.5"
                strokeDasharray="8 6"
              />
              <text
                x="225"
                y="564"
                fill="#71717A"
                fontSize="7"
                fontFamily="JetBrains Mono"
                fontWeight="700"
                textAnchor="middle"
                letterSpacing="1.4"
              >
                BANGALORE TO KANAKAPURA HIGHWAY
              </text>
            </g>

            {/* MAIN GATE */}
            <g>
              <rect x="242" y="509" width="24" height="9" fill="#EF4444" stroke="#09090B" strokeWidth="1" />
              <text
                x="254"
                y="504"
                fill="#FCA5A5"
                fontSize="6.5"
                fontFamily="JetBrains Mono"
                fontWeight="700"
                textAnchor="middle"
              >
                MAIN GATE
              </text>
            </g>

            {/* Animated Dispatch Route along Real Walkways */}
            {selectedId !== (dispatchOrigin === 'medical' ? 'medical-center' : '') && (
              <>
                <path
                  d={routePath}
                  fill="none"
                  stroke="rgba(16,185,129,0.22)"
                  strokeWidth="2.5"
                  strokeDasharray="4 5"
                />
                <motion.path
                  key={`${selectedId}-${dispatchOrigin}-${isResponding}`}
                  d={routePath}
                  fill="none"
                  stroke={isResponding ? '#10B981' : '#EF4444'}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#dsatmGlow)"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: isResponding ? 1 : isAlertActive ? 0.35 : 0,
                    opacity: isResponding || isAlertActive ? 1 : 0,
                  }}
                  transition={{ duration: 1.35, ease: 'easeInOut' }}
                />
              </>
            )}

            {/* Radar Ripple on Locked Target Node */}
            {(isAlertActive || isResponding) && (
              <g transform={`translate(${selected.pin.x}, ${selected.pin.y})`}>
                <circle
                  r="14"
                  fill="none"
                  stroke={isResponding ? '#10B981' : '#EF4444'}
                  strokeWidth="2"
                  className="animate-radar-ring"
                  style={{ transformOrigin: '0 0' }}
                />
                <circle
                  r="14"
                  fill="none"
                  stroke={isResponding ? '#10B981' : '#EF4444'}
                  strokeWidth="1.5"
                  className="animate-radar-ring-delayed"
                  style={{ transformOrigin: '0 0' }}
                />
                <circle
                  r="14"
                  fill="none"
                  stroke={isResponding ? '#10B981' : '#EF4444'}
                  strokeWidth="1"
                  className="animate-radar-ring-late"
                  style={{ transformOrigin: '0 0' }}
                />
              </g>
            )}

            {/* Target Pin */}
            <circle
              cx={selected.pin.x}
              cy={selected.pin.y}
              r={isAlertActive || isResponding ? '6' : '4.5'}
              fill={isResponding ? '#10B981' : '#EF4444'}
              stroke="#09090B"
              strokeWidth="2"
            />

            {/* Dispatch Origin Pin (10A doorway corridor y=404 never overlaps "10A" text) */}
            <circle
              cx={dispatchOrigin === 'medical' ? 325 : 255}
              cy={dispatchOrigin === 'medical' ? 404 : 514}
              r="5"
              fill="#F4F4F5"
              stroke="#10B981"
              strokeWidth="2.2"
            />
          </svg>
        </div>

        {/* Route Hint Overlay */}
        <div className="mt-2 flex items-center gap-2 font-mono text-[10px] text-zinc-500">
          <Navigation2 className="h-3 w-3 text-emerald-400" />
          <span>Click any building (#1–#16) to reposition the active SOS / QR node.</span>
        </div>
      </div>

      {/* Full Interactive 18-Node (1–16, incl. 8A & 10A) Index Strip */}
      <div className="grid grid-cols-3 gap-px border-t border-zinc-800 bg-zinc-800 sm:grid-cols-6">
        {DSATM_KEY_MAP_BUILDINGS.map((b) => {
          const active = b.id === selectedId
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                soundEngine.playHoverTick()
                onSelectBuilding(b)
              }}
              onMouseEnter={() => {
                setHoveredId(b.id)
                soundEngine.playHoverTick()
              }}
              onMouseLeave={() => setHoveredId(null)}
              data-cursor="INSPECT"
              className={cn(
                'flex min-h-[44px] items-center gap-1.5 px-2.5 py-2 text-left font-mono text-[9.5px] transition-colors sm:min-h-[34px]',
                active
                  ? 'bg-red-500/20 text-red-200'
                  : 'bg-[#0C0C0F] text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100',
              )}
            >
              <span className={cn('font-bold', active ? 'text-red-400' : 'text-zinc-500')}>
                {b.code}
              </span>
              <span className="truncate">{b.shortName}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
