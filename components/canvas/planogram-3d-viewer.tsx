'use client'

import { useRef, useState, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Html, Text } from '@react-three/drei'
import * as THREE from 'three'
import { demoFloorplan, fixtureColors, type Zone, type Fixture as FixtureDataType, type Column as ColumnType } from '@/lib/canvas/floorplan-data'

// Scale factor: floor plan px -> 3D units (1px = 0.05 units ~ 1ft)
const S = 0.05
const WALL_HEIGHT = 2.5
const FIXTURE_HEIGHT_MAP: Record<string, number> = {
  'gondola': 1.6,
  'endcap': 1.2,
  'cooler': 1.8,
  'freezer': 1.8,
  'display': 1.0,
  'checkout-counter': 0.9,
  'table': 0.8,
}

// Floor with grid
function Floor() {
  const w = demoFloorplan.storeWidth * S
  const d = demoFloorplan.storeDepth * S

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[w / 2, 0, d / 2]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
      </mesh>
      {/* Grid lines on floor */}
      <gridHelper
        args={[Math.max(w, d), Math.max(w, d) / (demoFloorplan.gridSize * S), '#cbd5e1', '#e2e8f0']}
        position={[w / 2, 0.005, d / 2]}
      />
    </group>
  )
}

// Zone as flat colored area with transparent walls
function Zone3D({ zone }: { zone: Zone }) {
  const [hovered, setHovered] = useState(false)
  const x = zone.x * S + (zone.width * S) / 2
  const z = zone.y * S + (zone.height * S) / 2
  const w = zone.width * S
  const d = zone.height * S
  const color = new THREE.Color(zone.color)

  return (
    <group>
      {/* Floor colored area */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[x, 0.01, z]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={hovered ? 0.6 : 0.4}
          roughness={0.8}
        />
      </mesh>
      {/* Zone border walls (short) */}
      {zone.type === 'selling' && (
        <lineSegments position={[x, 0.02, z]}>
          <edgesGeometry args={[new THREE.PlaneGeometry(w, d)]} />
          <lineBasicMaterial color={zone.color} transparent opacity={0.6} />
        </lineSegments>
      )}
      {/* Label */}
      {hovered && (
        <Html position={[x, 0.5, z]} center>
          <div className="px-2 py-1 bg-foreground text-background text-xs rounded whitespace-nowrap shadow-lg">
            <div className="font-semibold">{zone.name}</div>
            <div className="text-[10px] opacity-80">{zone.allocSqft.toLocaleString()} sqft</div>
          </div>
        </Html>
      )}
      {/* Floating text label */}
      <Text
        position={[x, 0.05, z]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={w > 5 ? 0.5 : 0.35}
        color="#334155"
        anchorX="center"
        anchorY="middle"
        font={undefined}
      >
        {zone.name}
      </Text>
    </group>
  )
}

// Fixture as 3D box
function Fixture3D({ fixture }: { fixture: FixtureDataType }) {
  const [hovered, setHovered] = useState(false)
  const colors = fixtureColors[fixture.type] || { fill: '#94a3b8', stroke: '#64748b' }
  const h = FIXTURE_HEIGHT_MAP[fixture.type] || 1.0
  const w = fixture.width * S
  const d = fixture.height * S
  const x = fixture.x * S + w / 2
  const z = fixture.y * S + d / 2

  return (
    <group position={[x, h / 2, z]}>
      <mesh
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        castShadow
      >
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color={hovered ? colors.stroke : colors.fill}
          roughness={0.6}
          metalness={0.1}
        />
      </mesh>
      {/* Top highlight */}
      <mesh position={[0, h / 2 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w * 0.95, d * 0.95]} />
        <meshStandardMaterial
          color={new THREE.Color(colors.fill).multiplyScalar(1.2)}
          roughness={0.9}
        />
      </mesh>
      {hovered && (
        <Html position={[0, h / 2 + 0.5, 0]} center>
          <div className="px-2 py-1 bg-foreground text-background text-xs rounded whitespace-nowrap shadow-lg">
            {fixture.label}
          </div>
        </Html>
      )}
    </group>
  )
}

// Walls as 3D extruded rectangles
function Walls3D() {
  return (
    <group>
      {demoFloorplan.walls.map((wall) => {
        const dx = wall.x2 - wall.x1
        const dy = wall.y2 - wall.y1
        const length = Math.sqrt(dx * dx + dy * dy) * S
        const angle = Math.atan2(dy, dx)
        const thickness = wall.thickness * S
        const cx = ((wall.x1 + wall.x2) / 2) * S
        const cz = ((wall.y1 + wall.y2) / 2) * S

        return (
          <mesh
            key={wall.id}
            position={[cx, WALL_HEIGHT / 2, cz]}
            rotation={[0, -angle, 0]}
            castShadow
          >
            <boxGeometry args={[length, WALL_HEIGHT, thickness]} />
            <meshStandardMaterial
              color={wall.type === 'permanent' ? '#475569' : '#94a3b8'}
              roughness={0.8}
              metalness={0.05}
            />
          </mesh>
        )
      })}
    </group>
  )
}

// Columns as cylinders
function Columns3D() {
  return (
    <group>
      {demoFloorplan.columns.map((col) => (
        <mesh
          key={col.id}
          position={[col.x * S, WALL_HEIGHT / 2, col.y * S]}
          castShadow
        >
          <cylinderGeometry args={[col.radius * S, col.radius * S, WALL_HEIGHT, 16]} />
          <meshStandardMaterial color="#64748b" roughness={0.4} metalness={0.2} />
        </mesh>
      ))}
    </group>
  )
}

// Entrances highlighted on floor
function Entrances3D() {
  return (
    <group>
      {demoFloorplan.entrances.map((ent) => {
        const w = ent.rotation === 0 ? ent.width * S : 0.4
        const d = ent.rotation === 0 ? 0.4 : ent.width * S
        return (
          <mesh
            key={ent.id}
            position={[ent.x * S, 0.02, ent.y * S]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[w, d]} />
            <meshStandardMaterial
              color={ent.type === 'emergency' ? '#ef4444' : '#22c55e'}
              transparent
              opacity={0.7}
            />
          </mesh>
        )
      })}
    </group>
  )
}

// Scene containing all floor plan elements
function Scene() {
  const storeW = demoFloorplan.storeWidth * S
  const storeD = demoFloorplan.storeDepth * S

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[storeW, 15, storeD / 2]}
        intensity={0.8}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-5, 10, -5]} intensity={0.3} />
      <pointLight position={[storeW / 2, 8, storeD / 2]} intensity={0.4} />

      <Floor />
      {demoFloorplan.zones.map((z) => <Zone3D key={z.id} zone={z} />)}
      {demoFloorplan.fixtures.map((f) => <Fixture3D key={f.id} fixture={f} />)}
      <Walls3D />
      <Columns3D />
      <Entrances3D />

      <OrbitControls
        enablePan
        enableZoom
        enableRotate
        minDistance={5}
        maxDistance={60}
        minPolarAngle={0.1}
        maxPolarAngle={Math.PI / 2.1}
        target={[storeW / 2, 0, storeD / 2]}
      />

      <Environment preset="warehouse" />
    </>
  )
}

// Main 3D viewer component
export function Floorplan3DViewer() {
  const storeW = demoFloorplan.storeWidth * S
  const storeD = demoFloorplan.storeDepth * S

  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas
        camera={{
          position: [storeW / 2, 20, storeD + 10],
          fov: 50,
          near: 0.1,
          far: 200,
        }}
        shadows
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#f1f5f9']} />
        <fog attach="fog" args={['#f1f5f9', 50, 100]} />
        <Scene />
      </Canvas>

      {/* 3D View Instructions Overlay */}
      <div className="absolute bottom-12 left-4 bg-card/90 backdrop-blur-sm border border-border rounded-lg px-4 py-3 text-sm">
        <div className="font-medium text-foreground mb-1">3D Floor Plan Controls</div>
        <div className="text-muted-foreground text-xs space-y-0.5">
          <div>Left click + drag: Rotate</div>
          <div>Right click + drag: Pan</div>
          <div>Scroll: Zoom</div>
          <div>Hover fixtures/zones for details</div>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-12 right-4 bg-card/90 backdrop-blur-sm border border-border rounded-lg px-3 py-2.5 text-xs">
        <div className="font-semibold text-foreground mb-1.5">Fixture Types</div>
        <div className="space-y-1">
          {Object.entries(fixtureColors).map(([type, colors]) => (
            <div key={type} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: colors.fill, border: `1px solid ${colors.stroke}` }} />
              <span className="text-muted-foreground capitalize">{type.replace('-', ' ')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
