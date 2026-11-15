import { useEffect, useRef } from 'react'
import { useVantaNet } from '../hooks/useVantaNet'

export function VantaHeroBackground() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const parallaxRef = useRef<HTMLDivElement | null>(null)
  useVantaNet(containerRef)

  useEffect(() => {
    const el = parallaxRef.current
    if (!el) return

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const nx = (e.clientX / window.innerWidth - 0.5) * -14
      const ny = (e.clientY / window.innerHeight - 0.5) * -10
      el.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0) scale(1.04)`
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Vanta WebGL Net / Three.js Fallback with enhanced visibility */}
      <div
        ref={parallaxRef}
        className="h-full w-full transition-transform duration-300 ease-out will-change-transform"
        style={{ transform: 'scale(1.04)' }}
      >
        <div ref={containerRef} className="h-full w-full opacity-85" />
      </div>

      {/* Crisp Architectural Micro-Grid */}
      <div
        className="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(63,63,70,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(63,63,70,0.45) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Focused Radial Crimson Glow behind the Right Telemetry Card */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_48%_56%_at_76%_46%,rgba(239,68,68,0.22),rgba(239,68,68,0.06)_48%,transparent_76%)]" />

      {/* Secondary Ambient Obsidian Vignette keeping Left Typography crisp */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_75%_at_30%_30%,rgba(9,9,11,0.18),rgba(9,9,11,0.62)_62%,#09090B_100%)]" />

      {/* Soft Top & Bottom Edge Fades */}
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#09090B]/95 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#09090B] via-[#09090B]/75 to-transparent" />

      {/* Fine Film-Grain Noise Overlay */}
      <div className="film-grain absolute inset-0 opacity-[0.055] mix-blend-screen" />
    </div>
  )
}
