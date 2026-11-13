import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Navigation,
  PhoneCall,
  QrCode,
  RotateCcw,
  ShieldAlert,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { DSATM_KEY_MAP_BUILDINGS, type DsatmBuilding } from '../data/researchData'
import { DsatmKeyMap } from './DsatmKeyMap'
import { soundEngine } from '../utils/soundEngine'
import { cn } from '../utils/cn'

type EntryMode = 'app' | 'qr'
type AlertState = 'idle' | 'alert_sent' | 'escalated' | 'responding'

interface AuditEntry {
  time: string
  label: string
  tone: 'neutral' | 'alert' | 'warn' | 'safe'
}

const HOLD_DURATION_MS = 2000
const ESCALATION_SECONDS = 15

function formatClock(date = new Date()): string {
  return date.toLocaleTimeString('en-IN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function SimulatedQRMatrix() {
  const cells = [
    '11111010111',
    '10001001001',
    '10101010101',
    '10001010001',
    '11111011111',
    '00000010010',
    '10110101101',
    '01001010010',
    '11111010110',
    '10001001001',
    '11111011101',
  ]
  return (
    <div className="inline-grid grid-cols-11 gap-[2px] bg-zinc-100 p-2">
      {cells.flatMap((row, r) =>
        row.split('').map((bit, c) => (
          <span
            key={`${r}-${c}`}
            className={cn('h-2 w-2', bit === '1' ? 'bg-zinc-950' : 'bg-zinc-100')}
          />
        )),
      )}
    </div>
  )
}

interface EmergencySimulatorProps {
  soundEnabled: boolean
  onToggleSound: () => void
}

export function EmergencySimulator({ soundEnabled, onToggleSound }: EmergencySimulatorProps) {
  const [selectedBuilding, setSelectedBuilding] = useState<DsatmBuilding>(DSATM_KEY_MAP_BUILDINGS[0])
  const [dispatchOrigin, setDispatchOrigin] = useState<'medical' | 'gate'>('medical')
  const [mode, setMode] = useState<EntryMode>('app')
  const [weakData, setWeakData] = useState(false)
  const [alertState, setAlertState] = useState<AlertState>('idle')
  const [countdown, setCountdown] = useState(ESCALATION_SECONDS)
  const [holdProgress, setHoldProgress] = useState(0)
  const [isHolding, setIsHolding] = useState(false)
  const [holdCancelledMsg, setHoldCancelledMsg] = useState(false)
  const [callbackNumber, setCallbackNumber] = useState('+91 98450 •••42')
  const [alertTimestamp, setAlertTimestamp] = useState<string>('')
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([
    { time: 'SYSTEM', label: 'DSATM 16-zone key map loaded. Awaiting trigger.', tone: 'neutral' },
  ])

  const holdRafRef = useRef<number | null>(null)
  const holdStartRef = useRef<number>(0)

  const appendLog = useCallback((label: string, tone: AuditEntry['tone'] = 'neutral') => {
    setAuditLog((prev) => [{ time: formatClock(), label, tone }, ...prev].slice(0, 5))
  }, [])

  const handleSelectBuilding = useCallback(
    (building: DsatmBuilding) => {
      setSelectedBuilding(building)
      appendLog(`Target node locked → #${building.code} ${building.name}`, 'neutral')
    },
    [appendLog],
  )

  const triggerAlert = useCallback(
    (source: EntryMode) => {
      setAlertTimestamp(formatClock())
      setAlertState('alert_sent')
      setCountdown(ESCALATION_SECONDS)
      setHoldProgress(0)
      setIsHolding(false)
      setHoldCancelledMsg(false)
      soundEngine.stopHoldSonar()
      soundEngine.playAlertTriggered()
      appendLog(
        `${source === 'qr' ? 'QR' : 'SOS'} alert · #${selectedBuilding.code} ${selectedBuilding.shortName} (${weakData ? 'SMS+IVR' : 'PUSH'})`,
        'alert',
      )
    },
    [appendLog, selectedBuilding, weakData],
  )

  const resetSimulation = useCallback(() => {
    if (holdRafRef.current) cancelAnimationFrame(holdRafRef.current)
    soundEngine.stopHoldSonar()
    setIsHolding(false)
    setHoldProgress(0)
    setHoldCancelledMsg(false)
    setAlertState('idle')
    setCountdown(ESCALATION_SECONDS)
    setAlertTimestamp('')
    setAuditLog([
      { time: formatClock(), label: 'Console reset. All 16 campus zones armed.', tone: 'neutral' },
    ])
  }, [])

  const handleRespond = useCallback(() => {
    setAlertState('responding')
    soundEngine.playDispatchChime()
    appendLog(
      `Dispatched from ${dispatchOrigin === 'medical' ? '10A First Aid' : 'Main Gate'} → #${selectedBuilding.code} ${selectedBuilding.shortName}`,
      'safe',
    )
  }, [appendLog, dispatchOrigin, selectedBuilding])

  useEffect(() => {
    if (alertState !== 'alert_sent') return
    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer)
          setAlertState('escalated')
          soundEngine.playEscalationAlarm()
          appendLog('15s timeout · Auto-calling Security Head!', 'warn')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [alertState, appendLog])

  const startHold = useCallback(() => {
    if (alertState !== 'idle') return
    setHoldCancelledMsg(false)
    setIsHolding(true)
    soundEngine.startHoldSonar()
    holdStartRef.current = performance.now()

    const tick = (now: number) => {
      const elapsed = now - holdStartRef.current
      const pct = Math.min(elapsed / HOLD_DURATION_MS, 1)
      setHoldProgress(pct)
      soundEngine.updateHoldSonar(pct)
      if (pct >= 1) {
        triggerAlert('app')
        return
      }
      holdRafRef.current = requestAnimationFrame(tick)
    }
    holdRafRef.current = requestAnimationFrame(tick)
  }, [alertState, triggerAlert])

  const endHold = useCallback(() => {
    if (holdRafRef.current) {
      cancelAnimationFrame(holdRafRef.current)
      holdRafRef.current = null
    }
    soundEngine.stopHoldSonar()
    if (isHolding && holdProgress < 1 && alertState === 'idle') {
      setHoldCancelledMsg(true)
      window.setTimeout(() => setHoldCancelledMsg(false), 1800)
    }
    setIsHolding(false)
    setHoldProgress(0)
  }, [isHolding, holdProgress, alertState])

  useEffect(() => {
    return () => {
      if (holdRafRef.current) cancelAnimationFrame(holdRafRef.current)
      soundEngine.stopHoldSonar()
    }
  }, [])

  const isResponding = alertState === 'responding'
  const activeEta =
    dispatchOrigin === 'medical' ? selectedBuilding.etaFromMedical : selectedBuilding.etaFromGate
  const originLabel = dispatchOrigin === 'medical' ? '10A First Aid' : 'Main Gate'
  const ringRadius = 56
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringOffset = ringCircumference * (1 - holdProgress)

  return (
    <section
      id="simulator"
      className="relative scroll-mt-14 border-b border-zinc-800 bg-[#09090B]"
    >
      {/* Full-width Command Console Masthead */}
      <div className="border-b border-zinc-800 bg-[#0D0D10]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-6 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div>
            <div className="font-mono text-[10px] tracking-[0.2em] text-red-500 uppercase">
              01 // LIVE OPERATIONS CONSOLE
            </div>
            <h2 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-zinc-100 uppercase sm:text-5xl">
              DSATM Tactical Dispatch Simulator
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              className={cn(
                'inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase',
                alertState === 'idle' && 'border-zinc-700 bg-zinc-900 text-zinc-300',
                alertState === 'alert_sent' && 'border-red-500 bg-red-500/15 text-red-300',
                alertState === 'escalated' && 'border-amber-400 bg-amber-500/15 text-amber-300',
                alertState === 'responding' &&
                  'border-emerald-500 bg-emerald-500/15 text-emerald-300',
              )}
            >
              <span
                className={cn(
                  'h-1.5 w-1.5',
                  alertState === 'idle' && 'bg-zinc-400',
                  alertState === 'alert_sent' && 'animate-ping bg-red-500',
                  alertState === 'escalated' && 'animate-ping bg-amber-400',
                  alertState === 'responding' && 'bg-emerald-400',
                )}
              />
              {alertState === 'idle' && `ARMED · #${selectedBuilding.code} ${selectedBuilding.shortName}`}
              {alertState === 'alert_sent' && `ALERT · #${selectedBuilding.code} ${selectedBuilding.shortName}`}
              {alertState === 'escalated' && 'CALLING SECURITY HEAD'}
              {alertState === 'responding' && 'UNIT EN ROUTE'}
            </div>

            <button
              type="button"
              onClick={resetSimulation}
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-zinc-700 bg-zinc-950 px-3.5 py-2 font-mono text-[10px] tracking-[0.14em] text-zinc-200 uppercase transition-colors hover:border-zinc-400 hover:text-white sm:min-h-[36px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Seamless Hairline-Divided Asymmetric 3-Column Workbench */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-zinc-800 border-x border-zinc-800 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* LEFT RAIL: Student / Visitor Trigger */}
        <div className="flex flex-col bg-[#0C0C0F] p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-2.5">
            <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400 uppercase">
              A // REPORTER DEVICE
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1 font-mono text-[9px]',
                weakData ? 'text-amber-400' : 'text-emerald-400',
              )}
            >
              {weakData ? <WifiOff className="h-3 w-3" /> : <Wifi className="h-3 w-3" />}
              {weakData ? 'EDGE' : '5G'}
            </span>
          </div>

          {/* Framer Motion layoutId Mode Switch */}
          <div className="relative mb-5 grid grid-cols-2 border border-zinc-800 bg-zinc-950 p-0.5">
            {(
              [
                { id: 'app', label: 'APP SOS' },
                { id: 'qr', label: 'QR SCAN' },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={cn(
                    'relative z-10 min-h-[44px] py-2 font-mono text-[10px] font-bold tracking-[0.14em] transition-colors sm:min-h-[38px]',
                    active ? 'text-zinc-950' : 'text-zinc-400 hover:text-zinc-100',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="console-mode-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 -z-10 bg-zinc-100"
                    />
                  )}
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* Active Screen Body */}
          <div className="flex flex-1 flex-col items-center justify-center border border-zinc-800/80 bg-[#09090B] p-5">
            <AnimatePresence mode="wait">
              {alertState === 'idle' ? (
                mode === 'app' ? (
                  <motion.div
                    key="app-trigger"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col items-center text-center"
                  >
                    <div className="relative flex h-36 w-36 items-center justify-center">
                      <svg className="absolute inset-0 h-36 w-36 -rotate-90" viewBox="0 0 132 132">
                        <circle
                          cx="66"
                          cy="66"
                          r={ringRadius}
                          fill="none"
                          stroke="rgba(63,63,70,0.45)"
                          strokeWidth="5"
                        />
                        <circle
                          cx="66"
                          cy="66"
                          r={ringRadius}
                          fill="none"
                          stroke="#EF4444"
                          strokeWidth="5"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={ringOffset}
                        />
                      </svg>

                      <button
                        type="button"
                        onPointerDown={startHold}
                        onPointerUp={endHold}
                        onPointerLeave={endHold}
                        onPointerCancel={endHold}
                        onKeyDown={(e) => {
                          if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                            e.preventDefault()
                            startHold()
                          }
                        }}
                        onKeyUp={(e) => {
                          if (e.key === ' ' || e.key === 'Enter') {
                            e.preventDefault()
                            endHold()
                          }
                        }}
                        aria-label="Press and hold for 2 seconds to trigger SOS"
                        data-cursor="HOLD SOS"
                        onMouseEnter={() => soundEngine.playHoverTick()}
                        className={cn(
                          'relative flex h-24 w-24 select-none flex-col items-center justify-center rounded-full bg-red-500 text-zinc-950 shadow-[0_0_36px_-4px_rgba(239,68,68,0.65)] transition-transform active:scale-95',
                          isHolding && 'scale-95 bg-red-400',
                        )}
                      >
                        <span className="font-display text-3xl font-extrabold leading-none tracking-wide">
                          SOS
                        </span>
                        <span className="mt-0.5 font-mono text-[9px] font-bold">
                          {isHolding ? `${Math.round(holdProgress * 100)}%` : 'HOLD 2S'}
                        </span>
                      </button>
                    </div>

                    <p className="mt-3 font-mono text-[10px] tracking-wider text-zinc-300 uppercase">
                      {isHolding
                        ? 'HOLD TO DISPATCH...'
                        : holdCancelledMsg
                          ? 'RELEASE IGNORED'
                          : 'PRESS & HOLD SOS'}
                    </p>
                    <p className="mt-1 font-mono text-[9px] text-zinc-500">
                      #{selectedBuilding.code} · {selectedBuilding.name}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="qr-trigger"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="flex w-full flex-col items-center text-center"
                  >
                    <SimulatedQRMatrix />
                    <div className="mt-3 w-full border border-red-500/40 bg-red-500/10 px-2 py-1.5 font-mono text-[9px] font-bold tracking-wider text-red-300 uppercase">
                      <QrCode className="mr-1 inline h-3 w-3" />
                      {selectedBuilding.nodeLabel}
                    </div>
                    <input
                      type="text"
                      value={callbackNumber}
                      onChange={(e) => setCallbackNumber(e.target.value)}
                      aria-label="Optional callback number"
                      className="mt-2.5 min-h-[44px] w-full border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-[11px] text-zinc-200 focus:border-red-500 focus:outline-none sm:min-h-[38px]"
                    />
                    <button
                      type="button"
                      onClick={() => triggerAlert('qr')}
                      onMouseEnter={() => soundEngine.playHoverTick()}
                      data-cursor="SCAN NODE"
                      className="mt-2.5 min-h-[48px] w-full bg-red-500 py-2.5 font-display text-lg font-extrabold tracking-[0.08em] text-zinc-950 uppercase transition-colors hover:bg-zinc-100"
                    >
                      Send Alert
                    </button>
                  </motion.div>
                )
              ) : isResponding ? (
                <motion.div
                  key="state-responding"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex w-full flex-col items-center border border-emerald-500/50 bg-emerald-500/10 p-4 text-center"
                >
                  <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                  <h3 className="mt-2 font-display text-2xl font-extrabold tracking-wide text-emerald-300 uppercase">
                    Help Is On The Way
                  </h3>
                  <p className="mt-1 font-mono text-[10px] text-zinc-200">
                    ETA {activeEta} · From {originLabel}
                  </p>
                  <p className="mt-3 border-t border-emerald-500/25 pt-2.5 text-[11px] leading-snug text-zinc-300">
                    Stay visible at <strong>{selectedBuilding.name}</strong> ({selectedBuilding.defaultFloor}).
                    Start CPR if trained.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="state-alert"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={cn(
                    'flex w-full flex-col items-center border p-4 text-center',
                    alertState === 'escalated'
                      ? 'border-amber-400 bg-amber-500/10'
                      : 'border-red-500 bg-red-500/10',
                  )}
                >
                  <AlertTriangle
                    className={cn(
                      'h-10 w-10 animate-pulse',
                      alertState === 'escalated' ? 'text-amber-400' : 'text-red-400',
                    )}
                  />
                  <h3 className="mt-2 font-display text-2xl font-extrabold tracking-wide text-zinc-100 uppercase">
                    {alertState === 'escalated' ? 'Escalating Call' : 'Alert Received'}
                  </h3>
                  <p className="mt-1 font-mono text-[10px] text-zinc-300">
                    #{selectedBuilding.code} {selectedBuilding.name} · {alertTimestamp}
                  </p>
                  <p className="mt-2 font-mono text-[9px] text-zinc-400 uppercase">
                    {weakData ? 'SMS + AUTO-CALL FALLBACK ACTIVE' : 'DESK + RESPONDERS PINGED'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Weak Data Fallback Toggle */}
          <button
            type="button"
            onClick={() => setWeakData((v) => !v)}
            className={cn(
              'mt-4 flex w-full items-center justify-between border px-3 py-2.5 text-left transition-colors',
              weakData
                ? 'border-amber-500/60 bg-amber-500/10'
                : 'border-zinc-800 bg-zinc-950 hover:border-zinc-600',
            )}
          >
            <div>
              <div className="font-mono text-[10px] font-bold tracking-wider text-zinc-200 uppercase">
                Weak Data Mode
              </div>
              <div className="font-mono text-[9px] text-zinc-500">SMS + Auto-Call Fallback</div>
            </div>
            <span
              className={cn(
                'h-4 w-8 p-0.5 transition-colors',
                weakData ? 'bg-amber-400' : 'bg-zinc-700',
              )}
            >
              <span
                className={cn(
                  'block h-3 w-3 bg-zinc-950 transition-transform',
                  weakData ? 'translate-x-4' : 'translate-x-0',
                )}
              />
            </span>
          </button>

          <p className="mt-3 font-mono text-[9.5px] tracking-wider text-zinc-400 uppercase">
            DPDP s.7(f) · Location shared only during active SOS.
          </p>
        </div>

        {/* CENTER STAGE: Faithful Interactive 16-Zone DSATM Key Map */}
        <div className="lg:col-span-6">
          <DsatmKeyMap
            selectedId={selectedBuilding.id}
            onSelectBuilding={handleSelectBuilding}
            alertState={alertState}
            dispatchOrigin={dispatchOrigin}
            onChangeOrigin={setDispatchOrigin}
          />
        </div>

        {/* RIGHT RAIL: Security Desk & Responder Dispatch Feed */}
        <div className="flex flex-col bg-[#0C0C0F] p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-2.5">
            <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400 uppercase">
              C // SECURITY DESK
            </span>
            <button
              type="button"
              onClick={onToggleSound}
              data-cursor={soundEnabled ? 'MUTE SFX' : 'ENABLE SFX'}
              className="inline-flex min-h-[44px] min-w-[54px] items-center justify-end gap-1.5 px-1 font-mono text-[10px] text-zinc-300 hover:text-zinc-100 sm:min-h-[34px]"
            >
              {!soundEnabled ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-red-400" />
              )}
              {soundEnabled ? 'ON' : 'MUTE'}
            </button>
          </div>

          <div
            className={cn(
              'flex flex-1 flex-col justify-between border bg-[#09090B] p-4 transition-all',
              alertState === 'idle' && 'border-zinc-800',
              alertState === 'alert_sent' && 'border-red-500 animate-alarm-strobe',
              alertState === 'escalated' && 'border-amber-400 animate-alarm-strobe',
              alertState === 'responding' && 'border-emerald-500/70',
            )}
          >
            {alertState === 'idle' ? (
              <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                <ShieldAlert className="h-8 w-8 text-zinc-700" />
                <p className="mt-3 font-display text-xl font-bold tracking-wide text-zinc-400 uppercase">
                  Standby
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                  Pick any DSATM building on the map and trigger an alert to start the 15s
                  escalation timer.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div>
                  <span
                    className={cn(
                      'inline-block px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.16em] uppercase',
                      alertState === 'alert_sent' && 'bg-red-500 text-zinc-950',
                      alertState === 'escalated' && 'bg-amber-400 text-zinc-950',
                      alertState === 'responding' && 'bg-emerald-400 text-zinc-950',
                    )}
                  >
                    {alertState === 'alert_sent' && 'EMERGENCY ALERT'}
                    {alertState === 'escalated' && 'CALLING SECURITY HEAD'}
                    {alertState === 'responding' && 'DISPATCH LOCKED'}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-extrabold leading-none text-zinc-100 uppercase">
                    #{selectedBuilding.code} {selectedBuilding.name}
                  </h3>
                  <p className="mt-1 font-mono text-[10px] text-zinc-400">
                    {selectedBuilding.defaultFloor} · {alertTimestamp}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-px border border-zinc-800 bg-zinc-800 font-mono text-[9px]">
                  <div className="bg-zinc-950 p-2">
                    <div className="text-zinc-500">SOURCE</div>
                    <div className="mt-0.5 font-semibold text-zinc-200">
                      {mode === 'qr' ? 'QR NO-APP' : 'APP SOS'}
                    </div>
                  </div>
                  <div className="bg-zinc-950 p-2.5">
                    <div className="text-zinc-400">
                      ETA ({dispatchOrigin === 'medical' ? '10A' : 'GATE'})
                    </div>
                    <div className="mt-0.5 font-semibold text-emerald-400">{activeEta}</div>
                  </div>
                  <div className="col-span-2 bg-zinc-950 p-2">
                    <div className="text-zinc-500">CALLBACK</div>
                    <div className="mt-0.5 font-semibold text-zinc-200">{callbackNumber}</div>
                  </div>
                </div>

                {alertState !== 'responding' ? (
                  <div
                    className={cn(
                      'border p-3',
                      alertState === 'escalated'
                        ? 'border-amber-400/70 bg-amber-500/10'
                        : 'border-red-500/50 bg-red-500/10',
                    )}
                  >
                    <div className="flex items-center justify-between font-mono text-[9px] tracking-wider uppercase">
                      <span className="flex items-center gap-1 text-zinc-200">
                        {alertState === 'escalated' ? (
                          <PhoneCall className="h-3.5 w-3.5 animate-bounce text-amber-400" />
                        ) : (
                          <Clock className="h-3.5 w-3.5 text-red-400" />
                        )}
                        {alertState === 'escalated' ? 'AUTO-DIALING' : 'AUTO-ESCALATE'}
                      </span>
                      <span
                        className={cn(
                          'text-lg font-bold tabular-nums leading-none',
                          alertState === 'escalated' ? 'text-amber-300' : 'text-red-300',
                        )}
                      >
                        {alertState === 'escalated' ? '00s' : `${String(countdown).padStart(2, '0')}s`}
                      </span>
                    </div>
                    <div className="mt-2 h-1 w-full bg-zinc-900">
                      <div
                        className={cn(
                          'h-full transition-all duration-1000 linear',
                          alertState === 'escalated' ? 'bg-amber-400' : 'bg-red-500',
                        )}
                        style={{
                          width:
                            alertState === 'escalated'
                              ? '100%'
                              : `${(countdown / ESCALATION_SECONDS) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="border border-emerald-500/50 bg-emerald-500/10 p-2.5 font-mono text-[10px] text-emerald-300">
                    <Navigation className="mr-1 inline h-3 w-3" />
                    Route live from {dispatchOrigin === 'medical' ? '10A First Aid' : 'Main Gate'}.
                  </div>
                )}

                {alertState !== 'responding' ? (
                  <button
                    type="button"
                    onClick={handleRespond}
                    onMouseEnter={() => soundEngine.playHoverTick()}
                    data-cursor="DISPATCH"
                    className="w-full bg-zinc-100 py-3 font-display text-lg font-extrabold tracking-[0.08em] text-zinc-950 uppercase transition-colors hover:bg-emerald-400"
                  >
                    I’M RESPONDING
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={resetSimulation}
                    className="min-h-[48px] w-full border border-emerald-500/50 bg-emerald-500/10 py-2.5 font-mono text-[10px] font-bold tracking-[0.14em] text-emerald-300 uppercase hover:bg-emerald-500/20"
                  >
                    Resolve & Reset
                  </button>
                )}
              </div>
            )}

            {/* Compact Live Audit Feed */}
            <div className="mt-4 border-t border-zinc-800 pt-3">
              <div className="mb-1.5 font-mono text-[9px] tracking-[0.14em] text-zinc-500 uppercase">
                Audit Log
              </div>
              <div className="space-y-1.5">
                {auditLog.map((entry, idx) => (
                  <div
                    key={`${entry.time}-${idx}`}
                    className="flex gap-2 font-mono text-[9px] leading-snug"
                  >
                    <span className="shrink-0 text-zinc-500">{entry.time}</span>
                    <span
                      className={cn(
                        entry.tone === 'alert' && 'text-red-300',
                        entry.tone === 'warn' && 'text-amber-300',
                        entry.tone === 'safe' && 'text-emerald-300',
                        entry.tone === 'neutral' && 'text-zinc-400',
                      )}
                    >
                      {entry.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
