import { useEffect, useRef, type MutableRefObject } from 'react'
import { cn } from '../utils/cn'

interface VelocityMarqueeProps {
  scrollVelocityRef: MutableRefObject<number>
  text?: string
  direction?: 1 | -1
  angle?: 'left' | 'right'
  variant?: 'crimson' | 'obsidian'
}

const DEFAULT_SEGMENTS = [
  'ZERO-APP QR DISPATCH',
  '15S AUTO-ESCALATION',
  'INDOOR FLOOR TELEMETRY',
  'GOLDEN MINUTE PROTOCOL',
]

export function VelocityMarquee({
  scrollVelocityRef,
  text,
  direction = 1,
  angle = 'left',
  variant = 'crimson',
}: VelocityMarqueeProps) {
  const trackRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    let offset = 0
    let rafId = 0
    let smoothVelocity = 0
    let smoothDir = direction

    const animate = () => {
      const targetVel = scrollVelocityRef.current || 0
      smoothVelocity += (targetVel - smoothVelocity) * 0.08

      // Smoothly bias direction without jarring sign flip at -0.5
      const desiredDir = smoothVelocity < -2 ? -direction : direction
      smoothDir += (desiredDir - smoothDir) * 0.08

      const speed = 0.042 + Math.min(Math.abs(smoothVelocity) * 0.0085, 0.32)
      offset -= speed * smoothDir

      if (offset <= -50) offset += 50
      if (offset > 0) offset -= 50

      track.style.transform = `translate3d(${offset}%, 0, 0)`
      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(rafId)
  }, [direction, scrollVelocityRef])

  const segments = text
    ? text
        .split('//')
        .map((s) => s.trim())
        .filter(Boolean)
    : DEFAULT_SEGMENTS

  const repeated = Array.from({ length: 4 }, () => segments).flat()

  return (
    <div className="relative z-20 w-full overflow-x-clip py-4">
      <div
        className={cn(
          '-ml-[3%] w-[106%] overflow-hidden border-y py-3.5 shadow-2xl',
          angle === 'left' ? '-rotate-1' : 'rotate-1',
          variant === 'crimson'
            ? 'border-red-400/50 bg-red-500 text-zinc-950'
            : 'border-zinc-700 bg-zinc-100 text-zinc-950',
        )}
      >
        <div ref={trackRef} className="flex w-max will-change-transform">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="flex shrink-0 items-center"
              aria-hidden={copy === 1 ? true : undefined}
            >
              {repeated.map((seg, i) => (
                <span
                  key={`${copy}-${i}`}
                  className="inline-flex shrink-0 items-center whitespace-nowrap font-display text-2xl font-extrabold tracking-[0.06em] uppercase sm:text-3xl"
                >
                  <span>{seg}</span>
                  <span className="mx-5 font-mono text-base font-bold opacity-60">//</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
