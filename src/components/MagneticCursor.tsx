import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

export function MagneticCursor() {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === 'undefined') return false
    const fine = window.matchMedia('(pointer: fine) and (hover: hover)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    return fine && !coarse
  })
  const [visible, setVisible] = useState(false)
  const [label, setLabel] = useState<string | null>(null)
  const [isPointer, setIsPointer] = useState(false)
  const visibleRef = useRef(false)

  const rawX = useMotionValue(-120)
  const rawY = useMotionValue(-120)

  const ringX = useSpring(rawX, { stiffness: 460, damping: 32, mass: 0.35 })
  const ringY = useSpring(rawY, { stiffness: 460, damping: 32, mass: 0.35 })

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mqFine = window.matchMedia('(pointer: fine) and (hover: hover)')
    const mqCoarse = window.matchMedia('(pointer: coarse)')
    const sync = () => {
      const ok = mqFine.matches && !mqCoarse.matches
      setEnabled(ok)
      document.documentElement.classList.toggle('has-custom-cursor', ok)
    }
    sync()
    mqFine.addEventListener('change', sync)
    mqCoarse.addEventListener('change', sync)
    return () => {
      mqFine.removeEventListener('change', sync)
      mqCoarse.removeEventListener('change', sync)
      document.documentElement.classList.remove('has-custom-cursor')
    }
  }, [])

  useEffect(() => {
    if (!enabled) return

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      rawX.set(e.clientX)
      rawY.set(e.clientY)
      if (!visibleRef.current) {
        visibleRef.current = true
        setVisible(true)
      }
    }

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return
      const labeled = target.closest('[data-cursor]') as HTMLElement | null
      if (labeled) {
        setLabel(labeled.getAttribute('data-cursor'))
        setIsPointer(true)
        return
      }
      const interactive = target.closest('button, a, [role="button"], input')
      setLabel(null)
      setIsPointer(Boolean(interactive))
    }

    const clearHover = () => {
      setLabel(null)
      setIsPointer(false)
    }

    const onLeave = () => {
      visibleRef.current = false
      setVisible(false)
      clearHover()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('mouseover', onOver, { passive: true })
    window.addEventListener('scroll', clearHover, { passive: true })
    window.addEventListener('pointerdown', clearHover, { passive: true })
    window.addEventListener('blur', onLeave)
    document.addEventListener('mouseleave', onLeave)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('mouseover', onOver)
      window.removeEventListener('scroll', clearHover)
      window.removeEventListener('pointerdown', clearHover)
      window.removeEventListener('blur', onLeave)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled, rawX, rawY])

  if (!enabled) return null

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[110]"
      aria-hidden="true"
    >
      {/* Precision Crosshair Center Dot */}
      <motion.div
        style={{
          x: rawX,
          y: rawY,
          translateX: '-50%',
          translateY: '-50%',
          opacity: visible ? 1 : 0,
        }}
        className="absolute flex h-3 w-3 items-center justify-center"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)]" />
      </motion.div>

      {/* Trailing Spring Ring */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
          opacity: visible && !label ? 1 : 0,
        }}
        animate={{
          scale: isPointer ? 1.45 : 1,
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        className="absolute h-7 w-7 rounded-full border border-zinc-400/65"
      />

      {/* Offset Pill Label — never covers button text */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-165%',
          opacity: visible && label ? 1 : 0,
        }}
        animate={{
          scale: label ? 1 : 0.85,
        }}
        transition={{ type: 'spring', stiffness: 480, damping: 30 }}
        className="absolute whitespace-nowrap rounded-full border border-red-400/80 bg-red-500/95 px-2.5 py-1 font-mono text-[9px] font-bold tracking-[0.14em] text-zinc-950 uppercase shadow-[0_6px_22px_rgba(239,68,68,0.45)]"
      >
        {label}
      </motion.div>
    </div>
  )
}
