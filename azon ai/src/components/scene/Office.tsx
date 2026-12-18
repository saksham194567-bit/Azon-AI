import { useMemo, useRef } from 'react'
import { Html, Line, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { AGENT_SEED, ZONES } from '../../lib/agents'
import type { Agent, Zone } from '../../lib/types'

const FLOOR_TOP = '#F5F1E9'
const FLOOR_RIM = '#E3DAE9'
const WALL = '#EFE9F2'

function ZoneRug({ zone }: { zone: Zone }) {
  const z = ZONES[zone]
  const [cx, cz] = z.center
  const [w, d] = z.size
  const labelPos: [number, number, number] = [cx, 0.16, cz + d / 2 - 0.45]
  return (
    <group>
      <RoundedBox args={[w, 0.045, d]} radius={0.18} smoothness={3} position={[cx, 0.05, cz]} receiveShadow>
        <meshStandardMaterial color={z.color} roughness={0.95} transparent opacity={0.5} />
      </RoundedBox>
      <Html position={labelPos} center distanceFactor={20} zIndexRange={[10, 0]} style={{ pointerEvents: 'none', userSelect: 'none' }}>
        <div
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 7.5,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'rgba(28,32,48,0.55)',
            whiteSpace: 'nowrap',
            transform: 'translateZ(0)',
          }}
        >
          {z.label}
        </div>
      </Html>
    </group>
  )
}

function Plant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.18, 0.4, 18]} />
        <meshStandardMaterial color="#CBB49C" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.41, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.03, 18]} />
        <meshStandardMaterial color="#6E5C4C" roughness={1} />
      </mesh>
      {[
        [0, 0.75, 0, 0.3],
        [0.18, 0.95, 0.1, 0.22],
        [-0.16, 0.9, -0.08, 0.2],
        [0.04, 1.14, -0.02, 0.17],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color={['#6F9B7E', '#7EA98B', '#5F8B70', '#88B394'][i]} roughness={0.92} flatShading />
        </mesh>
      ))}
    </group>
  )
}

function FloorLamp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.26, 0.06, 16]} />
        <meshStandardMaterial color="#3A4256" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 1.75, 8]} />
        <meshStandardMaterial color="#3A4256" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.82, 0]} castShadow>
        <coneGeometry args={[0.3, 0.34, 20, 1, true]} />
        <meshStandardMaterial color="#F8EBD3" emissive="#FFD9A3" emissiveIntensity={0.85} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function DirectorDais() {
  return (
    <group>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[2.55, 2.62, 0.12, 64]} />
        <meshStandardMaterial color="#DED4F1" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.34, 2.44, 64]} />
        <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={0.5} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function LeadDatabase({ count }: { count: number }) {
  const rings = useRef<THREE.Group>(null)
  const core = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (rings.current) rings.current.rotation.y = t * 0.25
    if (core.current) {
      const mat = core.current.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = 0.55 + Math.sin(t * 1.2) * 0.12
    }
  })
  return (
    <group position={[0, 0, -3.35]}>
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.72, 0.8, 0.28, 32]} />
        <meshStandardMaterial color="#D9CFEC" roughness={0.8} />
      </mesh>
      <mesh ref={core} position={[0, 0.95, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 1.1, 24, 1, true]} />
        <meshStandardMaterial
          color="#7FB0FF"
          emissive="#4C8DFF"
          emissiveIntensity={0.6}
          transparent
          opacity={0.28}
          side={THREE.DoubleSide}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>
      <group ref={rings}>
        {[0.42, 0.72, 1.02].map((y, i) => (
          <mesh key={y} position={[0, y + 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.38 + i * 0.02, 0.008, 8, 40]} />
            <meshStandardMaterial color="#9CC0FF" emissive="#4C8DFF" emissiveIntensity={1.1} toneMapped={false} />
          </mesh>
        ))}
        {Array.from({ length: 6 }).map((_, i) => {
          const a = (i / 6) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 0.42, 0.62 + (i % 3) * 0.3, Math.sin(a) * 0.42]}>
              <boxGeometry args={[0.05, 0.05, 0.05]} />
              <meshStandardMaterial color="#C7B7F2" emissive="#8B5CF6" emissiveIntensity={1.4} toneMapped={false} />
            </mesh>
          )
        })}
      </group>
      <Html position={[0, 1.95, 0]} center distanceFactor={19} zIndexRange={[12, 0]} style={{ pointerEvents: 'none' }}>
        <div
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 8,
            letterSpacing: '0.14em',
            color: 'rgba(219,229,246,0.72)',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            textShadow: '0 1px 8px rgba(0,0,0,0.6)',
          }}
        >
          LEAD DATABASE
          <div style={{ marginTop: 2, color: '#8FB6FF' }}>{count} RECORDS</div>
        </div>
      </Html>
    </group>
  )
}

function MeetingArea() {
  return (
    <group position={[10.4, 0, 6.0]}>
      <RoundedBox args={[3.6, 0.04, 3.2]} radius={0.16} smoothness={3} position={[0, 0.045, 0]}>
        <meshStandardMaterial color="#CFE5DA" roughness={0.95} transparent opacity={0.55} />
      </RoundedBox>
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.72, 0.72, 0.06, 32]} />
        <meshStandardMaterial color="#F0E8DA" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.5, 12]} />
        <meshStandardMaterial color="#3A4256" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.4, 0.44, 0.04, 24]} />
        <meshStandardMaterial color="#3A4256" metalness={0.4} roughness={0.4} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.6
        return (
          <group key={i} position={[Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05]} rotation={[0, -a + Math.PI / 2, 0]}>
            <mesh position={[0, 0.44, 0]} castShadow>
              <boxGeometry args={[0.42, 0.06, 0.42]} />
              <meshStandardMaterial color="#B9C9D8" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.66, 0.19]} castShadow>
              <boxGeometry args={[0.4, 0.38, 0.05]} />
              <meshStandardMaterial color="#A8B9CB" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 0.4, 8]} />
              <meshStandardMaterial color="#3A4256" metalness={0.5} roughness={0.35} />
            </mesh>
          </group>
        )
      })}
      <Html position={[0, 1.35, 0]} center distanceFactor={20} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 7.5, letterSpacing: '0.16em', color: 'rgba(28,32,48,0.55)', whiteSpace: 'nowrap' }}>
          MEETINGS
        </div>
      </Html>
    </group>
  )
}

function DataPacket({ agent, motion }: { agent: Agent; motion: boolean }) {
  const ref = useRef<THREE.Mesh>(null)
  const curve = useMemo(() => {
    const from = new THREE.Vector3(0, 0.9, 0)
    const to = new THREE.Vector3(agent.position[0], 0.9, agent.position[1])
    const mid = from.clone().lerp(to, 0.5)
    mid.y += 1.4
    return new THREE.QuadraticBezierCurve3(from, mid, to)
  }, [agent.position])
  const active = ['working', 'researching', 'outreach'].includes(agent.status)
  useFrame((state) => {
    if (!ref.current) return
    if (!motion || !active) {
      ref.current.visible = false
      return
    }
    ref.current.visible = true
    const t = (state.clock.elapsedTime * 0.22 + agent.position[0] * 0.07) % 1
    const p = curve.getPoint(t)
    ref.current.position.copy(p)
  })
  return (
    <mesh ref={ref} visible={false}>
      <sphereGeometry args={[0.055, 10, 10]} />
      <meshStandardMaterial color={agent.accent} emissive={agent.accent} emissiveIntensity={2.2} toneMapped={false} />
    </mesh>
  )
}

export function Office({ agents, leadCount, motion }: { agents: Agent[]; leadCount: number; motion: boolean }) {
  const connections = useMemo(
    () =>
      agents
        .filter((a) => a.id !== 'director')
        .map((a) => {
          const from = new THREE.Vector3(0, 0.16, 0)
          const to = new THREE.Vector3(a.position[0], 0.16, a.position[1])
          const mid = from.clone().lerp(to, 0.5)
          mid.y += 0.02
          const curve = new THREE.QuadraticBezierCurve3(from, mid, to)
          return { id: a.id, points: curve.getPoints(24).map((p) => [p.x, p.y, p.z] as [number, number, number]), color: a.accent }
        }),
    [agents],
  )

  return (
    <group>
      <RoundedBox args={[30, 0.8, 26]} radius={0.45} smoothness={4} position={[0, -0.4, 0]} receiveShadow>
        <meshStandardMaterial color={FLOOR_RIM} roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[28.6, 0.1, 24.6]} radius={0.3} smoothness={3} position={[0, 0.01, 0]} receiveShadow>
        <meshStandardMaterial color={FLOOR_TOP} roughness={0.85} />
      </RoundedBox>

      {(Object.keys(ZONES) as Zone[]).filter((z) => z !== 'command').map((z) => (
        <ZoneRug key={z} zone={z} />
      ))}

      <DirectorDais />
      <LeadDatabase count={leadCount} />
      <MeetingArea />

      {/* back and side walls */}
      <group position={[0, 0, -12.8]}>
        <RoundedBox args={[29.4, 4.2, 0.42]} radius={0.1} smoothness={2} position={[0, 2.1, 0]} receiveShadow>
          <meshStandardMaterial color={WALL} roughness={0.9} />
        </RoundedBox>
        <mesh position={[0, 0.16, 0.24]}>
          <boxGeometry args={[29.2, 0.24, 0.06]} />
          <meshStandardMaterial color="#D6CCDF" roughness={0.8} />
        </mesh>
        {[-8.6, -2.9, 2.9, 8.6].map((x) => (
          <group key={x} position={[x, 2.5, 0.23]}>
            <mesh>
              <boxGeometry args={[3.6, 1.9, 0.06]} />
              <meshStandardMaterial color="#16233D" roughness={0.3} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <boxGeometry args={[3.4, 1.72, 0.02]} />
              <meshStandardMaterial color="#2C4470" emissive="#1E3358" emissiveIntensity={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.06]}>
              <boxGeometry args={[0.05, 1.72, 0.01]} />
              <meshStandardMaterial color="#EFE9F2" roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>
      <group position={[-14.4, 0, 0]}>
        <RoundedBox args={[0.42, 4.2, 25.6]} radius={0.1} smoothness={2} position={[0, 2.1, 0]} receiveShadow>
          <meshStandardMaterial color="#E9E3EE" roughness={0.9} />
        </RoundedBox>
        <mesh position={[0.24, 0.16, 0]}>
          <boxGeometry args={[0.06, 0.24, 25.4]} />
          <meshStandardMaterial color="#D2C8DC" roughness={0.8} />
        </mesh>
      </group>

      {connections.map((c) => (
        <Line
          key={c.id}
          points={c.points}
          color={c.color}
          lineWidth={1}
          transparent
          opacity={0.22}
          dashed
          dashSize={0.22}
          gapSize={0.18}
        />
      ))}
      {agents.filter((a) => a.id !== 'director').map((a) => (
        <DataPacket key={a.id} agent={a} motion={motion} />
      ))}

      <Plant position={[-13.1, 0, -11.2]} scale={1.15} />
      <Plant position={[13.1, 0, -11.2]} scale={1.05} />
      <Plant position={[-13.1, 0, 11.2]} scale={1.1} />
      <Plant position={[13.2, 0, 10.9]} scale={0.95} />
      <Plant position={[3.2, 0, -3.1]} scale={0.75} />
      <Plant position={[-3.4, 0, 3.1]} scale={0.7} />

      <FloorLamp position={[-12.2, 0, -7.6]} />
      <FloorLamp position={[12.2, 0, -7.6]} />
      <FloorLamp position={[-12.4, 0, 8.2]} />
      <FloorLamp position={[8.4, 0, 9.4]} />
    </group>
  )
}

export const AGENT_POSITIONS = AGENT_SEED.reduce<Record<string, [number, number]>>((acc, a) => {
  acc[a.id] = a.position
  return acc
}, {})
