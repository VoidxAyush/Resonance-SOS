import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

interface AnimatedCounterProps {
  value: number
  prefix?: string
  suffix?: string
  decimals?: number
  className?: string
  duration?: number
}

export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
  duration = 1.4,
}: AnimatedCounterProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    const el = spanRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      const counter = { current: 0 }
      gsap.to(counter, {
        current: value,
        duration,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
        onUpdate: () => {
          el.textContent = `${prefix}${counter.current.toFixed(decimals)}${suffix}`
        },
      })
    }, el)

    return () => ctx.revert()
  }, [value, prefix, suffix, decimals, duration])

  return (
    <span ref={spanRef} className={className}>
      {prefix}0{suffix}
    </span>
  )
}
