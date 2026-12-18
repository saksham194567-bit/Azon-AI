import { useMemo, useRef } from 'react'
import { Html, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Agent } from '../../lib/types'
import { STATUS_META } from '../../lib/agents'
import { monitorTexture } from './monitorTexture'

const WOOD = '#E7DAC8'
const METAL = '#2A3244'
const SCREEN_BODY = '#0B1322'

function Plant({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      <mesh position={[0, 0.11, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.085, 0.22, 16]} />
        <meshStandardMaterial color="#C9A98B" roughness={0.9} />
      </mesh>
      {[
        [0, 0.3, 0, 0.14],
        [0.07, 0.38, 0.03, 0.1],
        [-0.06, 0.35, -0.04, 0.09],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <icosahedronGeometry args={[r, 0]} />
          <meshStandardMaterial color={i === 0 ? '#7FA98B' : '#6E9B7C'} roughness={0.95} flatShading />
        </mesh>
      ))}
    </group>
  )
}

function Chair({ accent }: { accent: string }) {
  return (
    <group position={[0, 0, 0.92]}>
      <mesh position={[0, 0.46, 0]} castShadow>
        <boxGeometry args={[0.5, 0.07, 0.48]} />
        <meshStandardMaterial color={accent} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.72, 0.23]} castShadow>
        <boxGeometry args={[0.48, 0.46, 0.06]} />
        <meshStandardMaterial color="#39435A" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.42, 10]} />
        <meshStandardMaterial color={METAL} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.045, 0]}>
        <cylinderGeometry args={[0.24, 0.26, 0.05, 18]} />
        <meshStandardMaterial color={METAL} metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  )
}

function AgentFigure({
  accent,
  status,
  motion,
  phase,
}: {
  accent: string
  status: Agent['status']
  motion: boolean
  phase: number
}) {
  const body = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const armL = useRef<THREE.Mesh>(null)
  const armR = useRef<THREE.Mesh>(null)
  const working = status === 'working' || status === 'researching' || status === 'outreach'
  const still = status === 'waiting_approval' || status === 'failed'

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (!motion) {
      if (body.current) body.current.position.y = 0
      return
    }
    const speed = working ? 5.5 : 1.2
    if (body.current) body.current.position.y = Math.sin(t * 1.1 + phase) * 0.008
    if (head.current) {
      head.current.rotation.y = Math.sin(t * (working ? 0.9 : 0.4) + phase) * (working ? 0.16 : 0.07)
      head.current.rotation.x = still ? -0.08 : Math.sin(t * 0.7 + phase) * 0.03
    }
    if (armL.current && armR.current) {
      const amp = working ? 0.22 : 0.03
      armL.current.rotation.x = -0.9 + Math.sin(t * speed + phase) * amp
      armR.current.rotation.x = -0.9 + Math.sin(t * speed + phase + Math.PI) * amp
    }
  })

  return (
    <group position={[0, 0, 0.88]} rotation={[0, Math.PI, 0]}>
      <group ref={body}>
        <mesh position={[0, 1.02, 0]} castShadow>
          <capsuleGeometry args={[0.2, 0.32, 6, 16]} />
          <meshStandardMaterial color={accent} roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.05, -0.16]}>
          <boxGeometry args={[0.26, 0.3, 0.1]} />
          <meshStandardMaterial color="#101A2C" roughness={0.6} />
        </mesh>
        <group ref={head} position={[0, 1.44, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.185, 24, 24]} />
            <meshStandardMaterial color="#EADFCF" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.015, 0.15]}>
            <boxGeometry args={[0.24, 0.075, 0.06]} />
            <meshStandardMaterial color="#101827" metalness={0.3} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.015, 0.185]}>
            <boxGeometry args={[0.16, 0.02, 0.012]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.02, -0.01]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.195, 0.018, 8, 24]} />
            <meshStandardMaterial color="#2C3549" roughness={0.5} />
          </mesh>
        </group>
        <mesh ref={armL} position={[-0.235, 1.1, -0.02]} rotation={[-0.9, 0, 0.12]} castShadow>
          <capsuleGeometry args={[0.05, 0.28, 4, 8]} />
          <meshStandardMaterial color={accent} roughness={0.6} />
        </mesh>
        <mesh ref={armR} position={[0.235, 1.1, -0.02]} rotation={[-0.9, 0, -0.12]} castShadow>
          <capsuleGeometry args={[0.05, 0.28, 4, 8]} />
          <meshStandardMaterial color={accent} roughness={0.6} />
        </mesh>
      </group>
    </group>
  )
}

export function Workstation({
  agent,
  selected,
  onSelect,
  motion,
  index,
  showLabel,
}: {
  agent: Agent
  selected: boolean
  onSelect: (id: Agent['id']) => void
  motion: boolean
  index: number
  showLabel: boolean
}) {
  const [x, z] = agent.position
  const rotation = Math.atan2(x, z)
  const meta = STATUS_META[agent.status] ?? STATUS_META.idle
  const active = ['working', 'researching', 'delegating', 'outreach', 'waiting_approval', 'failed'].includes(agent.status)
  const tex = useMemo(() => monitorTexture(agent.accent, agent.status, index), [agent.accent, agent.status, index])
  const screen = useRef<THREE.Mesh>(null)
  const ring = useRef<THREE.Mesh>(null)
  const phase = index * 1.7

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (screen.current) {
      const mat = screen.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.92 + (motion && active ? Math.sin(t * 3 + phase) * 0.06 : 0)
    }
    if (ring.current) {
      const mat = ring.current.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = selected
        ? 1.4 + (motion ? Math.sin(t * 2.4) * 0.4 : 0)
        : active
          ? 0.9 + (motion ? Math.sin(t * 1.6 + phase) * 0.25 : 0)
          : 0.25
    }
  })

  return (
    <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.035, 0.15]}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(agent.id)
        }}
      >
        <ringGeometry args={[1.16, 1.24, 48]} />
        <meshStandardMaterial
          ref={ring}
          color={selected ? agent.accent : meta.color}
          emissive={selected ? agent.accent : meta.color}
          emissiveIntensity={0.4}
          transparent
          opacity={selected ? 0.95 : 0.5}
          side={THREE.DoubleSide}
        />
      </mesh>

      <group
        onClick={(e) => {
          e.stopPropagation()
          onSelect(agent.id)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto'
        }}
      >
        {/* desk */}
        <RoundedBox args={[1.92, 0.075, 0.94]} radius={0.03} smoothness={3} position={[0, 0.74, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={WOOD} roughness={0.62} />
        </RoundedBox>
        <mesh position={[0, 0.7, -0.3]}>
          <boxGeometry args={[1.8, 0.07, 0.1]} />
          <meshStandardMaterial color="#D9CBB7" roughness={0.7} />
        </mesh>
        {[
          [-0.84, 0.36, -0.36],
          [0.84, 0.36, -0.36],
          [-0.84, 0.36, 0.36],
          [0.84, 0.36, 0.36],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow>
            <cylinderGeometry args={[0.028, 0.028, 0.72, 8]} />
            <meshStandardMaterial color={METAL} metalness={0.45} roughness={0.4} />
          </mesh>
        ))}

        {/* monitor */}
        <group position={[0, 0.79, -0.31]}>
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.16, 0.03, 20]} />
            <meshStandardMaterial color={METAL} metalness={0.4} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.14, -0.01]}>
            <cylinderGeometry args={[0.022, 0.022, 0.26, 8]} />
            <meshStandardMaterial color={METAL} metalness={0.5} roughness={0.3} />
          </mesh>
          <group position={[0, 0.42, -0.02]} rotation={[-0.05, 0, 0]}>
            <RoundedBox args={[0.98, 0.6, 0.05]} radius={0.018} smoothness={2} castShadow>
              <meshStandardMaterial color={SCREEN_BODY} metalness={0.25} roughness={0.35} />
            </RoundedBox>
            <mesh ref={screen} position={[0, 0, 0.027]}>
              <planeGeometry args={[0.92, 0.54]} />
              <meshBasicMaterial map={tex} transparent opacity={0.95} toneMapped={false} />
            </mesh>
          </group>
        </group>

        {/* keyboard + mouse */}
        <mesh position={[0, 0.782, 0.16]} castShadow>
          <boxGeometry args={[0.62, 0.022, 0.2]} />
          <meshStandardMaterial color="#2B3447" roughness={0.55} />
        </mesh>
        <mesh position={[0.42, 0.785, 0.16]} scale={[1, 0.5, 1.4]} castShadow>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#2B3447" roughness={0.5} />
        </mesh>

        {/* accessories */}
        <mesh position={[-0.62, 0.84, 0.14]} castShadow>
          <cylinderGeometry args={[0.05, 0.042, 0.12, 14]} />
          <meshStandardMaterial color={agent.accent} roughness={0.6} />
        </mesh>
        <mesh position={[0.72, 0.8, -0.02]} rotation={[0, 0.3, 0]}>
          <boxGeometry args={[0.16, 0.012, 0.22]} />
          <meshStandardMaterial color="#F5F0E6" roughness={0.9} />
        </mesh>

        <group position={[-0.98, 0.78, 0.02]}>
          <mesh position={[0, 0.26, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.5, 6]} />
            <meshStandardMaterial color={METAL} metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.52, 0]} rotation={[0.25, 0, 0]}>
            <coneGeometry args={[0.1, 0.13, 16, 1, true]} />
            <meshStandardMaterial color="#F6E8CE" emissive="#FFD9A0" emissiveIntensity={0.55} side={THREE.DoubleSide} />
          </mesh>
        </group>
        <group position={[1.02, 0.77, -0.06]} scale={0.85}>
          <Plant />
        </group>
      </group>

      <Chair accent={`${agent.accent}CC`} />
      <AgentFigure accent={agent.accent} status={agent.status} motion={motion} phase={phase} />

      {showLabel && (
        <Html
          position={[0, 2.12, 0.35]}
          center
          distanceFactor={15}
          zIndexRange={[20, 0]}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          <div
            style={{
              transform: 'translateY(-6px)',
              padding: '4px 8px',
              borderRadius: 7,
              border: `1px solid ${selected ? 'rgba(199,183,242,0.55)' : 'rgba(148,163,184,0.16)'}`,
              background: selected ? 'rgba(14,23,41,0.96)' : 'rgba(9,15,27,0.86)',
              boxShadow: selected ? '0 8px 26px -12px rgba(139,92,246,0.55)' : '0 8px 20px -14px rgba(0,0,0,0.8)',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            <span style={{ width: 5, height: 5, borderRadius: 999, background: meta.color, boxShadow: `0 0 6px ${meta.color}` }} />
            <span style={{ fontSize: 10.5, fontWeight: 600, color: '#E9EDF6', letterSpacing: '-0.01em' }}>{agent.name}</span>
            <span style={{ fontSize: 9, color: meta.color, fontFamily: 'JetBrains Mono, monospace' }}>{meta.label}</span>
          </div>
        </Html>
      )}

      {active && agent.currentTask && (
        <Html position={[0, 2.72, 0.3]} center distanceFactor={17} zIndexRange={[25, 0]} style={{ pointerEvents: 'none' }}>
          <div
            style={{
              width: 178,
              padding: '7px 9px',
              borderRadius: 9,
              border: `1px solid ${meta.color}55`,
              background: 'rgba(8,14,26,0.94)',
              boxShadow: '0 14px 34px -18px rgba(0,0,0,0.95)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 3 }}>
              <span style={{ width: 5, height: 5, borderRadius: 999, background: meta.color }} />
              <span style={{ fontSize: 8, letterSpacing: '0.1em', textTransform: 'uppercase', color: meta.color, fontFamily: 'JetBrains Mono, monospace' }}>
                {meta.label}
              </span>
            </div>
            <div style={{ fontSize: 9.5, lineHeight: 1.4, color: '#C6D0E2' }}>{agent.currentTask}</div>
          </div>
        </Html>
      )}
    </group>
  )
}
