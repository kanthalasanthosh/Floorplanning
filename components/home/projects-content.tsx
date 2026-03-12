'use client'

import { useState } from 'react'
import { Search, LayoutGrid, List, FolderOpen, Plus, Settings, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { useNavigationStore } from '@/lib/canvas/navigation-store'
import { cn } from '@/lib/utils'
import { Checkbox } from '@/components/ui/checkbox'

const demoProjects = [
  { id: '1', name: 'Breakfast Cereals - Q4 2025', type: 'Retail', status: 'Ongoing', owner: 'Sarah Chen', floorplans: 12, completePercent: 78, salesImpact: '+4.2%', salesTrend: 'up' as const, endDate: '03/15/2026' },
  { id: '2', name: 'Dairy Products Refresh', type: 'Grocery', status: 'In Progress', owner: 'James Miller', floorplans: 8, completePercent: 45, salesImpact: '+1.8%', salesTrend: 'up' as const, endDate: '04/22/2026' },
  { id: '3', name: 'Beverage Aisle Redesign', type: 'Superstore', status: 'Completed', owner: 'Lisa Park', floorplans: 24, completePercent: 100, salesImpact: '+6.5%', salesTrend: 'up' as const, endDate: '01/30/2026' },
  { id: '4', name: 'Snacks Holiday Display', type: 'Seasonal', status: 'New', owner: 'Mark Thompson', floorplans: 6, completePercent: 10, salesImpact: '--', salesTrend: 'neutral' as const, endDate: '11/20/2026' },
  { id: '5', name: 'Organic Section Expansion', type: 'Grocery', status: 'Ongoing', owner: 'Sarah Chen', floorplans: 15, completePercent: 62, salesImpact: '+3.1%', salesTrend: 'up' as const, endDate: '05/10/2026' },
  { id: '6', name: 'Frozen Foods Overhaul', type: 'Retail', status: 'In Progress', owner: 'David Kim', floorplans: 18, completePercent: 33, salesImpact: '-0.5%', salesTrend: 'down' as const, endDate: '06/01/2026' },
  { id: '7', name: 'Pharmacy Wing Layout', type: 'Health', status: 'Ongoing', owner: 'Lisa Park', floorplans: 9, completePercent: 55, salesImpact: '+2.4%', salesTrend: 'up' as const, endDate: '04/05/2026' },
  { id: '8', name: 'Checkout Zone Optimization', type: 'Retail', status: 'Completed', owner: 'James Miller', floorplans: 4, completePercent: 100, salesImpact: '+8.1%', salesTrend: 'up' as const, endDate: '12/18/2025' },
]

function getStatusColor(status: string) {
  switch (status) {
    case 'Ongoing':
      return 'bg-amber-100 text-amber-700 border-amber-300'
    case 'In Progress':
      return 'bg-orange-100 text-orange-700 border-orange-300'
    case 'Completed':
      return 'bg-green-100 text-green-700 border-green-300'
    case 'New':
      return 'bg-gray-100 text-gray-700 border-gray-300'
    default:
      return 'bg-gray-100 text-gray-700 border-gray-300'
  }
}

function getCompleteBarColor(percent: number) {
  if (percent === 100) return 'bg-emerald-500'
  if (percent >= 60) return 'bg-amber-500'
  return 'bg-sky-500'
}

function SalesImpactCell({ impact, trend }: { impact: string; trend: 'up' | 'down' | 'neutral' }) {
  if (trend === 'neutral') {
    return <span className="flex items-center gap-1 text-sm text-muted-foreground"><Minus className="size-3" /> {impact}</span>
  }
  if (trend === 'up') {
    return <span className="flex items-center gap-1 text-sm text-emerald-600"><TrendingUp className="size-3.5" /> {impact}</span>
  }
  return <span className="flex items-center gap-1 text-sm text-red-500"><TrendingDown className="size-3.5" /> {impact}</span>
}

const GRID_COLS = 'grid-cols-[auto_minmax(0,2fr)_minmax(0,0.7fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,0.7fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_auto]'

export function ProjectsContent() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const navigateToCanvas = useNavigationStore((s) => s.navigateToCanvas)

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelectedIds(next)
  }

  const toggleSelectAll = () => {
    if (selectedIds.size === demoProjects.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(demoProjects.map(p => p.id)))
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <h1 className="text-xl text-foreground">Projects</h1>
        <button className="flex items-center gap-2 px-3 py-1.5 bg-foreground text-background rounded-md text-sm font-medium hover:bg-foreground/90 transition-colors">
          <Plus className="size-4" />
          New Project
        </button>
      </div>
      
      {/* Actions */}
      <div className="px-4 py-3 flex items-center justify-end gap-2 border-b border-border">
        <button className="p-2 hover:bg-muted rounded-md transition-colors">
          <Search className="size-4 text-muted-foreground" />
        </button>
        <div className="h-4 w-px bg-border mx-1" />
        <button 
          onClick={() => setViewMode('grid')}
          className={cn("p-2 rounded-md transition-colors", viewMode === 'grid' ? "bg-muted" : "hover:bg-muted")}
        >
          <LayoutGrid className="size-4 text-muted-foreground" />
        </button>
        <button 
          onClick={() => setViewMode('list')}
          className={cn("p-2 rounded-md transition-colors", viewMode === 'list' ? "bg-muted" : "hover:bg-muted")}
        >
          <List className="size-4 text-muted-foreground" />
        </button>
      </div>
      
      {/* Table Header */}
      <div className={cn(
        "px-4 py-2 grid gap-3 text-sm text-muted-foreground border-b border-border bg-muted/20",
        GRID_COLS
      )}>
        <div className="w-6 flex items-center">
          <Checkbox 
            checked={selectedIds.size === demoProjects.length && demoProjects.length > 0}
            onCheckedChange={toggleSelectAll}
          />
        </div>
        <div>Project</div>
        <div>Type</div>
        <div>Status</div>
        <div>Owner</div>
        <div>Floorplans</div>
        <div>{'Complete %'}</div>
        <div>Sales Impact</div>
        <div>End Date</div>
        <div className="w-8 flex items-center justify-center">
          <Settings className="size-3.5 text-muted-foreground/60" />
        </div>
      </div>
      
      {/* Table Body */}
      <div className="flex-1 overflow-auto">
        {demoProjects.map((project) => (
          <div 
            key={project.id}
            className={cn(
              "px-4 py-3 grid gap-3 items-center border-b border-border hover:bg-muted/30 transition-colors",
              GRID_COLS
            )}
          >
            <div className="w-6 flex items-center">
              <Checkbox 
                checked={selectedIds.has(project.id)}
                onCheckedChange={() => toggleSelect(project.id)}
              />
            </div>
            <div 
              className="flex items-center gap-2.5 cursor-pointer min-w-0"
              onClick={navigateToCanvas}
            >
              <FolderOpen className="size-4 shrink-0 text-muted-foreground" />
              <span className="text-sm text-primary hover:underline truncate">{project.name}</span>
            </div>
            <div className="text-sm text-muted-foreground truncate">{project.type}</div>
            <div>
              <span className={cn("text-xs px-2 py-1 rounded border whitespace-nowrap", getStatusColor(project.status))}>
                {project.status}
              </span>
            </div>
            <div className="text-sm text-muted-foreground truncate">{project.owner}</div>
            <div className="text-sm text-muted-foreground tabular-nums">{project.floorplans}</div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                <div 
                  className={cn("h-full rounded-full transition-all", getCompleteBarColor(project.completePercent))} 
                  style={{ width: `${project.completePercent}%` }} 
                />
              </div>
              <span className="text-xs text-muted-foreground tabular-nums w-8 text-right">{project.completePercent}%</span>
            </div>
            <div>
              <SalesImpactCell impact={project.salesImpact} trend={project.salesTrend} />
            </div>
            <div className="text-sm text-muted-foreground tabular-nums">{project.endDate}</div>
            <div className="w-8" />
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="px-4 py-3 flex items-center justify-end gap-4 border-t border-border text-sm text-muted-foreground">
        <span>Rows per page: 20</span>
        <span>1-{demoProjects.length} of {demoProjects.length}</span>
        <div className="flex items-center gap-1">
          <button className="px-2 py-1 hover:bg-muted rounded">{'<'}</button>
          <button className="px-2 py-1 bg-muted rounded">1</button>
          <button className="px-2 py-1 hover:bg-muted rounded">{'>'}</button>
        </div>
      </div>
    </div>
  )
}
