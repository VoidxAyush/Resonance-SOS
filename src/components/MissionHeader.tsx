import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Activity, ArrowDown, ShieldCheck, Radio } from 'lucide-react'
import { PROJECT_META } from '../data/researchData'
import { VantaHeroBackground } from './VantaHeroBackground'
import { MagneticButton } from './MagneticButton'
import { soundEngine } from '../utils/soundEngine'
import { cn } from '../utils/cn'

interface MissionHeaderProps {
  onNavigate: (sectionId: string) => void
  preloaderDone: boolean
  soundEnabled: boolean
  onToggleSound: () => void
}

function HeroTelemetryCard({ onOpenConsole }: { onOpenConsole: () => void }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false })

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ rx: -ny * 10, ry: nx * 12, active: true })
  }

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false })
  }

  return (
    <div style={{ perspective: '1100px' }} className="w-full">
      <div
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        className={cn(
          'relative overflow-hidden border border-zinc-700/80 bg-[#0D0D11]/80 p-5 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.9),0_0_60px_-24px_rgba(239,68,68,0.38)] backdrop-blur-xl will-change-transform sm:p-6',
          tilt.active ? 'transition-none' : 'transition-transform duration-500 ease-out',
        )}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Corner HUD Reticle Brackets */}
        <span className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-red-500" />
        <span className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-red-500" />
        <span className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-red-500" />
        <span className="pointer-events-none absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2 border-red-500" />

        {/* Card Top Bar */}
        <div className="flex items-center justify-between border-b border-zinc-800/90 pb-3.5">
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.16em] text-zinc-200 uppercase">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            LIVE SYSTEM TELEMETRY
          </div>
          <span className="font-mono text-[9px] tracking-[0.14em] text-zinc-400 uppercase">
            DSATM // MESH v1
          </span>
        </div>

        {/* Mini Live Animated Radar Pulse Preview of DSATM Campus */}
        <button
          type="button"
          onClick={onOpenConsole}
          onMouseEnter={() => soundEngine.playHoverTick()}
          data-cursor="OPEN CONSOLE"
          className="group relative mt-4 block w-full overflow-hidden border border-zinc-800/90 bg-[#07070A] p-3 text-left transition-colors hover:border-red-500/60"
        >
          {/* Rotating Conic Radar Sweep */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="h-[340px] w-[340px] shrink-0 rounded-full animate-radar-sweep opacity-55"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, rgba(239,68,68,0.34) 40deg, transparent 66deg)',
              }}
            />
          </div>

          <div className="relative z-10 flex items-center justify-between font-mono text-[8.5px] tracking-[0.14em] text-zinc-400 uppercase">
            <span>CAMPUS RADAR · LIVE</span>
            <span className="text-red-400">NODE #2 · B BLK</span>
          </div>

          <svg
            viewBox="0 0 280 156"
            className="relative z-10 mt-2 h-auto w-full"
            role="img"
            aria-label="Live radar preview of DSATM campus emergency mesh"
          >
            {/* Concentric Radar Rings */}
            <circle cx="140" cy="78" r="24" fill="none" stroke="rgba(63,63,70,0.45)" strokeWidth="0.8" />
            <circle cx="140" cy="78" r="48" fill="none" stroke="rgba(63,63,70,0.35)" strokeWidth="0.8" strokeDasharray="3 3" />
            <circle cx="140" cy="78" r="72" fill="none" stroke="rgba(63,63,70,0.28)" strokeWidth="0.8" />
            <line x1="20" y1="78" x2="260" y2="78" stroke="rgba(63,63,70,0.28)" strokeWidth="0.7" />
            <line x1="140" y1="6" x2="140" y2="150" stroke="rgba(63,63,70,0.28)" strokeWidth="0.7" />

            {/* Stylized DSATM Zone Silhouette */}
            <rect x="64" y="24" width="38" height="26" fill="rgba(24,24,27,0.85)" stroke="#3F3F46" strokeWidth="1" />
            <rect x="68" y="58" width="42" height="30" fill="rgba(24,24,27,0.85)" stroke="#3F3F46" strokeWidth="1" />
            <rect x="66" y="96" width="30" height="36" fill="rgba(239,68,68,0.18)" stroke="#EF4444" strokeWidth="1.2" />
            <rect x="106" y="98" width="26" height="34" fill="rgba(24,24,27,0.85)" stroke="#3F3F46" strokeWidth="1" />
            <rect x="160" y="24" width="48" height="24" fill="rgba(24,24,27,0.85)" stroke="#3F3F46" strokeWidth="1" />
            <rect x="160" y="56" width="48" height="26" fill="rgba(24,24,27,0.85)" stroke="#3F3F46" strokeWidth="1" />
            <rect x="160" y="90" width="48" height="20" fill="rgba(16,185,129,0.18)" stroke="#10B981" strokeWidth="1.1" />
            <rect x="160" y="116" width="48" height="20" fill="rgba(24,24,27,0.85)" stroke="#3F3F46" strokeWidth="1" />

            {/* Dispatch Vector Preview from 10A to B Block */}
            <path
              d="M 184 100 L 144 100 L 144 114 L 81 114"
              fill="none"
              stroke="rgba(16,185,129,0.75)"
              strokeWidth="1.6"
              strokeDasharray="3 3"
            />

            {/* Pulsing Target Node at B Block */}
            <g transform="translate(81, 114)">
              <circle
                r="10"
                fill="none"
                stroke="#EF4444"
                strokeWidth="1.5"
                className="animate-radar-ring"
                style={{ transformOrigin: '0 0' }}
              />
              <circle
                r="10"
                fill="none"
                stroke="#EF4444"
                strokeWidth="1"
                className="animate-radar-ring-delayed"
                style={{ transformOrigin: '0 0' }}
              />
              <circle r="3.8" fill="#EF4444" stroke="#09090B" strokeWidth="1.2" />
            </g>

            {/* 10A First Aid Anchor */}
            <circle cx="184" cy="100" r="3.5" fill="#10B981" stroke="#09090B" strokeWidth="1.2" />

            {/* Compact labels */}
            <text x="81" y="142" fill="#FCA5A5" fontSize="6.8" fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
              B BLK · L2
            </text>
            <text x="214" y="102" fill="#6EE7B7" fontSize="6.5" fontFamily="JetBrains Mono" fontWeight="700">
              10A MED
            </text>
            <text x="160" y="18" fill="#71717A" fontSize="6" fontFamily="JetBrains Mono">
              E ▲
            </text>
          </svg>
        </button>

        {/* Key Telemetry Readouts */}
        <div className="mt-4 grid grid-cols-2 gap-px border border-zinc-800 bg-zinc-800">
          <div className="bg-[#09090B] p-3.5">
            <div className="font-mono text-[9px] tracking-[0.14em] text-zinc-400 uppercase">
              Active Mesh Nodes
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 font-display text-2xl font-extrabold text-emerald-400 tabular-nums sm:text-3xl">
              <span>16 / 16</span>
              <span className="font-mono text-[10px] font-bold tracking-wider text-emerald-300">
                ONLINE
              </span>
            </div>
          </div>

          <div className="bg-[#09090B] p-3.5">
            <div className="font-mono text-[9px] tracking-[0.14em] text-zinc-400 uppercase">
              Avg Dispatch Latency
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 font-display text-2xl font-extrabold text-zinc-100 tabular-nums sm:text-3xl">
              <span>&lt; 14.2</span>
              <span className="font-mono text-[10px] font-bold tracking-wider text-red-400">
                SEC
              </span>
            </div>
          </div>
        </div>

        {/* Footer Readiness Line */}
        <div className="mt-3.5 flex items-center justify-between font-mono text-[9px] tracking-[0.12em] text-zinc-400 uppercase">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            DPDP s.7(f) Alert-Only
          </span>
          <span className="text-zinc-500">SMS + IVR ARMED</span>
        </div>
      </div>
    </div>
  )
}

export function MissionHeader({
  onNavigate,
  preloaderDone,
  soundEnabled,
  onToggleSound,
}: MissionHeaderProps) {
  const heroRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = heroRef.current
    if (!el || !preloaderDone) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.fromTo(
        '.hero-line-inner',
        { yPercent: 115 },
        { yPercent: 0, duration: 0.95, stagger: 0.1, clearProps: 'transform' },
      )
      tl.fromTo(
        '.hero-fade',
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.78, stagger: 0.06, clearProps: 'transform,opacity' },
        '-=0.62',
      )
    }, el)

    return () => ctx.revert()
  }, [preloaderDone])

  return (
    <>
      {/* Fixed Glassmorphic Navbar with Equalizer Sound Toggle */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-zinc-800/80 bg-[#09090B]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onNavigate('top')}
            onMouseEnter={() => soundEngine.playHoverTick()}
            data-cursor="TOP"
            className="flex min-h-[44px] items-center gap-2.5 text-left sm:min-h-[36px]"
          >
            <span className="inline-block h-2.5 w-2.5 bg-red-500" />
            <span className="font-display text-xl font-extrabold tracking-[0.08em] text-zinc-100 uppercase">
              {PROJECT_META.name}
            </span>
            <span className="hidden border-l border-zinc-700 pl-3 font-mono text-[10px] tracking-[0.16em] text-zinc-400 sm:inline">
              DSATM · {PROJECT_META.courseCode}
            </span>
          </button>

          <div className="hidden items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-emerald-400 lg:flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            SYSTEM ARMED • {PROJECT_META.coordinates}
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <nav className="flex items-center gap-1 sm:gap-3" aria-label="Primary navigation">
              {[
                { id: 'simulator', num: '01', label: 'CONSOLE' },
                { id: 'research', num: '02', label: 'EVIDENCE' },
                { id: 'architecture', num: '03', label: 'FLOW' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  onMouseEnter={() => soundEngine.playHoverTick()}
                  data-cursor={item.label}
                  className="flex min-h-[44px] min-w-[40px] items-center justify-center gap-1 px-2 font-mono text-[10px] tracking-[0.14em] text-zinc-300 transition-colors hover:text-white sm:min-h-[36px] sm:min-w-0"
                >
                  <span className="font-bold text-red-500">{item.num}</span>
                  <span className="hidden md:inline">{item.label}</span>
                </button>
              ))}
            </nav>

            {/* Sleek Equalizer Mute Toggle */}
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute tactile audio engine' : 'Enable tactile audio engine'}
              data-cursor={soundEnabled ? 'SFX ON' : 'SFX OFF'}
              className={cn(
                'inline-flex h-11 min-w-[44px] items-center justify-center gap-2 border px-2.5 font-mono text-[9px] font-semibold tracking-[0.14em] uppercase transition-colors sm:h-9',
                soundEnabled
                  ? 'border-red-500/50 bg-red-500/15 text-red-300'
                  : 'border-zinc-700/80 bg-zinc-900/60 text-zinc-300 hover:border-zinc-500 hover:text-zinc-100',
              )}
            >
              <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
                {[1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    className={cn(
                      'w-[2px] origin-bottom transition-all',
                      soundEnabled ? `h-full bg-red-400 eq-bar-${bar}` : 'h-1 bg-zinc-500',
                    )}
                  />
                ))}
              </span>
              <span className="hidden sm:inline">{soundEnabled ? 'SFX' : 'MUTE'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Balanced 12-Column Asymmetric Hero Over Vanta WebGL + Depth Layers */}
      <section
        id="top"
        ref={heroRef}
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden border-b border-zinc-800 pt-14"
      >
        <VantaHeroBackground />

        {/* Corner HUD Reticle Crosshairs */}
        <span className="pointer-events-none absolute top-[4.6rem] left-4 z-10 font-mono text-xs text-zinc-600 sm:left-6 lg:left-8">
          +
        </span>
        <span className="pointer-events-none absolute top-[4.6rem] right-4 z-10 font-mono text-xs text-zinc-600 sm:right-6 lg:right-8">
          +
        </span>

        {/* Main 12-Column Split Grid (min-h-[90vh] desktop balance) */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center px-4 py-12 sm:px-6 lg:min-h-[calc(100svh-7.5rem)] lg:px-8 lg:py-10">
          <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* LEFT COLUMN (7 Cols) */}
            <div className="lg:col-span-7">
              {/* Eyebrow Badge */}
              <div className="hero-fade mb-6 inline-flex items-center gap-2.5 border border-red-500/35 bg-red-500/10 px-3 py-1.5 font-mono text-[10px] font-medium tracking-[0.14em] text-red-300 uppercase backdrop-blur-sm sm:text-[11px]">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-80" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                </span>
                <span>// DSATM CAMPUS TELEMETRY • {PROJECT_META.coordinates}</span>
              </div>

              {/* Massive Tight-Tracked Headline */}
              <h1 className="font-display text-[clamp(3.2rem,6vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-zinc-100 uppercase">
                <span className="block overflow-hidden pb-[0.04em]">
                  <span className="hero-line-inner block">PRESS OR SCAN.</span>
                </span>
                <span className="block overflow-hidden pb-[0.04em] text-red-500 drop-shadow-[0_0_28px_rgba(239,68,68,0.42)]">
                  <span className="hero-line-inner block">HELP HEARS YOU.</span>
                </span>
              </h1>

              {/* Concise 2-Line Tactical Subtitle */}
              <p className="hero-fade mt-6 max-w-xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
                Zero-app QR anchors and a 2-second SOS lock every campus floor with{' '}
                <span className="font-semibold text-zinc-100">16-Zone Indoor Lock</span> and{' '}
                <span className="font-semibold text-red-400">15s Auto-Escalation</span>.
              </p>

              {/* Action Row */}
              <div className="hero-fade mt-8 flex flex-wrap items-center gap-3.5">
                <MagneticButton>
                  <button
                    type="button"
                    onClick={() => onNavigate('simulator')}
                    onMouseEnter={() => soundEngine.playHoverTick()}
                    data-cursor="OPEN CONSOLE"
                    className="group inline-flex min-h-[52px] items-center gap-2.5 bg-red-500 px-6 py-3.5 font-display text-lg font-extrabold tracking-[0.06em] text-zinc-950 uppercase shadow-[0_0_36px_-6px_rgba(239,68,68,0.7)] transition-all hover:bg-zinc-100 hover:shadow-[0_0_40px_-6px_rgba(244,244,245,0.45)]"
                  >
                    LAUNCH LIVE CONSOLE
                    <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                  </button>
                </MagneticButton>

                <button
                  type="button"
                  onClick={() => onNavigate('research')}
                  onMouseEnter={() => soundEngine.playHoverTick()}
                  data-cursor="EVIDENCE"
                  className="min-h-[52px] border border-zinc-700/90 bg-zinc-950/70 px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-zinc-200 uppercase backdrop-blur-sm transition-colors hover:border-red-500 hover:text-white"
                >
                  VIEW FIELD EVIDENCE
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN (5 Cols): Interactive Live System Telemetry Card */}
            <div className="hero-fade lg:col-span-5">
              <HeroTelemetryCard onOpenConsole={() => onNavigate('simulator')} />
            </div>
          </div>
        </div>

        {/* Sleek Bottom Hero Telemetry Strip Anchored Cleanly Above the Fold */}
        <div className="hero-fade relative z-10 border-t border-zinc-800/80 bg-[#09090B]/75 backdrop-blur-md">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-y divide-zinc-800/80 font-mono text-[10px] tracking-[0.14em] text-zinc-400 uppercase sm:grid-cols-4 sm:divide-y-0">
            <div className="flex items-center gap-2 px-4 py-3 sm:px-6">
              <Radio className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span className="truncate">STATUS: <strong className="text-zinc-100">ARMED</strong></span>
            </div>
            <div className="flex items-center gap-2 px-4 py-3 sm:px-6">
              <Activity className="h-3.5 w-3.5 shrink-0 text-red-400" />
              <span className="truncate">PILOT KPI: <strong className="text-zinc-100">&lt; 3–5 MIN</strong></span>
            </div>
            <div className="flex items-center gap-2 px-4 py-3 sm:px-6">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span className="truncate">PRIVACY: <strong className="text-zinc-100">DPDP s.7(f)</strong></span>
            </div>
            <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-6">
              <span className="truncate">FALLBACK: <strong className="text-zinc-100">SMS + IVR</strong></span>
              <span className="hidden text-zinc-600 lg:inline">+</span>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
