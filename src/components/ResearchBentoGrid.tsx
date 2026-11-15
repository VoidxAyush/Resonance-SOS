import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Check, Minus, X, ShieldCheck, AlertTriangle } from 'lucide-react'
import {
  CAMPUS_INCIDENTS,
  COMPETITOR_MATRIX,
  INDOOR_POSITIONING,
  PILOT_KPIS,
  PRIVACY_PILLARS,
  WORLD_BANK_BENCHMARK,
  type MatrixStatus,
} from '../data/researchData'
import { AnimatedCounter } from './AnimatedCounter'
import { cn } from '../utils/cn'

gsap.registerPlugin(ScrollTrigger)

function StatusMark({ status }: { status: MatrixStatus }) {
  if (status === 'yes') return <Check className="mx-auto h-4 w-4 stroke-[2.5] text-emerald-400" />
  if (status === 'partial') return <Minus className="mx-auto h-4 w-4 stroke-[2.5] text-amber-400" />
  return <X className="mx-auto h-4 w-4 text-zinc-600" />
}

/** Interactive Cardiac Arrest Survival Curve driven by real report benchmarks */
function InteractiveSurvivalLab() {
  const [minutes, setMinutes] = useState(3)

  const noCprSurvival = Math.max(0, Math.round(100 - minutes * 8.5))
  const cprSurvival = Math.max(0, Math.round(100 - minutes * 3.5))

  const width = 560
  const height = 220
  const padL = 42
  const padR = 16
  const padT = 16
  const padB = 34
  const plotW = width - padL - padR
  const plotH = height - padT - padB

  const xFor = (m: number) => padL + (m / 12) * plotW
  const yFor = (s: number) => padT + ((100 - s) / 100) * plotH

  const noCprPoints = Array.from({ length: 13 }, (_, m) => `${xFor(m)},${yFor(Math.max(0, 100 - m * 8.5))}`).join(' ')
  const cprPoints = Array.from({ length: 13 }, (_, m) => `${xFor(m)},${yFor(Math.max(0, 100 - m * 3.5))}`).join(' ')
  const cursorX = xFor(minutes)

  return (
    <div className="bg-[#0C0C0F] p-6 sm:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="font-mono text-[10px] tracking-[0.18em] text-red-500 uppercase">
            INTERACTIVE MODEL // SECTION 1.2
          </div>
          <h3 className="mt-1 font-display text-3xl font-extrabold text-zinc-100 uppercase">
            Why Minutes Decide Survival
          </h3>
        </div>
        <div className="flex items-center gap-6 font-mono">
          <div>
            <div className="text-[9px] text-zinc-500 uppercase">No CPR (−7–10%/min)</div>
            <div className="text-2xl font-bold text-red-400 tabular-nums">{noCprSurvival}%</div>
          </div>
          <div>
            <div className="text-[9px] text-zinc-500 uppercase">Bystander CPR (−3–4%/min)</div>
            <div className="text-2xl font-bold text-emerald-400 tabular-nums">{cprSurvival}%</div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden border border-zinc-800 bg-[#09090B] p-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Cardiac arrest survival decline chart">
          {[0, 25, 50, 75, 100].map((val) => (
            <g key={val}>
              <line x1={padL} y1={yFor(val)} x2={width - padR} y2={yFor(val)} stroke="#1F1F24" strokeWidth="1" />
              <text x={padL - 8} y={yFor(val) + 3} fill="#71717A" fontSize="9" fontFamily="JetBrains Mono" textAnchor="end">
                {val}%
              </text>
            </g>
          ))}
          {[0, 3, 6, 9, 12].map((m) => (
            <text key={m} x={xFor(m)} y={height - 10} fill="#71717A" fontSize="9" fontFamily="JetBrains Mono" textAnchor="middle">
              {m}m
            </text>
          ))}

          <rect x={xFor(3)} y={padT} width={xFor(5) - xFor(3)} height={plotH} fill="rgba(16, 185, 129, 0.08)" />
          <text x={(xFor(3) + xFor(5)) / 2} y={padT + 12} fill="#10B981" fontSize="8" fontFamily="JetBrains Mono" textAnchor="middle" fontWeight="700">
            PILOT
          </text>

          <polyline fill="none" stroke="#10B981" strokeWidth="2.5" points={cprPoints} />
          <polyline fill="none" stroke="#EF4444" strokeWidth="2.5" points={noCprPoints} />

          <line x1={cursorX} y1={padT} x2={cursorX} y2={height - padB} stroke="#E4E4E7" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx={cursorX} cy={yFor(cprSurvival)} r="5" fill="#10B981" stroke="#09090B" strokeWidth="2" />
          <circle cx={cursorX} cy={yFor(noCprSurvival)} r="5" fill="#EF4444" stroke="#09090B" strokeWidth="2" />
        </svg>
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-wider uppercase">
          <span className="text-zinc-400">Drag Time to Defibrillation</span>
          <span className="font-bold text-zinc-100 tabular-nums">
            {minutes} MIN {minutes <= 3 && '· PEAK 74% SMJ WINDOW'}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={12}
          step={1}
          value={minutes}
          onChange={(e) => setMinutes(Number(e.target.value))}
          data-cursor="DRAG"
          className="survival-slider w-full"
          aria-label="Time to defibrillation in minutes"
        />
        <div className="flex justify-between font-mono text-[9px] text-zinc-500">
          <span>0 min (Immediate)</span>
          <span>3–5 min (RESONANCE Target)</span>
          <span>12 min (NRHM 108 avg is 33m)</span>
        </div>
      </div>
    </div>
  )
}

export function ResearchBentoGrid() {
  const sectionRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      gsap.from('.editorial-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.78,
        stagger: 0.06,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 84%',
          once: true,
        },
      })

      gsap.from('.pos-bar-animated', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.95,
        stagger: 0.09,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: '.pos-bars-section',
          start: 'top 86%',
          once: true,
        },
      })

      gsap.utils.toArray<HTMLElement>('.sticky-card-reveal').forEach((card) => {
        gsap.from(card, {
          y: 28,
          opacity: 0,
          duration: 0.72,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            once: true,
          },
        })
      })
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="research"
      ref={sectionRef}
      className="relative scroll-mt-14 border-b border-zinc-800 bg-[#09090B]"
    >
      {/* Masthead */}
      <div className="border-b border-zinc-800 bg-[#0D0D10]">
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="font-mono text-[10px] tracking-[0.2em] text-red-500 uppercase">
            02 // RESEARCH & VALIDATION REPORT
          </div>
          <h2 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-zinc-100 uppercase sm:text-6xl">
            Every Minute Matters.
          </h2>
        </div>
      </div>

      {/* Stark Hairline Stat Strip with Animated GSAP Counters */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-y divide-zinc-800 border-x border-b border-zinc-800 lg:grid-cols-4 lg:divide-y-0">
        {[
          { value: 10, suffix: '%', label: 'SURVIVAL DROP / MIN', sub: '7–10% without defibrillation', tone: 'text-red-500' },
          { value: 74, suffix: '%', label: 'DEFIB < 3 MIN SURVIVAL', sub: 'Singapore Medical Journal review', tone: 'text-emerald-400' },
          { value: 33, suffix: 'm', label: 'NRHM 108 AVG PICKUP', sub: 'vs. 20m urban standard', tone: 'text-amber-400' },
          { value: 14.25, decimals: 2, suffix: 'm', label: 'WORLD BANK 108 AVG', sub: '14 min 15 s crash response', tone: 'text-zinc-100' },
        ].map((stat) => (
          <div key={stat.label} className="editorial-reveal bg-[#0A0A0D] p-6 sm:p-8">
            <div className={cn('font-display text-5xl font-extrabold leading-none sm:text-6xl tabular-nums', stat.tone)}>
              <AnimatedCounter value={stat.value} suffix={stat.suffix} decimals={stat.decimals} />
            </div>
            <div className="mt-2 font-mono text-[10px] font-bold tracking-[0.14em] text-zinc-200 uppercase">
              {stat.label}
            </div>
            <div className="mt-1 text-xs text-zinc-500">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Asymmetric Split: Interactive Survival Curve + Indoor Positioning */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-zinc-800 border-x border-b border-zinc-800 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="editorial-reveal lg:col-span-7">
          <InteractiveSurvivalLab />
        </div>

        <div className="editorial-reveal pos-bars-section bg-[#0C0C0F] p-6 sm:p-8 lg:col-span-5">
          <div className="font-mono text-[10px] tracking-[0.18em] text-zinc-400 uppercase">
            SECTION 3.1 // INDOOR POSITIONING
          </div>
          <h3 className="mt-1 font-display text-3xl font-extrabold text-zinc-100 uppercase">
            Why Static QR Beats GPS Indoors
          </h3>

          <div className="mt-6 space-y-4">
            {INDOOR_POSITIONING.map((item) => (
              <div key={item.id} className="border-b border-zinc-800/80 pb-3 last:border-b-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={cn(
                      'font-mono text-xs font-bold',
                      item.recommended ? 'text-emerald-400' : 'text-zinc-200',
                    )}
                  >
                    {item.method}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-400">{item.accuracy}</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full bg-zinc-900">
                  <div
                    className={cn(
                      'pos-bar-animated h-full',
                      item.recommended ? 'bg-emerald-400' : 'bg-zinc-600',
                    )}
                    style={{ width: `${item.precisionScore}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 border-l-2 border-zinc-700 pl-3 font-mono text-[10px] leading-relaxed text-zinc-400">
            {WORLD_BANK_BENCHMARK.fccRule}
          </p>
        </div>
      </div>

      {/* Competitor Matrix */}
      <div className="editorial-reveal mx-auto max-w-[1440px] border-x border-b border-zinc-800 bg-[#0A0A0D] p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase">
              SECTION 2 // COMPETITIVE MATRIX
            </div>
            <h3 className="mt-1 font-display text-3xl font-extrabold text-zinc-100 uppercase">
              App-Only Tools Exclude Visitors & Lose Floors
            </h3>
          </div>
          <span className="font-mono text-[10px] text-zinc-500">
            Rave Guardian · SafeZone · 112 India · Android ELS vs. RESONANCE
          </span>
        </div>

        <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-amber-400 md:hidden">
          <span>← Swipe table horizontally →</span>
          <span>6 columns</span>
        </div>
        <div className="overflow-x-auto pb-1">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-y border-zinc-800 font-mono text-[10px] tracking-[0.14em] text-zinc-500 uppercase">
                <th className="py-3 pr-4">System</th>
                <th className="px-3 py-3 text-center">No-App QR</th>
                <th className="px-3 py-3 text-center">Floor Anchor</th>
                <th className="px-3 py-3 text-center">SMS/IVR</th>
                <th className="px-3 py-3 text-center">Desk Roster</th>
                <th className="px-3 py-3 text-center">Auto-Escalate</th>
                <th className="py-3 pl-4">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {COMPETITOR_MATRIX.map((row) => (
                <tr
                  key={row.id}
                  className={cn(
                    row.isResonance ? 'bg-red-500/10' : 'hover:bg-zinc-900/50',
                  )}
                >
                  <td
                    className={cn(
                      'py-3.5 pr-4 font-display text-lg font-bold tracking-wide uppercase',
                      row.isResonance ? 'text-red-400' : 'text-zinc-200',
                    )}
                  >
                    {row.solution}
                  </td>
                  <td className="px-3 py-3.5"><StatusMark status={row.zeroAppVisitor} /></td>
                  <td className="px-3 py-3.5"><StatusMark status={row.floorAnchor} /></td>
                  <td className="px-3 py-3.5"><StatusMark status={row.smsIvrFallback} /></td>
                  <td className="px-3 py-3.5"><StatusMark status={row.campusDeskRoster} /></td>
                  <td className="px-3 py-3.5"><StatusMark status={row.autoEscalation} /></td>
                  <td className="max-w-[260px] py-3.5 pl-4 text-xs text-zinc-400">{row.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sticky-Scroll Asymmetric Showcase: DPDP Act 2023 Privacy Shield */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 border-x border-b border-zinc-800 bg-[#0A0A0D] lg:grid-cols-12">
        <div className="border-b border-zinc-800 bg-gradient-to-br from-emerald-950/35 via-[#0B120F] to-[#0A0A0D] p-6 sm:p-10 lg:col-span-5 lg:border-r lg:border-b-0">
          <div className="lg:sticky lg:top-24">
            <div className="mb-3 inline-flex items-center gap-2 border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.16em] text-emerald-300 uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              DPDP ACT 2023 // PRIVACY SHIELD
            </div>
            <h3 className="font-display text-4xl font-extrabold leading-[0.9] text-zinc-100 uppercase sm:text-5xl">
              Location Shared <span className="text-emerald-400">Only</span> During Active SOS.
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              Engineered privacy-by-design to respect student autonomy. Zero background tracking,
              role-locked security access, and post-incident anonymisation aligned with Indian law.
            </p>
            <div className="mt-6 border-t border-emerald-500/20 pt-4 font-mono text-[10px] tracking-[0.14em] text-emerald-400/90 uppercase">
              SECTION 7(f) · MEDICAL EMERGENCY USE
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-6 sm:p-8 lg:col-span-7">
          {PRIVACY_PILLARS.map((p, idx) => {
            const tags = ['LEGAL BASIS', 'CONSENT SCOPE', 'DATA LIFECYCLE', 'COMPLIANCE']
            return (
              <div
                key={p.title}
                className="sticky-card-reveal group relative overflow-hidden border border-zinc-800 border-l-2 border-l-emerald-500/70 bg-[#0E1012] p-6 transition-colors hover:border-emerald-500/55"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2 -bottom-4 font-display text-7xl font-extrabold leading-none text-emerald-500/[0.06] select-none"
                >
                  0{idx + 1}
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-emerald-400 uppercase">
                    {p.title}
                  </span>
                  <span className="border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-emerald-300 uppercase">
                    {tags[idx]}
                  </span>
                </div>
                <p className="relative z-10 mt-3 text-sm leading-relaxed text-zinc-200">{p.body}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Sticky-Scroll Asymmetric Showcase: 8 Documented Indian Campus Failures */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 border-x border-b border-zinc-800 bg-[#09090B] lg:grid-cols-12">
        <div className="border-b border-zinc-800 bg-[#0D0D10] p-6 sm:p-10 lg:col-span-4 lg:border-r lg:border-b-0">
          <div className="lg:sticky lg:top-24">
            <div className="mb-3 inline-flex items-center gap-2 border border-red-500/40 bg-red-500/10 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.16em] text-red-400 uppercase">
              <AlertTriangle className="h-3.5 w-3.5" />
              SECTION 1.1 // FIELD EVIDENCE
            </div>
            <h3 className="font-display text-4xl font-extrabold leading-[0.9] text-zinc-100 uppercase sm:text-5xl">
              8 Campus Failures. One Pattern.
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              Published news reports from 2024–2026 show the same recurring breakdown: unreachable
              contacts, missing equipment, gate friction, and slow manual dispatch.
            </p>
            <div className="mt-6 flex items-baseline gap-2 border-t border-zinc-800 pt-4">
              <span className="font-display text-5xl font-extrabold text-red-500 tabular-nums">
                08
              </span>
              <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400 uppercase">
                Documented Institutions · 2024–2026
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 sm:p-8 lg:col-span-8">
          {CAMPUS_INCIDENTS.map((inc, idx) => {
            const isSevere =
              inc.delayTag.includes('45') ||
              inc.delayTag.includes('30') ||
              inc.delayTag.toLowerCase().includes('no ambulance')
            return (
              <article
                key={inc.id}
                data-cursor="EVIDENCE"
                className={cn(
                  'sticky-card-reveal relative flex flex-col justify-between overflow-hidden border border-zinc-800 bg-[#0D0D10] p-5 transition-colors hover:border-red-500/50',
                  isSevere ? 'border-t-2 border-t-red-500' : 'border-t-2 border-t-amber-500/80',
                )}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 right-2 font-display text-6xl font-extrabold leading-none text-zinc-100/[0.045] select-none"
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-zinc-400">
                      CASE {String(idx + 1).padStart(2, '0')} · {inc.date}
                    </span>
                    <span
                      className={cn(
                        'border px-2 py-0.5 font-mono text-[9px] font-bold uppercase',
                        isSevere
                          ? 'border-red-500/50 bg-red-500/15 text-red-300'
                          : 'border-amber-500/45 bg-amber-500/10 text-amber-300',
                      )}
                    >
                      {inc.delayTag}
                    </span>
                  </div>
                  <h4 className="mt-3 font-display text-2xl font-extrabold tracking-wide text-zinc-100 uppercase">
                    {inc.institution}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                    {inc.reportedFailure}
                  </p>
                </div>
                <div className="relative z-10 mt-4 border-t border-zinc-800/80 pt-2.5 font-mono text-[9.5px] text-zinc-400">
                  {inc.source}
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {/* Pilot KPI Targets — balanced 5-card grid (no orphan on mobile/tablet) */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-y divide-zinc-800 border-x border-zinc-800 lg:grid-cols-5 lg:divide-y-0">
        {PILOT_KPIS.map((kpi, idx) => (
          <div
            key={kpi.id}
            className={cn(
              'bg-[#0C0C0F] p-5',
              idx === PILOT_KPIS.length - 1 && 'col-span-2 lg:col-span-1',
            )}
          >
            <div className="font-display text-3xl font-extrabold text-zinc-100">{kpi.target}</div>
            <div className="mt-1 font-mono text-[10px] font-bold text-red-400 uppercase">
              {kpi.label}
            </div>
            <p className="mt-1 text-[11px] text-zinc-400">{kpi.rationale}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
