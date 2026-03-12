export type ObjectType = 'segment' | 'fixture' | 'position' | 'annotation'

export interface Point {
  x: number
  y: number
}

export interface Dimensions {
  width: number
  height: number
}

export interface Bounds {
  x: number
  y: number
  width: number
  height: number
}

export interface CanvasObject {
  id: string
  type: ObjectType
  position: Point
  dimensions: Dimensions
  rotation: number
  metadata: Record<string, unknown>
  children?: string[]
  parentId?: string
  zIndex: number
  locked: boolean
  visible: boolean
}

export interface Segment extends CanvasObject {
  type: 'segment'
  label?: string
  color?: string
}

export interface Fixture extends CanvasObject {
  type: 'fixture'
  slots: number
  shelfHeight: number
  label?: string
}

export interface Position extends CanvasObject {
  type: 'position'
  productId?: string
  facings: number
}

export interface Annotation extends CanvasObject {
  type: 'annotation'
  annotationType: 'rectangle' | 'line' | 'text' | 'freehand'
  points?: Point[]
  text?: string
  strokeColor?: string
  fillColor?: string
  strokeWidth?: number
}

// Drawing Objects (from Drawing Tools)
export type DrawingObjectType = 'line' | 'rectangle' | 'circle' | 'arc' | 'polygon' | 'text' | 'dimension'

export interface DrawingObject {
  id: string
  type: DrawingObjectType
  points: Point[]           // All shapes defined by points
  // For circle: points[0]=center, radius stored separately
  // For arc: points[0]=start, points[1]=end, points[2]=control
  // For polygon: array of vertices
  // For line: points[0]=start, points[1]=end
  // For rectangle: points[0]=topLeft, points[1]=bottomRight
  // For text: points[0]=topLeft, points[1]=bottomRight (bounding box)
  // For dimension: points[0]=start, points[1]=end
  radius?: number           // Circle radius
  text?: string             // Text content
  fontSize?: number         // Text size
  strokeColor: string
  fillColor: string
  strokeWidth: number
  closed: boolean           // Whether polygon is closed
  rotation: number
  locked: boolean
  visible: boolean
  // Conversion flags
  convertedTo?: 'fixture' | 'obstruction' | 'department' | null
}

// Viewport & Camera
export interface Viewport {
  x: number
  y: number
  zoom: number
}

export interface ViewportBounds {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

// Tools
export type ToolType = 
  | 'select' 
  | 'pan' 
  | 'createSegment' 
  | 'createFixture' 
  | 'createPosition' 
  | 'createDepartment' 
  // Drawing tools (per documentation)
  | 'drawLine' 
  | 'drawRectangle' 
  | 'drawCircle' 
  | 'drawArc' 
  | 'drawPolygon' 
  | 'drawText' 
  | 'drawDimension'
  // Legacy alias
  | 'draw'

export interface ToolState {
  activeTool: ToolType
  isDrawing: boolean
  drawStart: Point | null
  drawCurrent: Point | null
}

// Selection
export interface SelectionState {
  selectedIds: Set<string>
  hoveredId: string | null
  selectionBox: Bounds | null
}

// History / Commands
export interface Command {
  id: string
  type: string
  timestamp: number
  data: unknown
}

export interface HistoryState {
  undoStack: Command[]
  redoStack: Command[]
  canUndo: boolean
  canRedo: boolean
}

// Canvas Store State
export interface CanvasState {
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
  history: HistoryState
  
  // Grid
  showGrid: boolean
  snapToGrid: boolean
  gridSize: number
}

// Project
export interface Project {
  id: string
  name: string
  createdAt: Date
  updatedAt: Date
  collaborators: Collaborator[]
}

export interface Collaborator {
  id: string
  name: string
  avatar?: string
  color: string
}
