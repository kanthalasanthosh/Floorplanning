'use client'

import { Axis3d, Minus, Plus, Maximize, RotateCcw } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useCanvasStore } from '@/lib/canvas/store'
import { useUIStore, type ViewMode } from '@/lib/canvas/ui-store'

export function CanvasControls() {
  const viewMode = useUIStore((s) => s.viewMode)
  const setViewMode = useUIStore((s) => s.setViewMode)
  
  const viewport = useCanvasStore((s) => s.viewport)
  const zoomIn = useCanvasStore((s) => s.zoomIn)
  const zoomOut = useCanvasStore((s) => s.zoomOut)
  const fitToContent = useCanvasStore((s) => s.fitToContent)
  const resetViewport = useCanvasStore((s) => s.resetViewport)
  const cursorPosition = useCanvasStore((s) => s.cursorPosition)
  const hoveredElementName = useCanvasStore((s) => s.hoveredElementName)
  
  const zoomPercentage = Math.round(viewport.zoom * 100)
  
  const viewModes: ViewMode[] = ['Front', 'Side', 'Top', '3D', 'Split']
  
  return (
    <TooltipProvider>
      <footer className="absolute bottom-0 left-0 right-0 z-10 h-8 bg-card border-t border-border flex items-center justify-end px-4">
        {/* Right side - View controls and cursor info */}
        <div className="flex items-center gap-1">
          {/* Cursor position info */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono mr-1">
            {hoveredElementName && (
              <span className="text-foreground font-sans font-medium truncate max-w-[200px]">
                {hoveredElementName}
              </span>
            )}
            {hoveredElementName && <div className="h-3 w-px bg-border" />}
            <span>X: <span className={cursorPosition ? "text-foreground" : "text-muted-foreground/60"}>{cursorPosition ? Math.round(cursorPosition.x) : '--'}</span></span>
            <span>Y: <span className={cursorPosition ? "text-foreground" : "text-muted-foreground/60"}>{cursorPosition ? Math.round(cursorPosition.y) : '--'}</span></span>
          </div>
          
          <div className="h-4 w-px bg-border mx-1" />
          
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <button className="toolbar-icon-btn-sm">
                    <Axis3d />
                  </button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent>View Switcher</TooltipContent>
            </Tooltip>
            <DropdownMenuContent align="start" side="top" className="min-w-[100px]">
              {viewModes.map((mode) => (
                <DropdownMenuItem
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className="flex items-center justify-center py-2"
                >
                  {mode === viewMode ? (
                    <span className="bg-foreground text-background px-3 py-0.5 rounded-full text-sm font-medium">
                      {mode}
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground hover:text-foreground">
                      {mode}
                    </span>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          
          <div className="h-4 w-px bg-border mx-1" />
          
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                className="toolbar-icon-btn-sm"
                onClick={zoomOut}
                disabled={viewport.zoom <= 0.1}
              >
                <Minus />
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <span>Zoom out</span>
              <kbd className="ml-2 text-[10px] text-muted-foreground">⌘-</kbd>
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                className="text-xs font-medium text-muted-foreground hover:text-foreground px-2 py-1 rounded hover:bg-muted transition-colors min-w-[48px]"
                onClick={resetViewport}
              >
                {zoomPercentage}%
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <span>Zoom to 100%</span>
              <kbd className="ml-2 text-[10px] text-muted-foreground">⌘1</kbd>
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                className="toolbar-icon-btn-sm"
                onClick={zoomIn}
                disabled={viewport.zoom >= 5}
              >
                <Plus />
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <span>Zoom in</span>
              <kbd className="ml-2 text-[10px] text-muted-foreground">⌘+</kbd>
            </TooltipContent>
          </Tooltip>
          
          <div className="h-4 w-px bg-border mx-1" />
          
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="toolbar-icon-btn-sm" onClick={fitToContent}>
                <Maximize />
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <span>Fit to screen</span>
              <kbd className="ml-2 text-[10px] text-muted-foreground">⌘0</kbd>
            </TooltipContent>
          </Tooltip>
        </div>
      </footer>
    </TooltipProvider>
  )
}
