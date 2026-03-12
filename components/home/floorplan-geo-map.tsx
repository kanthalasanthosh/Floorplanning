'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { X, MapPin, TrendingUp, AlertTriangle, CheckCircle2, MinusCircle, ExternalLink, GitCompare, FolderOpen } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useNavigationStore, demoStoreLocations, demoFloorplanItems, type StoreLocation, type FloorplanItem } from '@/lib/canvas/navigation-store'

// US map bounding box (Albers-like simple projection for continental US)
const US_BOUNDS = { minLat: 24.5, maxLat: 49.5, minLng: -125.0, maxLng: -66.5 }

function projectPoint(lat: number, lng: number, width: number, height: number, padding = 40) {
  const x = padding + ((lng - US_BOUNDS.minLng) / (US_BOUNDS.maxLng - US_BOUNDS.minLng)) * (width - padding * 2)
  const y = padding + ((US_BOUNDS.maxLat - lat) / (US_BOUNDS.maxLat - US_BOUNDS.minLat)) * (height - padding * 2)
  return { x, y }
}

function getStatusColor(status: StoreLocation['status']) {
  switch (status) {
    case 'Published': return { fill: '#22c55e', bg: 'bg-green-500', label: 'text-green-700', labelBg: 'bg-green-50' }
    case 'In Review': return { fill: '#eab308', bg: 'bg-yellow-500', label: 'text-yellow-700', labelBg: 'bg-yellow-50' }
    case 'Draft': return { fill: '#ef4444', bg: 'bg-red-500', label: 'text-red-700', labelBg: 'bg-red-50' }
    case 'Archived': return { fill: '#9ca3af', bg: 'bg-gray-400', label: 'text-gray-700', labelBg: 'bg-gray-50' }
  }
}

function getRiskColor(risk: StoreLocation['riskScore']) {
  switch (risk) {
    case 'Low': return { glow: 'rgba(34,197,94,0.3)', icon: CheckCircle2, color: 'text-emerald-600' }
    case 'Medium': return { glow: 'rgba(234,179,8,0.3)', icon: MinusCircle, color: 'text-amber-600' }
    case 'High': return { glow: 'rgba(239,68,68,0.4)', icon: AlertTriangle, color: 'text-red-600' }
  }
}

function getPinSize(totalSqft: number) {
  if (totalSqft >= 40000) return 14
  if (totalSqft >= 25000) return 11
  if (totalSqft >= 15000) return 9
  return 7
}

// Lightweight US states outline paths (simplified continental US boundary)
const US_OUTLINE_POINTS = [
  // Approximate continental US border points (simplified polygon)
  { lat: 48.0, lng: -124.5 }, { lat: 49.0, lng: -123.0 }, { lat: 49.0, lng: -117.0 },
  { lat: 49.0, lng: -110.0 }, { lat: 49.0, lng: -104.0 }, { lat: 49.0, lng: -97.0 },
  { lat: 49.0, lng: -95.0 }, { lat: 48.0, lng: -89.0 }, { lat: 46.5, lng: -84.5 },
  { lat: 45.5, lng: -83.0 }, { lat: 43.5, lng: -82.0 }, { lat: 42.0, lng: -83.0 },
  { lat: 41.5, lng: -82.5 }, { lat: 42.0, lng: -79.0 }, { lat: 43.5, lng: -76.5 },
  { lat: 45.0, lng: -74.5 }, { lat: 45.0, lng: -71.0 }, { lat: 44.5, lng: -67.0 },
  { lat: 43.0, lng: -70.0 }, { lat: 42.0, lng: -70.0 }, { lat: 41.5, lng: -71.5 },
  { lat: 41.0, lng: -72.0 }, { lat: 40.5, lng: -74.0 }, { lat: 39.5, lng: -75.5 },
  { lat: 38.5, lng: -76.0 }, { lat: 37.0, lng: -76.0 }, { lat: 35.5, lng: -75.5 },
  { lat: 34.5, lng: -77.5 }, { lat: 33.0, lng: -79.0 }, { lat: 31.5, lng: -81.0 },
  { lat: 30.5, lng: -81.5 }, { lat: 28.0, lng: -80.5 }, { lat: 25.5, lng: -80.0 },
  { lat: 25.0, lng: -81.0 }, { lat: 26.0, lng: -82.0 }, { lat: 28.5, lng: -83.0 },
  { lat: 29.5, lng: -85.0 }, { lat: 30.0, lng: -88.0 }, { lat: 30.0, lng: -89.5 },
  { lat: 29.5, lng: -90.0 }, { lat: 29.0, lng: -91.0 }, { lat: 29.5, lng: -93.5 },
  { lat: 29.0, lng: -95.0 }, { lat: 27.5, lng: -97.0 }, { lat: 26.0, lng: -97.5 },
  { lat: 28.0, lng: -97.0 }, { lat: 30.0, lng: -97.5 }, { lat: 31.5, lng: -98.5 },
  { lat: 32.0, lng: -103.0 }, { lat: 32.0, lng: -106.5 }, { lat: 31.5, lng: -108.0 },
  { lat: 31.5, lng: -111.0 }, { lat: 32.5, lng: -114.5 }, { lat: 33.0, lng: -117.0 },
  { lat: 34.5, lng: -120.5 }, { lat: 36.0, lng: -122.0 }, { lat: 38.0, lng: -123.0 },
  { lat: 40.5, lng: -124.5 }, { lat: 42.0, lng: -124.5 }, { lat: 46.0, lng: -124.0 },
  { lat: 48.0, lng: -124.5 },
]

// State boundary hint lines (very simplified for major state borders)
const STATE_LINES = [
  // Horizontal-ish lines
  [{ lat: 42.0, lng: -80.0 }, { lat: 42.0, lng: -72.0 }], // NY/PA
  [{ lat: 39.7, lng: -80.5 }, { lat: 39.7, lng: -75.5 }], // PA/MD
  [{ lat: 36.5, lng: -84.0 }, { lat: 36.5, lng: -75.5 }], // NC/VA
  [{ lat: 35.0, lng: -90.5 }, { lat: 35.0, lng: -82.0 }], // TN line
  [{ lat: 41.0, lng: -90.0 }, { lat: 41.0, lng: -80.5 }], // OH/IN
  [{ lat: 37.0, lng: -102.0 }, { lat: 37.0, lng: -94.5 }], // KS/OK
  [{ lat: 42.5, lng: -96.5 }, { lat: 42.5, lng: -90.0 }], // IA/MN
  [{ lat: 46.0, lng: -104.0 }, { lat: 46.0, lng: -96.5 }], // ND/SD
  [{ lat: 40.0, lng: -104.0 }, { lat: 40.0, lng: -95.0 }], // NE/KS
  [{ lat: 33.0, lng: -92.0 }, { lat: 33.0, lng: -85.0 }], // MS/AL
  // Vertical-ish lines
  [{ lat: 49.0, lng: -104.0 }, { lat: 40.0, lng: -104.0 }], // CO/WY/MT
  [{ lat: 42.0, lng: -90.0 }, { lat: 36.5, lng: -90.0 }], // MO/IL
  [{ lat: 49.0, lng: -117.0 }, { lat: 42.0, lng: -117.0 }], // ID/WA/OR
  [{ lat: 42.0, lng: -111.0 }, { lat: 37.0, lng: -111.0 }], // UT/CO
  [{ lat: 36.5, lng: -84.0 }, { lat: 31.0, lng: -84.0 }], // GA/AL
]

// Region label positions
const REGION_LABELS = [
  { name: 'Northeast', lat: 42.5, lng: -73.0 },
  { name: 'Southeast', lat: 32.5, lng: -82.5 },
  { name: 'Midwest', lat: 43.0, lng: -90.0 },
  { name: 'South', lat: 32.0, lng: -97.0 },
  { name: 'West', lat: 40.0, lng: -116.0 },
]

interface StoreDetailPanelProps {
  store: StoreLocation
  onClose: () => void
}

function StoreDetailPanel({ store, onClose }: StoreDetailPanelProps) {
  const [selectedFpId, setSelectedFpId] = useState<string | null>(null)
  const navigateToCanvas = useNavigationStore((s) => s.navigateToCanvas)
  const statusColors = getStatusColor(store.status)
  const riskInfo = getRiskColor(store.riskScore)
  const RiskIcon = riskInfo.icon
  const storeFloorplans = demoFloorplanItems.filter(f => store.floorplanIds.includes(f.id))
  const selectedFp = storeFloorplans.find(fp => fp.id === selectedFpId) ?? null

  return (
    <div className="absolute right-0 top-0 bottom-0 w-80 bg-background border-l border-border shadow-xl z-20 flex flex-col animate-in slide-in-from-right-full duration-200">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground truncate">{store.name}</h3>
            <p className="text-sm text-muted-foreground">{store.city}, {store.state}</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded-md transition-colors shrink-0">
            <X className="size-4 text-muted-foreground" />
          </button>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", statusColors.label, statusColors.labelBg)}>
            {store.status}
          </span>
          <span className="text-xs text-muted-foreground">{store.format}</span>
        </div>
      </div>

      {/* KPI Snapshot */}
      <div className="p-4 border-b border-border">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">KPI Snapshot</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-muted/30 rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Selling Area</p>
            <p className="text-sm font-semibold text-foreground tabular-nums">{store.totalSqft.toLocaleString()} sqft</p>
          </div>
          <div className="bg-muted/30 rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Sales/sqft</p>
            <p className="text-sm font-semibold text-foreground tabular-nums">{store.salesPerSqft}</p>
          </div>
          <div className="bg-muted/30 rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Completion</p>
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-foreground tabular-nums">{store.completionPercent}%</p>
            </div>
            <div className="w-full h-1.5 bg-muted rounded-full mt-1.5">
              <div 
                className="h-full rounded-full bg-primary transition-all" 
                style={{ width: `${store.completionPercent}%` }}
              />
            </div>
          </div>
          <div className="bg-muted/30 rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Risk</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <RiskIcon className={cn("size-3.5", riskInfo.color)} />
              <p className={cn("text-sm font-semibold", riskInfo.color)}>{store.riskScore}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Store Floorplans */}
      <div className="flex-1 overflow-auto p-4">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
          Floorplans ({storeFloorplans.length})
        </p>
        {storeFloorplans.length > 0 ? (
          <div className="flex flex-col gap-2">
            {storeFloorplans.map(fp => {
              const isActive = selectedFpId === fp.id
              return (
                <button
                  key={fp.id}
                  onClick={() => setSelectedFpId(isActive ? null : fp.id)}
                  className={cn(
                    "p-3 rounded-lg border transition-colors cursor-pointer text-left w-full",
                    isActive
                      ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                      : "border-border hover:bg-muted/30"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <p className={cn("text-sm font-medium", isActive ? "text-primary" : "text-foreground")}>{fp.name}</p>
                    <span className="text-xs text-muted-foreground tabular-nums">v{fp.version}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-muted-foreground">{fp.sellingArea}</span>
                    <span className="text-xs text-muted-foreground">{fp.salesPerSqft}/sqft</span>
                  </div>
                  {isActive && (
                    <div className="flex items-center gap-1 mt-2 text-xs text-primary font-medium">
                      <CheckCircle2 className="size-3" />
                      Selected
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No floorplans linked to this store yet.</p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="p-4 border-t border-border flex flex-col gap-2">
        <button 
          disabled={!selectedFp}
          onClick={() => {
            if (selectedFp) {
              navigateToCanvas()
            }
          }}
          className={cn(
            "flex items-center justify-center gap-2 w-full px-3 py-2 text-sm font-medium rounded-lg transition-colors",
            selectedFp
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          )}
        >
          <ExternalLink className="size-3.5" />
          {selectedFp ? `Open "${selectedFp.name}"` : 'Select a Floorplan'}
        </button>
        <div className="flex gap-2">
          <button className="flex items-center justify-center gap-2 flex-1 px-3 py-2 text-sm font-medium border border-border text-foreground rounded-lg hover:bg-muted transition-colors">
            <GitCompare className="size-3.5" />
            Compare
          </button>
          <button className="flex items-center justify-center gap-2 flex-1 px-3 py-2 text-sm font-medium border border-border text-foreground rounded-lg hover:bg-muted transition-colors">
            <FolderOpen className="size-3.5" />
            Project
          </button>
        </div>
      </div>
    </div>
  )
}

export function FloorplanGeoMap() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoveredStore, setHoveredStore] = useState<StoreLocation | null>(null)
  const [selectedStore, setSelectedStore] = useState<StoreLocation | null>(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const obs = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect
      setDimensions({ width, height })
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const handlePinHover = useCallback((store: StoreLocation, e: React.MouseEvent) => {
    setHoveredStore(store)
    setTooltipPos({ x: e.clientX, y: e.clientY })
  }, [])

  // Build US outline path
  const outlinePath = US_OUTLINE_POINTS.map((p, i) => {
    const { x, y } = projectPoint(p.lat, p.lng, dimensions.width, dimensions.height)
    return `${i === 0 ? 'M' : 'L'}${x},${y}`
  }).join(' ') + ' Z'

  // Build state border paths
  const statePaths = STATE_LINES.map((line, i) => {
    const p1 = projectPoint(line[0].lat, line[0].lng, dimensions.width, dimensions.height)
    const p2 = projectPoint(line[1].lat, line[1].lng, dimensions.width, dimensions.height)
    return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} className="stroke-border" strokeWidth={0.5} strokeDasharray="4,3" />
  })

  // Region aggregation
  const regionStats = REGION_LABELS.map(region => {
    const stores = demoStoreLocations.filter(s => s.region === region.name)
    const avgCompletion = stores.length > 0
      ? Math.round(stores.reduce((a, s) => a + s.completionPercent, 0) / stores.length)
      : 0
    const riskCounts = { Low: 0, Medium: 0, High: 0 }
    stores.forEach(s => riskCounts[s.riskScore]++)
    const dominantRisk = (Object.entries(riskCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Low') as 'Low' | 'Medium' | 'High'
    return { ...region, storeCount: stores.length, avgCompletion, dominantRisk }
  })

  return (
    <div ref={containerRef} className="relative h-full w-full bg-muted/10 overflow-hidden">
      {/* Legend */}
      <div className="absolute top-3 left-3 z-10 bg-background/95 backdrop-blur-sm border border-border rounded-lg p-3 shadow-sm">
        <p className="text-xs font-medium text-foreground mb-2">Store Status</p>
        <div className="flex flex-col gap-1.5">
          {[
            { label: 'Published', color: 'bg-green-500' },
            { label: 'In Review', color: 'bg-yellow-500' },
            { label: 'Draft', color: 'bg-red-500' },
            { label: 'Archived', color: 'bg-gray-400' },
          ].map(s => (
            <div key={s.label} className="flex items-center gap-2">
              <div className={cn("size-2.5 rounded-full", s.color)} />
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 pt-2 border-t border-border">
          <p className="text-xs text-muted-foreground">Pin size = store area</p>
          <p className="text-xs text-muted-foreground">Glow = risk level</p>
        </div>
      </div>

      {/* Region Summary Badges -- shift left when detail panel is open */}
      <div
        className="absolute top-3 z-10 flex flex-col gap-1.5 transition-[right] duration-200"
        style={{ right: selectedStore ? 320 + 8 : 12 }}
      >
        {regionStats.map(r => {
          const riskColors = getRiskColor(r.dominantRisk)
          return (
            <div key={r.name} className="bg-background/95 backdrop-blur-sm border border-border rounded-md px-3 py-1.5 shadow-sm flex items-center gap-3">
              <span className="text-xs font-medium text-foreground w-20">{r.name}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{r.storeCount} stores</span>
              <div className="flex items-center gap-1">
                <div className="w-12 h-1.5 bg-muted rounded-full">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${r.avgCompletion}%` }} />
                </div>
                <span className="text-xs text-muted-foreground tabular-nums w-8">{r.avgCompletion}%</span>
              </div>
              <riskColors.icon className={cn("size-3", riskColors.color)} />
            </div>
          )
        })}
      </div>

      {/* SVG Map */}
      <svg 
        width={dimensions.width} 
        height={dimensions.height} 
        viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
        className="absolute inset-0"
      >
        {/* US outline fill */}
        <path d={outlinePath} className="fill-muted/40 stroke-border" strokeWidth={1.5} />

        {/* State borders */}
        {statePaths}

        {/* Region labels */}
        {regionStats.map(r => {
          const { x, y } = projectPoint(r.lat, r.lng, dimensions.width, dimensions.height)
          return (
            <text
              key={r.name}
              x={x} y={y}
              textAnchor="middle"
              className="fill-muted-foreground/30 text-[10px] font-medium uppercase tracking-widest select-none pointer-events-none"
            >
              {r.name}
            </text>
          )
        })}

        {/* Store pins with risk glow */}
        {demoStoreLocations.map(store => {
          const { x, y } = projectPoint(store.lat, store.lng, dimensions.width, dimensions.height)
          const statusColor = getStatusColor(store.status)
          const riskInfo = getRiskColor(store.riskScore)
          const size = getPinSize(store.totalSqft)
          const isHovered = hoveredStore?.id === store.id
          const isSelected = selectedStore?.id === store.id

          return (
            <g
              key={store.id}
              onMouseEnter={(e) => handlePinHover(store, e)}
              onMouseLeave={() => setHoveredStore(null)}
              onClick={() => setSelectedStore(store)}
              className="cursor-pointer"
            >
              {/* Risk glow */}
              <circle cx={x} cy={y} r={size + 6} fill={riskInfo.glow} opacity={isHovered || isSelected ? 0.8 : 0.4} />
              {/* Selection ring */}
              {isSelected && <circle cx={x} cy={y} r={size + 3} fill="none" stroke={statusColor.fill} strokeWidth={2} opacity={0.6} />}
              {/* Pin */}
              <circle
                cx={x} cy={y} r={isHovered ? size + 2 : size}
                fill={statusColor.fill}
                stroke="white" strokeWidth={2}
                className="transition-all duration-150"
                style={{ filter: isHovered ? 'brightness(1.15)' : undefined }}
              />
              {/* Completion indicator arc */}
              {size >= 9 && (
                <circle
                  cx={x} cy={y} r={size - 2}
                  fill="none"
                  stroke="white"
                  strokeWidth={1.5}
                  strokeDasharray={`${(store.completionPercent / 100) * 2 * Math.PI * (size - 2)} ${2 * Math.PI * (size - 2)}`}
                  strokeDashoffset={0}
                  transform={`rotate(-90 ${x} ${y})`}
                  opacity={0.6}
                />
              )}
            </g>
          )
        })}
      </svg>

      {/* Hover Tooltip */}
      {hoveredStore && !selectedStore && (
        <div 
          className="fixed z-50 pointer-events-none"
          style={{ left: tooltipPos.x + 16, top: tooltipPos.y - 8 }}
        >
          <div className="bg-foreground text-background rounded-lg shadow-xl p-3 min-w-[220px]">
            <div className="flex items-center gap-2 mb-1.5">
              <MapPin className="size-3.5" />
              <span className="font-semibold text-sm">{hoveredStore.name}</span>
            </div>
            <p className="text-xs opacity-70 mb-2">{hoveredStore.city}, {hoveredStore.state}</p>
            <div className="flex flex-col gap-1">
              {hoveredStore.floorplanIds.length > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="opacity-60">Active Floorplan</span>
                  <span>{demoFloorplanItems.find(f => hoveredStore.floorplanIds.includes(f.id))?.name || '-'}</span>
                </div>
              )}
              <div className="flex justify-between text-xs">
                <span className="opacity-60">Completion</span>
                <span>{hoveredStore.completionPercent}%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="opacity-60">Sales/sqft</span>
                <span>{hoveredStore.salesPerSqft}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="opacity-60">Risk</span>
                <span>{hoveredStore.riskScore}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Store Detail Slide Panel */}
      {selectedStore && (
        <StoreDetailPanel store={selectedStore} onClose={() => setSelectedStore(null)} />
      )}

      {/* Store count badge */}
      <div className="absolute bottom-3 left-3 z-10 bg-background/95 backdrop-blur-sm border border-border rounded-md px-3 py-1.5 shadow-sm">
        <div className="flex items-center gap-2">
          <TrendingUp className="size-3.5 text-primary" />
          <span className="text-xs text-foreground font-medium">{demoStoreLocations.length} Stores</span>
          <span className="text-xs text-muted-foreground">across {new Set(demoStoreLocations.map(s => s.region)).size} regions</span>
        </div>
      </div>
    </div>
  )
}
