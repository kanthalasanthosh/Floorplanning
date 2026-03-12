'use client'

import React, { useRef, useEffect, useState, useCallback } from 'react'
import { demoFloorplan, fixtureColors, type FloorplanData, type Fixture as FixtureType, type Zone, type Section } from '@/lib/canvas/floorplan-data'
import { useCanvasStore } from '@/lib/canvas/store'
import { useUIStore, demoPlanograms, checkCompatibility, type DepartmentData, type CompatibilityResult, type CompatibilityLevel } from '@/lib/canvas/ui-store'
import type { DrawingObject, DrawingObjectType } from '@/lib/canvas/types'
import { Info, Scissors, Copy, ClipboardPaste, Trash2, CheckCircle2, AlertTriangle, XCircle, Undo2, ArrowRightLeft, TrendingUp, Percent, FlipHorizontal2, Merge, Split, Plus, Repeat2, Unlink, Box, ShieldAlert, LayoutDashboard } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

interface HoveredItem {
  type: 'zone' | 'fixture' | 'section' | 'column' | 'entrance' | 'wall' | 'drawing'
  id: string
  label: string
  x: number
  y: number
  /** Bounding box of the element for toolbar positioning */
  bounds: { x: number; y: number; width: number; height: number }
  /** Parent fixture id when type is 'section' */
  fixtureId?: string
}

interface VisibilityFlags {
  highlights: boolean
  labels: boolean
  bitmaps: boolean
}

interface DragOverlay {
  fixtureId: string | null
  sectionId: string | null
  level: CompatibilityLevel | null
}

// Helper: map tool type to drawing object type
const toolToDrawingType: Record<string, DrawingObjectType> = {
  drawLine: 'line',
  drawRectangle: 'rectangle',
  drawCircle: 'circle',
  drawArc: 'arc',
  drawPolygon: 'polygon',
  drawText: 'text',
  drawDimension: 'dimension',
}

const isDrawingTool = (tool: string): boolean => tool in toolToDrawingType

/** Render drawing objects and the active preview shape on the canvas */
function renderDrawingObjects(
  ctx: CanvasRenderingContext2D,
  drawingObjects: DrawingObject[],
  preview?: { type: DrawingObjectType; points: { x: number; y: number }[]; radius?: number } | null,
  selectedDrawingId?: string | null,
) {
  // Render committed drawing objects
  for (const obj of drawingObjects) {
    if (!obj.visible) continue
    ctx.save()
    ctx.strokeStyle = obj.strokeColor
    ctx.fillStyle = obj.fillColor
    ctx.lineWidth = obj.strokeWidth
    const isSelected = selectedDrawingId === obj.id

    switch (obj.type) {
      case 'line': {
        if (obj.points.length >= 2) {
          ctx.beginPath()
          ctx.moveTo(obj.points[0].x, obj.points[0].y)
          ctx.lineTo(obj.points[1].x, obj.points[1].y)
          ctx.stroke()
        }
        break
      }
      case 'rectangle': {
        if (obj.points.length >= 2) {
          const [a, b] = obj.points
          const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y)
          const w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y)
          if (obj.fillColor !== 'transparent') ctx.fillRect(x, y, w, h)
          ctx.strokeRect(x, y, w, h)
        }
        break
      }
      case 'circle': {
        if (obj.points.length >= 1 && obj.radius) {
          ctx.beginPath()
          ctx.arc(obj.points[0].x, obj.points[0].y, obj.radius, 0, Math.PI * 2)
          if (obj.fillColor !== 'transparent') ctx.fill()
          ctx.stroke()
        }
        break
      }
      case 'arc': {
        if (obj.points.length >= 3) {
          ctx.beginPath()
          ctx.moveTo(obj.points[0].x, obj.points[0].y)
          ctx.quadraticCurveTo(obj.points[2].x, obj.points[2].y, obj.points[1].x, obj.points[1].y)
          ctx.stroke()
        }
        break
      }
      case 'polygon': {
        if (obj.points.length >= 2) {
          ctx.beginPath()
          ctx.moveTo(obj.points[0].x, obj.points[0].y)
          for (let i = 1; i < obj.points.length; i++) {
            ctx.lineTo(obj.points[i].x, obj.points[i].y)
          }
          if (obj.closed) ctx.closePath()
          if (obj.fillColor !== 'transparent') ctx.fill()
          ctx.stroke()
        }
        break
      }
      case 'text': {
        if (obj.points.length >= 2) {
          const [a, b] = obj.points
          const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y)
          const w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y)
          ctx.strokeStyle = '#64748b'
          ctx.setLineDash([4, 3])
          ctx.strokeRect(x, y, w, h)
          ctx.setLineDash([])
          if (obj.text) {
            ctx.fillStyle = '#1e293b'
            ctx.font = `${obj.fontSize || 12}px Inter, system-ui, sans-serif`
            ctx.textAlign = 'left'
            ctx.textBaseline = 'top'
            ctx.fillText(obj.text, x + 4, y + 4, w - 8)
          }
        }
        break
      }
      case 'dimension': {
        if (obj.points.length >= 2) {
          const [a, b] = obj.points
          const dist = Math.sqrt((b.x - a.x) ** 2 + (b.y - a.y) ** 2)
          // Dimension line
          ctx.strokeStyle = '#dc2626'
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
          // End ticks
          const angle = Math.atan2(b.y - a.y, b.x - a.x)
          const perpAngle = angle + Math.PI / 2
          const tickLen = 6
          for (const pt of [a, b]) {
            ctx.beginPath()
            ctx.moveTo(pt.x + Math.cos(perpAngle) * tickLen, pt.y + Math.sin(perpAngle) * tickLen)
            ctx.lineTo(pt.x - Math.cos(perpAngle) * tickLen, pt.y - Math.sin(perpAngle) * tickLen)
            ctx.stroke()
          }
          // Label
          ctx.fillStyle = '#dc2626'
          ctx.font = '600 10px Inter, system-ui, sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'bottom'
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
          ctx.fillText(`${dist.toFixed(1)} ft`, mx, my - 4)
        }
        break
      }
    }

    // Selection highlight
    if (isSelected) {
      ctx.strokeStyle = '#2563eb'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 3])
      // Draw bounding box
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
      for (const p of obj.points) {
        minX = Math.min(minX, p.x)
        minY = Math.min(minY, p.y)
        maxX = Math.max(maxX, p.x)
        maxY = Math.max(maxY, p.y)
      }
      if (obj.type === 'circle' && obj.radius) {
        minX = obj.points[0].x - obj.radius
        minY = obj.points[0].y - obj.radius
        maxX = obj.points[0].x + obj.radius
        maxY = obj.points[0].y + obj.radius
      }
      ctx.strokeRect(minX - 4, minY - 4, maxX - minX + 8, maxY - minY + 8)
      ctx.setLineDash([])
    }

    ctx.restore()
  }

  // Render active preview (dashed, semi-transparent)
  if (preview && preview.points.length >= 1) {
    ctx.save()
    ctx.strokeStyle = '#6366f1'
    ctx.lineWidth = 2
    ctx.setLineDash([6, 4])
    ctx.globalAlpha = 0.7

    switch (preview.type) {
      case 'line': {
        if (preview.points.length >= 2) {
          ctx.beginPath()
          ctx.moveTo(preview.points[0].x, preview.points[0].y)
          ctx.lineTo(preview.points[1].x, preview.points[1].y)
          ctx.stroke()
        }
        break
      }
      case 'rectangle': {
        if (preview.points.length >= 2) {
          const [a, b] = preview.points
          const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y)
          const w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y)
          ctx.fillStyle = 'rgba(99, 102, 241, 0.08)'
          ctx.fillRect(x, y, w, h)
          ctx.strokeRect(x, y, w, h)
          // Dimension labels
          ctx.setLineDash([])
          ctx.globalAlpha = 1
          ctx.fillStyle = '#4f46e5'
          ctx.font = '500 9px Inter, system-ui, sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(`${Math.round(w)} ft`, x + w / 2, y - 6)
          ctx.save()
          ctx.translate(x - 6, y + h / 2)
          ctx.rotate(-Math.PI / 2)
          ctx.fillText(`${Math.round(h)} ft`, 0, 0)
          ctx.restore()
        }
        break
      }
      case 'circle': {
        if (preview.radius) {
          ctx.beginPath()
          ctx.arc(preview.points[0].x, preview.points[0].y, preview.radius, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(99, 102, 241, 0.08)'
          ctx.fill()
          ctx.stroke()
          // Radius label
          ctx.setLineDash([])
          ctx.globalAlpha = 1
          ctx.fillStyle = '#4f46e5'
          ctx.font = '500 9px Inter, system-ui, sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(`r=${Math.round(preview.radius)} ft`, preview.points[0].x, preview.points[0].y - preview.radius - 6)
        }
        break
      }
      case 'arc': {
        if (preview.points.length >= 3) {
          ctx.beginPath()
          ctx.moveTo(preview.points[0].x, preview.points[0].y)
          ctx.quadraticCurveTo(preview.points[2].x, preview.points[2].y, preview.points[1].x, preview.points[1].y)
          ctx.stroke()
        } else if (preview.points.length === 2) {
          ctx.beginPath()
          ctx.moveTo(preview.points[0].x, preview.points[0].y)
          ctx.lineTo(preview.points[1].x, preview.points[1].y)
          ctx.stroke()
        }
        break
      }
      case 'polygon': {
        if (preview.points.length >= 2) {
          ctx.beginPath()
          ctx.moveTo(preview.points[0].x, preview.points[0].y)
          for (let i = 1; i < preview.points.length; i++) {
            ctx.lineTo(preview.points[i].x, preview.points[i].y)
          }
          ctx.stroke()
          // Draw vertex dots
          ctx.setLineDash([])
          ctx.fillStyle = '#6366f1'
          for (const p of preview.points) {
            ctx.beginPath()
            ctx.arc(p.x, p.y, 3, 0, Math.PI * 2)
            ctx.fill()
          }
        }
        break
      }
      case 'text': {
        if (preview.points.length >= 2) {
          const [a, b] = preview.points
          const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y)
          const w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y)
          ctx.strokeRect(x, y, w, h)
          ctx.setLineDash([])
          ctx.globalAlpha = 0.6
          ctx.fillStyle = '#4f46e5'
          ctx.font = '500 10px Inter, system-ui, sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('Text', x + w / 2, y + h / 2)
        }
        break
      }
      case 'dimension': {
        if (preview.points.length >= 2) {
          const [a, b] = preview.points
          const dist = Math.sqrt((b.x - a.x) ** 2 + (b.y - a.y) ** 2)
          ctx.strokeStyle = '#dc2626'
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
          ctx.setLineDash([])
          ctx.globalAlpha = 1
          ctx.fillStyle = '#dc2626'
          ctx.font = '600 10px Inter, system-ui, sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'bottom'
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
          ctx.fillText(`${dist.toFixed(1)} ft`, mx, my - 4)
        }
        break
      }
    }
    ctx.restore()
  }
}

function drawFloorplan(
  ctx: CanvasRenderingContext2D,
  data: FloorplanData,
  selectedId: string | null,
  hoveredId: string | null,
  dpr: number,
  visibility: VisibilityFlags,
  dragOverlay?: DragOverlay,
  assignedSectionIds?: Set<string>,
  sectionPlanogramNames?: Map<string, string>,
  hoveredSectionId?: string | null,
) {
  const w = data.storeWidth
  const h = data.storeDepth

  ctx.save()
  ctx.scale(dpr, dpr)
  ctx.clearRect(0, 0, w, h)

  // -- Background --
  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(0, 0, w, h)

  // -- Grid --
  ctx.strokeStyle = '#e2e8f0'
  ctx.lineWidth = 0.5
  for (let x = 0; x <= w; x += data.gridSize) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke()
  }
  for (let y = 0; y <= h; y += data.gridSize) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
  }

  // -- Zones --
  data.zones.forEach((zone) => {
    const isHovered = hoveredId === zone.id
    const isSelected = selectedId === zone.id

    // Fill color only when highlights are enabled
    if (visibility.highlights) {
      ctx.fillStyle = zone.color + (isHovered ? 'cc' : '80')
      ctx.fillRect(zone.x, zone.y, zone.width, zone.height)
    } else if (isHovered) {
      // Subtle hover even when highlights off
      ctx.fillStyle = 'rgba(148, 163, 184, 0.15)'
      ctx.fillRect(zone.x, zone.y, zone.width, zone.height)
    }

    // Border
    ctx.strokeStyle = isSelected ? '#1e40af' : isHovered ? '#475569' : visibility.highlights ? zone.color.replace('80', 'ff') : '#cbd5e1'
    ctx.lineWidth = isSelected ? 2.5 : isHovered ? 1.5 : 0.75
    if (isSelected) ctx.setLineDash([5, 3])
    ctx.strokeRect(zone.x, zone.y, zone.width, zone.height)
    ctx.setLineDash([])

    // Zone labels (only when labels are enabled)
    if (visibility.labels) {
      ctx.fillStyle = '#1e293b'
      ctx.font = `600 ${zone.width > 150 ? 11 : 9}px Inter, system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(zone.name, zone.x + zone.width / 2, zone.y + zone.height / 2 - 6)

      // Sqft label
      ctx.fillStyle = '#64748b'
      ctx.font = `400 ${zone.width > 150 ? 9 : 7}px Inter, system-ui, sans-serif`
      ctx.fillText(`${zone.allocSqft.toLocaleString()} sqft`, zone.x + zone.width / 2, zone.y + zone.height / 2 + 8)
    }
  })

  // -- Fixtures with section-level rendering --
  data.fixtures.forEach((fixture) => {
    const colors = fixtureColors[fixture.type] || { fill: '#94a3b8', stroke: '#64748b' }
    // When a section within this fixture is hovered, suppress the fixture-level hover
    const hasSectionHover = hoveredSectionId && fixture.sections.some(s => s.id === hoveredSectionId)
    const isHovered = hoveredId === fixture.id && !hasSectionHover
    const isSelected = selectedId === fixture.id

    ctx.save()
    ctx.translate(fixture.x + fixture.width / 2, fixture.y + fixture.height / 2)
    ctx.rotate((fixture.rotation * Math.PI) / 180)

    const rx = -fixture.width / 2
    const ry = -fixture.height / 2
    const r = 2

    // Shadow on hover
    if (isHovered) {
      ctx.shadowColor = 'rgba(0,0,0,0.15)'
      ctx.shadowBlur = 6
      ctx.shadowOffsetY = 2
    }

    // Draw base fixture rect
    ctx.fillStyle = isSelected ? '#3b82f6' : isHovered ? colors.stroke : colors.fill
    ctx.beginPath()
    ctx.moveTo(rx + r, ry)
    ctx.lineTo(rx + fixture.width - r, ry)
    ctx.arcTo(rx + fixture.width, ry, rx + fixture.width, ry + r, r)
    ctx.lineTo(rx + fixture.width, ry + fixture.height - r)
    ctx.arcTo(rx + fixture.width, ry + fixture.height, rx + fixture.width - r, ry + fixture.height, r)
    ctx.lineTo(rx + r, ry + fixture.height)
    ctx.arcTo(rx, ry + fixture.height, rx, ry + fixture.height - r, r)
    ctx.lineTo(rx, ry + r)
    ctx.arcTo(rx, ry, rx + r, ry, r)
    ctx.fill()

    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0

    // Fixture border
    ctx.strokeStyle = isSelected ? '#1d4ed8' : colors.stroke
    ctx.lineWidth = isSelected ? 1.5 : 0.5
    ctx.stroke()

    // -- Draw sections within the fixture --
    const sections = fixture.sections
    const dragFillMap: Record<CompatibilityLevel, string> = {
      compatible: 'rgba(34,197,94,0.25)',
      warning: 'rgba(234,179,8,0.25)',
      incompatible: 'rgba(239,68,68,0.2)',
    }
    const dragStrokeMap: Record<CompatibilityLevel, string> = {
      compatible: '#16a34a',
      warning: '#ca8a04',
      incompatible: '#dc2626',
    }

    sections.forEach((sec, secIdx) => {
      const sx = rx + sec.offsetX
      const sw = sec.width
      const sy = ry
      const sh = fixture.height

      const isSectionDragTarget = dragOverlay?.sectionId === sec.id
      const isSectionAssigned = assignedSectionIds?.has(sec.id)
      const assignedPogName = sectionPlanogramNames?.get(sec.id)

      // Section fill overlay (drag or assigned)
      if (isSectionDragTarget && dragOverlay?.level) {
        ctx.fillStyle = dragFillMap[dragOverlay.level]
        ctx.fillRect(sx, sy, sw, sh)
        // Section highlight border
        ctx.strokeStyle = dragStrokeMap[dragOverlay.level]
        ctx.lineWidth = 2
        if (dragOverlay.level === 'incompatible') ctx.setLineDash([3, 2])
        ctx.strokeRect(sx + 1, sy + 1, sw - 2, sh - 2)
        ctx.setLineDash([])
      } else if (hoveredSectionId === sec.id) {
        // Distinct amber hover highlight for sections
        ctx.fillStyle = 'rgba(245,158,11,0.18)'
        ctx.fillRect(sx, sy, sw, sh)
        ctx.strokeStyle = '#d97706'
        ctx.lineWidth = 1.5
        ctx.strokeRect(sx + 0.5, sy + 0.5, sw - 1, sh - 1)
      } else if (isSectionAssigned) {
        ctx.fillStyle = 'rgba(2,132,199,0.15)'
        ctx.fillRect(sx, sy, sw, sh)
        ctx.strokeStyle = '#0284c7'
        ctx.lineWidth = 1
        ctx.strokeRect(sx + 0.5, sy + 0.5, sw - 1, sh - 1)
      }

      // Section divider lines (between sections, not at start/end)
      if (secIdx > 0) {
        ctx.strokeStyle = '#94a3b850'
        ctx.lineWidth = 0.5
        ctx.setLineDash([2, 2])
        ctx.beginPath()
        ctx.moveTo(sx, sy + 1)
        ctx.lineTo(sx, sy + sh - 1)
        ctx.stroke()
        ctx.setLineDash([])
      }

      // Section label + assignment name (only when labels enabled and fixture is wide enough)
      if (visibility.labels && fixture.width >= 50) {
        const sectionCx = sx + sw / 2

        if (isSectionDragTarget && dragOverlay?.level) {
          // Show drag status
          ctx.fillStyle = dragOverlay.level === 'compatible' ? '#166534' : dragOverlay.level === 'warning' ? '#854d0e' : '#991b1b'
          ctx.font = '600 6px Inter, system-ui, sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(sec.label, sectionCx, 0)
        } else if (isSectionAssigned && assignedPogName) {
          // Show assigned POG name abbreviated
          ctx.fillStyle = '#0c4a6e'
          ctx.font = '500 5px Inter, system-ui, sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          const abbrev = assignedPogName.length > 10 ? assignedPogName.substring(0, 9) + '..' : assignedPogName
          ctx.fillText(abbrev, sectionCx, sh > 12 ? 2 : 0)
        } else if (sections.length > 1) {
          // Show section letter
          ctx.fillStyle = '#94a3b8'
          ctx.font = '400 5px Inter, system-ui, sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'bottom'
          ctx.fillText(sec.label, sectionCx, sh / 2 - 1)
        }
      }
    })

    // Bitmap/texture pattern for fixtures (when bitmaps enabled)
    if (visibility.bitmaps) {
      ctx.save()
      ctx.globalAlpha = 0.12
      const patternSize = 4
      ctx.fillStyle = '#1e293b'
      for (let px = rx; px < rx + fixture.width; px += patternSize * 2) {
        for (let py = ry; py < ry + fixture.height; py += patternSize * 2) {
          ctx.fillRect(px, py, patternSize, patternSize)
          ctx.fillRect(px + patternSize, py + patternSize, patternSize, patternSize)
        }
      }
      ctx.restore()
    }

    // Fixture label (only on larger ones, and when labels are enabled)
    if (fixture.width >= 50 && visibility.labels) {
      ctx.fillStyle = isSelected ? '#fff' : '#1e293b'
      ctx.font = '500 7px Inter, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(fixture.label, 0, sections.length > 1 ? -fixture.height / 2 - 4 : 0)
    }

    // -- End ticks (small vertical lines at front edge corners) --
    const frontY = fixture.height / 2 // bottom edge = front
    const tickLen = Math.min(5, fixture.height * 0.35)
    ctx.strokeStyle = '#475569'
    ctx.lineWidth = 1
    // Left tick
    ctx.beginPath()
    ctx.moveTo(rx, frontY)
    ctx.lineTo(rx, frontY + tickLen)
    ctx.stroke()
    // Right tick
    ctx.beginPath()
    ctx.moveTo(rx + fixture.width, frontY)
    ctx.lineTo(rx + fixture.width, frontY + tickLen)
    ctx.stroke()

    // -- Direction arrow (split two-tone green triangle at front center) --
    const arrowW = Math.min(10, fixture.width * 0.15)
    const arrowH = Math.min(7, fixture.height * 0.5)
    const arrowCx = 0
    const arrowTip = frontY + tickLen + arrowH

    // Left half (dark green)
    ctx.beginPath()
    ctx.moveTo(arrowCx, arrowTip)
    ctx.lineTo(arrowCx - arrowW, frontY + tickLen - 1)
    ctx.lineTo(arrowCx, frontY + tickLen - 1)
    ctx.closePath()
    ctx.fillStyle = '#15803d'
    ctx.fill()

    // Right half (bright green)
    ctx.beginPath()
    ctx.moveTo(arrowCx, arrowTip)
    ctx.lineTo(arrowCx + arrowW, frontY + tickLen - 1)
    ctx.lineTo(arrowCx, frontY + tickLen - 1)
    ctx.closePath()
    ctx.fillStyle = '#4ade80'
    ctx.fill()

    ctx.restore()
  })

  // -- Walls --
  data.walls.forEach((wall) => {
    const isHovered = hoveredId === wall.id
    ctx.strokeStyle = wall.type === 'permanent' ? '#1e293b' : '#64748b'
    ctx.lineWidth = isHovered ? wall.thickness + 2 : wall.thickness
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(wall.x1, wall.y1)
    ctx.lineTo(wall.x2, wall.y2)
    ctx.stroke()
  })

  // -- Columns --
  data.columns.forEach((col) => {
    const isHovered = hoveredId === col.id
    ctx.fillStyle = isHovered ? '#475569' : '#334155'
    ctx.beginPath()
    ctx.arc(col.x, col.y, col.radius, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#1e293b'
    ctx.lineWidth = 1
    ctx.stroke()
  })

  // -- Entrances --
  data.entrances.forEach((ent) => {
    const isHovered = hoveredId === ent.id
    ctx.save()
    ctx.translate(ent.x, ent.y)

    // Draw entrance opening (gap in wall)
    const hw = ent.width / 2
    ctx.fillStyle = isHovered ? '#22c55e' : '#4ade80'
    if (ent.rotation === 0) {
      ctx.fillRect(-hw, -4, ent.width, 8)
    } else {
      ctx.fillRect(-4, -hw, 8, ent.width)
    }

    // Arrow indicators
    ctx.fillStyle = '#166534'
    ctx.font = `600 9px Inter, system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    if (ent.type === 'main') {
      ctx.fillText(ent.rotation === 0 ? '\u25BC' : '\u25B6', 0, ent.rotation === 0 ? 14 : 0)
    } else if (ent.type === 'emergency') {
      ctx.fillStyle = '#dc2626'
      ctx.font = '600 7px Inter, system-ui, sans-serif'
      ctx.fillText('EXIT', ent.rotation === 90 ? 0 : 0, ent.rotation === 90 ? 0 : 14)
    }
    ctx.restore()
  })

  // -- Scale bar --
  const scaleBarLen = 100
  ctx.strokeStyle = '#1e293b'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(12, h - 4)
  ctx.lineTo(12 + scaleBarLen, h - 4)
  ctx.stroke()
  // Tick marks
  ctx.lineWidth = 1
  for (const tx of [0, scaleBarLen / 2, scaleBarLen]) {
    ctx.beginPath()
    ctx.moveTo(12 + tx, h - 8)
    ctx.lineTo(12 + tx, h - 1)
    ctx.stroke()
  }
  if (visibility.labels) {
    ctx.fillStyle = '#1e293b'
    ctx.font = '500 9px Inter, system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'bottom'
    ctx.fillText('Scale: 1px = 1ft', 12, h - 10)
    ctx.textAlign = 'center'
    ctx.font = '400 7px Inter, system-ui, sans-serif'
    ctx.fillText('0', 12, h - 10)
    ctx.fillText('50ft', 12 + scaleBarLen / 2, h - 10)
    ctx.fillText('100ft', 12 + scaleBarLen, h - 10)
  }

  ctx.restore()
}

// ---- Floating Context Toolbar (shown on hover over floorplan elements) ----
interface ContextActionItem {
  id: string
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  label: string
  dividerBefore?: boolean
}

// Fixture-specific actions (per documentation: Copy, Flip, Combine/Split, Modify)
const fixtureActions: ContextActionItem[] = [
  { id: 'properties', icon: Info, label: 'Fixture Properties' },
  { id: 'flip', icon: FlipHorizontal2, label: 'Flip Fixture' },
  { id: 'combine', icon: Merge, label: 'Combine Merchandising Space' },
  { id: 'copy', icon: Copy, label: 'Copy Fixture', dividerBefore: true },
  { id: 'cut', icon: Scissors, label: 'Cut' },
  { id: 'paste', icon: ClipboardPaste, label: 'Paste' },
  { id: 'delete', icon: Trash2, label: 'Delete Fixture' },
]

// Section-specific actions (per documentation: Modify, Swap, Float, Copy, Split/Join)
const sectionActions: ContextActionItem[] = [
  { id: 'properties', icon: Info, label: 'Section Properties' },
  { id: 'swap', icon: Repeat2, label: 'Swap Section' },
  { id: 'float', icon: Unlink, label: 'Float Section' },
  { id: 'split', icon: Split, label: 'Split / Join' },
  { id: 'copy', icon: Copy, label: 'Copy Section', dividerBefore: true },
  { id: 'cut', icon: Scissors, label: 'Cut' },
  { id: 'paste', icon: ClipboardPaste, label: 'Paste' },
  { id: 'delete', icon: Trash2, label: 'Delete Section' },
]

// Generic actions for other element types (zones, walls, etc.)
const genericActions: ContextActionItem[] = [
  { id: 'properties', icon: Info, label: 'Properties' },
  { id: 'cut', icon: Scissors, label: 'Cut', dividerBefore: true },
  { id: 'copy', icon: Copy, label: 'Copy' },
  { id: 'paste', icon: ClipboardPaste, label: 'Paste' },
  { id: 'delete', icon: Trash2, label: 'Delete' },
]

// Drawing object actions (per documentation: Convert to Fixture, Obstruction, Department)
const drawingActions: ContextActionItem[] = [
  { id: 'properties', icon: Info, label: 'Drawing Properties' },
  { id: 'convertToFixture', icon: Box, label: 'Convert to Fixture' },
  { id: 'convertToObstruction', icon: ShieldAlert, label: 'Convert to Obstruction' },
  { id: 'convertToDepartment', icon: LayoutDashboard, label: 'Convert to Department' },
  { id: 'copy', icon: Copy, label: 'Copy', dividerBefore: true },
  { id: 'cut', icon: Scissors, label: 'Cut' },
  { id: 'delete', icon: Trash2, label: 'Delete Drawing' },
]

function getActionsForType(type: HoveredItem['type']): ContextActionItem[] {
  switch (type) {
    case 'fixture': return fixtureActions
    case 'section': return sectionActions
    case 'drawing': return drawingActions
    default: return genericActions
  }
}

function FloatingContextToolbar({
  target,
  onMouseEnter,
  onMouseLeave,
  onAction,
  toScreen,
}: {
  target: HoveredItem
  onMouseEnter: () => void
  onMouseLeave: () => void
  onAction: (action: string, target: HoveredItem) => void
  toScreen: (x: number, y: number) => { x: number; y: number }
}) {
  const { bounds } = target
  const actions = getActionsForType(target.type)

  const toolbarWidth = actions.length * 36 + actions.filter(a => a.dividerBefore).length * 9 + 24
  const screenCenter = toScreen(bounds.x + bounds.width / 2, bounds.y)
  const centerX = screenCenter.x
  const topY = screenCenter.y

  // Type label for top badge
  const typeLabel = target.type === 'fixture' ? 'Fixture' : target.type === 'section' ? 'Section' : target.type === 'drawing' ? 'Drawing' : null
  const typeBadgeBg = target.type === 'fixture' ? 'bg-blue-500/15 text-blue-600 border-blue-200' : target.type === 'section' ? 'bg-amber-500/15 text-amber-600 border-amber-200' : target.type === 'drawing' ? 'bg-violet-500/15 text-violet-600 border-violet-200' : ''

  return (
    <div
      className="absolute z-[70] pointer-events-auto flex flex-col items-center"
      style={{
        left: centerX - toolbarWidth / 2,
        top: typeLabel ? topY - 62 : topY - 44,
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Type badge */}
      {typeLabel && (
        <div className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border mb-1", typeBadgeBg)}>
          {typeLabel}
        </div>
      )}
      <TooltipProvider delayDuration={200}>
        <div className="flex items-center gap-0.5 px-2 py-1.5 bg-card border border-border rounded-xl shadow-lg">
          {actions.map((action) => {
            const Icon = action.icon
            return (
              <React.Fragment key={action.id}>
                {action.dividerBefore && (
                  <div className="w-px h-5 bg-border mx-0.5" />
                )}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      className="flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation()
                        onAction(action.id, target)
                      }}
                    >
                      <Icon className="size-[18px]" strokeWidth={1.8} />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-xs">
                    {action.label}
                  </TooltipContent>
                </Tooltip>
              </React.Fragment>
            )
          })}
        </div>
      </TooltipProvider>
    </div>
  )
}

// Handle size for resize handles
const HANDLE_SIZE = 8

type HandlePosition = 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w'

export function Floorplan2D({ zoom: _zoom = 1 }: { zoom?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredItem, setHoveredItem] = useState<HoveredItem | null>(null)
  const setHoveredElementName = useCanvasStore((s) => s.setHoveredElementName)
  const activeTool = useCanvasStore((s) => s.tool.activeTool)
  const setActiveTool = useCanvasStore((s) => s.setActiveTool)
  const isPanning = useCanvasStore((s) => s.isPanning)
  const viewport = useCanvasStore((s) => s.viewport)
  const zoomTo = useCanvasStore((s) => s.zoomTo)
  const panBy = useCanvasStore((s) => s.panBy)
  const visibility = useUIStore((s) => s.visibility)
  const data = demoFloorplan
  
  // Internal pan/zoom state that combines store viewport with fitScale
  const [internalPan, setInternalPan] = useState({ x: 0, y: 0 })
  const [internalZoom, setInternalZoom] = useState(1)
  const isPanDragging = useRef(false)
  const lastPanPos = useRef({ x: 0, y: 0 })
  
  // Department state
  const departments = useUIStore((s) => s.departments)
  const addDepartment = useUIStore((s) => s.addDepartment)
  const updateDepartment = useUIStore((s) => s.updateDepartment)
  const selectedDepartmentId = useUIStore((s) => s.selectedDepartmentId)
  const setSelectedDepartmentId = useUIStore((s) => s.setSelectedDepartmentId)
  const openDepartmentPanel = useUIStore((s) => s.openDepartmentPanel)
  const pinPanel = useUIStore((s) => s.pinPanel)
  const setSelectedFixtureId = useUIStore((s) => s.setSelectedFixtureId)
  const setSelectedSectionId = useUIStore((s) => s.setSelectedSectionId)
  const openSectionPanel = useUIStore((s) => s.openSectionPanel)
  
  // Department drawing state
  const [isDrawingDept, setIsDrawingDept] = useState(false)
  const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null)
  const [drawCurrent, setDrawCurrent] = useState<{ x: number; y: number } | null>(null)
  
  // Drawing objects state
  const [drawingObjects, setDrawingObjects] = useState<DrawingObject[]>([])
  const [selectedDrawingId, setSelectedDrawingId] = useState<string | null>(null)
  // Active drawing preview
  const [drawingPreview, setDrawingPreview] = useState<{
    type: DrawingObjectType
    points: { x: number; y: number }[]
    radius?: number
  } | null>(null)
  // Polygon building state (multi-click)
  const [polygonPoints, setPolygonPoints] = useState<{ x: number; y: number }[]>([])
  // Arc state: 0=waiting for start, 1=waiting for end, 2=dragging curve
  const [arcPhase, setArcPhase] = useState<0 | 1 | 2>(0)
  const [arcEndpoints, setArcEndpoints] = useState<{ x: number; y: number }[]>([])
  
  // Resize state
  const [resizingHandle, setResizingHandle] = useState<HandlePosition | null>(null)
  const [resizeStart, setResizeStart] = useState<{ mouseX: number; mouseY: number; dept: DepartmentData } | null>(null)
  
  // Context toolbar state (shown instantly on hover)
  const [contextTarget, setContextTarget] = useState<HoveredItem | null>(null)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  
  // Planogram drag-and-drop state (section-level)
  const dragState = useUIStore((s) => s.dragState)
  const sectionAssignments = useUIStore((s) => s.sectionAssignments)
  const assignPlanogram = useUIStore((s) => s.assignPlanogram)
  const setDropConfirmation = useUIStore((s) => s.setDropConfirmation)
  const dropConfirmation = useUIStore((s) => s.dropConfirmation)
  const [dragOverFixture, setDragOverFixture] = useState<{
    fixtureId: string
    sectionId: string
    sectionLabel: string
    compatibility: CompatibilityResult
  } | null>(null)

  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1

  // Sync internal zoom when store viewport.zoom changes (e.g. from CanvasControls buttons)
  useEffect(() => {
    setInternalZoom(viewport.zoom)
  }, [viewport.zoom])

  // Sync internal pan when store viewport x/y changes
  useEffect(() => {
    setInternalPan({ x: viewport.x, y: viewport.y })
  }, [viewport.x, viewport.y])

  // Track container size so canvas fills the viewport
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width > 0 && height > 0) {
        setContainerSize({ width, height })
      }
    })
    ro.observe(container)
    // Seed initial size
    const rect = container.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      setContainerSize({ width: rect.width, height: rect.height })
    }
    return () => ro.disconnect()
  }, [])

  // Auto-reset pan when container resizes (e.g. panel open/close) to keep floorplan centered
  const prevContainerSize = useRef(containerSize)
  useEffect(() => {
    const prev = prevContainerSize.current
    // Only reset if size changed by more than 10px (panel toggle, not trivial resize)
    if (Math.abs(prev.width - containerSize.width) > 10 || Math.abs(prev.height - containerSize.height) > 10) {
      setInternalPan({ x: 0, y: 0 })
    }
    prevContainerSize.current = containerSize
  }, [containerSize])

  // Compute base scale so the floorplan fits the container with 10% vertical padding (top + bottom)
  const verticalPadding = 0.1 // 10% negative space each side
  const scaleX = containerSize.width > 0 ? containerSize.width / data.storeWidth : 1
  const scaleY = containerSize.height > 0 ? (containerSize.height * (1 - verticalPadding * 2)) / data.storeDepth : 1
  const baseScale = Math.min(scaleX, scaleY)
  const fitScale = baseScale * internalZoom
  
  // Hit-test function
  const hitTest = useCallback((mx: number, my: number): HoveredItem | null => {
    // Check fixtures & sections first (on top) — prefer section hit over fixture
    for (let i = data.fixtures.length - 1; i >= 0; i--) {
      const f = data.fixtures[i]
      if (mx >= f.x && mx <= f.x + f.width && my >= f.y && my <= f.y + f.height) {
        // Check for section-level hit inside this fixture
        if (f.sections && f.sections.length > 1) {
          for (const sec of f.sections) {
            const sx = f.x + sec.offsetX
            if (mx >= sx && mx <= sx + sec.width) {
              return { type: 'section', id: sec.id, label: `${f.label} - Section ${sec.label}`, x: mx, y: my, bounds: { x: sx, y: f.y, width: sec.width, height: f.height }, fixtureId: f.id }
            }
          }
        }
        return { type: 'fixture', id: f.id, label: f.label, x: mx, y: my, bounds: { x: f.x, y: f.y, width: f.width, height: f.height } }
      }
    }
    // Columns
    for (const col of data.columns) {
      const dx = mx - col.x, dy = my - col.y
      if (dx * dx + dy * dy <= col.radius * col.radius * 2) {
        return { type: 'column', id: col.id, label: `Column ${col.id}`, x: mx, y: my, bounds: { x: col.x - col.radius, y: col.y - col.radius, width: col.radius * 2, height: col.radius * 2 } }
      }
    }
    // Drawing objects (check from top — last drawn = highest z)
    for (let i = drawingObjects.length - 1; i >= 0; i--) {
      const obj = drawingObjects[i]
      if (!obj.visible) continue
      // Compute bounding box
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
      for (const p of obj.points) {
        minX = Math.min(minX, p.x)
        minY = Math.min(minY, p.y)
        maxX = Math.max(maxX, p.x)
        maxY = Math.max(maxY, p.y)
      }
      if (obj.type === 'circle' && obj.radius) {
        minX = obj.points[0].x - obj.radius
        minY = obj.points[0].y - obj.radius
        maxX = obj.points[0].x + obj.radius
        maxY = obj.points[0].y + obj.radius
      }
      const pad = 6
      if (mx >= minX - pad && mx <= maxX + pad && my >= minY - pad && my <= maxY + pad) {
        const typeLabels: Record<string, string> = {
          line: 'Line', rectangle: 'Rectangle', circle: 'Circle',
          arc: 'Arc', polygon: 'Polygon', text: 'Text Box', dimension: 'Dimension',
        }
        return {
          type: 'drawing' as const,
          id: obj.id,
          label: `${typeLabels[obj.type] || 'Drawing'} ${obj.id.slice(-4)}`,
          x: mx,
          y: my,
          bounds: { x: minX - pad, y: minY - pad, width: maxX - minX + pad * 2, height: maxY - minY + pad * 2 },
        }
      }
    }
    // Zones
    for (let i = data.zones.length - 1; i >= 0; i--) {
      const z = data.zones[i]
      if (mx >= z.x && mx <= z.x + z.width && my >= z.y && my <= z.y + z.height) {
        return { type: 'zone', id: z.id, label: z.name, x: mx, y: my, bounds: { x: z.x, y: z.y, width: z.width, height: z.height } }
      }
    }
    return null
  }, [data, drawingObjects])

  // Draw
  useEffect(() => {
  const canvas = canvasRef.current
  if (!canvas || containerSize.width === 0 || containerSize.height === 0) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  // Size the canvas buffer to match the container (retina-aware)
  canvas.width = containerSize.width * dpr
  canvas.height = containerSize.height * dpr
    const dragOverlay: DragOverlay = {
      fixtureId: dragOverFixture?.fixtureId ?? null,
      sectionId: dragOverFixture?.sectionId ?? null,
      level: dragOverFixture?.compatibility.level ?? null,
    }
    const assignedSectionIds = new Set(sectionAssignments.map(a => a.sectionId))
    const sectionPlanogramNames = new Map<string, string>()
    sectionAssignments.forEach(a => {
      const pog = demoPlanograms.find(p => p.id === a.planogramId)
      if (pog) sectionPlanogramNames.set(a.sectionId, pog.name)
    })
    const currentHoveredSectionId = hoveredItem?.type === 'section' ? hoveredItem.id : null
  // Clear and fill background for the entire canvas area
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#F9F9FB'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.save()
  // Center the floorplan in the viewport + apply pan offset
  const offsetX = (containerSize.width - data.storeWidth * fitScale) / 2 + internalPan.x
  const offsetY = (containerSize.height - data.storeDepth * fitScale) / 2 + internalPan.y
  ctx.setTransform(dpr * fitScale, 0, 0, dpr * fitScale, offsetX * dpr, offsetY * dpr)
  
  drawFloorplan(ctx, data, selectedId, hoveredItem?.id ?? null, 1, visibility, dragOverlay, assignedSectionIds, sectionPlanogramNames, currentHoveredSectionId)
    
  // Draw departments on top (transform already set by setTransform above)
  ctx.save()
    departments.forEach((dept) => {
      const isSelected = dept.id === selectedDepartmentId
      ctx.fillStyle = dept.color + '60'
      ctx.fillRect(dept.x, dept.y, dept.width, dept.height)
      ctx.strokeStyle = isSelected ? '#1d4ed8' : '#3b82f6'
      ctx.lineWidth = isSelected ? 2 : 1
      if (isSelected) ctx.setLineDash([5, 3])
      ctx.strokeRect(dept.x, dept.y, dept.width, dept.height)
      ctx.setLineDash([])
      
      // Label (only when labels enabled)
      if (visibility.labels) {
        ctx.fillStyle = '#1e293b'
        ctx.font = '600 10px Inter, system-ui, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(dept.name || 'Department', dept.x + dept.width / 2, dept.y + dept.height / 2)
      }
    })
    
    // Draw preview rectangle while drawing
    if (isDrawingDept && drawStart && drawCurrent) {
      const rx = Math.min(drawStart.x, drawCurrent.x)
      const ry = Math.min(drawStart.y, drawCurrent.y)
      const rw = Math.abs(drawCurrent.x - drawStart.x)
      const rh = Math.abs(drawCurrent.y - drawStart.y)
      ctx.fillStyle = 'rgba(59, 130, 246, 0.15)'
      ctx.fillRect(rx, ry, rw, rh)
      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 2
      ctx.setLineDash([6, 3])
      ctx.strokeRect(rx, ry, rw, rh)
      ctx.setLineDash([])
      
      // Dimension labels
      ctx.fillStyle = '#1d4ed8'
      ctx.font = '500 9px Inter, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`${Math.round(rw)} ft`, rx + rw / 2, ry - 6)
      ctx.save()
      ctx.translate(rx - 6, ry + rh / 2)
      ctx.rotate(-Math.PI / 2)
      ctx.fillText(`${Math.round(rh)} ft`, 0, 0)
      ctx.restore()
    }
    // Render drawing objects and active preview
    renderDrawingObjects(ctx, drawingObjects, drawingPreview, selectedDrawingId)
    
    ctx.restore() // close the fitScale transform
  }, [data, selectedId, hoveredItem, dpr, departments, selectedDepartmentId, isDrawingDept, drawStart, drawCurrent, visibility, dragOverFixture, sectionAssignments, drawingObjects, drawingPreview, selectedDrawingId, containerSize, fitScale, internalPan])

  // Convert floorplan coords to screen (CSS pixel) coords within the container
  const toScreen = useCallback((fx: number, fy: number) => {
    const offsetX = (containerSize.width - data.storeWidth * fitScale) / 2 + internalPan.x
    const offsetY = (containerSize.height - data.storeDepth * fitScale) / 2 + internalPan.y
    return { x: fx * fitScale + offsetX, y: fy * fitScale + offsetY }
  }, [containerSize, data.storeWidth, data.storeDepth, fitScale, internalPan])

  // Get canvas-relative coords, accounting for fitScale, centering, and pan
  const getCanvasCoords = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
  const canvas = canvasRef.current
  if (!canvas || containerSize.width === 0) return null
  const rect = canvas.getBoundingClientRect()
  // Pixel position within the canvas element
  const px = e.clientX - rect.left
  const py = e.clientY - rect.top
  // Offset used to center the floorplan + pan
  const offsetX = (containerSize.width - data.storeWidth * fitScale) / 2 + internalPan.x
  const offsetY = (containerSize.height - data.storeDepth * fitScale) / 2 + internalPan.y
  // Convert to floorplan coordinates
  return {
  x: (px - offsetX) / fitScale,
  y: (py - offsetY) / fitScale,
  }
  }, [data, containerSize, fitScale, internalPan])

  // Create a committed drawing object from current preview
  const commitDrawingObject = useCallback((type: DrawingObjectType, points: { x: number; y: number }[], radius?: number) => {
    const newObj: DrawingObject = {
      id: `drawing-${Date.now()}`,
      type,
      points,
      radius,
      strokeColor: type === 'dimension' ? '#dc2626' : '#334155',
      fillColor: 'transparent',
      strokeWidth: type === 'dimension' ? 1.5 : 2,
      closed: type === 'rectangle' || type === 'circle' || (type === 'polygon'),
      rotation: 0,
      locked: false,
      visible: true,
      convertedTo: null,
    }
    setDrawingObjects(prev => [...prev, newObj])
    setSelectedDrawingId(newObj.id)
    setDrawingPreview(null)
    setActiveTool('select')
  }, [setActiveTool])

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    // Pan: middle mouse or spacebar panning
    if (e.button === 1 || (isPanning && activeTool === 'pan')) {
      e.preventDefault()
      isPanDragging.current = true
      lastPanPos.current = { x: e.clientX, y: e.clientY }
      return
    }

    const coords = getCanvasCoords(e)
    if (!coords) return
    
    if (activeTool === 'createDepartment') {
      setIsDrawingDept(true)
      setDrawStart(coords)
      setDrawCurrent(coords)
      return
    }

    // ---- Drawing tools ----
    if (isDrawingTool(activeTool)) {
      const drawType = toolToDrawingType[activeTool]

      // Polygon: multi-click mode
      if (drawType === 'polygon') {
        setPolygonPoints(prev => [...prev, coords])
        setDrawingPreview({ type: 'polygon', points: [...polygonPoints, coords] })
        return
      }

      // Arc: 3-phase (click start, click end, drag curve)
      if (drawType === 'arc') {
        if (arcPhase === 0) {
          setArcEndpoints([coords])
          setArcPhase(1)
          setDrawingPreview({ type: 'arc', points: [coords] })
          return
        }
        if (arcPhase === 1) {
          const newEndpoints = [...arcEndpoints, coords]
          setArcEndpoints(newEndpoints)
          setArcPhase(2)
          // Control point defaults to midpoint
          const mid = { x: (newEndpoints[0].x + coords.x) / 2, y: (newEndpoints[0].y + coords.y) / 2 - 30 }
          setDrawingPreview({ type: 'arc', points: [...newEndpoints, mid] })
          return
        }
        return
      }

      // All other tools: click-drag (line, rectangle, circle, text, dimension)
      setDrawingPreview({ type: drawType, points: [coords] })
      return
    }
    
    // Check if clicking on a resize handle of selected department
    if (selectedDepartmentId) {
      const dept = departments.find(d => d.id === selectedDepartmentId)
      if (dept) {
        const handle = getHandleAtPoint(coords.x, coords.y, dept)
        if (handle) {
          setResizingHandle(handle)
          setResizeStart({ mouseX: coords.x, mouseY: coords.y, dept: { ...dept } })
          return
        }
      }
    }
    
    // Check if clicking on an existing user-drawn department
    for (let i = departments.length - 1; i >= 0; i--) {
      const d = departments[i]
      if (d.id.startsWith('zone-')) continue
      if (coords.x >= d.x && coords.x <= d.x + d.width && coords.y >= d.y && coords.y <= d.y + d.height) {
        setSelectedDepartmentId(d.id)
        return
      }
    }
  }, [activeTool, departments, selectedDepartmentId, getCanvasCoords, setSelectedDepartmentId, polygonPoints, arcPhase, arcEndpoints, commitDrawingObject, isPanning])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    // Pan dragging (middle-mouse or spacebar)
    if (isPanDragging.current) {
      const dx = e.clientX - lastPanPos.current.x
      const dy = e.clientY - lastPanPos.current.y
      setInternalPan(prev => ({ x: prev.x + dx, y: prev.y + dy }))
      lastPanPos.current = { x: e.clientX, y: e.clientY }
      return
    }

    const coords = getCanvasCoords(e)
    if (!coords) return
    
    // Drawing department
    if (isDrawingDept && activeTool === 'createDepartment') {
      setDrawCurrent(coords)
      return
    }
    
    // Drawing tool preview updates
    if (isDrawingTool(activeTool) && drawingPreview) {
      const drawType = toolToDrawingType[activeTool]

      // Polygon: update the "cursor" point
      if (drawType === 'polygon' && polygonPoints.length > 0) {
        setDrawingPreview({ type: 'polygon', points: [...polygonPoints, coords] })
        return
      }

      // Arc phase 2: drag control point
      if (drawType === 'arc' && arcPhase === 2 && arcEndpoints.length === 2) {
        setDrawingPreview({ type: 'arc', points: [...arcEndpoints, coords] })
        return
      }

      // Click-drag tools: update second point
      if (drawingPreview.points.length >= 1) {
        const startPt = drawingPreview.points[0]
        if (drawType === 'circle') {
          const r = Math.sqrt((coords.x - startPt.x) ** 2 + (coords.y - startPt.y) ** 2)
          setDrawingPreview({ type: 'circle', points: [startPt], radius: r })
        } else {
          setDrawingPreview({ type: drawType, points: [startPt, coords] })
        }
        return
      }
    }
    
    // Resizing department
    if (resizingHandle && resizeStart) {
      const dx = coords.x - resizeStart.mouseX
      const dy = coords.y - resizeStart.mouseY
      const orig = resizeStart.dept
      
      let newX = orig.x, newY = orig.y, newW = orig.width, newH = orig.height
      
      if (resizingHandle.includes('w')) {
        newX = orig.x + dx
        newW = orig.width - dx
      }
      if (resizingHandle.includes('e')) {
        newW = orig.width + dx
      }
      if (resizingHandle.includes('n')) {
        newY = orig.y + dy
        newH = orig.height - dy
      }
      if (resizingHandle.includes('s')) {
        newH = orig.height + dy
      }
      
      // Enforce minimum size
      if (newW < 20) { newW = 20; newX = resizingHandle.includes('w') ? orig.x + orig.width - 20 : newX }
      if (newH < 20) { newH = 20; newY = resizingHandle.includes('n') ? orig.y + orig.height - 20 : newY }
      
      updateDepartment(selectedDepartmentId!, { 
        x: newX, y: newY, width: newW, height: newH,
        calculatedArea: Math.round(newW * newH)
      })
      return
    }
    
    const hit = hitTest(coords.x, coords.y)
    setHoveredItem(hit)
    setHoveredElementName(hit ? hit.label : null)
    
    // Context toolbar: show instantly on hover, hide when no element
    if (hit) {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
      setContextTarget(hit)
    } else {
      setContextTarget(null)
    }
  }, [data, hitTest, setHoveredElementName, isDrawingDept, activeTool, resizingHandle, resizeStart, selectedDepartmentId, getCanvasCoords, updateDepartment])

  const handleMouseUp = useCallback((_e: React.MouseEvent<HTMLCanvasElement>) => {
    // Finish pan drag
    if (isPanDragging.current) {
      isPanDragging.current = false
      return
    }

    // Finish drawing tool (click-drag types)
    if (isDrawingTool(activeTool) && drawingPreview) {
      const drawType = toolToDrawingType[activeTool]

      // Polygon is multi-click, not committed on mouseUp
      if (drawType === 'polygon') return
      
      // Arc phase 2: commit the arc with current control point
      if (drawType === 'arc' && arcPhase === 2 && drawingPreview.points.length >= 3) {
        commitDrawingObject('arc', drawingPreview.points)
        setArcPhase(0)
        setArcEndpoints([])
        return
      }
      if (drawType === 'arc') return

      // For click-drag tools: commit if we have 2 points or a radius
      if (drawType === 'circle' && drawingPreview.radius && drawingPreview.radius > 5) {
        commitDrawingObject('circle', drawingPreview.points, drawingPreview.radius)
        return
      }
      if (drawingPreview.points.length >= 2) {
        const [a, b] = drawingPreview.points
        const dist = Math.sqrt((b.x - a.x) ** 2 + (b.y - a.y) ** 2)
        if (dist > 5) {
          commitDrawingObject(drawType, drawingPreview.points)
          return
        }
      }
      // Too small, cancel
      setDrawingPreview(null)
      return
    }

    // Finish drawing department
    if (isDrawingDept && drawStart && drawCurrent) {
      const rx = Math.min(drawStart.x, drawCurrent.x)
      const ry = Math.min(drawStart.y, drawCurrent.y)
      const rw = Math.abs(drawCurrent.x - drawStart.x)
      const rh = Math.abs(drawCurrent.y - drawStart.y)
      
      if (rw > 10 && rh > 10) {
        const newDept: DepartmentData = {
          id: `dept-${Date.now()}`,
          name: '',
          gln: '',
          partId: '',
          x: Math.round(rx),
          y: Math.round(ry),
          width: Math.round(rw),
          height: Math.round(rh),
          calculatedArea: Math.round(rw * rh),
          userOverrideArea: 0,
          primaryLabelFormat: 'Default',
          secondaryLabelFormat: 'Default',
          color: '#3b82f6',
          fillPattern: 0,
          textureFilename: '',
          textureTile: false,
          datePending: new Date().toISOString().split('T')[0],
          dateLive: null,
          dateFinished: null,
          departmentType: 'physical',
          attachObjectsToDepartments: false,
        }
        addDepartment(newDept)
        setActiveTool('select')
      }
      
      setIsDrawingDept(false)
      setDrawStart(null)
      setDrawCurrent(null)
      return
    }
    
    // Finish resizing
    if (resizingHandle) {
      setResizingHandle(null)
      setResizeStart(null)
      return
    }
  }, [isDrawingDept, drawStart, drawCurrent, addDepartment, setActiveTool, resizingHandle, activeTool, drawingPreview, commitDrawingObject])

  // Double-click: complete polygon
  const handleDoubleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (activeTool === 'drawPolygon' && polygonPoints.length >= 3) {
      commitDrawingObject('polygon', polygonPoints)
      setPolygonPoints([])
      return
    }
  }, [activeTool, polygonPoints, commitDrawingObject])
  
  // Convert a zone to department data (or find existing)
  const getOrCreateDeptFromZone = useCallback((zone: Zone): DepartmentData => {
    const existingDept = departments.find(d => d.id === `zone-${zone.id}`)
    if (existingDept) return existingDept
    
    const newDept: DepartmentData = {
      id: `zone-${zone.id}`,
      name: zone.name,
      gln: '',
      partId: zone.department || '',
      x: zone.x,
      y: zone.y,
      width: zone.width,
      height: zone.height,
      calculatedArea: zone.allocSqft,
      userOverrideArea: 0,
      primaryLabelFormat: 'Default',
      secondaryLabelFormat: 'Default',
      color: zone.color,
      fillPattern: 0,
      textureFilename: '',
      textureTile: false,
      datePending: new Date().toISOString().split('T')[0],
      dateLive: null,
      dateFinished: null,
      departmentType: 'physical',
      attachObjectsToDepartments: false,
    }
    addDepartment(newDept)
    return newDept
  }, [departments, addDepartment])

  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (activeTool === 'createDepartment') return
    
    const coords = getCanvasCoords(e)
    if (!coords) return
    
    // Check user-drawn departments first (select only, no panel)
    for (let i = departments.length - 1; i >= 0; i--) {
      const d = departments[i]
      if (coords.x >= d.x && coords.x <= d.x + d.width && coords.y >= d.y && coords.y <= d.y + d.height) {
        setSelectedDepartmentId(d.id)
        setSelectedId(null)
        return
      }
    }
    
    const hit = hitTest(coords.x, coords.y)
    
    // If a zone (department) was clicked, select it (no panel)
    if (hit && hit.type === 'zone') {
      setSelectedId(hit.id)
      return
    }

    // If a section was clicked, open section properties panel
    if (hit && hit.type === 'section' && hit.fixtureId) {
      const parentFixture = data.fixtures.find(f => f.id === hit.fixtureId)
      if (parentFixture) {
        const section = parentFixture.sections.find(s => s.id === hit.id)
        if (section) {
          setSelectedSectionId(section.id)
          openSectionPanel({
            id: section.id,
            fixtureId: parentFixture.id,
            label: section.label,
            offsetX: section.offsetX,
            width: section.width,
            shelfCount: section.shelfCount,
            fixtureName: parentFixture.label,
            fixtureType: parentFixture.type,
            fixtureX: parentFixture.x,
            fixtureY: parentFixture.y,
            fixtureWidth: parentFixture.width,
            fixtureDepth: parentFixture.height,
            fixtureAngle: parentFixture.rotation,
          })
        }
      }
    }
    
    setSelectedId(hit ? hit.id : null)
    setSelectedDepartmentId(null)
  }, [data, hitTest, activeTool, departments, getCanvasCoords, setSelectedDepartmentId, setSelectedSectionId, openSectionPanel])

  const handleMouseLeave = useCallback(() => {
    isPanDragging.current = false
    setHoveredItem(null)
    setHoveredElementName(null)
    // Brief delay so user can move mouse from element to toolbar
    hideTimerRef.current = setTimeout(() => setContextTarget(null), 150)
  }, [setHoveredElementName])
  
  // ----- Drag-and-drop handlers for planogram assignment (section-level) -----
  const handleDragOver = useCallback((e: React.DragEvent<HTMLCanvasElement>) => {
    if (!dragState) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    const ox = (containerSize.width - data.storeWidth * fitScale) / 2 + internalPan.x
    const oy = (containerSize.height - data.storeDepth * fitScale) / 2 + internalPan.y
    const mx = (px - ox) / fitScale
    const my = (py - oy) / fitScale
    
    // Hit-test fixtures, then resolve to section
    let foundFixture: FixtureType | null = null
    let foundSection: Section | null = null
    for (let i = data.fixtures.length - 1; i >= 0; i--) {
      const f = data.fixtures[i]
      if (mx >= f.x && mx <= f.x + f.width && my >= f.y && my <= f.y + f.height) {
        foundFixture = f
        // Determine which section the mouse is over
        const localX = mx - f.x
        for (const sec of f.sections) {
          if (localX >= sec.offsetX && localX < sec.offsetX + sec.width) {
            foundSection = sec
            break
          }
        }
        if (!foundSection && f.sections.length > 0) {
          foundSection = f.sections[f.sections.length - 1]
        }
        break
      }
    }
    
    if (foundFixture && foundSection) {
      const compat = checkCompatibility(dragState.planogram, foundFixture, foundSection.width)
      setDragOverFixture({
        fixtureId: foundFixture.id,
        sectionId: foundSection.id,
        sectionLabel: foundSection.label,
        compatibility: compat,
      })
    } else {
      setDragOverFixture(null)
    }
  }, [dragState, data])
  
  const handleDragLeaveCanvas = useCallback(() => {
    setDragOverFixture(null)
  }, [])
  
  const handleDrop = useCallback((e: React.DragEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    if (!dragState || !dragOverFixture) {
      setDragOverFixture(null)
      return
    }
    
    const fixture = data.fixtures.find(f => f.id === dragOverFixture.fixtureId)
    if (!fixture) { setDragOverFixture(null); return }
    
    const compat = dragOverFixture.compatibility
    
    // Block incompatible drops
    if (compat.level === 'incompatible') {
      setDragOverFixture(null)
      return
    }
    
    // Check if replacing existing section assignment
    const existingAssignment = sectionAssignments.find(a => a.sectionId === dragOverFixture.sectionId)
    
    // Show confirmation panel with section info
    setDropConfirmation({
      fixtureId: fixture.id,
      fixtureName: fixture.label,
      sectionId: dragOverFixture.sectionId,
      sectionLabel: dragOverFixture.sectionLabel,
      planogram: dragState.planogram,
      replacingPlanogramId: existingAssignment?.planogramId ?? null,
      compatibility: compat,
    })
    
    setDragOverFixture(null)
  }, [dragState, dragOverFixture, data, sectionAssignments, setDropConfirmation])
  
  // ---- Wheel zoom on canvas (Ctrl+wheel or pinch) ----
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const rect = canvas.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top

      if (e.ctrlKey || e.metaKey) {
        // Pinch zoom: zoom toward cursor
        const zoomFactor = 1 - e.deltaY * 0.005
        const newZoom = Math.max(0.1, Math.min(10, internalZoom * zoomFactor))
        // Zoom toward cursor: adjust pan so cursor stays over same floorplan point
        const ratio = newZoom / internalZoom
        const newPanX = mx - ratio * (mx - internalPan.x - (containerSize.width - data.storeWidth * baseScale * internalZoom) / 2) - (containerSize.width - data.storeWidth * baseScale * newZoom) / 2
        const newPanY = my - ratio * (my - internalPan.y - (containerSize.height - data.storeDepth * baseScale * internalZoom) / 2) - (containerSize.height - data.storeDepth * baseScale * newZoom) / 2
        setInternalZoom(newZoom)
        setInternalPan({ x: newPanX, y: newPanY })
        // Sync to store so CanvasControls reflect the change
        zoomTo(newZoom)
      } else {
        // Regular scroll = pan
        setInternalPan(prev => ({
          x: prev.x - e.deltaX,
          y: prev.y - e.deltaY,
        }))
      }
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [internalZoom, internalPan, containerSize, data.storeWidth, data.storeDepth, baseScale, zoomTo])

  // Helper: which resize handle is at the given point?
  function getHandleAtPoint(px: number, py: number, dept: DepartmentData): HandlePosition | null {
    const hs = HANDLE_SIZE / fitScale // Account for zoom+scale
    const handles: { pos: HandlePosition; x: number; y: number }[] = [
      { pos: 'nw', x: dept.x, y: dept.y },
      { pos: 'ne', x: dept.x + dept.width, y: dept.y },
      { pos: 'sw', x: dept.x, y: dept.y + dept.height },
      { pos: 'se', x: dept.x + dept.width, y: dept.y + dept.height },
      { pos: 'n', x: dept.x + dept.width / 2, y: dept.y },
      { pos: 's', x: dept.x + dept.width / 2, y: dept.y + dept.height },
      { pos: 'w', x: dept.x, y: dept.y + dept.height / 2 },
      { pos: 'e', x: dept.x + dept.width, y: dept.y + dept.height / 2 },
    ]
    for (const h of handles) {
      if (Math.abs(px - h.x) <= hs && Math.abs(py - h.y) <= hs) return h.pos
    }
    return null
  }

  return (
    <div ref={containerRef} className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{ 
          cursor: isPanning || activeTool === 'pan'
          ? 'grab'
          : activeTool === 'createDepartment' || isDrawingTool(activeTool)
          ? 'crosshair'
          : resizingHandle
              ? resizingHandle === 'n' || resizingHandle === 's' ? 'ns-resize'
                : resizingHandle === 'e' || resizingHandle === 'w' ? 'ew-resize'
                : resizingHandle === 'nw' || resizingHandle === 'se' ? 'nwse-resize'
                : 'nesw-resize'
              : hoveredItem ? 'pointer' : 'default'
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onAuxClick={(e) => e.preventDefault()}
        onDoubleClick={handleDoubleClick}
        onClick={handleClick}
        onMouseLeave={handleMouseLeave}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeaveCanvas}
        onDrop={handleDrop}
      />

      {/* Drag mode indicator */}
      {dragState && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[80] pointer-events-none">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-foreground/90 text-background rounded-full shadow-lg text-[11px] font-medium backdrop-blur-sm">
            <div className="size-2 rounded-full bg-emerald-400 animate-pulse" />
            Drop onto a section to assign
          </div>
        </div>
      )}

      {/* Tooltip */}
      {hoveredItem && (
        <div
          className="absolute z-50 pointer-events-none flex items-center gap-1.5 px-2.5 py-1.5 bg-foreground text-background text-xs rounded-md shadow-lg whitespace-nowrap"
          style={{
            left: hoveredItem.x * fitScale + (containerSize.width - data.storeWidth * fitScale) / 2,
            top: hoveredItem.y * fitScale + (containerSize.height - data.storeDepth * fitScale) / 2 - 32,
            transform: 'translateX(-50%)',
          }}
        >
          {hoveredItem.type === 'fixture' && (
            <span className="inline-block px-1 py-px text-[9px] font-bold rounded bg-blue-500/30 text-blue-200 leading-tight">FIX</span>
          )}
          {hoveredItem.type === 'section' && (
            <span className="inline-block px-1 py-px text-[9px] font-bold rounded bg-amber-500/30 text-amber-200 leading-tight">SEC</span>
          )}
          {hoveredItem.type === 'drawing' && (
            <span className="inline-block px-1 py-px text-[9px] font-bold rounded bg-violet-500/30 text-violet-200 leading-tight">DRW</span>
          )}
          {hoveredItem.label}
        </div>
      )}

      {/* Floating context toolbar on hover */}
      {contextTarget && !isDrawingDept && !resizingHandle && activeTool !== 'createDepartment' && (
        <FloatingContextToolbar
          target={contextTarget}
          toScreen={toScreen}
          onMouseEnter={() => {
            if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
          }}
          onMouseLeave={() => {
            setContextTarget(null)
          }}
          onAction={(action, tgt) => {
            // -- Properties action (opens right panel) --
            if (action === 'properties') {
              switch (tgt.type) {
                case 'zone': {
                  const zone = data.zones.find(z => z.id === tgt.id)
                  if (zone) {
                    const dept = getOrCreateDeptFromZone(zone)
                    setSelectedDepartmentId(dept.id)
                    openDepartmentPanel(dept)
                  }
                  break
                }
                case 'fixture': {
                  const fixture = data.fixtures.find(f => f.id === tgt.id)
                  if (fixture) {
                    setSelectedFixtureId(fixture.id)
                    const fixtureData = {
                      id: fixture.id,
                      name: fixture.label,
                      gln: '',
                      partId: '',
                      includedInAssembly: '',
                      x: String(fixture.x),
                      y: String(fixture.y),
                      width: String(fixture.width),
                      depth: String(fixture.height),
                      angle: String(fixture.rotation),
                      type: fixture.type,
                      color: fixtureColors[fixture.type]?.fill ?? '#808080',
                      fillPattern: '0',
                      tickWidthSize: '0',
                      overhangLeft: '0',
                      overhangRight: '0',
                      overhangFront: '0',
                      overhangBack: '0',
                      aisleLeft: '0',
                      aisleRight: '0',
                      aisleFront: '0',
                      aisleBack: '0',
                      canCombine: false,
                      merchandising: 'Stacked',
                      startFrom: 'Left',
                      canBeAllocated: true,
                      allocationGroup: '',
                      allocationSequence: '0',
                      datePending: '',
                      dateLive: '',
                      dateFinished: '',
                    }
                    pinPanel({
                      id: `fixture-${fixture.id}`,
                      type: 'fixture',
                      data: fixtureData as unknown as Record<string, unknown>,
                    })
                  }
                  break
                }
                case 'section': {
                  const parentFixture = data.fixtures.find(f => f.sections.some(s => s.id === tgt.id))
                  if (parentFixture) {
                    const section = parentFixture.sections.find(s => s.id === tgt.id)
                    if (section) {
                      setSelectedSectionId(section.id)
                      openSectionPanel({
                        id: section.id,
                        fixtureId: parentFixture.id,
                        label: section.label,
                        offsetX: section.offsetX,
                        width: section.width,
                        shelfCount: section.shelfCount,
                        fixtureName: parentFixture.label,
                        fixtureType: parentFixture.type,
                        fixtureX: parentFixture.x,
                        fixtureY: parentFixture.y,
                        fixtureWidth: parentFixture.width,
                        fixtureDepth: parentFixture.height,
                        fixtureAngle: parentFixture.rotation,
                      })
                    }
                  }
                  break
                }
                default:
                  break
              }
            }

            // -- Fixture-specific actions --
            if (tgt.type === 'fixture') {
              if (action === 'flip') {
                // Flip fixture 180 degrees
                console.log('[v0] Flip fixture:', tgt.id)
              } else if (action === 'combine') {
                // Combine/split merchandising space
                console.log('[v0] Combine merchandising space for fixture:', tgt.id)
              }
            }

            // -- Section-specific actions --
            if (tgt.type === 'section') {
              if (action === 'swap') {
                // Swap section with another
                console.log('[v0] Swap section:', tgt.id)
              } else if (action === 'float') {
                // Float section away from fixture
                console.log('[v0] Float section:', tgt.id)
              } else if (action === 'split') {
                // Split or join section segments
                console.log('[v0] Split/Join section:', tgt.id)
              }
            }

            // -- Drawing object actions (conversions per documentation) --
            if (tgt.type === 'drawing') {
              if (action === 'properties') {
                setSelectedDrawingId(tgt.id)
              } else if (action === 'convertToFixture') {
                setDrawingObjects(prev => prev.map(o => o.id === tgt.id ? { ...o, convertedTo: 'fixture' as const } : o))
                console.log('[v0] Convert to Fixture:', tgt.id)
              } else if (action === 'convertToObstruction') {
                setDrawingObjects(prev => prev.map(o => o.id === tgt.id ? { ...o, convertedTo: 'obstruction' as const } : o))
                console.log('[v0] Convert to Obstruction:', tgt.id)
              } else if (action === 'convertToDepartment') {
                setDrawingObjects(prev => prev.map(o => o.id === tgt.id ? { ...o, convertedTo: 'department' as const } : o))
                console.log('[v0] Convert to Department:', tgt.id)
              } else if (action === 'delete') {
                setDrawingObjects(prev => prev.filter(o => o.id !== tgt.id))
                setSelectedDrawingId(null)
              }
            }

            // -- Common clipboard actions --
            if (action === 'copy') {
              console.log('[v0] Copy:', tgt.type, tgt.id)
            } else if (action === 'cut') {
              console.log('[v0] Cut:', tgt.type, tgt.id)
            } else if (action === 'paste') {
              console.log('[v0] Paste at:', tgt.type, tgt.id)
            } else if (action === 'delete') {
              console.log('[v0] Delete:', tgt.type, tgt.id)
            }

            setContextTarget(null)
          }}
        />
      )}

      {/* Drag-over compatibility tooltip (section-level) */}
      {dragOverFixture && dragState && (() => {
        const fixture = data.fixtures.find(f => f.id === dragOverFixture.fixtureId)
        if (!fixture) return null
        const section = fixture.sections.find(s => s.id === dragOverFixture.sectionId)
        if (!section) return null
        const compat = dragOverFixture.compatibility
        const colorMap = { compatible: 'bg-emerald-600', warning: 'bg-amber-500', incompatible: 'bg-red-600' }
        const labelMap = { compatible: 'Compatible', warning: 'Warning', incompatible: 'Blocked' }
        // Position tooltip above the specific section (screen coords)
        const sectionScreenPos = toScreen(fixture.x + section.offsetX + section.width / 2, fixture.y - 8)
        return (
          <div
            className="absolute z-[80] pointer-events-none"
            style={{
              left: sectionScreenPos.x,
              top: sectionScreenPos.y,
              transform: 'translate(-50%, -100%)',
            }}
          >
            <div className={`${colorMap[compat.level]} text-white px-3 py-2 rounded-lg shadow-xl text-[11px] max-w-[220px]`}>
              <div className="font-semibold mb-0.5">
                {labelMap[compat.level]} - Section {dragOverFixture.sectionLabel}
              </div>
              <div className="opacity-70 text-[10px] mb-1">
                {fixture.label} ({Math.round(section.width)}{'"'} wide)
              </div>
              {compat.reasons.map((r, i) => (
                <div key={i} className="opacity-90 leading-tight">{r}</div>
              ))}
              {compat.level === 'compatible' && compat.projectedRevenue && (
                <div className="mt-1 pt-1 border-t border-white/30 flex items-center gap-2 text-[10px]">
                  <span>Rev: ${compat.projectedRevenue?.toLocaleString()}</span>
                  <span>Margin: {compat.projectedMargin}%</span>
                </div>
              )}
            </div>
          </div>
        )
      })()}

      {/* Drop Confirmation Panel (section-level) */}
      {dropConfirmation && (() => {
        const fixture = data.fixtures.find(f => f.id === dropConfirmation.fixtureId)
        if (!fixture) return null
        const section = fixture.sections.find(s => s.id === dropConfirmation.sectionId)
        if (!section) return null
        const compat = dropConfirmation.compatibility
        const replacingName = dropConfirmation.replacingPlanogramId
          ? demoPlanograms.find(p => p.id === dropConfirmation.replacingPlanogramId)?.name
          : null
        // Position below the specific section (screen coords)
        const dropScreenPos = toScreen(fixture.x + section.offsetX + section.width / 2, fixture.y + fixture.height + 12)

        return (
          <div
            className="absolute z-[90]"
            style={{
              left: dropScreenPos.x,
              top: dropScreenPos.y,
              transform: 'translateX(-50%)',
            }}
          >
            <div className="bg-card border border-border rounded-xl shadow-2xl w-[280px] overflow-hidden">
              {/* Header */}
              <div className={`px-4 py-3 ${compat.level === 'compatible' ? 'bg-emerald-50' : 'bg-amber-50'}`}>
                <div className="flex items-center gap-2">
                  {compat.level === 'compatible' ? (
                    <CheckCircle2 className="size-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="size-4 text-amber-600" />
                  )}
                  <span className="text-xs font-semibold text-foreground">
                    {replacingName ? 'Replace Planogram?' : 'Assign to Section?'}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                  {replacingName
                    ? `Replacing "${replacingName}" in Section ${dropConfirmation.sectionLabel} of ${dropConfirmation.fixtureName}`
                    : `Assigning "${dropConfirmation.planogram.name}" to Section ${dropConfirmation.sectionLabel} of ${dropConfirmation.fixtureName}`
                  }
                </p>
              </div>

              {/* Impact Metrics */}
              <div className="px-4 py-3 border-b border-border">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Projected Impact</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-1.5 p-1.5 rounded-md bg-muted/50">
                    <TrendingUp className="size-3 text-emerald-600" />
                    <div>
                      <p className="text-[9px] text-muted-foreground">Revenue</p>
                      <p className="text-xs font-semibold text-foreground">${compat.projectedRevenue?.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 p-1.5 rounded-md bg-muted/50">
                    <Percent className="size-3 text-blue-600" />
                    <div>
                      <p className="text-[9px] text-muted-foreground">Margin</p>
                      <p className="text-xs font-semibold text-foreground">{compat.projectedMargin}%</p>
                    </div>
                  </div>
                </div>
                {compat.level === 'warning' && (
                  <div className="mt-2 p-1.5 rounded-md bg-amber-50 border border-amber-200">
                    {compat.reasons.filter(r => r !== 'All checks passed').map((r, i) => (
                      <p key={i} className="text-[10px] text-amber-700 leading-tight">{r}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="px-4 py-3 flex items-center gap-2">
                <button
                  onClick={() => {
                    assignPlanogram(dropConfirmation.sectionId, dropConfirmation.fixtureId, dropConfirmation.planogram.id)
                    setDropConfirmation(null)
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 transition-colors"
                >
                  <CheckCircle2 className="size-3.5" />
                  Confirm
                </button>
                <button
                  onClick={() => setDropConfirmation(null)}
                  className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <XCircle className="size-3.5" />
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Resize handles for selected department */}
      {selectedDepartmentId && (() => {
        const dept = departments.find(d => d.id === selectedDepartmentId)
        if (!dept) return null
        const handlePts: { pos: HandlePosition; fx: number; fy: number }[] = [
          { pos: 'nw', fx: dept.x, fy: dept.y },
          { pos: 'ne', fx: dept.x + dept.width, fy: dept.y },
          { pos: 'sw', fx: dept.x, fy: dept.y + dept.height },
          { pos: 'se', fx: dept.x + dept.width, fy: dept.y + dept.height },
          { pos: 'n', fx: dept.x + dept.width / 2, fy: dept.y },
          { pos: 's', fx: dept.x + dept.width / 2, fy: dept.y + dept.height },
          { pos: 'w', fx: dept.x, fy: dept.y + dept.height / 2 },
          { pos: 'e', fx: dept.x + dept.width, fy: dept.y + dept.height / 2 },
        ]
        const cursorMap: Record<HandlePosition, string> = {
          nw: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', se: 'nwse-resize',
          n: 'ns-resize', s: 'ns-resize', w: 'ew-resize', e: 'ew-resize',
        }
        return handlePts.map(h => {
          const sp = toScreen(h.fx, h.fy)
          return (
            <div
              key={h.pos}
              className="absolute bg-white border-2 border-primary rounded-sm pointer-events-auto"
              style={{
                left: sp.x - HANDLE_SIZE / 2,
                top: sp.y - HANDLE_SIZE / 2,
                width: HANDLE_SIZE,
                height: HANDLE_SIZE,
                cursor: cursorMap[h.pos],
                zIndex: 60,
              }}
            />
          )
        })
      })()}


    </div>
  )
}
