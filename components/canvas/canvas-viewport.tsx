'use client'

import React from "react"

import { useRef, useEffect, useCallback, useState } from 'react'
import { useCanvasStore } from '@/lib/canvas/store'
import { normalizeRect, snapPointToGrid } from '@/lib/canvas/utils'
import type { Point, CanvasObject, Segment, Fixture, Position } from '@/lib/canvas/types'

export function CanvasViewport() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const [panStart, setPanStart] = useState<Point | null>(null)
  
  const viewport = useCanvasStore((s) => s.viewport)
  const objects = useCanvasStore((s) => s.objects)
  const selection = useCanvasStore((s) => s.selection)
  const tool = useCanvasStore((s) => s.tool)
  const showGrid = useCanvasStore((s) => s.showGrid)
  const gridSize = useCanvasStore((s) => s.gridSize)
  const snapToGrid = useCanvasStore((s) => s.snapToGrid)
  
  const setViewport = useCanvasStore((s) => s.setViewport)
  const panBy = useCanvasStore((s) => s.panBy)
  const zoomTo = useCanvasStore((s) => s.zoomTo)
  const selectObject = useCanvasStore((s) => s.selectObject)
  const deselectAll = useCanvasStore((s) => s.deselectAll)
  const setSelectionBox = useCanvasStore((s) => s.setSelectionBox)
  const selectObjectsInBox = useCanvasStore((s) => s.selectObjectsInBox)
  const setDrawing = useCanvasStore((s) => s.setDrawing)
  const updateDrawCurrent = useCanvasStore((s) => s.updateDrawCurrent)
  const addObject = useCanvasStore((s) => s.addObject)
  const screenToWorld = useCanvasStore((s) => s.screenToWorld)
  const setCursorPosition = useCanvasStore((s) => s.setCursorPosition)
  
  // Resize observer
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        setCanvasSize({ width, height })
      }
    })
    
    resizeObserver.observe(container)
    return () => resizeObserver.disconnect()
  }, [])
  
  // Draw canvas
  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    
    const { width, height } = canvasSize
    const dpr = window.devicePixelRatio || 1
    
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)
    
    // Clear
    ctx.fillStyle = 'oklch(0.94 0.005 250)'
    ctx.fillRect(0, 0, width, height)
    
    // Apply viewport transform
    ctx.save()
    ctx.translate(viewport.x, viewport.y)
    ctx.scale(viewport.zoom, viewport.zoom)
    
    // Draw grid
    if (showGrid) {
      drawGrid(ctx, viewport, width, height, gridSize)
    }
    
    // Draw objects
    objects.forEach((obj) => {
      drawObject(ctx, obj, selection.selectedIds.has(obj.id))
    })
    
    // Draw selection box
    if (selection.selectionBox) {
      ctx.strokeStyle = 'oklch(0.55 0.18 250)'
      ctx.lineWidth = 1 / viewport.zoom
      ctx.setLineDash([4 / viewport.zoom, 4 / viewport.zoom])
      ctx.strokeRect(
        selection.selectionBox.x,
        selection.selectionBox.y,
        selection.selectionBox.width,
        selection.selectionBox.height
      )
      ctx.fillStyle = 'oklch(0.55 0.18 250 / 0.1)'
      ctx.fillRect(
        selection.selectionBox.x,
        selection.selectionBox.y,
        selection.selectionBox.width,
        selection.selectionBox.height
      )
      ctx.setLineDash([])
    }
    
    // Draw creation preview
    if (tool.isDrawing && tool.drawStart && tool.drawCurrent) {
      const rect = normalizeRect(tool.drawStart, tool.drawCurrent)
      ctx.strokeStyle = 'oklch(0.55 0.18 250)'
      ctx.lineWidth = 2 / viewport.zoom
      ctx.setLineDash([6 / viewport.zoom, 3 / viewport.zoom])
      ctx.strokeRect(rect.x, rect.y, rect.width, rect.height)
      ctx.fillStyle = 'oklch(0.55 0.18 250 / 0.15)'
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height)
      ctx.setLineDash([])
    }
    
    ctx.restore()
    
    // Draw ruler markers (screen space)
    drawRulerMarkers(ctx, viewport, width, height)
    
  }, [canvasSize, viewport, objects, selection, tool, showGrid, gridSize])
  
  useEffect(() => {
    const animationFrame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animationFrame)
  }, [draw])
  
  // Event handlers
  const getMousePos = useCallback((e: React.MouseEvent): Point => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }, [])
  
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const pos = getMousePos(e)
    const worldPos = screenToWorld(pos)
    
    if (e.button === 1 || (e.button === 0 && tool.activeTool === 'pan')) {
      setIsPanning(true)
      setPanStart(pos)
      return
    }
    
    if (tool.activeTool === 'select') {
      // Check if clicking on an object
      const clickedObject = findObjectAtPoint(objects, worldPos)
      
      if (clickedObject) {
        selectObject(clickedObject.id, e.shiftKey)
      } else {
        if (!e.shiftKey) deselectAll()
        setDrawing(true, worldPos)
      }
    } else if (
      tool.activeTool === 'createSegment' ||
      tool.activeTool === 'createFixture' ||
      tool.activeTool === 'createPosition'
    ) {
      const snappedPos = snapToGrid ? snapPointToGrid(worldPos, gridSize) : worldPos
      setDrawing(true, snappedPos)
    }
  }, [tool, objects, selectObject, deselectAll, setDrawing, screenToWorld, getMousePos, snapToGrid, gridSize])
  
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const pos = getMousePos(e)
    const worldPos = screenToWorld(pos)
    
    // Update cursor position for footer display
    setCursorPosition(worldPos)
    
    if (isPanning && panStart) {
      const dx = pos.x - panStart.x
      const dy = pos.y - panStart.y
      panBy(dx, dy)
      setPanStart(pos)
      return
    }
    
    if (tool.isDrawing && tool.drawStart) {
      const snappedPos = snapToGrid ? snapPointToGrid(worldPos, gridSize) : worldPos
      
      if (tool.activeTool === 'select') {
        const box = normalizeRect(tool.drawStart, snappedPos)
        setSelectionBox(box)
      } else {
        updateDrawCurrent(snappedPos)
      }
    }
  }, [isPanning, panStart, tool, panBy, setSelectionBox, updateDrawCurrent, screenToWorld, getMousePos, snapToGrid, gridSize, setCursorPosition])
  
  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    const pos = getMousePos(e)
    const worldPos = screenToWorld(pos)
    
    if (isPanning) {
      setIsPanning(false)
      setPanStart(null)
      return
    }
    
    if (tool.isDrawing && tool.drawStart) {
      const snappedPos = snapToGrid ? snapPointToGrid(worldPos, gridSize) : worldPos
      
      if (tool.activeTool === 'select' && selection.selectionBox) {
        selectObjectsInBox(selection.selectionBox)
        setSelectionBox(null)
      } else if (tool.drawCurrent) {
        const rect = normalizeRect(tool.drawStart, snappedPos)
        
        if (rect.width > 10 && rect.height > 10) {
          if (tool.activeTool === 'createSegment') {
            const segment: Segment = {
              id: `segment-${Date.now()}`,
              type: 'segment',
              position: { x: rect.x, y: rect.y },
              dimensions: { width: rect.width, height: rect.height },
              rotation: 0,
              metadata: {},
              zIndex: 0,
              locked: false,
              visible: true,
              color: '#e0f2fe',
            }
            addObject(segment)
          } else if (tool.activeTool === 'createFixture') {
            const fixture: Fixture = {
              id: `fixture-${Date.now()}`,
              type: 'fixture',
              position: { x: rect.x, y: rect.y },
              dimensions: { width: rect.width, height: rect.height },
              rotation: 0,
              metadata: {},
              zIndex: 1,
              locked: false,
              visible: true,
              slots: 4,
              shelfHeight: rect.height / 4,
            }
            addObject(fixture)
          } else if (tool.activeTool === 'createPosition') {
            const position: Position = {
              id: `position-${Date.now()}`,
              type: 'position',
              position: { x: rect.x, y: rect.y },
              dimensions: { width: rect.width, height: rect.height },
              rotation: 0,
              metadata: {},
              zIndex: 2,
              locked: false,
              visible: true,
              facings: 1,
            }
            addObject(position)
          }
        }
      }
      
      setDrawing(false)
      updateDrawCurrent(null)
    }
  }, [isPanning, tool, selection, addObject, setDrawing, updateDrawCurrent, selectObjectsInBox, setSelectionBox, screenToWorld, getMousePos, snapToGrid, gridSize])
  
  // Wheel zoom disabled for now
  const handleWheel = useCallback((e: React.WheelEvent) => {
    // no-op: scroll zoom disabled
  }, [])
  
  return (
    <div 
      ref={containerRef} 
      className="flex-1 relative overflow-hidden"
      style={{ cursor: isPanning ? 'grabbing' : tool.activeTool === 'pan' ? 'grab' : 'crosshair' }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        style={{ width: canvasSize.width, height: canvasSize.height }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          handleMouseUp({} as React.MouseEvent)
          setCursorPosition(null)
        }}
        onWheel={handleWheel}
      />
    </div>
  )
}

// Drawing helpers
function drawGrid(
  ctx: CanvasRenderingContext2D,
  viewport: { x: number; y: number; zoom: number },
  width: number,
  height: number,
  gridSize: number
) {
  const worldStartX = -viewport.x / viewport.zoom
  const worldStartY = -viewport.y / viewport.zoom
  const worldEndX = worldStartX + width / viewport.zoom
  const worldEndY = worldStartY + height / viewport.zoom
  
  const startX = Math.floor(worldStartX / gridSize) * gridSize
  const startY = Math.floor(worldStartY / gridSize) * gridSize
  
  ctx.strokeStyle = 'oklch(0.88 0.01 250)'
  ctx.lineWidth = 1 / viewport.zoom
  
  // Vertical lines
  for (let x = startX; x <= worldEndX; x += gridSize) {
    ctx.beginPath()
    ctx.moveTo(x, worldStartY)
    ctx.lineTo(x, worldEndY)
    ctx.stroke()
  }
  
  // Horizontal lines
  for (let y = startY; y <= worldEndY; y += gridSize) {
    ctx.beginPath()
    ctx.moveTo(worldStartX, y)
    ctx.lineTo(worldEndX, y)
    ctx.stroke()
  }
}

function drawObject(
  ctx: CanvasRenderingContext2D,
  object: CanvasObject,
  isSelected: boolean
) {
  const { position, dimensions } = object
  
  ctx.save()
  
  if (object.type === 'segment') {
    // Draw segment background
    ctx.fillStyle = (object as Segment).color || '#e0f2fe'
    ctx.strokeStyle = '#94a3b8'
    ctx.lineWidth = 1
    ctx.fillRect(position.x, position.y, dimensions.width, dimensions.height)
    ctx.strokeRect(position.x, position.y, dimensions.width, dimensions.height)
  } else if (object.type === 'fixture') {
    const fixture = object as Fixture
    // Draw fixture with shelves
    ctx.fillStyle = '#bae6fd'
    ctx.strokeStyle = '#64748b'
    ctx.lineWidth = 1
    ctx.fillRect(position.x, position.y, dimensions.width, dimensions.height)
    ctx.strokeRect(position.x, position.y, dimensions.width, dimensions.height)
    
    // Draw shelf dividers
    ctx.strokeStyle = '#94a3b8'
    ctx.lineWidth = 2
    for (let i = 1; i < fixture.slots; i++) {
      const y = position.y + (dimensions.height / fixture.slots) * i
      ctx.beginPath()
      ctx.moveTo(position.x, y)
      ctx.lineTo(position.x + dimensions.width, y)
      ctx.stroke()
    }
  } else if (object.type === 'position') {
    // Draw position marker
    ctx.fillStyle = '#7dd3fc'
    ctx.strokeStyle = '#0284c7'
    ctx.lineWidth = 2
    ctx.fillRect(position.x, position.y, dimensions.width, dimensions.height)
    ctx.strokeRect(position.x, position.y, dimensions.width, dimensions.height)
    
    // Draw diagonal pattern
    ctx.strokeStyle = '#0ea5e9'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(position.x, position.y)
    ctx.lineTo(position.x + dimensions.width, position.y + dimensions.height)
    ctx.moveTo(position.x + dimensions.width, position.y)
    ctx.lineTo(position.x, position.y + dimensions.height)
    ctx.stroke()
  }
  
  // Draw selection highlight
  if (isSelected) {
    ctx.strokeStyle = 'oklch(0.55 0.18 250)'
    ctx.lineWidth = 2
    ctx.setLineDash([])
    ctx.strokeRect(position.x - 2, position.y - 2, dimensions.width + 4, dimensions.height + 4)
    
    // Draw selection handles
    const handleSize = 8
    ctx.fillStyle = 'white'
    const handles = [
      { x: position.x - handleSize/2, y: position.y - handleSize/2 },
      { x: position.x + dimensions.width - handleSize/2, y: position.y - handleSize/2 },
      { x: position.x - handleSize/2, y: position.y + dimensions.height - handleSize/2 },
      { x: position.x + dimensions.width - handleSize/2, y: position.y + dimensions.height - handleSize/2 },
    ]
    
    handles.forEach(h => {
      ctx.fillRect(h.x, h.y, handleSize, handleSize)
      ctx.strokeRect(h.x, h.y, handleSize, handleSize)
    })
  }
  
  ctx.restore()
}

function drawRulerMarkers(
  ctx: CanvasRenderingContext2D,
  viewport: { x: number; y: number; zoom: number },
  width: number,
  height: number
) {
  // Simplified ruler markers at edges
  ctx.fillStyle = 'oklch(0.5 0.01 250)'
  ctx.font = '10px Geist, sans-serif'
  
  // Bottom center marker
  const centerX = width / 2
  ctx.textAlign = 'center'
  ctx.fillText(`${Math.round(-viewport.x / viewport.zoom)}`, centerX, height - 5)
  
  // Right center marker  
  const centerY = height / 2
  ctx.save()
  ctx.translate(width - 5, centerY)
  ctx.rotate(-Math.PI / 2)
  ctx.fillText(`${Math.round(-viewport.y / viewport.zoom)}`, 0, 0)
  ctx.restore()
}

function findObjectAtPoint(
  objects: Map<string, CanvasObject>,
  point: Point
): CanvasObject | null {
  let found: CanvasObject | null = null
  let highestZIndex = -Infinity
  
  objects.forEach((obj) => {
    if (
      point.x >= obj.position.x &&
      point.x <= obj.position.x + obj.dimensions.width &&
      point.y >= obj.position.y &&
      point.y <= obj.position.y + obj.dimensions.height &&
      obj.zIndex >= highestZIndex
    ) {
      found = obj
      highestZIndex = obj.zIndex
    }
  })
  
  return found
}
