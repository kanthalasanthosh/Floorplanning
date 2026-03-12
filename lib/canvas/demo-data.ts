import type { Segment, Fixture, Position, CanvasObject } from './types'

// Generate demo shelving layout similar to the reference image
export function generateDemoObjects(): CanvasObject[] {
  const objects: CanvasObject[] = []
  
  const sectionWidth = 240
  const sectionHeight = 100
  const shelfHeight = 80
  const gap = 10
  const startX = 100
  const startY = 50
  
  // Create main segment container
  const mainSegment: Segment = {
    id: 'segment-main',
    type: 'segment',
    position: { x: startX - 20, y: startY - 20 },
    dimensions: { width: sectionWidth * 3 + gap * 4 + 40, height: sectionHeight * 6 + gap * 7 + 40 },
    rotation: 0,
    metadata: {},
    zIndex: -1,
    locked: false,
    visible: true,
    label: 'Main Aisle',
    color: '#f1f5f9',
  }
  objects.push(mainSegment)
  
  // Create fixture grid
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 3; col++) {
      const x = startX + col * (sectionWidth + gap)
      const y = startY + row * (sectionHeight + gap)
      
      // Create fixture (shelf unit)
      const fixture: Fixture = {
        id: `fixture-${row}-${col}`,
        type: 'fixture',
        position: { x, y },
        dimensions: { width: sectionWidth, height: shelfHeight },
        rotation: 0,
        metadata: { row, col },
        zIndex: 1,
        locked: false,
        visible: true,
        slots: 4,
        shelfHeight: shelfHeight / 4,
      }
      objects.push(fixture)
      
      // Add some position markers on the fixture
      const numPositions = 3 + Math.floor(Math.random() * 3)
      const positionWidth = (sectionWidth - 20) / numPositions
      
      for (let p = 0; p < numPositions; p++) {
        // Only add positions to some fixtures for variety
        if (Math.random() > 0.3) {
          const position: Position = {
            id: `position-${row}-${col}-${p}`,
            type: 'position',
            position: { 
              x: x + 10 + p * positionWidth, 
              y: y + 5 
            },
            dimensions: { 
              width: positionWidth - 5, 
              height: shelfHeight / 4 - 10 
            },
            rotation: 0,
            metadata: { row, col, slot: p },
            zIndex: 2,
            locked: false,
            visible: true,
            facings: 1 + Math.floor(Math.random() * 3),
          }
          objects.push(position)
        }
      }
    }
  }
  
  // Add row separator segments (the gray bars in the reference)
  for (let row = 1; row < 6; row += 2) {
    const separator: Segment = {
      id: `separator-${row}`,
      type: 'segment',
      position: { x: startX, y: startY + row * (sectionHeight + gap) - gap / 2 - 5 },
      dimensions: { width: sectionWidth * 3 + gap * 2, height: 10 },
      rotation: 0,
      metadata: { isSeparator: true },
      zIndex: 0,
      locked: true,
      visible: true,
      color: '#94a3b8',
    }
    objects.push(separator)
  }
  
  return objects
}

// Initialize store with demo data
export function initializeDemoCanvas(addObject: (obj: CanvasObject) => void) {
  const demoObjects = generateDemoObjects()
  demoObjects.forEach(addObject)
}
