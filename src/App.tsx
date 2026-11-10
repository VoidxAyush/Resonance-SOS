import { useCallback, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { Preloader } from './components/Preloader'
import { MagneticCursor } from './components/MagneticCursor'
import { MissionHeader } from './components/MissionHeader'
import { VelocityMarquee } from './components/VelocityMarquee'
import { EmergencySimulator } from './components/EmergencySimulator'
import { ScrollManifesto } from './components/ScrollManifesto'
import { ResearchBentoGrid } from './components/ResearchBentoGrid'
import { SystemArchitecture } from './components/SystemArchitecture'
import { soundEngine } from './utils/soundEngine'

gsap.registerPlugin(ScrollTrigger)

export function App() {
  const lenisRef = useRef<Lenis | null>(null)
  const scrollVelocityRef = useRef(0)
  const [preloaderDone, setPreloaderDone] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(false)

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev
      soundEngine.setEnabled(next)
      return next
    })
  }, [])

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true)
    ScrollTrigger.refresh()
  }, [])

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.2,
    })
    lenisRef.current = lenis

    const onScroll = (instance: { velocity: number }) => {
      scrollVelocityRef.current = instance.velocity
      ScrollTrigger.update()
    }
    lenis.on('scroll', onScroll)

    const rafCallback = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(rafCallback)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(rafCallback)
      lenis.off('scroll', onScroll)
      lenis.destroy()
      lenisRef.current = null
      soundEngine.stopHoldSonar()
    }
  }, [])

  const handleNavigate = useCallback((sectionId: string) => {
    if (sectionId === 'top') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1 })
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      return
    }

    const target = document.getElementById(sectionId)
    if (!target) return

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -56, duration: 1.05 })
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-svh overflow-x-clip bg-[#09090B] text-zinc-100">
        <Preloader onComplete={handlePreloaderComplete} />
        <MagneticCursor />
        <MissionHeader
          onNavigate={handleNavigate}
          preloaderDone={preloaderDone}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
        <VelocityMarquee scrollVelocityRef={scrollVelocityRef} angle="left" variant="crimson" direction={1} />
        <main>
          <EmergencySimulator soundEnabled={soundEnabled} onToggleSound={handleToggleSound} />
          <ScrollManifesto />
          <ResearchBentoGrid />
          <VelocityMarquee
            scrollVelocityRef={scrollVelocityRef}
            angle="right"
            variant="obsidian"
            direction={-1}
          />
          <SystemArchitecture />
        </main>
      </div>
    </MotionConfig>
  )
}

export default App
