import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PhoneForwarded } from 'lucide-react'
import {
  PROJECT_META,
  RECIPIENT_TIERS,
  REPORT_DISCLAIMER,
  SYSTEM_FLOW_STEPS,
} from '../data/researchData'
import { cn } from '../utils/cn'

gsap.registerPlugin(ScrollTrigger)

export function SystemArchitecture() {
  const sectionRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      gsap.from('.arch-step', {
        y: 22,
        opacity: 0,
        duration: 0.78,
        stagger: 0.045,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 84%',
          once: true,
        },
      })
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <>
      <section id="architecture" ref={sectionRef} className="scroll-mt-14 bg-[#09090B]">
        <div className="border-b border-zinc-800 bg-[#0D0D10]">
          <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
            <div className="font-mono text-[10px] tracking-[0.2em] text-red-500 uppercase">
              03 // SYSTEM ARCHITECTURE
            </div>
            <h2 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-zinc-100 uppercase sm:text-6xl">
              One Tap. The Right People Know.
            </h2>
          </div>
        </div>

        {/* 4-Step Hairline Pipeline */}
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-zinc-800 border-x border-b border-zinc-800 md:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {SYSTEM_FLOW_STEPS.map((item) => (
            <div key={item.step} className="arch-step bg-[#0A0A0D] p-7">
              <div className="font-mono text-[10px] font-bold tracking-[0.18em] text-red-500">
                STEP {item.step}
              </div>
              <h3 className="mt-2 font-display text-3xl font-extrabold tracking-wide text-zinc-100 uppercase">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-zinc-300">{item.description}</p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-500">{item.detail}</p>
            </div>
          ))}
        </div>

        {/* 3-Tier Recipient Columns */}
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-zinc-800 border-x border-b border-zinc-800 md:grid-cols-3 md:divide-x md:divide-y-0">
          {RECIPIENT_TIERS.map((tier) => (
            <div
              key={tier.index}
              className={cn(
                'arch-step relative bg-[#0C0C0F] p-7',
                tier.highlight && 'before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-red-500',
              )}
            >
              <div className="font-mono text-xs font-bold tracking-[0.16em] text-red-500">
                {tier.index}
              </div>
              <h3 className="mt-2 font-display text-3xl font-extrabold tracking-wide text-zinc-100 uppercase">
                {tier.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {tier.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-zinc-400">
                    <span className="mt-2 h-1 w-2 shrink-0 bg-red-500" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Full-Width Escalation Safety Net */}
        <div className="arch-step mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 border-x border-b border-zinc-800 border-l-4 border-l-red-500 bg-red-950/20 px-6 py-7 sm:flex-row sm:items-center sm:px-8">
          <div>
            <div className="font-display text-2xl font-extrabold tracking-wide text-zinc-100 uppercase sm:text-3xl">
              No One Accepts In Time?
            </div>
            <p className="mt-1 text-sm text-zinc-300">
              The system phones the next on-duty responder and the security head automatically.
            </p>
          </div>
          <div className="inline-flex shrink-0 items-center gap-2 border border-red-500/50 bg-red-500/15 px-4 py-2 font-mono text-[11px] font-bold tracking-[0.14em] text-red-300 uppercase">
            <PhoneForwarded className="h-4 w-4" />
            AUTO-IVR FAILOVER
          </div>
        </div>
      </section>

      <footer className="bg-[#09090B] py-12">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="font-display text-3xl font-extrabold tracking-wide text-zinc-100 uppercase">
                NO ONE SHOULD <span className="text-red-500">WAIT ALONE.</span>
              </div>
              <p className="mt-1 text-sm text-zinc-400">{PROJECT_META.tagline}</p>
            </div>
            <div className="font-mono text-[11px] tracking-wider text-zinc-400">
              {PROJECT_META.team.join(' · ')}
            </div>
          </div>
          <p className="mt-6 border-t border-zinc-800 pt-5 text-[11px] leading-relaxed text-zinc-500">
            {REPORT_DISCLAIMER}
          </p>
        </div>
      </footer>
    </>
  )
}
