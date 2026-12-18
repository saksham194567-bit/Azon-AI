import { useMemo } from 'react'
import ReactFlow, { Background, BackgroundVariant, Controls, Handle, Position, type Edge, type Node, type NodeProps } from 'reactflow'
import { PIPELINE } from '../../lib/workflow'
import { useStore } from '../../store/useStore'
import { stageVisual } from './PipelineStrip'
import { STATUS_META } from '../../lib/agents'

type StageNodeData = {
  label: string
  agentName: string
  index: number
  visual: string
  accent: string
  task: string | null
  status: string
}

const COLORS: Record<string, string> = {
  completed: '#48C79A',
  running: '#4C8DFF',
  awaiting: '#E8B25C',
  paused: '#8A97AD',
  queued: '#4A5568',
}

function StageNode({ data }: NodeProps<StageNodeData>) {
  const color = COLORS[data.visual] ?? COLORS.queued
  return (
    <div
      className="w-[188px] rounded-xl border px-3 py-2.5 transition-colors"
      style={{
        borderColor: `${color}${data.visual === 'queued' ? '55' : 'AA'}`,
        background: data.visual === 'queued' ? 'rgba(10,17,30,0.92)' : `${color}12`,
        boxShadow: data.visual === 'running' ? `0 0 0 1px ${color}44, 0 14px 30px -22px ${color}` : undefined,
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: color, border: 'none', width: 6, height: 6 }} />
      <div className="flex items-center justify-between">
        <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-500">{String(data.index + 1).padStart(2, '0')}</span>
        <span className="flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.08em]" style={{ color }}>
          <span className="h-1 w-1 rounded-full" style={{ background: color }} />
          {data.visual}
        </span>
      </div>
      <div className="mt-1 text-[12px] font-semibold text-slate-100">{data.label}</div>
      <div className="text-[10px] text-slate-400">{data.agentName}</div>
      {data.task && <div className="mt-1 line-clamp-2 text-[9.5px] leading-snug text-slate-500">{data.task}</div>}
      <Handle type="source" position={Position.Bottom} style={{ background: color, border: 'none', width: 6, height: 6 }} />
    </div>
  )
}

const nodeTypes = { stage: StageNode }

export function WorkflowGraph() {
  const run = useStore((s) => s.run)
  const agents = useStore((s) => s.agents)
  const selectAgent = useStore((s) => s.selectAgent)

  const nodes = useMemo<Node<StageNodeData>[]>(
    () =>
      PIPELINE.map((stage, i) => {
        const agent = agents.find((a) => a.id === stage.agentId)!
        const visual = stageVisual(run, i)
        const col = i % 5
        const row = Math.floor(i / 5)
        return {
          id: stage.id,
          type: 'stage',
          position: { x: col * 224, y: row * 168 },
          data: {
            label: stage.label,
            agentName: agent.name,
            index: i,
            visual,
            accent: agent.accent,
            task: visual === 'running' || visual === 'awaiting' ? agent.currentTask : null,
            status: agent.status,
          },
        }
      }),
    [run, agents],
  )

  const edges = useMemo<Edge[]>(() => {
    const list: Edge[] = []
    for (let i = 0; i < PIPELINE.length - 1; i++) {
      const done = stageVisual(run, i) === 'completed'
      list.push({
        id: `e-${i}`,
        source: PIPELINE[i].id,
        target: PIPELINE[i + 1].id,
        type: 'smoothstep',
        animated: stageVisual(run, i) === 'running',
        style: { stroke: done ? '#48C79A88' : '#3A4763', strokeWidth: 1.4 },
      })
    }
    return list
  }, [run])

  return (
    <div className="h-[420px] w-full overflow-hidden rounded-xl border border-line bg-[#070d18]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.12 }}
        minZoom={0.45}
        maxZoom={1.4}
        nodesDraggable
        nodesConnectable={false}
        elementsSelectable
        proOptions={{ hideAttribution: true }}
        onNodeClick={(_, node) => {
          const stage = PIPELINE.find((p) => p.id === node.id)
          if (stage) selectAgent(stage.agentId)
        }}
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1} color="#1a2436" />
        <Controls showInteractive={false} className="!bottom-3 !left-3" />
      </ReactFlow>
    </div>
  )
}
