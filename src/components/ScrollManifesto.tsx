import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { cn } from '../utils/cn'

gsap.registerPlugin(ScrollTrigger)

interface ManifestoWord {
  text: string
  accent?: boolean
}

const WORDS: ManifestoWord[] = [
  { text: 'Help' },
  { text: 'may' },
  { text: 'be' },
  { text: 'just' },
  { text: 'one', accent: true },
  { text: 'floor', accent: true },
  { text: 'away.' },
  { text: 'But' },
  { text: 'it' },
  { text: 'cannot' },
  { text: 'come' },
  { text: 'if' },
  { text: 'it' },
  { text: 'does' },
  { text: 'not' },
  { text: 'know', accent: true },
  { text: 'where', accent: true },
  { text: 'you', accent: true },
  { text: 'are.', accent: true },
]

export function ScrollManifesto() {
  const sectionRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll('.manifesto-word')
      gsap.fromTo(
        words,
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.12,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 76%',
            end: 'bottom 48%',
            scrub: 0.65,
          },
        },
      )
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative border-b border-zinc-800 bg-[#09090B] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 font-mono text-[10px] tracking-[0.22em] text-red-500 uppercase">
          MANIFESTO // THE PROBLEM WE SOLVE
        </div>

        <p className="max-w-5xl font-display text-[clamp(2.8rem,7.2vw,6.4rem)] font-extrabold leading-[0.94] tracking-[-0.02em] uppercase">
          {WORDS.map((word, idx) => (
            <span
              key={`${word.text}-${idx}`}
              className={cn(
                'manifesto-word mr-[0.22em] inline-block',
                word.accent ? 'text-red-500' : 'text-zinc-100',
              )}
            >
              {word.text}
            </span>
          ))}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-zinc-800 pt-5 font-mono text-[10px] tracking-[0.16em] text-zinc-500 uppercase">
          <span>NO REPORT</span>
          <span className="text-red-500">→</span>
          <span>NO LOCATION</span>
          <span className="text-red-500">→</span>
          <span>NO ONE ON THE WAY</span>
          <span className="ml-auto text-zinc-300">RESONANCE // DSATM</span>
        </div>
      </div>
    </section>
  )
}
