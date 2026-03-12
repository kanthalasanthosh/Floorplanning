'use client'

import { useEffect, useCallback } from 'react'
import { useCanvasStore } from '@/lib/canvas/store'
import { useUIStore } from '@/lib/canvas/ui-store'

export function useCanvasKeyboard() {
  const setActiveTool = useCanvasStore((s) => s.setActiveTool)
  const deleteSelectedObjects = useCanvasStore((s) => s.deleteSelectedObjects)
  const deselectAll = useCanvasStore((s) => s.deselectAll)
  const canvasUndo = useCanvasStore((s) => s.undo)
  const canvasRedo = useCanvasStore((s) => s.redo)
  const uiUndo = useUIStore((s) => s.undo)
  const uiRedo = useUIStore((s) => s.redo)
  const zoomIn = useCanvasStore((s) => s.zoomIn)
  const zoomOut = useCanvasStore((s) => s.zoomOut)
  const resetViewport = useCanvasStore((s) => s.resetViewport)
  const fitToContent = useCanvasStore((s) => s.fitToContent)
  const toggleGrid = useCanvasStore((s) => s.toggleGrid)
  const setIsPanning = useCanvasStore((s) => s.setIsPanning)
  
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Ignore if typing in an input
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement
    ) {
      return
    }
    
    // Spacebar for pan mode
    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault()
      setIsPanning(true)
      return
    }
    
    const isMod = e.metaKey || e.ctrlKey
    
    switch (e.key.toLowerCase()) {
      // Tool shortcuts
      case 'v':
        if (!isMod) {
          e.preventDefault()
          setActiveTool('select')
        }
        break
      case 'h':
        if (!isMod) {
          e.preventDefault()
          setActiveTool('pan')
        }
        break
      case 's':
        if (!isMod) {
          e.preventDefault()
          setActiveTool('createSegment')
        }
        break
      case 'f':
        if (!isMod) {
          e.preventDefault()
          setActiveTool('createFixture')
        }
        break
      case 'p':
        if (!isMod) {
          e.preventDefault()
          setActiveTool('createPosition')
        }
        break
      case 'd':
        if (!isMod) {
          e.preventDefault()
          setActiveTool('drawRectangle')
        }
        break
      case 'l':
        if (!isMod) {
          e.preventDefault()
          setActiveTool('drawLine')
        }
        break
      case 'o':
        if (!isMod) {
          e.preventDefault()
          setActiveTool('drawCircle')
        }
        break
      case 't':
        if (!isMod) {
          e.preventDefault()
          setActiveTool('drawText')
        }
        break
        
      // Actions
      case 'delete':
      case 'backspace':
        e.preventDefault()
        deleteSelectedObjects()
        break
      case 'escape':
        e.preventDefault()
        deselectAll()
        setActiveTool('select')
        break
        
      // Undo/Redo
      case 'z':
        if (isMod) {
          e.preventDefault()
          if (e.shiftKey) {
            canvasRedo()
            uiRedo()
          } else {
            canvasUndo()
            uiUndo()
          }
        }
        break
      case 'y':
        if (isMod) {
          e.preventDefault()
          canvasRedo()
          uiRedo()
        }
        break
        
      // Zoom
      case '=':
      case '+':
        if (isMod) {
          e.preventDefault()
          zoomIn()
        }
        break
      case '-':
        if (isMod) {
          e.preventDefault()
          zoomOut()
        }
        break
      case '0':
        if (isMod) {
          e.preventDefault()
          fitToContent()
        }
        break
      case '1':
        if (isMod) {
          e.preventDefault()
          resetViewport()
        }
        break
        
      // Grid
      case 'g':
        if (isMod) {
          e.preventDefault()
          toggleGrid()
        }
        break
    }
  }, [
    setActiveTool,
    deleteSelectedObjects,
    deselectAll,
    canvasUndo,
    canvasRedo,
    uiUndo,
    uiRedo,
    zoomIn,
    zoomOut,
resetViewport,
    fitToContent,
    toggleGrid,
    setIsPanning,
  ])
  
  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    // Release spacebar pan mode
    if (e.code === 'Space') {
      setIsPanning(false)
    }
  }, [setIsPanning])
  
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [handleKeyDown, handleKeyUp])
}
