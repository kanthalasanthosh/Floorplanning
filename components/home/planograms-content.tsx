'use client'

import { useState } from 'react'
import { Search, LayoutGrid, MapPin, Copy, Download, Grid3X3, AlertTriangle, CheckCircle2, MinusCircle } from 'lucide-react'
import { FloorplanGeoMap } from './floorplan-geo-map'
import { useNavigationStore, demoFloorplanItems, type FloorplanItem } from '@/lib/canvas/navigation-store'
import { cn } from '@/lib/utils'
import { Checkbox } from '@/components/ui/checkbox'

type FloorplanFilter = 'all' | 'in-progress' | 'live' | 'historic'

const filterTabs: { id: FloorplanFilter; label: string; color: string }[] = [
  { id: 'in-progress', label: 'In Progress', color: 'bg-amber-500' },
  { id: 'live', label: 'Live', color: 'bg-green-500' },
  { id: 'historic', label: 'Historic', color: 'bg-gray-400' },
]

function getStatusColor(status: FloorplanItem['status']) {
  switch (status) {
    case 'New':
      return 'bg-gray-100 text-gray-700 border-gray-300'
    case 'Draft':
      return 'bg-blue-50 text-blue-700 border-blue-300'
    case 'In Progress':
      return 'bg-orange-100 text-orange-700 border-orange-300'
    case 'Approved':
      return 'bg-emerald-50 text-emerald-700 border-emerald-300'
    case 'Completed':
      return 'bg-green-100 text-green-700 border-green-300'
    default:
      return 'bg-gray-100 text-gray-700 border-gray-300'
  }
}

function getRiskIndicator(risk: FloorplanItem['risk']) {
  switch (risk) {
    case 'Low':
      return <span className="flex items-center gap-1.5 text-emerald-600"><CheckCircle2 className="size-3.5" /> Low</span>
    case 'Medium':
      return <span className="flex items-center gap-1.5 text-amber-600"><MinusCircle className="size-3.5" /> Medium</span>
    case 'High':
      return <span className="flex items-center gap-1.5 text-red-600"><AlertTriangle className="size-3.5" /> High</span>
  }
}

export function FloorplansContent() {
  const [filter, setFilter] = useState<FloorplanFilter>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const navigateToCanvas = useNavigationStore((s) => s.navigateToCanvas)
  
  const filteredItems = filter === 'all' 
    ? demoFloorplanItems 
    : demoFloorplanItems.filter(item => {
        if (filter === 'in-progress') return item.status === 'In Progress' || item.status === 'New' || item.status === 'Draft'
        if (filter === 'live') return item.status === 'Approved' || item.status === 'Completed'
        return true
      })
  
  const getCounts = (filterId: FloorplanFilter) => {
    if (filterId === 'in-progress') return demoFloorplanItems.filter(i => i.status === 'In Progress' || i.status === 'New' || i.status === 'Draft').length
    if (filterId === 'live') return demoFloorplanItems.filter(i => i.status === 'Approved' || i.status === 'Completed').length
    if (filterId === 'historic') return 47
    return demoFloorplanItems.length
  }
  
  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds)
    if (newSet.has(id)) {
      newSet.delete(id)
    } else {
      newSet.add(id)
    }
    setSelectedIds(newSet)
  }
  
  const toggleSelectAll = () => {
    if (selectedIds.size === filteredItems.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(filteredItems.map(i => i.id)))
    }
  }
  
  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border">
        <h1 className="text-xl text-foreground">Floorplans</h1>
      </div>
      
      {/* Filters and Actions */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-border">
        {/* Filter Tabs */}
        <div className="flex items-center gap-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm border transition-colors",
                filter === tab.id
                  ? "bg-muted border-border text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              <div className={cn("size-2 rounded-full", tab.color)} />
              <span>{tab.label}</span>
              <span className="text-muted-foreground">({getCounts(tab.id).toString().padStart(2, '0')})</span>
            </button>
          ))}
        </div>
        
        {/* Actions */}
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-muted rounded-md transition-colors">
            <Search className="size-4 text-muted-foreground" />
          </button>
          <button className="p-2 hover:bg-muted rounded-md transition-colors">
            <Copy className="size-4 text-muted-foreground" />
          </button>
          <button className="p-2 hover:bg-muted rounded-md transition-colors">
            <Download className="size-4 text-muted-foreground" />
          </button>
          <div className="h-4 w-px bg-border mx-1" />
          <button 
            onClick={() => setViewMode('grid')}
            className={cn("p-2 rounded-md transition-colors", viewMode === 'grid' ? "bg-muted" : "hover:bg-muted")}
          >
            <LayoutGrid className="size-4 text-muted-foreground" />
          </button>
          <button 
            onClick={() => setViewMode('map')}
            className={cn("p-2 rounded-md transition-colors", viewMode === 'map' ? "bg-muted" : "hover:bg-muted")}
          >
            <MapPin className="size-4 text-muted-foreground" />
          </button>
        </div>
      </div>
      
      {/* Map View */}
      {viewMode === 'map' && (
        <div className="flex-1 overflow-hidden">
          <FloorplanGeoMap />
        </div>
      )}

      {/* Table Header */}
      {viewMode === 'grid' && <div className="px-4 py-2 grid grid-cols-[auto_minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,0.4fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.6fr)_minmax(0,0.6fr)_minmax(0,0.9fr)] gap-3 text-sm text-muted-foreground border-b border-border bg-muted/20">
        <div className="w-6">
          <Checkbox 
            checked={selectedIds.size === filteredItems.length && filteredItems.length > 0}
            onCheckedChange={toggleSelectAll}
          />
        </div>
        <div>Floorplan</div>
        <div>Store</div>
        <div>Format</div>
        <div>Status</div>
        <div>Ver</div>
        <div>Selling Area</div>
        <div>Sales/sqft</div>
        <div>Alloc %</div>
        <div>Risk</div>
        <div>Last Modified</div>
      </div>}
      
      {/* Table Body */}
      {viewMode === 'grid' && <div className="flex-1 overflow-auto">
        {filteredItems.map((item) => (
          <div 
            key={item.id}
            className="px-4 py-3 grid grid-cols-[auto_minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,0.4fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.6fr)_minmax(0,0.6fr)_minmax(0,0.9fr)] gap-3 items-center border-b border-border hover:bg-muted/30 transition-colors"
          >
            <div className="w-6">
              <Checkbox 
                checked={selectedIds.has(item.id)}
                onCheckedChange={() => toggleSelect(item.id)}
              />
            </div>
            <div 
              className="flex items-center gap-2.5 cursor-pointer min-w-0"
              onClick={navigateToCanvas}
            >
              <Grid3X3 className="size-4 shrink-0 text-muted-foreground" />
              <span className="text-sm text-primary hover:underline truncate">{item.name}</span>
            </div>
            <div className="text-sm text-muted-foreground truncate">{item.store}</div>
            <div className="text-sm text-muted-foreground truncate">{item.format}</div>
            <div>
              <span className={cn("text-xs px-2 py-1 rounded border whitespace-nowrap", getStatusColor(item.status))}>
                {item.status}
              </span>
            </div>
            <div className="text-sm text-muted-foreground tabular-nums">v{item.version}</div>
            <div className="text-sm text-muted-foreground tabular-nums truncate">{item.sellingArea}</div>
            <div className="text-sm text-muted-foreground tabular-nums">{item.salesPerSqft}</div>
            <div className="text-sm text-muted-foreground tabular-nums">{item.allocPercent}</div>
            <div className="text-xs">{getRiskIndicator(item.risk)}</div>
            <div className="text-sm text-muted-foreground tabular-nums">{item.lastModified}</div>
          </div>
        ))}
      </div>}
      
      {/* Pagination */}
      {viewMode === 'grid' && <div className="px-4 py-3 flex items-center justify-end gap-4 border-t border-border text-sm text-muted-foreground">
        <span>Rows per page: 20</span>
        <span>1-{filteredItems.length} of {demoFloorplanItems.length}</span>
        <div className="flex items-center gap-1">
          <button className="px-2 py-1 hover:bg-muted rounded">{'<'}</button>
          <button className="px-2 py-1 bg-muted rounded">1</button>
          <button className="px-2 py-1 hover:bg-muted rounded">2</button>
          <button className="px-2 py-1 hover:bg-muted rounded">3</button>
          <button className="px-2 py-1 hover:bg-muted rounded">{'>'}</button>
        </div>
      </div>}
    </div>
  )
}
