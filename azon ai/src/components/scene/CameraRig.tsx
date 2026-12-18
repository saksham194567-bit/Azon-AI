import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const DEFAULT_POS = new THREE.Vector3(16.5, 15.5, 19.5)
const DEFAULT_TARGET = new THREE.Vector3(0, 0.9, 0)

export function CameraRig({
  focus,
  resetKey,
}: {
  focus: { position: [number, number]; id: string } | null
  resetKey: number
}) {
  const { camera, controls } = useThree() as unknown as {
    camera: THREE.PerspectiveCamera
    controls: { target: THREE.Vector3; addEventListener: (e: string, cb: () => void) => void; removeEventListener: (e: string, cb: () => void) => void; update: () => void } | null
  }
  const desiredPos = useRef(DEFAULT_POS.clone())
  const desiredTarget = useRef(DEFAULT_TARGET.clone())
  const progress = useRef(1)
  const lastKey = useRef('')

  useEffect(() => {
    const key = focus ? `${focus.id}` : `reset-${resetKey}`
    if (key === lastKey.current) return
    lastKey.current = key
    if (focus) {
      const [x, z] = focus.position
      desiredTarget.current.set(x, 1.05, z)
      const dir = new THREE.Vector3(x, 0, z)
      if (dir.lengthSq() < 0.01) dir.set(0, 0, 1)
      dir.normalize()
      desiredPos.current.copy(desiredTarget.current).add(new THREE.Vector3(dir.x * 4.6 + 4.2, 6.4, dir.z * 4.6 + 6.4))
    } else {
      desiredTarget.current.copy(DEFAULT_TARGET)
      desiredPos.current.copy(DEFAULT_POS)
    }
    progress.current = 0
  }, [focus, resetKey])

  useEffect(() => {
    if (!controls) return
    const cancel = () => {
      progress.current = 1
    }
    controls.addEventListener('start', cancel)
    return () => controls.removeEventListener('start', cancel)
  }, [controls])

  useFrame(() => {
    if (!controls) return
    if (progress.current < 1) {
      progress.current = Math.min(1, progress.current + 0.028)
      const ease = 1 - Math.pow(1 - progress.current, 3)
      camera.position.lerp(desiredPos.current, ease * 0.22)
      controls.target.lerp(desiredTarget.current, ease * 0.22)
      camera.lookAt(controls.target)
      controls.update()
    }
  })

  return null
}
