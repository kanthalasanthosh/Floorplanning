'use client'

import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { 
  CanvasObject, 
  Viewport, 
  ToolType, 
  Point, 
  Bounds,
  SelectionState,
  ToolState,
  Command
} from './types'

interface CanvasStore {
  // Objects
  objects: Map<string, CanvasObject>
  objectOrder: string[]
  
  // Viewport
  viewport: Viewport
  
  // Tool
  tool: ToolState
  
  // Selection
  selection: SelectionState
  
  // History
  undoStack: Command[]
  redoStack: Command[]
  
  // Grid
  showGrid: boolean
  snapToGrid: boolean
  gridSize: number
  
  // Pan mode (spacebar held)
  isPanning: boolean
  setIsPanning: (isPanning: boolean) => void
  
  // Cursor tracking
  cursorPosition: Point | null
  hoveredElementName: string | null
  setCursorPosition: (position: Point | null) => void
  setHoveredElementName: (name: string | null) => void
  
  // Object Actions
  addObject: (object: CanvasObject) => void
  updateObject: (id: string, updates: Partial<CanvasObject>) => void
  deleteObject: (id: string) => void
  deleteSelectedObjects: () => void
  
  // Viewport Actions
  setViewport: (viewport: Partial<Viewport>) => void
  panBy: (dx: number, dy: number) => void
  zoomTo: (zoom: number, center?: Point) => void
  zoomIn: () => void
  zoomOut: () => void
  fitToContent: () => void
  resetViewport: () => void
  
  // Tool Actions
  setActiveTool: (tool: ToolType) => void
  setDrawing: (isDrawing: boolean, start?: Point | null) => void
  updateDrawCurrent: (point: Point | null) => void
  
  // Selection Actions
  selectObject: (id: string, additive?: boolean) => void
  selectObjects: (ids: string[]) => void
  deselectAll: () => void
  setHoveredObject: (id: string | null) => void
  setSelectionBox: (box: Bounds | null) => void
  selectObjectsInBox: (box: Bounds) => void
  
  // Grid Actions
  toggleGrid: () => void
  toggleSnapToGrid: () => void
  setGridSize: (size: number) => void
  
  // History Actions
  pushCommand: (command: Command) => void
  undo: () => void
  redo: () => void
  
  // Utility
  getSelectedObjects: () => CanvasObject[]
  getObjectsInBounds: (bounds: Bounds) => CanvasObject[]
  screenToWorld: (point: Point) => Point
  worldToScreen: (point: Point) => Point
}

const ZOOM_MIN = 0.1
const ZOOM_MAX = 5
const ZOOM_STEP = 0.1

export const useCanvasStore = create<CanvasStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial State
    objects: new Map(),
    objectOrder: [],
    
    viewport: { x: 0, y: 0, zoom: 1 },
    
    tool: {
      activeTool: 'select',
      isDrawing: false,
      drawStart: null,
      drawCurrent: null,
    },
    
    selection: {
      selectedIds: new Set(),
      hoveredId: null,
      selectionBox: null,
    },
    
    undoStack: [],
    redoStack: [],
    
    showGrid: true,
    snapToGrid: true,
    gridSize: 20,
    
    isPanning: false,
    setIsPanning: (isPanning) => set({ isPanning }),
    
    cursorPosition: null,
    hoveredElementName: null,
    setCursorPosition: (position) => set({ cursorPosition: position }),
    setHoveredElementName: (name) => set({ hoveredElementName: name }),
    
    // Object Actions
    addObject: (object) => {
      set((state) => {
        const newObjects = new Map(state.objects)
        newObjects.set(object.id, object)
        return {
          objects: newObjects,
          objectOrder: [...state.objectOrder, object.id],
        }
      })
    },
    
    updateObject: (id, updates) => {
      set((state) => {
        const object = state.objects.get(id)
        if (!object) return state
        
        const newObjects = new Map(state.objects)
        newObjects.set(id, { ...object, ...updates })
        return { objects: newObjects }
      })
    },
    
    deleteObject: (id) => {
      set((state) => {
        const newObjects = new Map(state.objects)
        newObjects.delete(id)
        const newSelectedIds = new Set(state.selection.selectedIds)
        newSelectedIds.delete(id)
        return {
          objects: newObjects,
          objectOrder: state.objectOrder.filter((oid) => oid !== id),
          selection: { ...state.selection, selectedIds: newSelectedIds },
        }
      })
    },
    
    deleteSelectedObjects: () => {
      const { selection } = get()
      selection.selectedIds.forEach((id) => get().deleteObject(id))
    },
    
    // Viewport Actions
    setViewport: (viewport) => {
      set((state) => ({
        viewport: { ...state.viewport, ...viewport },
      }))
    },
    
    panBy: (dx, dy) => {
      set((state) => ({
        viewport: {
          ...state.viewport,
          x: state.viewport.x + dx,
          y: state.viewport.y + dy,
        },
      }))
    },
    
    zoomTo: (zoom, center) => {
      const clampedZoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoom))
      set((state) => {
        if (center) {
          const { viewport } = state
          const zoomRatio = clampedZoom / viewport.zoom
          return {
            viewport: {
              x: center.x - (center.x - viewport.x) * zoomRatio,
              y: center.y - (center.y - viewport.y) * zoomRatio,
              zoom: clampedZoom,
            },
          }
        }
        return { viewport: { ...state.viewport, zoom: clampedZoom } }
      })
    },
    
    zoomIn: () => {
      const { viewport } = get()
      get().zoomTo(viewport.zoom + ZOOM_STEP)
    },
    
    zoomOut: () => {
      const { viewport } = get()
      get().zoomTo(viewport.zoom - ZOOM_STEP)
    },
    
    fitToContent: () => {
      const { objects } = get()
      if (objects.size === 0) {
        get().resetViewport()
        return
      }
      
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
      
      objects.forEach((obj) => {
        minX = Math.min(minX, obj.position.x)
        minY = Math.min(minY, obj.position.y)
        maxX = Math.max(maxX, obj.position.x + obj.dimensions.width)
        maxY = Math.max(maxY, obj.position.y + obj.dimensions.height)
      })
      
      const padding = 50
      const contentWidth = maxX - minX + padding * 2
      const contentHeight = maxY - minY + padding * 2
      
      // Assume a viewport size (will be updated by the canvas component)
      const viewportWidth = window.innerWidth - 200
      const viewportHeight = window.innerHeight - 100
      
      const zoom = Math.min(
        viewportWidth / contentWidth,
        viewportHeight / contentHeight,
        1
      )
      
      set({
        viewport: {
          x: -minX + padding + (viewportWidth / zoom - contentWidth) / 2,
          y: -minY + padding + (viewportHeight / zoom - contentHeight) / 2,
          zoom,
        },
      })
    },
    
    resetViewport: () => {
      set({ viewport: { x: 0, y: 0, zoom: 1 } })
    },
    
    // Tool Actions
    setActiveTool: (activeTool) => {
      set((state) => ({
        tool: { ...state.tool, activeTool, isDrawing: false, drawStart: null, drawCurrent: null },
      }))
    },
    
    setDrawing: (isDrawing, start = null) => {
      set((state) => ({
        tool: { ...state.tool, isDrawing, drawStart: start, drawCurrent: start },
      }))
    },
    
    updateDrawCurrent: (point) => {
      set((state) => ({
        tool: { ...state.tool, drawCurrent: point },
      }))
    },
    
    // Selection Actions
    selectObject: (id, additive = false) => {
      set((state) => {
        const newSelectedIds = additive 
          ? new Set(state.selection.selectedIds)
          : new Set<string>()
        
        if (additive && state.selection.selectedIds.has(id)) {
          newSelectedIds.delete(id)
        } else {
          newSelectedIds.add(id)
        }
        
        return {
          selection: { ...state.selection, selectedIds: newSelectedIds },
        }
      })
    },
    
    selectObjects: (ids) => {
      set((state) => ({
        selection: { ...state.selection, selectedIds: new Set(ids) },
      }))
    },
    
    deselectAll: () => {
      set((state) => ({
        selection: { ...state.selection, selectedIds: new Set(), selectionBox: null },
      }))
    },
    
    setHoveredObject: (id) => {
      set((state) => ({
        selection: { ...state.selection, hoveredId: id },
      }))
    },
    
    setSelectionBox: (box) => {
      set((state) => ({
        selection: { ...state.selection, selectionBox: box },
      }))
    },
    
    selectObjectsInBox: (box) => {
      const { objects } = get()
      const ids: string[] = []
      
      objects.forEach((obj, id) => {
        if (
          obj.position.x < box.x + box.width &&
          obj.position.x + obj.dimensions.width > box.x &&
          obj.position.y < box.y + box.height &&
          obj.position.y + obj.dimensions.height > box.y
        ) {
          ids.push(id)
        }
      })
      
      get().selectObjects(ids)
    },
    
    // Grid Actions
    toggleGrid: () => {
      set((state) => ({ showGrid: !state.showGrid }))
    },
    
    toggleSnapToGrid: () => {
      set((state) => ({ snapToGrid: !state.snapToGrid }))
    },
    
    setGridSize: (size) => {
      set({ gridSize: size })
    },
    
    // History Actions
    pushCommand: (command) => {
      set((state) => ({
        undoStack: [...state.undoStack, command],
        redoStack: [],
      }))
    },
    
    undo: () => {
      // Implement undo logic based on command type
      set((state) => {
        if (state.undoStack.length === 0) return state
        const command = state.undoStack[state.undoStack.length - 1]
        return {
          undoStack: state.undoStack.slice(0, -1),
          redoStack: [...state.redoStack, command],
        }
      })
    },
    
    redo: () => {
      // Implement redo logic based on command type
      set((state) => {
        if (state.redoStack.length === 0) return state
        const command = state.redoStack[state.redoStack.length - 1]
        return {
          redoStack: state.redoStack.slice(0, -1),
          undoStack: [...state.undoStack, command],
        }
      })
    },
    
    // Utility
    getSelectedObjects: () => {
      const { objects, selection } = get()
      return Array.from(selection.selectedIds)
        .map((id) => objects.get(id))
        .filter((obj): obj is CanvasObject => obj !== undefined)
    },
    
    getObjectsInBounds: (bounds) => {
      const { objects } = get()
      const result: CanvasObject[] = []
      
      objects.forEach((obj) => {
        if (
          obj.position.x < bounds.x + bounds.width &&
          obj.position.x + obj.dimensions.width > bounds.x &&
          obj.position.y < bounds.y + bounds.height &&
          obj.position.y + obj.dimensions.height > bounds.y
        ) {
          result.push(obj)
        }
      })
      
      return result
    },
    
    screenToWorld: (point) => {
      const { viewport } = get()
      return {
        x: (point.x - viewport.x) / viewport.zoom,
        y: (point.y - viewport.y) / viewport.zoom,
      }
    },
    
    worldToScreen: (point) => {
      const { viewport } = get()
      return {
        x: point.x * viewport.zoom + viewport.x,
        y: point.y * viewport.zoom + viewport.y,
      }
    },
  }))
)
