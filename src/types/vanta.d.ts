declare module 'vanta/dist/vanta.net.min' {
  export interface VantaEffect {
    destroy: () => void
    resize?: () => void
    setOptions?: (options: Record<string, unknown>) => void
  }

  export interface VantaNetOptions {
    el: HTMLElement
    THREE?: unknown
    mouseControls?: boolean
    touchControls?: boolean
    gyroControls?: boolean
    minHeight?: number
    minWidth?: number
    scale?: number
    scaleMobile?: number
    color?: number
    backgroundColor?: number
    points?: number
    maxDistance?: number
    spacing?: number
    showDots?: boolean
  }

  const VantaNet: (options: VantaNetOptions) => VantaEffect
  export default VantaNet
}
