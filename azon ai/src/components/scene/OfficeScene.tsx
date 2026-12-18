import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { Office } from './Office'
import { Workstation } from './Workstation'
import { HandoffBeam } from './HandoffBeam'
import { CameraRig } from './CameraRig'
import type { Agent, AgentId, Handoff, Quality } from '../../lib/types'

export default function OfficeScene({
  agents,
  selected,
  onSelect,
  quality,
  motion,
  resetKey,
  handoff,
  leadCount,
}: {
  agents: Agent[]
  selected: AgentId | null
  onSelect: (id: AgentId | null) => void
  quality: Quality
  motion: boolean
  resetKey: number
  handoff: Handoff | null
  leadCount: number
}) {
  const selectedAgent = agents.find((a) => a.id === selected) ?? null
  const dpr: [number, number] = quality === 'high' ? [1, 2] : quality === 'balanced' ? [1, 1.7] : [0.8, 1.15]

  return (
    <Canvas
      shadows={quality !== 'performance'}
      dpr={dpr}
      camera={{ position: [16.5, 15.5, 19.5], fov: 36, near: 0.1, far: 140 }}
      gl={{ antialias: quality !== 'performance', powerPreference: 'high-performance' }}
      onPointerMissed={() => onSelect(null)}
      style={{ touchAction: 'none' }}
    >
      <color attach="background" args={['#0a1120']} />
      <fog attach="fog" args={['#0a1120', 46, 82]} />

      <ambientLight intensity={0.85} />
      <hemisphereLight args={['#eaf0ff', '#2b2640', 0.6]} />
      <directionalLight
        position={[10, 17, 8]}
        intensity={2.1}
        castShadow={quality !== 'performance'}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-19}
        shadow-camera-right={19}
        shadow-camera-top={19}
        shadow-camera-bottom={-19}
        shadow-bias={-0.0006}
      />
      <directionalLight position={[-11, 9, -8]} intensity={0.45} color="#c3b4f4" />

      <Suspense fallback={null}>
        <Office agents={agents} leadCount={leadCount} motion={motion} />
        {agents.map((agent, i) => (
          <Workstation
            key={agent.id}
            agent={agent}
            index={i}
            selected={selected === agent.id}
            onSelect={onSelect}
            motion={motion}
            showLabel
          />
        ))}
        {handoff && <HandoffBeam handoff={handoff} agents={agents} motion={motion} />}
        {quality === 'high' && (
          <ContactShadows position={[0, 0.07, 0]} scale={30} blur={2.6} far={4} opacity={0.4} frames={1} resolution={512} />
        )}
      </Suspense>

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.075}
        minDistance={7}
        maxDistance={44}
        maxPolarAngle={Math.PI / 2.08}
        target={[0, 0.9, 0]}
        panSpeed={0.8}
        rotateSpeed={0.7}
        zoomSpeed={0.8}
      />
      <CameraRig focus={selectedAgent ? { position: selectedAgent.position, id: selectedAgent.id } : null} resetKey={resetKey} />
    </Canvas>
  )
}
