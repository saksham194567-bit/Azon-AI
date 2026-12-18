import * as THREE from 'three'
import type { AgentStatus } from '../../lib/types'

const cache = new Map<string, THREE.CanvasTexture>()

export function monitorTexture(accent: string, status: AgentStatus, seed: number): THREE.CanvasTexture {
  const key = `${accent}-${status}-${seed % 5}`
  const hit = cache.get(key)
  if (hit) return hit

  const w = 256
  const h = 160
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const statusColor =
    status === 'failed' ? '#F0716B' : status === 'waiting_approval' ? '#E8B25C' : status === 'completed' ? '#48C79A' : accent

  ctx.fillStyle = '#08111F'
  ctx.fillRect(0, 0, w, h)

  const glow = ctx.createLinearGradient(0, 0, w, h)
  glow.addColorStop(0, `${accent}22`)
  glow.addColorStop(1, '#08111F00')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = '#0C1729'
  ctx.fillRect(0, 0, w, 20)
  ;['#F0716B', '#E8B25C', '#48C79A'].forEach((c, i) => {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.arc(12 + i * 10, 10, 2.6, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.fillStyle = '#8FA0BC'
  ctx.font = '600 9px monospace'
  ctx.fillText('AZON / WORKSTATION', 46, 13)

  ctx.fillStyle = '#E9EDF6'
  ctx.font = '600 12px sans-serif'
  ctx.fillText(['PIPELINE', 'ACCOUNTS', 'SIGNALS', 'SEQUENCE', 'REPLIES'][seed % 5], 12, 40)

  ctx.fillStyle = '#5F6C82'
  ctx.font = '8px monospace'
  ctx.fillText('LIVE', 12, 52)

  ctx.fillStyle = statusColor
  ctx.beginPath()
  ctx.arc(40, 49.5, 2.4, 0, Math.PI * 2)
  ctx.fill()

  const bars = 12
  for (let i = 0; i < bars; i++) {
    const bh = 12 + ((Math.sin(i * 1.7 + seed) + 1) / 2) * 30
    ctx.fillStyle = i % 4 === 0 ? statusColor : `${accent}66`
    ctx.fillRect(12 + i * 13, 108 - bh, 8, bh)
  }

  ctx.strokeStyle = `${accent}AA`
  ctx.lineWidth = 1.4
  ctx.beginPath()
  for (let i = 0; i <= 24; i++) {
    const x = 12 + (i / 24) * 232
    const y = 128 + Math.sin(i * 0.55 + seed) * 6 + Math.cos(i * 0.21) * 3
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
  }
  ctx.stroke()

  ctx.fillStyle = 'rgba(255,255,255,0.06)'
  for (let i = 0; i < 3; i++) ctx.fillRect(12 + i * 78, 142, 66, 6)
  ctx.fillStyle = statusColor
  ctx.fillRect(12, 142, 34, 6)

  if (status === 'waiting_approval') {
    ctx.fillStyle = '#E8B25C'
    ctx.fillRect(w - 74, 30, 62, 14)
    ctx.fillStyle = '#1A1206'
    ctx.font = '700 8px monospace'
    ctx.fillText('APPROVAL', w - 68, 40)
  }
  if (status === 'failed') {
    ctx.fillStyle = '#F0716B'
    ctx.fillRect(w - 58, 30, 46, 14)
    ctx.fillStyle = '#1B0708'
    ctx.font = '700 8px monospace'
    ctx.fillText('ERROR', w - 51, 40)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.anisotropy = 4
  tex.needsUpdate = true
  cache.set(key, tex)
  return tex
}
