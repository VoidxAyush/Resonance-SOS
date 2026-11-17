import { useEffect, type RefObject } from 'react'
import * as THREE from 'three'
import type { VantaEffect } from 'vanta/dist/vanta.net.min'

interface NodeVelocity {
  x: number
  y: number
  z: number
}

function mountThreeNetworkFallback(container: HTMLElement): () => void {
  const width = container.clientWidth || window.innerWidth
  const height = container.clientHeight || 680

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x09090b)
  scene.fog = new THREE.FogExp2(0x09090b, 0.0022)

  const camera = new THREE.PerspectiveCamera(58, width / height, 1, 1000)
  camera.position.z = 260

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.setSize(width, height)
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'
  renderer.domElement.style.display = 'block'
  container.appendChild(renderer.domElement)

  const nodeCount = width < 768 ? 46 : 74
  const spreadX = width < 768 ? 300 : 480
  const spreadY = 270
  const spreadZ = 180
  const maxDistance = width < 768 ? 92 : 108

  const positions = new Float32Array(nodeCount * 3)
  const colors = new Float32Array(nodeCount * 3)
  const velocities: NodeVelocity[] = []

  const crimson = new THREE.Color(0xef4444)
  const slate = new THREE.Color(0x52525b)

  for (let i = 0; i < nodeCount; i++) {
    const i3 = i * 3
    positions[i3] = (Math.random() - 0.5) * spreadX
    positions[i3 + 1] = (Math.random() - 0.5) * spreadY
    positions[i3 + 2] = (Math.random() - 0.5) * spreadZ

    const c = i % 5 === 0 ? crimson : slate
    colors[i3] = c.r
    colors[i3 + 1] = c.g
    colors[i3 + 2] = c.b

    velocities.push({
      x: (Math.random() - 0.5) * 0.22,
      y: (Math.random() - 0.5) * 0.18,
      z: (Math.random() - 0.5) * 0.14,
    })
  }

  const pointGeo = new THREE.BufferGeometry()
  pointGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  pointGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

  const pointMat = new THREE.PointsMaterial({
    size: 3.1,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
  })
  const points = new THREE.Points(pointGeo, pointMat)
  scene.add(points)

  const maxSegments = nodeCount * 10
  const linePositions = new Float32Array(maxSegments * 6)
  const lineColors = new Float32Array(maxSegments * 6)

  const lineGeo = new THREE.BufferGeometry()
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3))
  lineGeo.setAttribute('color', new THREE.BufferAttribute(lineColors, 3))

  const lineMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const lines = new THREE.LineSegments(lineGeo, lineMat)
  scene.add(lines)

  let mouseX = 0
  let mouseY = 0
  let targetX = 0
  let targetY = 0

  const handlePointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2
  }

  const handleResize = () => {
    const nextW = container.clientWidth || window.innerWidth
    const nextH = container.clientHeight || 680
    camera.aspect = nextW / nextH
    camera.updateProjectionMatrix()
    renderer.setSize(nextW, nextH)
  }

  window.addEventListener('pointermove', handlePointerMove, { passive: true })
  window.addEventListener('resize', handleResize, { passive: true })

  let rafId = 0
  let disposed = false
  const halfX = spreadX * 0.5
  const halfY = spreadY * 0.5
  const halfZ = spreadZ * 0.5
  const maxDistSq = maxDistance * maxDistance

  const animate = () => {
    if (disposed) return
    rafId = requestAnimationFrame(animate)

    const posArr = pointGeo.attributes.position.array as Float32Array
    const linePosArr = lineGeo.attributes.position.array as Float32Array
    const lineColArr = lineGeo.attributes.color.array as Float32Array

    for (let i = 0; i < nodeCount; i++) {
      const i3 = i * 3
      posArr[i3] += velocities[i].x
      posArr[i3 + 1] += velocities[i].y
      posArr[i3 + 2] += velocities[i].z

      if (posArr[i3] > halfX || posArr[i3] < -halfX) velocities[i].x *= -1
      if (posArr[i3 + 1] > halfY || posArr[i3 + 1] < -halfY) velocities[i].y *= -1
      if (posArr[i3 + 2] > halfZ || posArr[i3 + 2] < -halfZ) velocities[i].z *= -1
    }
    pointGeo.attributes.position.needsUpdate = true

    let segIdx = 0
    for (let i = 0; i < nodeCount && segIdx < maxSegments; i++) {
      const i3 = i * 3
      const ax = posArr[i3]
      const ay = posArr[i3 + 1]
      const az = posArr[i3 + 2]
      const isHotA = i % 5 === 0

      for (let j = i + 1; j < nodeCount && segIdx < maxSegments; j++) {
        const j3 = j * 3
        const dx = ax - posArr[j3]
        const dy = ay - posArr[j3 + 1]
        const dz = az - posArr[j3 + 2]
        const distSq = dx * dx + dy * dy + dz * dz

        if (distSq < maxDistSq) {
          const alpha = 1 - Math.sqrt(distSq) / maxDistance
          const isHot = isHotA || j % 5 === 0
          const r = (isHot ? 0.93 : 0.25) * alpha
          const g = (isHot ? 0.26 : 0.25) * alpha
          const b = (isHot ? 0.26 : 0.28) * alpha

          const base = segIdx * 6
          linePosArr[base] = ax
          linePosArr[base + 1] = ay
          linePosArr[base + 2] = az
          linePosArr[base + 3] = posArr[j3]
          linePosArr[base + 4] = posArr[j3 + 1]
          linePosArr[base + 5] = posArr[j3 + 2]

          lineColArr[base] = r
          lineColArr[base + 1] = g
          lineColArr[base + 2] = b
          lineColArr[base + 3] = r
          lineColArr[base + 4] = g
          lineColArr[base + 5] = b
          segIdx++
        }
      }
    }

    lineGeo.setDrawRange(0, segIdx * 2)
    lineGeo.attributes.position.needsUpdate = true
    lineGeo.attributes.color.needsUpdate = true

    targetX += (mouseX * 26 - targetX) * 0.035
    targetY += (-mouseY * 18 - targetY) * 0.035
    camera.position.x = targetX
    camera.position.y = targetY
    camera.lookAt(0, 0, 0)

    renderer.render(scene, camera)
  }

  animate()

  return () => {
    disposed = true
    cancelAnimationFrame(rafId)
    window.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('resize', handleResize)
    scene.remove(points)
    scene.remove(lines)
    pointGeo.dispose()
    pointMat.dispose()
    lineGeo.dispose()
    lineMat.dispose()
    renderer.dispose()
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement)
    }
  }
}

export function useVantaNet(containerRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    let cancelled = false
    let effect: VantaEffect | null = null
    let fallbackCleanup: (() => void) | null = null

    const init = async () => {
      try {
        const mod = await import('vanta/dist/vanta.net.min')
        if (cancelled || !el) return

        const VantaNet = mod.default
        if (typeof VantaNet !== 'function') {
          throw new Error('VantaNet export unavailable')
        }

        effect = VantaNet({
          el,
          THREE,
          mouseControls: true,
          touchControls: true,
          gyroControls: false,
          minHeight: 200.0,
          minWidth: 200.0,
          scale: 1.0,
          scaleMobile: 1.0,
          color: 0xef4444,
          backgroundColor: 0x09090b,
          points: 9.0,
          maxDistance: 21.0,
          spacing: 18.0,
          showDots: true,
        })
      } catch {
        // Three.js v0.188+ introduces breaking API changes for Vanta 0.5.24;
        // gracefully fall back to a dedicated, memory-safe Three.js WebGL network.
        if (!cancelled && el) {
          fallbackCleanup = mountThreeNetworkFallback(el)
        }
      }
    }

    void init()

    return () => {
      cancelled = true
      if (effect) {
        try {
          effect.destroy()
        } catch {
          // Ignore teardown errors from third-party effect instance
        }
        effect = null
      }
      if (fallbackCleanup) {
        fallbackCleanup()
        fallbackCleanup = null
      }
    }
  }, [containerRef])
}
