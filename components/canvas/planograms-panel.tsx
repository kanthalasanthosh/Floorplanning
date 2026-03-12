'use client'

import { ChevronDown, LayoutGrid, PanelRightClose } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore, demoFloorplans } from '@/lib/canvas/ui-store'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

function FloorplanThumbnail() {
  return (
    <div className="w-14 h-9 bg-amber-50 rounded border border-amber-200 flex items-center justify-center overflow-hidden">
      <div className="flex gap-0.5">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex flex-col gap-0.5">
            {[...Array(2)].map((_, j) => (
              <div 
                key={j} 
                className="w-2.5 h-2.5 bg-amber-200 border border-amber-300 rounded-[1px]"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function FloorplansPanel() {
  const isPanelOpen = useUIStore((s) => s.isFloorplansPanelOpen)
  const selectedFloorplanId = useUIStore((s) => s.selectedFloorplanId)
  const closeFloorplansPanel = useUIStore((s) => s.closeFloorplansPanel)
  const setSelectedFloorplan = useUIStore((s) => s.setSelectedFloorplan)
  
  if (!isPanelOpen) return null
  
  return (
    <div className="absolute top-0 left-0 bottom-8 z-20 w-2/12 min-w-[200px] bg-card border-r border-border flex flex-col">
      {/* Panel Header */}
      <div className="flex items-center justify-between px-3 py-2">
        <div className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="toolbar-icon-btn">
                <LayoutGrid className="text-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>All Projects</DropdownMenuItem>
              <DropdownMenuItem>Recent</DropdownMenuItem>
              <DropdownMenuItem>Favorites</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <ChevronDown className="size-4 text-muted-foreground" />
        </div>
        
        <button 
          className="toolbar-icon-btn"
          onClick={closeFloorplansPanel}
        >
          <PanelRightClose className="text-foreground" />
        </button>
      </div>
      
      {/* Project Title */}
      <div className="px-4 pt-1 pb-3">
        <h2 className="text-base font-semibold text-foreground">Breakfast Cereals</h2>
        <p className="text-sm text-muted-foreground">
          {String(demoFloorplans.length).padStart(2, '0')} Floorplans
        </p>
      </div>
      
      {/* Divider */}
      <div className="mx-3 h-px bg-border" />
      
      {/* Floorplans List */}
      <div className="flex-1 overflow-y-auto p-2">
        {demoFloorplans.map((floorplan) => {
          const isSelected = selectedFloorplanId === floorplan.id
          
          return (
            <button
              key={floorplan.id}
              className={cn(
                'w-full flex items-center gap-3 p-2 rounded-lg transition-colors text-left',
                isSelected 
                  ? 'bg-primary/5 border-2 border-primary' 
                  : 'hover:bg-muted border-2 border-transparent'
              )}
              onClick={() => setSelectedFloorplan(floorplan.id)}
            >
              <FloorplanThumbnail />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-foreground truncate">
                  {floorplan.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {floorplan.segmentCount} Segments
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
