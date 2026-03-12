'use client'

import React from "react"

import { useEffect, useRef, useState, useCallback } from 'react'
import { Header, ProjectHeader, CollaboratorsHeader } from './header'
import { LeftToolbar } from './left-toolbar'
import { CanvasViewport } from './canvas-viewport'
import { CanvasControls } from './canvas-controls'
import { CreateTooltip } from './create-tooltip'
import { FloorplansPanel } from './planograms-panel'
import { Floorplan2D } from './floorplan-2d'
import { FloatingPanels } from './right-properties-panel'
import { UnifiedRightPanel } from './unified-right-panel'
import { Floorplan3DViewer } from './planogram-3d-viewer'
import { useCanvasKeyboard } from '@/hooks/use-canvas-keyboard'
import { useCanvasStore } from '@/lib/canvas/store'
import { useProjectStore, initializeDemoProject } from '@/lib/canvas/project-store'
import { useUIStore } from '@/lib/canvas/ui-store'
import { initializeDemoCanvas } from '@/lib/canvas/demo-data'

export function SpacePlanningCanvas() {
  const addObject = useCanvasStore((s) => s.addObject)
  const objects = useCanvasStore((s) => s.objects)
  const viewport = useCanvasStore((s) => s.viewport)
  const zoomTo = useCanvasStore((s) => s.zoomTo)
  const panBy = useCanvasStore((s) => s.panBy)
  const isPanning = useCanvasStore((s) => s.isPanning)
  
  // Get panel state so the canvas frame can adapt
  const isRightPanelOpen = useUIStore((s) => s.isRightPanelOpen)
  const pinnedPanels = useUIStore((s) => s.pinnedPanels)
  const rightPanelColumns = useUIStore((s) => s.rightPanelColumns)
  const isFloorplansPanelOpen = useUIStore((s) => s.isFloorplansPanelOpen)
  const viewMode = useUIStore((s) => s.viewMode)
  
  const is3DMode = viewMode === '3D'
  
  // Compute the pixel widths of open panels so the canvas insets around them
  const rightPanelWidth = (isRightPanelOpen && pinnedPanels.length > 0) ? rightPanelColumns * 200 : 0
  // Left floorplans panel uses CSS w-2/12 min-w-[200px]; we'll match with a CSS calc value
  const leftPanelWidth = isFloorplansPanelOpen ? 'max(200px, 16.666%)' : 0
  
  const canvasRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const lastMousePos = useRef({ x: 0, y: 0 })
  
  // Initialize keyboard shortcuts
  useCanvasKeyboard()
  
  // Wheel zoom disabled for now
  const handleWheel = useCallback((_e: WheelEvent) => {
    // no-op: scroll zoom disabled
  }, [])
  
  // Handle pan with spacebar + drag
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      e.preventDefault()
      setIsDragging(true)
      lastMousePos.current = { x: e.clientX, y: e.clientY }
    }
  }, [isPanning])
  
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging && isPanning) {
      const dx = e.clientX - lastMousePos.current.x
      const dy = e.clientY - lastMousePos.current.y
      panBy(dx, dy)
      lastMousePos.current = { x: e.clientX, y: e.clientY }
    }
  }, [isDragging, isPanning, panBy])
  
  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])
  
  // Attach wheel listener
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    canvas.addEventListener('wheel', handleWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', handleWheel)
  }, [handleWheel])
  
  // Initialize demo data
  useEffect(() => {
    initializeDemoProject()
    
    // Only initialize demo canvas if empty
    if (objects.size === 0) {
      initializeDemoCanvas(addObject)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  
  return (
    <div className="flex flex-col h-screen bg-canvas-bg">
      {/* Top Header */}
      <Header />
      
      {/* Main Canvas Area with Dark Shell */}
      <div className="flex-1 relative overflow-hidden bg-[#0a1628] p-1">
        {/* Canvas Container with dot pattern background */}
        <div 
          ref={canvasRef}
          className={`absolute inset-1 rounded-xl bg-canvas-bg overflow-hidden ${isPanning ? 'cursor-grab' : ''} ${isDragging ? 'cursor-grabbing' : ''}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Dot pattern background */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
            <defs>
              <pattern id="dotPattern" patternUnits="userSpaceOnUse" width="20" height="20">
                <circle cx="10" cy="10" r="0.8" fill="var(--canvas-grid, #EBEBEB)" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dotPattern)" />
          </svg>
          
          {/* Project Info / Floorplans Panel */}
          <ProjectHeader />
          <FloorplansPanel />
          
          {/* Collaborators & Actions */}
          <CollaboratorsHeader />
          
          {/* Tool Tooltip */}
          <CreateTooltip />
          
          {/* Left Toolbar */}
          <LeftToolbar />
          
          {/* Canvas */}
          {!is3DMode && <CanvasViewport />}
          
          {/* 3D Floorplan Viewer -- adapts to panels like 2D */}
          {is3DMode && (
            <div 
              className="absolute top-0 bottom-8 z-[5] transition-all duration-200"
              style={{ left: leftPanelWidth, right: rightPanelWidth }}
            >
              <Floorplan3DViewer />
            </div>
          )}
          
          {/* 2D Floor Plan -- adapts to open panels so floorplan always fits */}
          {!is3DMode && (
            <div 
              className="absolute top-0 bottom-8 z-[5] transition-all duration-200"
              style={{ left: leftPanelWidth, right: rightPanelWidth }}
            >
              <Floorplan2D zoom={viewport.zoom} />
            </div>
          )}
          
          {/* Canvas Controls (Zoom, etc.) */}
          <CanvasControls />
          
          {/* Unified Right Panel (all panels as tabs) */}
          <UnifiedRightPanel />
          
          {/* Floating Panels (unpinned) */}
          <FloatingPanels />
        </div>
      </div>
    </div>
  )
}
