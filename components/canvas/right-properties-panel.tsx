'use client'

import React from "react"

import { useState, useRef, useCallback } from 'react'
import { PinOff, X, MousePointerClick, Pin, LayoutGrid, ChevronDown, ArrowLeft, ArrowRight } from 'lucide-react'
import { useUIStore, highlightPresets, highlightPresetOptions, type PinnedPanel, type HighlightPreset } from '@/lib/canvas/ui-store'
import { cn } from '@/lib/utils'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { PanelExpander, getPanelWidth } from './panel-expander'

interface PositionData {
  id: string
  name: string
  upc: string
  hFacings: string
  vFacings: string
  dFacings: string
  orientation: string
  x: string
  y: string
  height: string
  width: string
  merchStyle: string
  z: string
  unit: string
  depth: string
}

interface FixtureData {
  id: string
  name: string
  type: string
  width: string
  height: string
  depth: string
  material: string
  loadCapacity: string
  color: string
  position: string
  segment: string
}

// Empty state component for positions
function EmptyPositionState() {
  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
      <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
        <MousePointerClick className="size-6 text-muted-foreground/60" />
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">
        Please select any of the positions to view its properties
      </p>
    </div>
  )
}

// Empty state component for fixtures
function EmptyFixtureState() {
  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
      <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
        <MousePointerClick className="size-6 text-muted-foreground/60" />
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">
        Please select any of the fixtures to view its properties
      </p>
    </div>
  )
}

// Panel content - always shows properties since panel data is the selected object
function PanelContent({ data }: { data: PositionData }) {
  return (
    <div className="px-4 py-3 space-y-2.5">
      {/* Name - Full width */}
      <div>
        <div className="text-xs text-muted-foreground">Name</div>
        <div className="font-medium text-foreground text-sm">{data.name}</div>
      </div>
      
      {/* Two column grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
        <div>
          <div className="text-xs text-muted-foreground">ID</div>
          <div className="font-medium text-foreground text-sm">{data.id}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">UPC</div>
          <div className="font-medium text-foreground text-sm">{data.upc}</div>
        </div>
        
        <div>
          <div className="text-xs text-muted-foreground">HFacings</div>
          <div className="font-medium text-foreground text-sm">{data.hFacings}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">VFacings</div>
          <div className="font-medium text-foreground text-sm">{data.vFacings}</div>
        </div>
        
        <div>
          <div className="text-xs text-muted-foreground">DFacings</div>
          <div className="font-medium text-foreground text-sm">{data.dFacings}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Orientation</div>
          <div className="font-medium text-foreground text-sm">{data.orientation}</div>
        </div>
        
        <div>
          <div className="text-xs text-muted-foreground">X</div>
          <div className="font-medium text-foreground text-sm">{data.x}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Y</div>
          <div className="font-medium text-foreground text-sm">{data.y}</div>
        </div>
        
        <div>
          <div className="text-xs text-muted-foreground">Height</div>
          <div className="font-medium text-foreground text-sm">{data.height}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Width</div>
          <div className="font-medium text-foreground text-sm">{data.width}</div>
        </div>
        
        <div>
          <div className="text-xs text-muted-foreground">Merch Style</div>
          <div className="font-medium text-foreground text-sm">{data.merchStyle}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Z</div>
          <div className="font-medium text-foreground text-sm">{data.z}</div>
        </div>
        
        <div>
          <div className="text-xs text-muted-foreground">Unit</div>
          <div className="font-medium text-foreground text-sm">{data.unit}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Depth</div>
          <div className="font-medium text-foreground text-sm">{data.depth}</div>
        </div>
      </div>
    </div>
  )
}

// Fixture panel content - always shows properties since panel data is the selected object
function FixturePanelContent({ data }: { data: FixtureData }) {
  return (
    <div className="px-4 py-3 space-y-2.5">
      {/* Name - Full width */}
      <div>
        <div className="text-xs text-muted-foreground">Name</div>
        <div className="font-medium text-foreground text-sm">{data.name}</div>
      </div>
      
      {/* Two column grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
        <div>
          <div className="text-xs text-muted-foreground">ID</div>
          <div className="font-medium text-foreground text-sm">{data.id}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Type</div>
          <div className="font-medium text-foreground text-sm">{data.type}</div>
        </div>
        
        <div>
          <div className="text-xs text-muted-foreground">Width</div>
          <div className="font-medium text-foreground text-sm">{data.width}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Height</div>
          <div className="font-medium text-foreground text-sm">{data.height}</div>
        </div>
        
        <div>
          <div className="text-xs text-muted-foreground">Depth</div>
          <div className="font-medium text-foreground text-sm">{data.depth}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Material</div>
          <div className="font-medium text-foreground text-sm">{data.material}</div>
        </div>
        
        <div>
          <div className="text-xs text-muted-foreground">Load Capacity</div>
          <div className="font-medium text-foreground text-sm">{data.loadCapacity}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Color</div>
          <div className="font-medium text-foreground text-sm">{data.color}</div>
        </div>
        
        <div>
          <div className="text-xs text-muted-foreground">Position</div>
          <div className="font-medium text-foreground text-sm">{data.position}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Segment</div>
          <div className="font-medium text-foreground text-sm">{data.segment}</div>
        </div>
      </div>
    </div>
  )
}

// Tab item component with unpin/close actions on hover for inactive tabs
function PanelTab({ 
  panel, 
  isActive, 
  onSelect, 
  onUnpin, 
  onClose 
}: { 
  panel: PinnedPanel
  isActive: boolean
  onSelect: () => void
  onUnpin: () => void
  onClose: () => void
}) {
  const [isHovered, setIsHovered] = useState(false)
  const label = panel.type === 'fixture' ? 'Fixture' : 'Position'
  
  return (
    <div 
      className={`
        relative flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors
        ${isActive 
          ? 'bg-card border-b-2 border-primary text-foreground font-semibold' 
          : 'bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted/50'
        }
      `}
      onClick={onSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <span className="text-sm">{label}</span>
      
      {/* Show unpin/close: always for active tab, on hover for inactive tabs */}
      {(isActive || isHovered) && (
        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                className={`p-1 rounded transition-colors ${isActive ? 'hover:bg-muted' : 'hover:bg-muted/80'}`}
                onClick={(e) => {
                  e.stopPropagation()
                  onUnpin()
                }}
              >
                <PinOff className="size-3" />
              </button>
            </TooltipTrigger>
            <TooltipContent>Unpin</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                className={`p-1 rounded transition-colors ${isActive ? 'hover:bg-muted' : 'hover:bg-muted/80'}`}
                onClick={(e) => {
                  e.stopPropagation()
                  onClose()
                }}
              >
                <X className="size-3" />
              </button>
            </TooltipTrigger>
            <TooltipContent>Close</TooltipContent>
          </Tooltip>
        </div>
      )}
    </div>
  )
}

// Active panel header with full controls
function ActivePanelHeader({ 
  panel, 
  onUnpin, 
  onClose 
}: { 
  panel: PinnedPanel
  onUnpin: () => void
  onClose: () => void
}) {
  const label = panel.type === 'fixture' ? 'Fixture' : 'Position'
  
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
      <span className="font-semibold text-foreground">{label}</span>
      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <button className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="4" y="4" width="6" height="16" rx="1" />
                <rect x="14" y="4" width="6" height="16" rx="1" />
              </svg>
            </button>
          </TooltipTrigger>
          <TooltipContent>Column Selector</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <button 
              className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              onClick={onUnpin}
            >
              <PinOff className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent>Unpin Panel</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <button 
              className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              onClick={onClose}
            >
              <X className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent>Close Panel</TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}

// RightPropertiesPanel is now replaced by UnifiedRightPanel in unified-right-panel.tsx

// Floating panel component for unpinned panels
function FloatingPositionPanel({ 
  panel, 
  onClose,
  onPin,
  index,
}: { 
  panel: PinnedPanel
  onClose: () => void
  onPin: () => void
  index: number
}) {
  const data = panel.data as unknown as PositionData
  const selectedPositionId = useUIStore((s) => s.selectedPositionId)
  const isSelected = selectedPositionId === panel.id
  
  // Calculate initial offset position based on index for stacking
  const initialX = 400 + (index * 30)
  const initialY = 200 + (index * 30)
  
  // Dragging state
  const [position, setPosition] = useState({ x: initialX, y: initialY })
  const [isDragging, setIsDragging] = useState(false)
  const dragOffset = useRef({ x: 0, y: 0 })
  
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Only start drag if clicking on the header area (not buttons)
    if ((e.target as HTMLElement).closest('button')) return
    
    setIsDragging(true)
    dragOffset.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    }
    
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({
        x: e.clientX - dragOffset.current.x,
        y: e.clientY - dragOffset.current.y,
      })
    }
    
    const handleMouseUp = () => {
      setIsDragging(false)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
    
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }, [position.x, position.y])
  
  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="fixed z-[100] bg-white rounded-xl shadow-xl border border-border min-w-[280px] max-h-[80vh] flex flex-col overscroll-y-contain"
        style={{ 
          left: position.x,
          top: position.y,
          cursor: isDragging ? 'grabbing' : 'default',
        }}
        onClick={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div 
          className="flex items-center justify-between px-4 py-3 border-b border-border cursor-grab active:cursor-grabbing flex-shrink-0"
          onMouseDown={handleMouseDown}
        >
          <span className="font-semibold text-foreground select-none">Position</span>
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="4" y="4" width="6" height="16" rx="1" />
                    <rect x="14" y="4" width="6" height="16" rx="1" />
                  </svg>
                </button>
              </TooltipTrigger>
              <TooltipContent>Column Selector</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                  onClick={onPin}
                >
                  <Pin className="size-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Pin to Right Panel</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                  onClick={onClose}
                >
                  <X className="size-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Close Panel</TooltipContent>
            </Tooltip>
          </div>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {isSelected ? (
            <div className="px-4 py-3 space-y-2.5">
              <div>
                <div className="text-xs text-muted-foreground">Name</div>
                <div className="font-medium text-foreground text-sm">{data.name}</div>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                <div>
                  <div className="text-xs text-muted-foreground">ID</div>
                  <div className="font-medium text-foreground text-sm">{data.id}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">UPC</div>
                  <div className="font-medium text-foreground text-sm">{data.upc}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">HFacings</div>
                  <div className="font-medium text-foreground text-sm">{data.hFacings}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">VFacings</div>
                  <div className="font-medium text-foreground text-sm">{data.vFacings}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">DFacings</div>
                  <div className="font-medium text-foreground text-sm">{data.dFacings}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Orientation</div>
                  <div className="font-medium text-foreground text-sm">{data.orientation}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">X</div>
                  <div className="font-medium text-foreground text-sm">{data.x}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Y</div>
                  <div className="font-medium text-foreground text-sm">{data.y}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Height</div>
                  <div className="font-medium text-foreground text-sm">{data.height}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Width</div>
                  <div className="font-medium text-foreground text-sm">{data.width}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Merch Style</div>
                  <div className="font-medium text-foreground text-sm">{data.merchStyle}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Z</div>
                  <div className="font-medium text-foreground text-sm">{data.z}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Unit</div>
                  <div className="font-medium text-foreground text-sm">{data.unit}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Depth</div>
                  <div className="font-medium text-foreground text-sm">{data.depth}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
              <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
                <MousePointerClick className="size-6 text-muted-foreground/60" />
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Please select any of the positions to view its properties
              </p>
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}

// Floating fixture panel component
function FloatingFixturePanel({ 
  panel, 
  onClose,
  onPin,
  index,
}: { 
  panel: PinnedPanel
  onClose: () => void
  onPin: () => void
  index: number
}) {
  const data = panel.data as unknown as FixtureData
  const selectedFixtureId = useUIStore((s) => s.selectedFixtureId)
  const isSelected = selectedFixtureId === panel.id
  
  // Calculate initial offset position based on index for stacking
  const initialX = 400 + (index * 30)
  const initialY = 200 + (index * 30)
  
  // Dragging state
  const [position, setPosition] = useState({ x: initialX, y: initialY })
  const [isDragging, setIsDragging] = useState(false)
  const dragOffset = useRef({ x: 0, y: 0 })
  
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return
    
    setIsDragging(true)
    dragOffset.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    }
    
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({
        x: e.clientX - dragOffset.current.x,
        y: e.clientY - dragOffset.current.y,
      })
    }
    
    const handleMouseUp = () => {
      setIsDragging(false)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
    
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }, [position.x, position.y])
  
  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="fixed z-[100] bg-white rounded-xl shadow-xl border border-border min-w-[280px] max-h-[80vh] flex flex-col overscroll-y-contain"
        style={{ 
          left: position.x,
          top: position.y,
          cursor: isDragging ? 'grabbing' : 'default',
        }}
        onClick={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div 
          className="flex items-center justify-between px-4 py-3 border-b border-border cursor-grab active:cursor-grabbing flex-shrink-0"
          onMouseDown={handleMouseDown}
        >
          <span className="font-semibold text-foreground select-none">Fixture</span>
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="4" y="4" width="6" height="16" rx="1" />
                    <rect x="14" y="4" width="6" height="16" rx="1" />
                  </svg>
                </button>
              </TooltipTrigger>
              <TooltipContent>Column Selector</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                  onClick={onPin}
                >
                  <Pin className="size-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Pin to Right Panel</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                  onClick={onClose}
                >
                  <X className="size-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Close Panel</TooltipContent>
            </Tooltip>
          </div>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {isSelected ? (
            <div className="px-4 py-3 space-y-2.5">
              <div>
                <div className="text-xs text-muted-foreground">Name</div>
                <div className="font-medium text-foreground text-sm">{data.name}</div>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                <div>
                  <div className="text-xs text-muted-foreground">ID</div>
                  <div className="font-medium text-foreground text-sm">{data.id}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Type</div>
                  <div className="font-medium text-foreground text-sm">{data.type}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Width</div>
                  <div className="font-medium text-foreground text-sm">{data.width}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Height</div>
                  <div className="font-medium text-foreground text-sm">{data.height}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Depth</div>
                  <div className="font-medium text-foreground text-sm">{data.depth}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Material</div>
                  <div className="font-medium text-foreground text-sm">{data.material}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Load Capacity</div>
                  <div className="font-medium text-foreground text-sm">{data.loadCapacity}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Color</div>
                  <div className="font-medium text-foreground text-sm">{data.color}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Position</div>
                  <div className="font-medium text-foreground text-sm">{data.position}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Segment</div>
                  <div className="font-medium text-foreground text-sm">{data.segment}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
              <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
                <MousePointerClick className="size-6 text-muted-foreground/60" />
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Please select any of the fixtures to view its properties
              </p>
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}

// ============ Floating Highlights Panel ============
function FloatingHighlightsPanel({ 
  panel, 
  index, 
  onClose, 
  onPin 
}: { 
  panel: PinnedPanel
  index: number
  onClose: () => void
  onPin: () => void 
}) {
  const [position, setPosition] = useState({ x: 100 + index * 30, y: 100 + index * 30 })
  const [isDragging, setIsDragging] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dragStartRef = useRef({ x: 0, y: 0 })
  const highlightPreset = useUIStore((s) => s.highlightPreset)
  const setHighlightPreset = useUIStore((s) => s.setHighlightPreset)
  const toggleVisibility = useUIStore((s) => s.toggleVisibility)
  
  const currentPreset = highlightPresets[highlightPreset]
  const currentPresetIndex = highlightPresetOptions.findIndex(p => p.value === highlightPreset)
  
  const handlePrevious = () => {
    const prevIndex = currentPresetIndex > 0 ? currentPresetIndex - 1 : highlightPresetOptions.length - 1
    setHighlightPreset(highlightPresetOptions[prevIndex].value)
  }
  
  const handleNext = () => {
    const nextIndex = currentPresetIndex < highlightPresetOptions.length - 1 ? currentPresetIndex + 1 : 0
    setHighlightPreset(highlightPresetOptions[nextIndex].value)
  }
  
  const handleClear = () => {
    toggleVisibility('highlights')
  }
  
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return
    setIsDragging(true)
    dragStartRef.current = { x: e.clientX - position.x, y: e.clientY - position.y }
  }, [position])
  
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return
    setPosition({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y
    })
  }, [isDragging])
  
  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])
  
  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="fixed z-30 w-[280px] bg-card border border-border rounded-lg shadow-xl overflow-hidden"
        style={{ left: position.x, top: position.y }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Header */}
        <div 
          className="flex items-center justify-between px-4 py-3 bg-muted/30 border-b border-border cursor-move"
          onMouseDown={handleMouseDown}
        >
          <span className="font-semibold text-foreground">Highlights</span>
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                  onClick={onPin}
                >
                  <Pin className="size-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Pin to Right Panel</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                  onClick={onClose}
                >
                  <X className="size-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Close Panel</TooltipContent>
            </Tooltip>
          </div>
        </div>
        
        {/* Content */}
        <div className="max-h-[400px] overflow-y-auto overscroll-y-contain" onWheel={(e) => e.stopPropagation()}>
          {/* Dropdown and Clear */}
          <div className="px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <button
                  className="w-full flex items-center gap-2 px-3 py-2 border border-border rounded-md bg-card hover:bg-muted/50 transition-colors"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  <LayoutGrid className="size-4 text-muted-foreground" />
                  <span className="flex-1 text-left text-sm">{currentPreset.label}</span>
                  <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", isDropdownOpen && "rotate-180")} />
                </button>
                
                {isDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-md shadow-lg z-10">
                    {highlightPresetOptions.map((option) => (
                      <button
                        key={option.value}
                        className={cn(
                          "w-full px-3 py-2 text-left text-sm hover:bg-muted/50 transition-colors first:rounded-t-md last:rounded-b-md",
                          option.value === highlightPreset && "bg-muted"
                        )}
                        onClick={() => {
                          setHighlightPreset(option.value)
                          setIsDropdownOpen(false)
                        }}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <button
                className="px-4 py-2 bg-foreground text-background rounded-md text-sm font-medium hover:bg-foreground/90 transition-colors"
                onClick={handleClear}
              >
                Clear
              </button>
            </div>
            
            <div className="flex items-center justify-between mt-3">
              <button
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                onClick={handlePrevious}
              >
                <ArrowLeft className="size-4" />
                <span>Previous</span>
              </button>
              <button
                className="flex items-center gap-1 text-sm text-foreground hover:text-foreground/80 transition-colors font-medium"
                onClick={handleNext}
              >
                <span>Next</span>
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
          
          {/* Legend items */}
          <div className="px-4 py-3">
            <div className="space-y-3">
              {currentPreset.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div 
                    className="w-6 h-6 rounded border border-border flex-shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}

export function FloatingPanels() {
  const floatingPanels = useUIStore((s) => s.floatingPanels)
  const closeFloatingPanel = useUIStore((s) => s.closeFloatingPanel)
  const pinPanel = useUIStore((s) => s.pinPanel)
  
  if (floatingPanels.length === 0) return null
  
  const handlePin = (panel: PinnedPanel) => {
    pinPanel(panel)
    closeFloatingPanel(panel.id)
  }
  
  return (
    <>
      {floatingPanels.map((panel, index) => {
        if (panel.type === 'fixture') {
          return (
            <FloatingFixturePanel
              key={panel.id}
              panel={panel}
              index={index}
              onClose={() => closeFloatingPanel(panel.id)}
              onPin={() => handlePin(panel)}
            />
          )
        }
        if (panel.type === 'highlights') {
          return (
            <FloatingHighlightsPanel
              key={panel.id}
              panel={panel}
              index={index}
              onClose={() => closeFloatingPanel(panel.id)}
              onPin={() => handlePin(panel)}
            />
          )
        }
        return (
          <FloatingPositionPanel
            key={panel.id}
            panel={panel}
            index={index}
            onClose={() => closeFloatingPanel(panel.id)}
            onPin={() => handlePin(panel)}
          />
        )
      })}
    </>
  )
}
