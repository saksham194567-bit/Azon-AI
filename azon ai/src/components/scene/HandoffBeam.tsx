import { useMemo, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Agent, Handoff } from '../../lib/types'

export function HandoffBeam({ handoff, agents, motion }: { handoff: Handoff; agents: Agent[]; motion: boolean }) {
  const dot = useRef<THREE.Mesh>(null)
  const from = agents.find((a) => a.id === handoff.from)
  const to = agents.find((a) => a.id === handoff.to)
  const curve = useMemo(() => {
    const a = new THREE.Vector3(from?.position[0] ?? 0, 1.4, from?.position[1] ?? 0)
    const b = new THREE.Vector3(to?.position[0] ?? 0, 1.4, to?.position[1] ?? 0)
    const mid = a.clone().lerp(b, 0.5)
    mid.y += 1.5
    return new THREE.QuadraticBezierCurve3(a, mid, b)
  }, [from?.position, to?.position])

  useFrame(() => {
    if (!dot.current) return
    const elapsed = Date.now() - handoff.startedAt
    const t = Math.min(1, elapsed / 1800)
    const p = curve.getPoint(motion ? t : 1)
    dot.current.position.copy(p)
    const s = t < 1 ? 1 : Math.max(0, 1 - (elapsed - 1800) / 700)
    dot.current.scale.setScalar(s)
  })

  const mid = curve.getPoint(0.5)

  return (
    <group>
      <mesh ref={dot}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial color={to?.accent ?? '#C7B7F2'} emissive={to?.accent ?? '#C7B7F2'} emissiveIntensity={2.4} toneMapped={false} />
      </mesh>
      <Html position={[mid.x, mid.y + 0.35, mid.z]} center distanceFactor={16} zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
        <div
          style={{
            padding: '3px 7px',
            borderRadius: 6,
            background: 'rgba(9,15,27,0.92)',
            border: '1px solid rgba(199,183,242,0.35)',
            color: '#DCE4F3',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 8,
            letterSpacing: '0.08em',
            whiteSpace: 'nowrap',
          }}
        >
          HANDOFF · {handoff.label.toUpperCase()}
        </div>
      </Html>
    </group>
  )
}
