/**
 * Zero-dependency tactile Web Audio API synthesizer for RESONANCE.
 * Starts muted by default to respect browser autoplay policies.
 */
class SoundEngine {
  private ctx: AudioContext | null = null
  private enabled = false
  private sonarOsc: OscillatorNode | null = null
  private sonarGain: GainNode | null = null
  private lastHoverAt = 0

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  public isEnabled(): boolean {
    return this.enabled
  }

  public setEnabled(next: boolean): void {
    this.enabled = next
    if (next) {
      this.ensureContext()
      this.playHoverTick(true)
    } else {
      this.stopHoldSonar()
    }
  }

  public playHoverTick(force = false): void {
    if ((!this.enabled && !force) || typeof performance === 'undefined') return
    const nowMs = performance.now()
    if (!force && nowMs - this.lastHoverAt < 55) return
    this.lastHoverAt = nowMs

    const ctx = this.ensureContext()
    if (!ctx) return

    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(1180, t)
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.018)
    gain.gain.setValueAtTime(0.025, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.022)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.024)
  }

  public startHoldSonar(): void {
    if (!this.enabled) return
    this.stopHoldSonar()
    const ctx = this.ensureContext()
    if (!ctx) return

    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(185, t)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.linearRampToValueAtTime(0.045, t + 0.08)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(t)

    this.sonarOsc = osc
    this.sonarGain = gain
  }

  public updateHoldSonar(progress: number): void {
    if (!this.enabled || !this.ctx || !this.sonarOsc || !this.sonarGain) return
    const clamped = Math.max(0, Math.min(1, progress))
    const t = this.ctx.currentTime
    this.sonarOsc.frequency.setTargetAtTime(185 + clamped * 380, t, 0.04)
    this.sonarGain.gain.setTargetAtTime(0.035 + clamped * 0.04, t, 0.04)
  }

  public stopHoldSonar(): void {
    if (!this.sonarOsc || !this.sonarGain || !this.ctx) {
      this.sonarOsc = null
      this.sonarGain = null
      return
    }
    const osc = this.sonarOsc
    const gain = this.sonarGain
    const t = this.ctx.currentTime
    this.sonarOsc = null
    this.sonarGain = null
    try {
      gain.gain.cancelScheduledValues(t)
      gain.gain.setTargetAtTime(0.0001, t, 0.025)
      osc.stop(t + 0.09)
    } catch {
      // Oscillator already stopped
    }
  }

  public playAlertTriggered(): void {
    if (!this.enabled) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const t = ctx.currentTime
    ;[880, 660].forEach((freq, i) => {
      const start = t + i * 0.11
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sawtooth'
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 1800
      osc.frequency.setValueAtTime(freq, start)
      gain.gain.setValueAtTime(0.045, start)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.1)
      osc.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.11)
    })
  }

  public playEscalationAlarm(): void {
    if (!this.enabled) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const t = ctx.currentTime
    ;[440, 440, 523.25].forEach((freq, i) => {
      const start = t + i * 0.16
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, start)
      gain.gain.setValueAtTime(0.07, start)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.15)
    })
  }

  public playDispatchChime(): void {
    if (!this.enabled) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const t = ctx.currentTime
    ;[523.25, 659.25, 783.99].forEach((freq, i) => {
      const start = t + i * 0.075
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, start)
      gain.gain.setValueAtTime(0.055, start)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.36)
    })
  }
}

export const soundEngine = new SoundEngine()
