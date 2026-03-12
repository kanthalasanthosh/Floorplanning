'use client'

import { useState, useCallback, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface PanelExpanderProps {
  currentColumns: number
  maxColumns?: number
  onColumnsChange: (columns: number) => void
}

const COLUMN_WIDTH = 200 // 200px per column

export function PanelExpander({ 
  currentColumns, 
  maxColumns = 4, 
  onColumnsChange
}: PanelExpanderProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [startColumns, setStartColumns] = useState(currentColumns)
  
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
    setStartX(e.clientX)
    setStartColumns(currentColumns)
  }, [currentColumns])
  
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return
    
    // Calculate how much the user has dragged (negative = expanding left, positive = collapsing right)
    const deltaX = startX - e.clientX
    const deltaColumns = Math.round(deltaX / COLUMN_WIDTH)
    const newColumns = Math.min(maxColumns, Math.max(1, startColumns + deltaColumns))
    
    if (newColumns !== currentColumns) {
      onColumnsChange(newColumns)
    }
  }, [isDragging, startX, startColumns, maxColumns, currentColumns, onColumnsChange])
  
  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])
  
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      document.body.style.cursor = 'col-resize'
      document.body.style.userSelect = 'none'
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
        document.body.style.cursor = ''
        document.body.style.userSelect = ''
      }
    }
  }, [isDragging, handleMouseMove, handleMouseUp])
  
  return (
    <div 
      className={cn(
        "absolute left-0 top-0 bottom-0 w-1 z-10 cursor-col-resize transition-colors",
        (isHovered || isDragging) ? "bg-primary" : "bg-transparent hover:bg-primary/50"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseDown={handleMouseDown}
    >
      {/* Visual drag handle indicator on hover */}
      {(isHovered || isDragging) && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col gap-[2px]">
          <div className="w-[3px] h-[3px] rounded-full bg-primary-foreground" />
          <div className="w-[3px] h-[3px] rounded-full bg-primary-foreground" />
          <div className="w-[3px] h-[3px] rounded-full bg-primary-foreground" />
        </div>
      )}
    </div>
  )
}

// Helper to calculate panel width based on columns
export function getPanelWidth(columns: number): string {
  const baseWidth = 200 // 200px per column
  return `${columns * baseWidth}px`
}
