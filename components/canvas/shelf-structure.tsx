'use client'

import React, { useState, useRef, useCallback, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Info, RefreshCw, Orbit, Box, Scissors, Copy, Clipboard, Trash2, ArrowLeft, Merge, ArrowLeftRight, X, Pin } from 'lucide-react'
import { useUIStore, highlightPresets } from '@/lib/canvas/ui-store'
import { useCanvasStore } from '@/lib/canvas/store'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'

// Cube orientation icons as SVG components
function CubeIcon({ variant, isActive }: { variant: number; isActive?: boolean }) {
  const fill = isActive ? '#1f2937' : 'none'
  const stroke = '#1f2937'
  
  // Different cube orientations
  const cubeVariants: Record<number, React.ReactNode> = {
    1: ( // Front-facing filled
      <svg viewBox="0 0 24 24" className="size-5" fill={fill} stroke={stroke} strokeWidth="1.5">
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" />
        <path d="M12 22V12" />
        <path d="M2 7l10 5 10-5" />
      </svg>
    ),
    2: ( // Rotated view 1
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke={stroke} strokeWidth="1.5">
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" />
        <path d="M12 22V12" />
        <path d="M2 7l10 5 10-5" />
        <path d="M7 4.5L17 9.5" strokeDasharray="2 2" />
      </svg>
    ),
    3: ( // Rotated view 2
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke={stroke} strokeWidth="1.5">
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" />
        <path d="M12 22V12" />
        <path d="M2 7l10 5 10-5" />
        <path d="M2 12l10 5" strokeDasharray="2 2" />
      </svg>
    ),
    4: ( // Rotated view 3
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke={stroke} strokeWidth="1.5">
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" />
        <path d="M12 22V12" />
        <path d="M2 7l10 5 10-5" />
        <path d="M22 12l-10 5" strokeDasharray="2 2" />
      </svg>
    ),
    5: ( // Rotated view 4
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke={stroke} strokeWidth="1.5">
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" />
        <path d="M12 22V12" />
        <path d="M2 7l10 5 10-5" />
        <path d="M12 2v10" strokeDasharray="2 2" />
      </svg>
    ),
    6: ( // Rotated view 5
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke={stroke} strokeWidth="1.5">
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" />
        <path d="M12 22V12" />
        <path d="M2 7l10 5 10-5" />
        <path d="M7 19.5L17 14.5" strokeDasharray="2 2" />
      </svg>
    ),
  }
  
  return cubeVariants[variant] || cubeVariants[1]
}

// Orientation submenu
function OrientationMenu({ onBack, onSelect, inverseScale = 1 }: { onBack: () => void; onSelect: (orientation: number) => void; inverseScale?: number }) {
  const [activeOrientation, setActiveOrientation] = useState(1)
  
  const handleSelect = (orientation: number) => {
    setActiveOrientation(orientation)
    onSelect(orientation)
  }
  
  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="absolute -top-14 left-1/2 z-50 origin-bottom"
        style={{ transform: `translateX(-50%) scale(${inverseScale})` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Invisible bridge to maintain hover - pointer-events-none allows clicks through */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 w-full h-14 pointer-events-none" />
        
        <div className="toolbar flex items-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                className="toolbar-icon-btn text-muted-foreground hover:text-foreground"
                onClick={onBack}
              >
                <ArrowLeft />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">Back</TooltipContent>
          </Tooltip>
          
          <div className="w-px h-6 bg-border mx-1" />
          
          {[1, 2, 3, 4, 5, 6].map((variant) => (
            <Tooltip key={variant}>
              <TooltipTrigger asChild>
                <button
                  className={cn(
                    "toolbar-icon-btn",
                    activeOrientation === variant 
                      ? "bg-muted text-foreground" 
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  onClick={() => handleSelect(variant)}
                >
                  <CubeIcon variant={variant} isActive={activeOrientation === variant} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top">Orientation {variant}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>
    </TooltipProvider>
  )
}

// Facings icon components
function FacingsIcon({ type }: { type: 'h-plus' | 'h-minus' | 'v-plus' | 'v-minus' | 'd-plus' | 'd-minus' }) {
  const icons: Record<string, React.ReactNode> = {
    'h-plus': (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="4" y="8" width="6" height="8" rx="1" />
        <rect x="14" y="8" width="6" height="8" rx="1" />
        <path d="M10 12h4" />
        <path d="M12 10v4" />
      </svg>
    ),
    'h-minus': (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="4" y="8" width="6" height="8" rx="1" />
        <rect x="14" y="8" width="6" height="8" rx="1" />
        <path d="M10 12h4" />
      </svg>
    ),
    'v-plus': (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="8" y="4" width="8" height="6" rx="1" />
        <rect x="8" y="14" width="8" height="6" rx="1" />
        <path d="M12 10v4" />
        <path d="M10 12h4" />
      </svg>
    ),
    'v-minus': (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="8" y="4" width="8" height="6" rx="1" />
        <rect x="8" y="14" width="8" height="6" rx="1" />
        <path d="M10 12h4" />
      </svg>
    ),
    'd-plus': (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 8l6-4 6 4v8l-6 4-6-4V8z" />
        <path d="M12 4v16" />
        <path d="M9 10h6" />
        <path d="M12 7v6" />
      </svg>
    ),
    'd-minus': (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 8l6-4 6 4v8l-6 4-6-4V8z" />
        <path d="M12 4v16" />
        <path d="M9 10h6" />
      </svg>
    ),
  }
  return <>{icons[type]}</>
}

// Facings submenu
function FacingsMenu({ onBack, onSelect, inverseScale = 1 }: { onBack: () => void; onSelect: (facingType: string) => void; inverseScale?: number }) {
  const facingGroups = [
    { type: 'h-plus', label: 'Increase Horizontal', group: 1 },
    { type: 'h-minus', label: 'Decrease Horizontal', group: 1 },
    { type: 'v-plus', label: 'Increase Vertical', group: 2 },
    { type: 'v-minus', label: 'Decrease Vertical', group: 2 },
    { type: 'd-plus', label: 'Increase Depth', group: 3 },
    { type: 'd-minus', label: 'Decrease Depth', group: 3 },
  ]
  
  let lastGroup = 0
  
  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="absolute -top-14 left-1/2 z-50 origin-bottom"
        style={{ transform: `translateX(-50%) scale(${inverseScale})` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Invisible bridge to maintain hover - pointer-events-none allows clicks through */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 w-full h-14 pointer-events-none" />
        
        <div className="toolbar flex items-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                className="toolbar-icon-btn text-muted-foreground hover:text-foreground"
                onClick={onBack}
              >
                <ArrowLeft />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">Back</TooltipContent>
          </Tooltip>
          
          <div className="w-px h-6 bg-border mx-1" />
          
          {facingGroups.map((item) => {
            const showDivider = item.group !== lastGroup && lastGroup !== 0
            lastGroup = item.group
            
            return (
              <React.Fragment key={item.type}>
                {showDivider && (
                  <div className="w-px h-6 bg-border mx-1" />
                )}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      className="toolbar-icon-btn text-muted-foreground hover:text-foreground"
                      onClick={() => onSelect(item.type)}
                    >
                      <FacingsIcon type={item.type as any} />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top">{item.label}</TooltipContent>
                </Tooltip>
              </React.Fragment>
            )
          })}
        </div>
      </div>
    </TooltipProvider>
  )
}

// Merge icon component
function MergeIcon({ type }: { type: 'left' | 'right' | 'both' }) {
  const icons: Record<string, React.ReactNode> = {
    'left': (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M15 4v16M9 4v16M4 12h5" />
        <path d="M7 9l-3 3 3 3" />
      </svg>
    ),
    'right': (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M9 4v16M15 4v16M15 12h5" />
        <path d="M17 9l3 3-3 3" />
      </svg>
    ),
    'both': (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 4v16M4 12h16" />
        <path d="M7 9l-3 3 3 3M17 9l3 3-3 3" />
      </svg>
    ),
  }
  return <>{icons[type]}</>
}

// Merge submenu for fixtures
function MergeFixtureMenu({ onBack, onSelect, inverseScale = 1 }: { onBack: () => void; onSelect: (mergeType: string) => void; inverseScale?: number }) {
  const mergeOptions = [
    { type: 'left', label: 'Merge Left' },
    { type: 'right', label: 'Merge Right' },
    { type: 'both', label: 'Merge Both' },
  ]
  
  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="absolute -top-14 left-1/2 z-50 origin-bottom"
        style={{ transform: `translateX(-50%) scale(${inverseScale})` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Invisible bridge to maintain hover - pointer-events-none allows clicks through */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 w-full h-14 pointer-events-none" />
        
        <div className="toolbar flex items-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                className="toolbar-icon-btn text-muted-foreground hover:text-foreground"
                onClick={onBack}
              >
                <ArrowLeft />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">Back</TooltipContent>
          </Tooltip>
          
          <div className="w-px h-6 bg-border mx-1" />
          
          {mergeOptions.map((item) => (
            <Tooltip key={item.type}>
              <TooltipTrigger asChild>
                <button
                  className="toolbar-icon-btn text-muted-foreground hover:text-foreground"
                  onClick={() => onSelect(item.type)}
                >
                  <MergeIcon type={item.type as any} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top">{item.label}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>
    </TooltipProvider>
  )
}

// Hover Action Menu for fixtures
function FixtureHoverMenu({ onAction, inverseScale = 1 }: { onAction: (action: string) => void; inverseScale?: number }) {
  const [menuView, setMenuView] = useState<'main' | 'merge'>('main')
  
  const menuItems = [
    { icon: Info, action: 'properties', label: 'Properties', group: 1 },
    { icon: Merge, action: 'merge', label: 'Merge Fixture', group: 2 },
    { icon: ArrowLeftRight, action: 'split', label: 'Split Fixture', group: 2 },
    { icon: Copy, action: 'copy', label: 'Copy', group: 3 },
    { icon: Trash2, action: 'delete', label: 'Delete', group: 3 },
  ]
  
  const handleAction = (action: string) => {
    if (action === 'merge') {
      setMenuView('merge')
    } else {
      onAction(action)
    }
  }
  
  const handleMergeSelect = (mergeType: string) => {
    onAction(`merge-${mergeType}`)
  }
  
  if (menuView === 'merge') {
    return (
      <MergeFixtureMenu 
        onBack={() => setMenuView('main')} 
        onSelect={handleMergeSelect}
        inverseScale={inverseScale}
      />
    )
  }
  
  let lastGroup = 1
  
  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="absolute -top-14 left-1/2 z-50 origin-bottom"
        style={{ transform: `translateX(-50%) scale(${inverseScale})` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Invisible bridge to maintain hover - pointer-events-none allows clicks through */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 w-full h-14 pointer-events-none" />
        
        <div className="toolbar flex items-center">
          {menuItems.map((item, idx) => {
            const showDivider = item.group !== lastGroup
            lastGroup = item.group
            
            return (
              <div key={`${item.action}-${idx}`} className="flex items-center">
                {showDivider && idx > 0 && (
                  <div className="w-px h-6 bg-border mx-1" />
                )}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      className="toolbar-icon-btn text-muted-foreground hover:text-foreground"
                      onClick={() => handleAction(item.action)}
                    >
                      <item.icon />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              </div>
            )
          })}
        </div>
      </div>
    </TooltipProvider>
  )
}

// Hover Action Menu for position boxes
function PositionHoverMenu({ onAction, inverseScale = 1 }: { onAction: (action: string) => void; inverseScale?: number }) {
  const [menuView, setMenuView] = useState('main')
  
  const menuItems = [
    { icon: Info, action: 'properties', label: 'Properties', group: 1 },
    { icon: RefreshCw, action: 'reload-bitmaps', label: 'Reload Bitmaps', group: 1 },
    { icon: Orbit, action: 'orientation', label: 'Orientation', group: 2 },
    { icon: Box, action: 'facings', label: 'Increase/Decrease Facings', group: 2 },
    { icon: Scissors, action: 'cut', label: 'Cut', group: 3 },
    { icon: Copy, action: 'copy', label: 'Copy', group: 3 },
    { icon: Clipboard, action: 'paste', label: 'Paste', group: 3 },
    { icon: Trash2, action: 'delete', label: 'Delete', group: 3 },
  ]
  
  const handleAction = (action: string) => {
    if (action === 'orientation') {
      setMenuView('orientation')
    } else if (action === 'facings') {
      setMenuView('facings')
    } else {
      onAction(action)
    }
  }
  
  const handleOrientationSelect = (orientation: number) => {
    onAction(`orientation-${orientation}`)
  }
  
  const handleFacingsSelect = (facingType: string) => {
    onAction(`facings-${facingType}`)
  }
  
  if (menuView === 'orientation') {
    return (
      <OrientationMenu 
        onBack={() => setMenuView('main')} 
        onSelect={handleOrientationSelect}
        inverseScale={inverseScale}
      />
    )
  }
  
  if (menuView === 'facings') {
    return (
      <FacingsMenu 
        onBack={() => setMenuView('main')} 
        onSelect={handleFacingsSelect}
        inverseScale={inverseScale}
      />
    )
  }
  
  let lastGroup = 1
  
  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="absolute -top-14 left-1/2 z-50 origin-bottom"
        style={{ transform: `translateX(-50%) scale(${inverseScale})` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Invisible bridge to maintain hover - pointer-events-none allows clicks through */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 w-full h-14 pointer-events-none" />
        
        <div className="toolbar flex items-center">
          {menuItems.map((item, idx) => {
            const showDivider = item.group !== lastGroup
            lastGroup = item.group
            
            return (
              <div key={item.action} className="flex items-center">
                {showDivider && idx > 0 && (
                  <div className="w-px h-6 bg-border mx-1" />
                )}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      className="toolbar-icon-btn text-muted-foreground hover:text-foreground"
                      onClick={() => handleAction(item.action)}
                    >
                      <item.icon />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              </div>
            )
          })}
        </div>
      </div>
    </TooltipProvider>
  )
}

// Position Properties Panel - Floating panel showing position details
interface PositionProperties {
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

function PositionPropertiesPanel({ 
  position, 
  onClose,
  initialPosition,
}: { 
  position: PositionProperties
  onClose: () => void
  initialPosition?: { x: number; y: number }
}) {
  const pinPanel = useUIStore((s) => s.pinPanel)
  const [panelPosition, setPanelPosition] = useState(initialPosition || { x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStartPos = useRef({ x: 0, y: 0 })
  const panelRef = useRef<HTMLDivElement>(null)
  
  const handlePin = () => {
    // Pin the panel to the right side and close the floating panel
    pinPanel({
      id: position.id,
      type: 'position',
      data: position as unknown as Record<string, unknown>,
    })
    onClose()
  }
  
  const handleMouseDown = (e: React.MouseEvent) => {
    // Only allow dragging from header area (not buttons)
    if ((e.target as HTMLElement).closest('button')) return
    
    e.preventDefault()
    setIsDragging(true)
    dragStartPos.current = {
      x: e.clientX - panelPosition.x,
      y: e.clientY - panelPosition.y,
    }
  }
  
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return
    
    setPanelPosition({
      x: e.clientX - dragStartPos.current.x,
      y: e.clientY - dragStartPos.current.y,
    })
  }, [isDragging])
  
  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])
  
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDragging, handleMouseMove, handleMouseUp])
  
  return (
    <TooltipProvider delayDuration={200}>
      <div 
        ref={panelRef}
        className="fixed z-[100] bg-white rounded-xl shadow-xl border border-border min-w-[280px]"
        style={{ 
          left: panelPosition.x,
          top: panelPosition.y,
          cursor: isDragging ? 'grabbing' : 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - Draggable area */}
        <div 
          className="flex items-center justify-between px-4 py-3 border-b border-border cursor-grab active:cursor-grabbing"
          onMouseDown={handleMouseDown}
        >
          <span className="font-semibold text-foreground select-none">Position</span>
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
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
                  onClick={handlePin}
                >
                  <Pin className="size-5" />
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
                  <X className="size-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Close Panel</TooltipContent>
            </Tooltip>
          </div>
        </div>
      
      {/* Content */}
      <div className="px-4 py-3 space-y-3">
        {/* Name - Full width */}
        <div>
          <div className="text-xs text-muted-foreground">Name</div>
          <div className="font-medium text-foreground">{position.name}</div>
        </div>
        
        {/* Two column grid */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-3">
          <div>
            <div className="text-xs text-muted-foreground">ID</div>
            <div className="font-medium text-foreground">{position.id}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">UPC</div>
            <div className="font-medium text-foreground">{position.upc}</div>
          </div>
          
          <div>
            <div className="text-xs text-muted-foreground">HFacings</div>
            <div className="font-medium text-foreground">{position.hFacings}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">VFacings</div>
            <div className="font-medium text-foreground">{position.vFacings}</div>
          </div>
          
          <div>
            <div className="text-xs text-muted-foreground">DFacings</div>
            <div className="font-medium text-foreground">{position.dFacings}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Orientation</div>
            <div className="font-medium text-foreground">{position.orientation}</div>
          </div>
          
          <div>
            <div className="text-xs text-muted-foreground">X</div>
            <div className="font-medium text-foreground">{position.x}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Y</div>
            <div className="font-medium text-foreground">{position.y}</div>
          </div>
          
          <div>
            <div className="text-xs text-muted-foreground">Height</div>
            <div className="font-medium text-foreground">{position.height}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Width</div>
            <div className="font-medium text-foreground">{position.width}</div>
          </div>
          
          <div>
            <div className="text-xs text-muted-foreground">Merch Style</div>
            <div className="font-medium text-foreground">{position.merchStyle}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Z</div>
            <div className="font-medium text-foreground">{position.z}</div>
          </div>
          
          <div>
            <div className="text-xs text-muted-foreground">Unit</div>
            <div className="font-medium text-foreground">{position.unit}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Depth</div>
            <div className="font-medium text-foreground">{position.depth}</div>
          </div>
        </div>
      </div>
      </div>
    </TooltipProvider>
  )
}

// Floorplan ShelfStructure Component
// Renders the visual representation of a retail shelf with segments, fixtures, positions, and base

interface Position {
  id: string
  width: number
  height: number
}

interface ShelfRow {
  segment0: Position[]
  segment1: Position[]
  segment2: Position[]
}

type SelectableType = 'position' | 'fixture' | 'base' | 'segment'

interface SelectionState {
  type: SelectableType
  id: string
}

  // Floorplan layout configuration - varying product sizes per shelf
  const floorplanLayout: ShelfRow[] = [
  // Row 0 - Top shelf (varying heights - tall products)
  {
    segment0: [
      { id: '0-0-0', width: 30, height: 90 }, { id: '0-0-1', width: 25, height: 70 }, { id: '0-0-2', width: 25, height: 70 },
      { id: '0-0-3', width: 30, height: 55 }, { id: '0-0-4', width: 30, height: 55 }, { id: '0-0-5', width: 35, height: 75 }, { id: '0-0-6', width: 35, height: 75 },
    ],
    segment1: [
      { id: '0-1-0', width: 45, height: 70 }, { id: '0-1-1', width: 45, height: 70 }, { id: '0-1-2', width: 45, height: 70 }, { id: '0-1-3', width: 45, height: 70 },
    ],
    segment2: [
      { id: '0-2-0', width: 40, height: 70 }, { id: '0-2-1', width: 40, height: 70 }, { id: '0-2-2', width: 40, height: 70 }, { id: '0-2-3', width: 80, height: 50 },
    ],
  },
  // Row 1 - Second shelf
  {
    segment0: [
      { id: '1-0-0', width: 45, height: 45 }, { id: '1-0-1', width: 45, height: 45 }, { id: '1-0-2', width: 55, height: 60 }, { id: '1-0-3', width: 55, height: 60 },
    ],
    segment1: [
      { id: '1-1-0', width: 50, height: 55 }, { id: '1-1-1', width: 50, height: 55 }, { id: '1-1-2', width: 50, height: 55 }, { id: '1-1-3', width: 50, height: 55 },
    ],
    segment2: [
      { id: '1-2-0', width: 55, height: 55 }, { id: '1-2-1', width: 55, height: 55 }, { id: '1-2-2', width: 55, height: 55 }, { id: '1-2-3', width: 55, height: 55 },
    ],
  },
  // Row 2 - Third shelf  
  {
    segment0: [
      { id: '2-0-0', width: 200, height: 55 },
    ],
    segment1: [
      { id: '2-1-0', width: 50, height: 55 }, { id: '2-1-1', width: 50, height: 55 }, { id: '2-1-2', width: 50, height: 55 }, { id: '2-1-3', width: 50, height: 55 },
    ],
    segment2: [
      { id: '2-2-0', width: 70, height: 60 }, { id: '2-2-1', width: 70, height: 60 }, { id: '2-2-2', width: 70, height: 60 },
    ],
  },
  // Row 3 - Fourth shelf
  {
    segment0: [
      { id: '3-0-0', width: 50, height: 50 }, { id: '3-0-1', width: 50, height: 50 }, { id: '3-0-2', width: 50, height: 50 }, { id: '3-0-3', width: 50, height: 50 },
    ],
    segment1: [
      { id: '3-1-0', width: 70, height: 55 }, { id: '3-1-1', width: 70, height: 55 }, { id: '3-1-2', width: 70, height: 55 },
    ],
    segment2: [
      { id: '3-2-0', width: 80, height: 55 }, { id: '3-2-1', width: 65, height: 55 }, { id: '3-2-2', width: 65, height: 55 },
    ],
  },
  // Row 4 - Fifth shelf
  {
    segment0: [
      { id: '4-0-0', width: 45, height: 50 }, { id: '4-0-1', width: 45, height: 50 }, { id: '4-0-2', width: 45, height: 50 }, { id: '4-0-3', width: 45, height: 50 },
    ],
    segment1: [
      { id: '4-1-0', width: 55, height: 50 }, { id: '4-1-1', width: 55, height: 50 }, { id: '4-1-2', width: 55, height: 50 }, { id: '4-1-3', width: 55, height: 50 },
    ],
    segment2: [
      { id: '4-2-0', width: 70, height: 55 }, { id: '4-2-1', width: 70, height: 55 }, { id: '4-2-2', width: 70, height: 55 },
    ],
  },
  // Row 5 - Sixth shelf
  {
    segment0: [
      { id: '5-0-0', width: 45, height: 45 }, { id: '5-0-1', width: 45, height: 45 }, { id: '5-0-2', width: 45, height: 45 }, { id: '5-0-3', width: 45, height: 45 },
    ],
    segment1: [
      { id: '5-1-0', width: 60, height: 50 }, { id: '5-1-1', width: 60, height: 50 }, { id: '5-1-2', width: 60, height: 50 },
    ],
    segment2: [
      { id: '5-2-0', width: 70, height: 55 }, { id: '5-2-1', width: 70, height: 55 }, { id: '5-2-2', width: 70, height: 55 },
    ],
  },
  // Row 6 - Seventh shelf (bottom products)
  {
    segment0: [
      { id: '6-0-0', width: 50, height: 50 }, { id: '6-0-1', width: 50, height: 50 }, { id: '6-0-2', width: 50, height: 50 }, { id: '6-0-3', width: 50, height: 50 },
    ],
    segment1: [
      { id: '6-1-0', width: 65, height: 55 }, { id: '6-1-1', width: 65, height: 55 }, { id: '6-1-2', width: 65, height: 55 },
    ],
    segment2: [
      { id: '6-2-0', width: 55, height: 60 }, { id: '6-2-1', width: 55, height: 60 }, { id: '6-2-2', width: 55, height: 60 }, { id: '6-2-3', width: 55, height: 60 },
    ],
  },
]

// Product images for bitmaps display
const productImages = [
  '/products/cereal-01.jpg',
  '/products/cereal-02.jpg',
  '/products/cereal-03.jpg',
  '/products/cereal-04.jpg',
  '/products/cereal-05.jpg',
  '/products/cereal-06.jpg',
]

// Position box component (light blue with diagonal stripes)
function PositionBox({ 
  id,
  width, 
  height,
  isSelected,
  isHovered,
  onSelect,
  onHover,
  onHoverEnd,
  inverseScale = 1,
}: { 
  id: string
  width: number
  height: number
  isSelected: boolean
  isHovered: boolean
  onSelect: () => void
  onHover: () => void
  onHoverEnd: () => void
  inverseScale?: number
}) {
  // Generate mock position properties based on id
  const positionProperties: PositionProperties = {
    id: '20011273',
    name: 'KELL VARIETY PACK 8s',
    upc: '20011273',
    hFacings: '3.00 in',
    vFacings: '144.00 in',
    dFacings: '20.00 in',
    orientation: 'Front',
    x: '20.00 in',
    y: 'Front',
    height: '20.00 in',
    width: 'Front',
    merchStyle: 'Z',
    z: 'Unit',
    unit: 'Unit',
    depth: 'Unit',
  }
  
  const pinPanel = useUIStore((s) => s.pinPanel)
  const setSelectedPositionId = useUIStore((s) => s.setSelectedPositionId)
  const showBitmaps = useUIStore((s) => s.visibility.bitmaps)
  const showLabels = useUIStore((s) => s.visibility.labels)
  const showHighlights = useUIStore((s) => s.visibility.highlights)
  const highlightPreset = useUIStore((s) => s.highlightPreset)
  const setHoveredElementName = useCanvasStore((s) => s.setHoveredElementName)
  
  // Get highlight color based on position id and current preset
  const getHighlightColor = (positionId: string) => {
    const preset = highlightPresets[highlightPreset]
    if (!preset) return null
    const hash = positionId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    const item = preset.items[hash % preset.items.length]
    return item?.color || null
  }
  
  const highlightColor = showHighlights ? getHighlightColor(id) : null
  
  // Get a consistent product image based on position id
  const getProductImage = (positionId: string) => {
    const hash = positionId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    return productImages[hash % productImages.length]
  }
  
  const handleAction = (action: string) => {
    if (action === 'properties') {
      // Pin to right panel by default
      pinPanel({
        id,
        type: 'position',
        data: positionProperties as unknown as Record<string, unknown>,
      })
      setSelectedPositionId(id)
      // Also visually select the position
      onSelect()
    }
    // Handle other position box actions
  }
  
  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="relative flex-shrink-0"
        style={{ width, height }}
        onMouseEnter={() => {
          onHover()
          setHoveredElementName(`Position: ${positionProperties.name}`)
        }}
        onMouseLeave={() => {
          onHoverEnd()
          setHoveredElementName(null)
        }}
      >
        {/* Hover Action Menu */}
        {isHovered && (
          <PositionHoverMenu onAction={handleAction} inverseScale={inverseScale} />
        )}
        
        <div 
          className={cn(
            "absolute inset-0 cursor-pointer transition-all duration-150 overflow-hidden",
            "border",
            isSelected 
              ? "border-[#3b82f6] border-2 shadow-lg ring-2 ring-[#3b82f6]/30" 
              : isHovered
                ? "border-[#5bc0eb] shadow-md scale-[1.02]"
                : "border-[#7dd3e8]"
          )}
          style={{
            backgroundColor: !showBitmaps ? (
              highlightColor 
                ? highlightColor 
                : isSelected 
                  ? '#93c5fd' 
                  : isHovered 
                    ? '#a5d8f5' 
                    : '#c5e8f7'
            ) : undefined
          }}
          onClick={(e) => {
            e.stopPropagation()
            onSelect()
          }}
        >
          {/* Product image when bitmaps enabled */}
          {showBitmaps && (
            <img 
              src={getProductImage(id)} 
              alt="Product"
              className="absolute inset-0 w-full h-full object-cover"
              draggable={false}
            />
          )}
          
          {/* Diagonal stripe pattern - only show when bitmaps and highlights disabled */}
          {!showBitmaps && !highlightColor && (
          <svg className={cn(
            "absolute inset-0 w-full h-full transition-opacity duration-150",
            isSelected ? "opacity-50" : isHovered ? "opacity-45" : "opacity-40"
          )} preserveAspectRatio="none">
            <defs>
              <pattern id={`diagonalStripes-${id}`} patternUnits="userSpaceOnUse" width="12" height="12" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="12" stroke={isSelected ? "#3b82f6" : "#7dd3e8"} strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#diagonalStripes-${id})`} />
          </svg>
          )}
          
          {/* Dark gradient overlay when both bitmaps and labels are enabled */}
          {showBitmaps && showLabels && (
            <div 
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.4) 30%, rgba(0,0,0,0) 60%)',
              }}
            />
          )}
          
          {/* Product label when labels enabled */}
          {showLabels && (
            <div 
              className={`absolute top-[2px] left-[2px] right-[2px] text-[8px] leading-[1.1] font-medium overflow-hidden ${showBitmaps ? 'text-white' : 'text-foreground'}`}
              style={{
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                wordBreak: 'break-word',
              }}
            >
              {positionProperties.name}
            </div>
          )}
          
          {/* Selection indicator */}
          {isSelected && (
            <div className="absolute top-1 right-1 w-2 h-2 bg-[#3b82f6] rounded-full" />
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}

// Fixture (gray shelf bar)
function Fixture({ 
  id,
  isSelected,
  isHovered,
  onSelect,
  onHover,
  onHoverEnd,
  inverseScale = 1,
}: { 
  id: string
  isSelected: boolean
  isHovered: boolean
  onSelect: () => void
  onHover: () => void
  onHoverEnd: () => void
  inverseScale?: number
}) {
  const pinPanel = useUIStore((s) => s.pinPanel)
  const setSelectedFixtureId = useUIStore((s) => s.setSelectedFixtureId)
  const setHoveredElementName = useCanvasStore((s) => s.setHoveredElementName)
  
  // Generate fixture properties matching the full FixtureData interface
  const fixtureProperties = {
    id: id,
    name: `Shelf Fixture ${id.split('-').slice(1).join('-')}`,
    gln: '',
    partId: '',
    includedInAssembly: '',
    x: '0',
    y: '0',
    width: '220',
    depth: '24',
    angle: '0',
    type: 'Standard Shelf',
    color: '#808080',
    fillPattern: '0',
    tickWidthSize: '0',
    overhangLeft: '0',
    overhangRight: '0',
    overhangFront: '0',
    overhangBack: '0',
    aisleLeft: '0',
    aisleRight: '0',
    aisleFront: '0',
    aisleBack: '0',
    canCombine: false,
    merchandising: 'Stacked',
    startFrom: 'Left',
    canBeAllocated: true,
    allocationGroup: '',
    allocationSequence: '0',
    datePending: '',
    dateLive: '',
    dateFinished: '',
  }
  
  const handleAction = (action: string) => {
    if (action === 'properties') {
      // Pin to right panel by default
      pinPanel({
        id,
        type: 'fixture',
        data: fixtureProperties as unknown as Record<string, unknown>,
      })
      setSelectedFixtureId(id)
      // Also visually select the fixture
      onSelect()
    }
    // Handle other fixture actions
  }
  
  return (
    <div 
      className="relative w-full"
      onMouseEnter={() => {
        onHover()
        setHoveredElementName(`Fixture: ${fixtureProperties.name}`)
      }}
      onMouseLeave={() => {
        onHoverEnd()
        setHoveredElementName(null)
      }}
    >
      {/* Hover Action Menu */}
      {isHovered && (
        <FixtureHoverMenu onAction={handleAction} inverseScale={inverseScale} />
      )}
      
      <div 
        className={cn(
          "w-full h-[10px] border-t cursor-pointer transition-all duration-150",
          isSelected 
            ? "bg-[#6b7280] border-[#374151] shadow-inner ring-1 ring-[#374151]" 
            : isHovered
              ? "bg-[#858c94] border-[#6b7280]"
              : "bg-[#9ca3af] border-[#6b7280]"
        )}
        onClick={(e) => {
          e.stopPropagation()
          onSelect()
        }}
      />
    </div>
  )
}

// Segment divider (black vertical line with tick marks)
function SegmentDivider({ height }: { height: number }) {
  return (
    <div className="relative flex-shrink-0" style={{ width: 2, height }}>
      <div className="absolute inset-0 bg-[#1f2937]" />
      {/* Tick marks */}
      {Array.from({ length: Math.floor(height / 10) }).map((_, i) => (
        <div 
          key={i}
          className="absolute w-2 h-[1px] bg-[#1f2937]"
          style={{ top: i * 10, left: -3 }}
        />
      ))}
    </div>
  )
}

// Shelf row component
function ShelfRow({ 
  row, 
  rowIdx,
  segmentWidth,
  selection,
  hoveredItem,
  onSelect,
  onHover,
  onHoverEnd,
  inverseScale,
}: { 
  row: ShelfRow
  rowIdx: number
  segmentWidth: number
  selection: SelectionState | null
  hoveredItem: string | null
  onSelect: (type: SelectableType, id: string) => void
  onHover: (id: string) => void
  onHoverEnd: () => void
  inverseScale: number
}) {
  const segments = [row.segment0, row.segment1, row.segment2]
  
  return (
    <div className="flex">
      {segments.map((positions, segIdx) => {
        const fixtureId = `fixture-${rowIdx}-${segIdx}`
        return (
          <div key={segIdx} className="flex flex-col" style={{ width: segmentWidth }}>
            {/* Positions container */}
            <div className="flex-1 flex items-end gap-[2px] px-1 pb-1">
              {positions.map((pos) => (
                <PositionBox 
                  key={pos.id} 
                  id={pos.id}
                  width={pos.width} 
                  height={pos.height}
                  isSelected={selection?.type === 'position' && selection.id === pos.id}
                  isHovered={hoveredItem === pos.id}
                  onSelect={() => onSelect('position', pos.id)}
                  onHover={() => onHover(pos.id)}
                  onHoverEnd={onHoverEnd}
                  inverseScale={inverseScale}
                />
              ))}
            </div>
            {/* Fixture bar */}
            <Fixture 
              id={fixtureId}
              isSelected={selection?.type === 'fixture' && selection.id === fixtureId}
              isHovered={hoveredItem === fixtureId}
              onSelect={() => onSelect('fixture', fixtureId)}
              onHover={() => onHover(fixtureId)}
              onHoverEnd={onHoverEnd}
              inverseScale={inverseScale}
            />
          </div>
        )
      })}
    </div>
  )
}

// Base section at bottom
function BaseSection({ 
  segmentWidth,
  selection,
  hoveredItem,
  onSelect,
  onHover,
  onHoverEnd,
}: { 
  segmentWidth: number
  selection: SelectionState | null
  hoveredItem: string | null
  onSelect: (type: SelectableType, id: string) => void
  onHover: (id: string) => void
  onHoverEnd: () => void
}) {
  return (
    <div className="flex">
      {[0, 1, 2].map((segIdx) => {
        const baseId = `base-${segIdx}`
        const isSelected = selection?.type === 'base' && selection.id === baseId
        const isHovered = hoveredItem === baseId
        
        return (
          <div 
            key={segIdx}
            className={cn(
              "relative border cursor-pointer transition-all duration-150",
              isSelected
                ? "bg-[#d1d5db] border-[#9ca3af] shadow-inner ring-1 ring-[#9ca3af]"
                : isHovered
                  ? "bg-[#dde0e4] border-[#c5c9ce]"
                  : "bg-[#e5e7eb] border-[#d1d5db]"
            )}
            style={{ width: segmentWidth, height: 60 }}
            onClick={(e) => {
              e.stopPropagation()
              onSelect('base', baseId)
            }}
            onMouseEnter={() => onHover(baseId)}
            onMouseLeave={onHoverEnd}
          >
            {/* Dashed center line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-[1px] border-l border-dashed border-[#9ca3af]" />
          </div>
        )
      })}
    </div>
  )
}

export function ShelfStructure({ zoom = 1 }: { zoom?: number }) {
  const [selection, setSelection] = useState<SelectionState | null>(null)
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)
  const setSelectedPositionId = useUIStore((s) => s.setSelectedPositionId)
  
  const segmentWidth = 220
  const totalHeight = floorplanLayout.length * 75 + 60 // rows + base
  
  // Inverse scale for toolbars to maintain constant size
  const inverseScale = 1 / zoom
  
  const setSelectedFixtureId = useUIStore((s) => s.setSelectedFixtureId)
  
  const handleSelect = (type: SelectableType, id: string) => {
    // Toggle selection if clicking the same item
    if (selection?.type === type && selection.id === id) {
      setSelection(null)
      setSelectedPositionId(null)
      setSelectedFixtureId(null)
    } else {
      setSelection({ type, id })
      // Update UI store based on selection type
      if (type === 'position') {
        setSelectedPositionId(id)
        setSelectedFixtureId(null)
      } else if (type === 'fixture') {
        setSelectedFixtureId(id)
        setSelectedPositionId(null)
      } else {
        setSelectedPositionId(null)
        setSelectedFixtureId(null)
      }
    }
  }
  
  const handleHover = (id: string) => {
    setHoveredItem(id)
  }
  
  const handleHoverEnd = () => {
    setHoveredItem(null)
  }
  
  const handleBackgroundClick = () => {
    setSelection(null)
    setSelectedPositionId(null)
    setSelectedFixtureId(null)
  }
  
  return (
    <div 
      className="inline-block bg-white border-2 border-[#1f2937] shadow-xl"
      onClick={handleBackgroundClick}
    >
      {/* Shelf rows */}
      <div className="relative">
        {/* Segment dividers overlay */}
        <div className="absolute inset-0 flex pointer-events-none z-10">
          <div style={{ width: segmentWidth }} />
          <SegmentDivider height={totalHeight} />
          <div style={{ width: segmentWidth }} />
          <SegmentDivider height={totalHeight} />
          <div style={{ width: segmentWidth }} />
        </div>
        
        {/* Shelf content */}
        <div className="flex flex-col">
          {floorplanLayout.map((row, rowIdx) => (
            <ShelfRow 
              key={rowIdx} 
              row={row} 
              rowIdx={rowIdx}
              segmentWidth={segmentWidth}
              selection={selection}
              hoveredItem={hoveredItem}
              onSelect={handleSelect}
              onHover={handleHover}
              onHoverEnd={handleHoverEnd}
              inverseScale={inverseScale}
            />
          ))}
          
          {/* Base section */}
          <BaseSection 
            segmentWidth={segmentWidth}
            selection={selection}
            hoveredItem={hoveredItem}
            onSelect={handleSelect}
            onHover={handleHover}
            onHoverEnd={handleHoverEnd}
          />
        </div>
      </div>
    </div>
  )
}
