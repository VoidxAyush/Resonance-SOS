import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

interface PreloaderProps {
  onComplete: () => void
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [count, setCount] = useState(0)
  const [done, setDone] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const topCurtainRef = useRef<HTMLDivElement | null>(null)
  const bottomCurtainRef = useRef<HTMLDivElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const progressBarRef = useRef<HTMLDivElement | null>(null)
  const completedRef = useRef(false)

  useEffect(() => {
    if (done) {
      if (!completedRef.current) {
        completedRef.current = true
        onComplete()
      }
      return
    }

    const counter = { val: 0 }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setDone(true)
        },
      })

      // 000 -> 100 rapid telemetry boot (0.95s)
      tl.to(counter, {
        val: 100,
        duration: 0.92,
        ease: 'power3.inOut',
        onUpdate: () => {
          setCount(Math.round(counter.val))
        },
      })
      tl.to(
        progressBarRef.current,
        {
          scaleX: 1,
          duration: 0.92,
          ease: 'power3.inOut',
        },
        0,
      )
      // Fade boot text & release hero entrance right as curtain splits
      tl.to(contentRef.current, {
        opacity: 0,
        scale: 0.96,
        duration: 0.16,
        ease: 'power2.in',
      })
      tl.add(() => {
        if (!completedRef.current) {
          completedRef.current = true
          onComplete()
        }
      })
      // Sharp split-curtain reveal (0.48s) -> total <= 1.56s
      tl.to(
        topCurtainRef.current,
        {
          yPercent: -100,
          duration: 0.48,
          ease: 'expo.inOut',
        },
        '<',
      )
      tl.to(
        bottomCurtainRef.current,
        {
          yPercent: 100,
          duration: 0.48,
          ease: 'expo.inOut',
        },
        '<',
      )
    }, wrapperRef)

    return () => ctx.revert()
  }, [done, onComplete])

  if (done) return null

  return (
    <div
      ref={wrapperRef}
      className="pointer-events-auto fixed inset-0 z-[120] flex items-center justify-center overflow-hidden"
      aria-live="polite"
      aria-label="Initializing RESONANCE"
    >
      {/* Top Split Curtain */}
      <div
        ref={topCurtainRef}
        className="absolute inset-x-0 top-0 h-1/2 border-b border-zinc-800 bg-[#09090B]"
      />
      {/* Bottom Split Curtain */}
      <div
        ref={bottomCurtainRef}
        className="absolute inset-x-0 bottom-0 h-1/2 border-t border-zinc-800 bg-[#09090B]"
      />

      {/* Boot Telemetry Overlay */}
      <div
        ref={contentRef}
        className="relative z-10 flex w-full max-w-lg flex-col items-center px-6 text-center"
      >
        <div className="mb-3 flex items-center gap-2 font-mono text-[10px] tracking-[0.24em] text-red-500 uppercase">
          <span className="h-1.5 w-1.5 animate-ping bg-red-500" />
          RESONANCE // INITIALIZING DSATM 16-ZONE MESH
        </div>

        <div className="font-display text-[clamp(4.8rem,18vw,9.5rem)] font-extrabold leading-none tracking-tight text-zinc-100 tabular-nums">
          {String(count).padStart(3, '0')}
        </div>

        <div className="mt-5 h-[2px] w-full max-w-xs overflow-hidden bg-zinc-800">
          <div
            ref={progressBarRef}
            className="h-full origin-left bg-red-500"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        <div className="mt-3 flex w-full max-w-xs justify-between font-mono text-[9px] tracking-[0.16em] text-zinc-500 uppercase">
          <span>12.8256° N</span>
          <span>DPDP s.7(f) READY</span>
          <span>77.5150° E</span>
        </div>
      </div>
    </div>
  )
}
