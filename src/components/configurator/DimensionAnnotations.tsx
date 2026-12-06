import { Html, Line } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import type { PergolaLayout } from '../../utils/geometry'
import { formatMillimeters } from '../../utils/format'

interface DimensionAnnotationsProps {
  layout: PergolaLayout
}

export function DimensionAnnotations({ layout }: DimensionAnnotationsProps) {
  const viewWidth = useThree((state) => state.size.width)
  const pad = viewWidth < 720 ? 0.36 : 0.78
  const y = 0.05
  const halfW = layout.width / 2
  const halfD = layout.depth / 2

  return (
    <group>
      <Measure
        start={[-halfW, y, halfD + pad]}
        end={[halfW, y, halfD + pad]}
        tick={[0, 0, 0.12]}
        label={formatMillimeters(layout.width * 1000)}
      />
      <Measure
        start={[halfW + pad, y, -halfD]}
        end={[halfW + pad, y, halfD]}
        tick={[0.12, 0, 0]}
        label={formatMillimeters(layout.depth * 1000)}
      />
      <Measure
        start={[-halfW - pad, 0, halfD]}
        end={[-halfW - pad, layout.height, halfD]}
        tick={[-0.12, 0, 0]}
        label={formatMillimeters(layout.height * 1000)}
      />
    </group>
  )
}

function Measure({
  start,
  end,
  tick,
  label,
}: {
  start: [number, number, number]
  end: [number, number, number]
  tick: [number, number, number]
  label: string
}) {
  const mid: [number, number, number] = [
    (start[0] + end[0]) / 2,
    (start[1] + end[1]) / 2,
    (start[2] + end[2]) / 2,
  ]
  const startTick: [number, number, number] = [
    start[0] + tick[0],
    start[1] + tick[1],
    start[2] + tick[2],
  ]
  const endTick: [number, number, number] = [end[0] + tick[0], end[1] + tick[1], end[2] + tick[2]]
  const startTickNeg: [number, number, number] = [
    start[0] - tick[0],
    start[1] - tick[1],
    start[2] - tick[2],
  ]
  const endTickNeg: [number, number, number] = [end[0] - tick[0], end[1] - tick[1], end[2] - tick[2]]

  return (
    <group>
      <Line points={[start, end]} color="#1c1e21" lineWidth={1.2} />
      <Line points={[startTickNeg, startTick]} color="#1c1e21" lineWidth={1.2} />
      <Line points={[endTickNeg, endTick]} color="#1c1e21" lineWidth={1.2} />
      <Html center position={mid} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
        <div className="rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-ink shadow-sm ring-1 ring-black/10">
          {label}
        </div>
      </Html>
    </group>
  )
}
