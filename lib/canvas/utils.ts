import type { Point, Bounds, CanvasObject, Segment, Fixture, Position } from './types'

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function createSegment(
  position: Point,
  dimensions: { width: number; height: number },
  label?: string
): Segment {
  return {
    id: generateId(),
    type: 'segment',
    position,
    dimensions,
    rotation: 0,
    metadata: {},
    zIndex: 0,
    locked: false,
    visible: true,
    label,
    color: '#e0f2fe',
  }
}

export function createFixture(
  position: Point,
  dimensions: { width: number; height: number },
  slots: number = 4
): Fixture {
  return {
    id: generateId(),
    type: 'fixture',
    position,
    dimensions,
    rotation: 0,
    metadata: {},
    zIndex: 1,
    locked: false,
    visible: true,
    slots,
    shelfHeight: dimensions.height / slots,
  }
}

export function createPosition(
  position: Point,
  dimensions: { width: number; height: number }
): Position {
  return {
    id: generateId(),
    type: 'position',
    position,
    dimensions,
    rotation: 0,
    metadata: {},
    zIndex: 2,
    locked: false,
    visible: true,
    facings: 1,
  }
}

export function pointInBounds(point: Point, bounds: Bounds): boolean {
  return (
    point.x >= bounds.x &&
    point.x <= bounds.x + bounds.width &&
    point.y >= bounds.y &&
    point.y <= bounds.y + bounds.height
  )
}

export function boundsIntersect(a: Bounds, b: Bounds): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  )
}

export function getObjectBounds(object: CanvasObject): Bounds {
  return {
    x: object.position.x,
    y: object.position.y,
    width: object.dimensions.width,
    height: object.dimensions.height,
  }
}

export function getBoundingBox(objects: CanvasObject[]): Bounds | null {
  if (objects.length === 0) return null
  
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  
  for (const obj of objects) {
    minX = Math.min(minX, obj.position.x)
    minY = Math.min(minY, obj.position.y)
    maxX = Math.max(maxX, obj.position.x + obj.dimensions.width)
    maxY = Math.max(maxY, obj.position.y + obj.dimensions.height)
  }
  
  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  }
}

export function snapToGrid(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize
}

export function snapPointToGrid(point: Point, gridSize: number): Point {
  return {
    x: snapToGrid(point.x, gridSize),
    y: snapToGrid(point.y, gridSize),
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function distance(a: Point, b: Point): number {
  return Math.sqrt((b.x - a.x) ** 2 + (b.y - a.y) ** 2)
}

export function normalizeRect(start: Point, end: Point): Bounds {
  return {
    x: Math.min(start.x, end.x),
    y: Math.min(start.y, end.y),
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
  }
}
