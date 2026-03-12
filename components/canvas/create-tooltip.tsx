'use client'

import { useCanvasStore } from '@/lib/canvas/store'
import { Badge } from '@/components/ui/badge'

export function CreateTooltip() {
  const activeTool = useCanvasStore((s) => s.tool.activeTool)
  
  if (activeTool === 'select' || activeTool === 'pan') {
    return null
  }
  
  const toolLabels: Record<string, string> = {
    createSegment: 'Create Segment',
    createFixture: 'Create Fixture',
    createPosition: 'Create Position',
    createDepartment: 'Create Department',
    drawLine: 'Draw Line',
    drawRectangle: 'Draw Rectangle',
    drawCircle: 'Draw Circle',
    drawArc: 'Draw Arc',
    drawPolygon: 'Draw Polygon',
    drawText: 'Create Text Box',
    drawDimension: 'Create Dimension',
    draw: 'Draw',
  }
  
  const toolDescriptions: Record<string, string> = {
    createSegment: 'Click and drag to create a segment area',
    createFixture: 'Click and drag to place a fixture',
    createPosition: 'Click and drag to mark a product position',
    createDepartment: 'Click and drag on the floor plan to draw a department area. Release to create it.',
    drawLine: 'Click to set the start point, then drag to the end point. Release to create the line.',
    drawRectangle: 'Click to place the upper-left corner, then drag to create the rectangle. Release when appropriate size.',
    drawCircle: 'Click to set the starting point, then drag the cursor across. Release when the circle is the appropriate size.',
    drawArc: 'Click the starting point, then click the ending point. Drag the cursor to form the arc.',
    drawPolygon: 'Click to place each vertex. Double-click to close the polygon. Shift+click to add, Ctrl+click to remove.',
    drawText: 'Click and drag to create a text box area. Release to set size, then enter text properties.',
    drawDimension: 'Click two points to create a dimension line. Measures the distance between them.',
    draw: 'Click and drag to draw an annotation',
  }
  
  return (
    <div className="absolute top-20 left-4 z-10 max-w-[200px]">
      <div className="bg-card rounded-lg p-3 shadow-lg border border-border">
        <Badge className="mb-2 bg-accent text-accent-foreground">
          {toolLabels[activeTool] || activeTool}
        </Badge>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {toolDescriptions[activeTool] || 'Select a tool to start creating'}
        </p>
      </div>
    </div>
  )
}
