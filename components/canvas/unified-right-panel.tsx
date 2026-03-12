'use client'

import React, { useState } from 'react'
import { PinOff, X, ChevronDown, ArrowLeft, ArrowRight, LayoutGrid, MousePointerClick, MessageCircle, Check, Reply, Send, Calendar, FolderOpen, Search, Ruler, Layers, Store, CheckCircle2, Clock, FileEdit, Archive, GripVertical } from 'lucide-react'
import { useUIStore, highlightPresets, highlightPresetOptions, demoPlanograms, type PinnedPanel, type RightPanelType, type HighlightPreset, type Comment, type DepartmentData, type Planogram } from '@/lib/canvas/ui-store'
import { demoFloorplan, fixtureColors } from '@/lib/canvas/floorplan-data'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { PanelExpander, getPanelWidth } from './panel-expander'
import { cn } from '@/lib/utils'

// ============ Data Interfaces ============
interface PositionData {
  id: string
  name: string
  upc: string
  hFacings: string
  vFacings: string
  dFacings: string
  orientation: string
  x: string
  y: string
  height: string
  width: string
  merchStyle: string
  z: string
  unit: string
  depth: string
}

interface FixtureData {
  id: string
  // Identification
  name: string
  gln: string
  partId: string
  includedInAssembly: string
  // Location and size
  x: string
  y: string
  width: string
  depth: string
  angle: string
  // Options
  type: string
  color: string
  fillPattern: string
  tickWidthSize: string
  // Overhangs
  overhangLeft: string
  overhangRight: string
  overhangFront: string
  overhangBack: string
  // Aisle space
  aisleLeft: string
  aisleRight: string
  aisleFront: string
  aisleBack: string
  // Merchandisable space
  canCombine: boolean
  merchandising: string
  startFrom: string
  // Allocation
  canBeAllocated: boolean
  allocationGroup: string
  allocationSequence: string
  // Dates
  datePending: string
  dateLive: string
  dateFinished: string
}

// ============ Tab Labels ============
const tabLabels: Record<RightPanelType, string> = {
  position: 'Position',
  fixture: 'Fixture',
  section: 'Section',
  department: 'Department',
  highlights: 'Highlights',
  comments: 'Comments',
  planograms: 'Planograms',
}

// ============ Empty States ============
function EmptyPositionState() {
  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
      <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
        <MousePointerClick className="size-6 text-muted-foreground/60" />
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">
        Please select any of the positions to view its properties
      </p>
    </div>
  )
}

function EmptyFixtureState() {
  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
      <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
        <MousePointerClick className="size-6 text-muted-foreground/60" />
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">
        Please select any of the fixtures to view its properties
      </p>
    </div>
  )
}

// ============ Content Components ============
function PositionContent({ data }: { data: PositionData }) {
  return (
    <div className="px-4 py-3 space-y-2.5">
      <div>
        <div className="text-xs text-muted-foreground">Name</div>
        <div className="font-medium text-foreground text-sm">{data.name}</div>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
        <div>
          <div className="text-xs text-muted-foreground">ID</div>
          <div className="font-medium text-foreground text-sm">{data.id}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">UPC</div>
          <div className="font-medium text-foreground text-sm">{data.upc}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">HFacings</div>
          <div className="font-medium text-foreground text-sm">{data.hFacings}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">VFacings</div>
          <div className="font-medium text-foreground text-sm">{data.vFacings}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">DFacings</div>
          <div className="font-medium text-foreground text-sm">{data.dFacings}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Orientation</div>
          <div className="font-medium text-foreground text-sm">{data.orientation}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">X</div>
          <div className="font-medium text-foreground text-sm">{data.x}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Y</div>
          <div className="font-medium text-foreground text-sm">{data.y}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Height</div>
          <div className="font-medium text-foreground text-sm">{data.height}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Width</div>
          <div className="font-medium text-foreground text-sm">{data.width}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Merch Style</div>
          <div className="font-medium text-foreground text-sm">{data.merchStyle}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Z</div>
          <div className="font-medium text-foreground text-sm">{data.z}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Unit</div>
          <div className="font-medium text-foreground text-sm">{data.unit}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Depth</div>
          <div className="font-medium text-foreground text-sm">{data.depth}</div>
        </div>
      </div>
    </div>
  )
}

function FixtureContent({ data }: { data: FixtureData }) {
  const [form, setForm] = useState<FixtureData>(data)
  
  const handleChange = (field: keyof FixtureData, value: string | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }
  
  return (
    <div className="overflow-y-auto overscroll-y-contain">
      {/* Identification */}
      <fieldset className="mx-3 mt-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Identification</legend>
        <div className="space-y-2">
          <div>
            <label className="text-xs text-muted-foreground">Name:</label>
            <Input value={form.name} onChange={(e) => handleChange('name', e.target.value)} className="h-7 text-xs mt-0.5" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">GLN:</label>
            <Input value={form.gln} onChange={(e) => handleChange('gln', e.target.value)} className="h-7 text-xs mt-0.5" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Part ID:</label>
            <Input value={form.partId} onChange={(e) => handleChange('partId', e.target.value)} className="h-7 text-xs mt-0.5" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Included in assembly:</label>
            <select value={form.includedInAssembly} onChange={(e) => handleChange('includedInAssembly', e.target.value)} className="w-full h-7 text-xs mt-0.5 rounded-md border border-input bg-background px-2">
              <option value="">None</option>
              <option value="Assembly A">Assembly A</option>
              <option value="Assembly B">Assembly B</option>
            </select>
          </div>
        </div>
      </fieldset>

      {/* Location and size */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Location and size</legend>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          <div>
            <label className="text-xs text-muted-foreground">X:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={form.x} onChange={(e) => handleChange('x', e.target.value)} className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Width:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={form.width} onChange={(e) => handleChange('width', e.target.value)} className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Y:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={form.y} onChange={(e) => handleChange('y', e.target.value)} className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Depth:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={form.depth} onChange={(e) => handleChange('depth', e.target.value)} className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
          <div className="col-span-2">
            <label className="text-xs text-muted-foreground">Angle:</label>
            <Input type="number" value={form.angle} onChange={(e) => handleChange('angle', e.target.value)} className="h-7 text-xs mt-0.5 w-1/2" />
          </div>
        </div>
      </fieldset>

      {/* Options */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Options</legend>
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <label className="text-xs text-muted-foreground">Color:</label>
              <div className="flex items-center gap-2 mt-0.5">
                <input type="color" value={form.color || '#000000'} onChange={(e) => handleChange('color', e.target.value)} className="w-8 h-7 rounded border border-input cursor-pointer" />
                <Input value={form.color} onChange={(e) => handleChange('color', e.target.value)} className="h-7 text-xs flex-1" />
              </div>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Fill pattern:</label>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="flex-1 h-7 rounded-md border border-input" style={{ background: form.color || '#000' }} />
              <Input type="number" value={form.fillPattern} onChange={(e) => handleChange('fillPattern', e.target.value)} className="h-7 text-xs w-14" />
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Tick width size:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input value={form.tickWidthSize} onChange={(e) => handleChange('tickWidthSize', e.target.value)} className="h-7 text-xs w-1/2" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
        </div>
      </fieldset>

      {/* Overhangs */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Overhangs</legend>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          <div>
            <label className="text-xs text-muted-foreground">Left:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={form.overhangLeft} onChange={(e) => handleChange('overhangLeft', e.target.value)} className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Front:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={form.overhangFront} onChange={(e) => handleChange('overhangFront', e.target.value)} className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Right:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={form.overhangRight} onChange={(e) => handleChange('overhangRight', e.target.value)} className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Back:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={form.overhangBack} onChange={(e) => handleChange('overhangBack', e.target.value)} className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
        </div>
      </fieldset>

      {/* Aisle space */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Aisle space</legend>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          <div>
            <label className="text-xs text-muted-foreground">Left:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={form.aisleLeft} onChange={(e) => handleChange('aisleLeft', e.target.value)} className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Front:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={form.aisleFront} onChange={(e) => handleChange('aisleFront', e.target.value)} className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Right:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={form.aisleRight} onChange={(e) => handleChange('aisleRight', e.target.value)} className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Back:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={form.aisleBack} onChange={(e) => handleChange('aisleBack', e.target.value)} className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
        </div>
      </fieldset>

      {/* Merchandisable space */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Merchandisable space</legend>
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.canCombine} onChange={(e) => handleChange('canCombine', e.target.checked)} className="size-3.5 rounded border-input" />
            <span className="text-xs text-foreground">Can combine</span>
          </label>
          <div>
            <label className="text-xs text-muted-foreground">Merchandising:</label>
            <select value={form.merchandising} onChange={(e) => handleChange('merchandising', e.target.value)} className="w-full h-7 text-xs mt-0.5 rounded-md border border-input bg-background px-2">
              <option value="Stacked">Stacked</option>
              <option value="Side by Side">Side by Side</option>
              <option value="Pegboard">Pegboard</option>
              <option value="Hanging">Hanging</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Start from:</label>
            <select value={form.startFrom} onChange={(e) => handleChange('startFrom', e.target.value)} className="w-full h-7 text-xs mt-0.5 rounded-md border border-input bg-background px-2">
              <option value="Left">Left</option>
              <option value="Right">Right</option>
              <option value="Center">Center</option>
            </select>
          </div>
        </div>
      </fieldset>

      {/* Allocation group and sequence */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Allocation group and sequence</legend>
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.canBeAllocated} onChange={(e) => handleChange('canBeAllocated', e.target.checked)} className="size-3.5 rounded border-input" />
            <span className="text-xs text-foreground">Can be allocated</span>
          </label>
          <div>
            <label className="text-xs text-muted-foreground">Allocation group:</label>
            <select value={form.allocationGroup} onChange={(e) => handleChange('allocationGroup', e.target.value)} className="w-full h-7 text-xs mt-0.5 rounded-md border border-input bg-background px-2">
              <option value="">None</option>
              <option value="Group A">Group A</option>
              <option value="Group B">Group B</option>
              <option value="Group C">Group C</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Allocation sequence:</label>
            <Input type="number" value={form.allocationSequence} onChange={(e) => handleChange('allocationSequence', e.target.value)} className="h-7 text-xs mt-0.5 w-1/2" />
          </div>
        </div>
      </fieldset>

      {/* Dates */}
      <fieldset className="mx-3 mb-3 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Dates</legend>
        <div className="space-y-2">
          <div>
            <label className="text-xs text-muted-foreground">Date pending:</label>
            <Input type="date" value={form.datePending} onChange={(e) => handleChange('datePending', e.target.value)} className="h-7 text-xs mt-0.5" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Date live:</label>
            <Input type="date" value={form.dateLive} onChange={(e) => handleChange('dateLive', e.target.value)} className="h-7 text-xs mt-0.5" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Date finished:</label>
            <Input type="date" value={form.dateFinished} onChange={(e) => handleChange('dateFinished', e.target.value)} className="h-7 text-xs mt-0.5" />
          </div>
        </div>
      </fieldset>
    </div>
  )
}

// ============ Department Properties ============
function DepartmentContent() {
  const selectedDeptId = useUIStore((s) => s.selectedDepartmentId)
  const departments = useUIStore((s) => s.departments)
  const updateDepartment = useUIStore((s) => s.updateDepartment)
  const sectionAssignments = useUIStore((s) => s.sectionAssignments)
  
  const dept = departments.find(d => d.id === selectedDeptId)
  
  if (!dept) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
        <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
          <MousePointerClick className="size-6 text-muted-foreground/60" />
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Draw a rectangle on the canvas to create a department, or select an existing department.
        </p>
      </div>
    )
  }
  
  const handleChange = (field: keyof DepartmentData, value: string | number | boolean | null) => {
    updateDepartment(dept.id, { [field]: value })
  }

  // Calculate department fields per documentation
  // Fixture Count: total fixtures whose bounding box overlaps with this department
  const deptFixtures = demoFloorplan.fixtures.filter(f => {
    return f.x < dept.x + dept.width && f.x + f.width > dept.x &&
           f.y < dept.y + dept.height && f.y + f.height > dept.y
  })
  const fixtureCount = deptFixtures.length
  const fixtureArea = deptFixtures.reduce((sum, f) => sum + f.width * f.height, 0)
  // Section Count: total sections within those fixtures
  const sectionCount = deptFixtures.reduce((sum, f) => sum + f.sections.length, 0)
  const sectionArea = deptFixtures.reduce((sum, f) => sum + f.sections.reduce((s2, sec) => s2 + sec.width * f.height, 0), 0)
  // Assigned planograms count
  const assignedPlanogramCount = sectionAssignments.filter(a => 
    deptFixtures.some(f => f.sections.some(s => s.id === a.sectionId))
  ).length
  
  return (
    <div className="overflow-y-auto overscroll-y-contain">
      {/* Department type badge */}
      <div className="mx-3 mt-3 mb-2 flex items-center gap-2">
        <span className={cn(
          "inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full border",
          dept.departmentType === 'physical'
            ? "bg-emerald-500/10 text-emerald-600 border-emerald-200"
            : "bg-violet-500/10 text-violet-600 border-violet-200"
        )}>
          <Store className="size-3" />
          {dept.departmentType === 'physical' ? 'Physical Department' : 'Planogram Department'}
        </span>
      </div>

      {/* Department Fields (calculated stats per documentation) */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Department Fields</legend>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          <div>
            <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Fixture Count</label>
            <div className="text-sm font-semibold text-foreground">{fixtureCount}</div>
          </div>
          <div>
            <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Fixture Area</label>
            <div className="text-sm font-semibold text-foreground">{fixtureArea.toLocaleString()} {'ft\u00B2'}</div>
          </div>
          <div>
            <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Section Count</label>
            <div className="text-sm font-semibold text-foreground">{sectionCount}</div>
          </div>
          <div>
            <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Section Area</label>
            <div className="text-sm font-semibold text-foreground">{sectionArea.toLocaleString()} {'ft\u00B2'}</div>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Assigned Planograms</label>
            <span className="text-sm font-semibold text-foreground">{assignedPlanogramCount}</span>
          </div>
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground italic leading-relaxed">
          Places do not need to be covered by planograms within the department to calculate the values.
        </p>
      </fieldset>

      {/* Identification */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Identification</legend>
        <div className="space-y-2.5">
          <div>
            <label className="text-xs text-muted-foreground">Name:</label>
            <Input 
              value={dept.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="h-8 text-sm mt-0.5"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">GLN:</label>
            <Input 
              value={dept.gln}
              onChange={(e) => handleChange('gln', e.target.value)}
              className="h-8 text-sm mt-0.5"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Part ID:</label>
            <Input 
              value={dept.partId}
              onChange={(e) => handleChange('partId', e.target.value)}
              className="h-8 text-sm mt-0.5"
            />
          </div>
        </div>
      </fieldset>

      {/* Location & Size */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Location & Size</legend>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted-foreground">X:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input 
                type="number"
                value={dept.x}
                onChange={(e) => handleChange('x', parseFloat(e.target.value) || 0)}
                className="h-8 text-sm"
              />
              <span className="text-xs text-muted-foreground flex-shrink-0">ft</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Y:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input 
                type="number"
                value={dept.y}
                onChange={(e) => handleChange('y', parseFloat(e.target.value) || 0)}
                className="h-8 text-sm"
              />
              <span className="text-xs text-muted-foreground flex-shrink-0">ft</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Width:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input 
                type="number"
                value={dept.width}
                onChange={(e) => handleChange('width', parseFloat(e.target.value) || 0)}
                className="h-8 text-sm"
              />
              <span className="text-xs text-muted-foreground flex-shrink-0">ft</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Height:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input 
                type="number"
                value={dept.height}
                onChange={(e) => handleChange('height', parseFloat(e.target.value) || 0)}
                className="h-8 text-sm"
              />
              <span className="text-xs text-muted-foreground flex-shrink-0">ft</span>
            </div>
          </div>
        </div>
      </fieldset>
      
      {/* Area */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Area</legend>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted-foreground">Calculated:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input 
                type="number"
                value={dept.calculatedArea}
                readOnly
                className="h-8 text-sm bg-muted/30"
              />
              <span className="text-xs text-muted-foreground flex-shrink-0">{'ft\u00B2'}</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">User override:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input 
                type="number"
                value={dept.userOverrideArea}
                onChange={(e) => handleChange('userOverrideArea', parseFloat(e.target.value) || 0)}
                className="h-8 text-sm"
              />
              <span className="text-xs text-muted-foreground flex-shrink-0">{'ft\u00B2'}</span>
            </div>
          </div>
        </div>
      </fieldset>
      
      {/* Label Formats */}
      <div className="mx-3 mb-2 space-y-2.5">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Primary label format:</label>
          <select 
            className="w-full h-8 text-sm mt-0.5 px-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
            value={dept.primaryLabelFormat}
            onChange={(e) => handleChange('primaryLabelFormat', e.target.value)}
          >
            <option value="Default">Default</option>
            <option value="Name Only">Name Only</option>
            <option value="ID Only">ID Only</option>
            <option value="Name + ID">{'Name + ID'}</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Secondary label format:</label>
          <select 
            className="w-full h-8 text-sm mt-0.5 px-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
            value={dept.secondaryLabelFormat}
            onChange={(e) => handleChange('secondaryLabelFormat', e.target.value)}
          >
            <option value="Default">Default</option>
            <option value="Area">Area</option>
            <option value="None">None</option>
          </select>
        </div>
      </div>

      {/* Attachment */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Attachment</legend>
        <label className="flex items-center gap-2 cursor-pointer">
          <input 
            type="checkbox" 
            checked={dept.attachObjectsToDepartments}
            onChange={(e) => handleChange('attachObjectsToDepartments', e.target.checked)}
            className="rounded border-border"
          />
          <span className="text-xs text-foreground">Attach objects to departments</span>
        </label>
        <p className="mt-1.5 text-[10px] text-muted-foreground leading-relaxed">
          When enabled, fixtures, floating sections, and drawn objects can be attached as child objects.
          Attached objects move and are deleted with the department.
        </p>
      </fieldset>
      
      {/* Options */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Options</legend>
        <div className="flex items-center gap-3">
          <div className="flex-1">
  <label className="text-xs text-muted-foreground">Color:</label>
  <div className="flex items-center gap-2 mt-0.5">
  <Popover>
  <PopoverTrigger asChild>
  <button
  type="button"
  className="w-8 h-8 rounded border border-border flex-shrink-0 cursor-pointer hover:ring-2 hover:ring-primary/30 transition-shadow"
  style={{ backgroundColor: dept.color }}
  aria-label="Pick department color"
  />
  </PopoverTrigger>
  <PopoverContent className="w-56 p-3" side="left" align="start" sideOffset={8}>
  <div className="space-y-3">
  <p className="text-xs font-medium text-foreground">Pick a color</p>
  <div className="grid grid-cols-7 gap-1.5">
  {[
    '#ef4444','#f97316','#f59e0b','#eab308','#84cc16','#22c55e','#10b981',
    '#14b8a6','#06b6d4','#0ea5e9','#3b82f6','#6366f1','#8b5cf6','#a855f7',
    '#d946ef','#ec4899','#f43f5e','#78716c','#64748b','#334155','#1e293b',
  ].map((c) => (
    <button
    key={c}
    type="button"
    className={cn(
      "w-6 h-6 rounded-full border-2 transition-transform hover:scale-110",
      dept.color?.toLowerCase() === c ? "border-foreground ring-2 ring-primary/40 scale-110" : "border-transparent"
    )}
    style={{ backgroundColor: c }}
    onClick={() => handleChange('color', c)}
    aria-label={c}
    />
  ))}
  </div>
  <div className="flex items-center gap-2 pt-1 border-t border-border">
  <div
    className="w-6 h-6 rounded border border-border flex-shrink-0"
    style={{ backgroundColor: dept.color }}
  />
  <Input
    value={dept.color}
    onChange={(e) => handleChange('color', e.target.value)}
    className="h-7 text-xs font-mono flex-1"
    placeholder="#hexcolor"
  />
  </div>
  </div>
  </PopoverContent>
  </Popover>
  <Input
  value={dept.color}
  onChange={(e) => handleChange('color', e.target.value)}
  className="h-8 text-sm"
  />
  </div>
          </div>
          <div className="flex-1">
            <label className="text-xs text-muted-foreground">Fill pattern:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <div className="flex-1 h-8 bg-foreground rounded border border-border" />
              <Input 
                type="number"
                value={dept.fillPattern}
                onChange={(e) => handleChange('fillPattern', parseInt(e.target.value) || 0)}
                className="h-8 text-sm w-14"
              />
            </div>
          </div>
        </div>
      </fieldset>
      
      {/* Texture */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Texture</legend>
        <div className="space-y-2.5">
          <div>
            <label className="text-xs text-muted-foreground">Filename:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input 
                value={dept.textureFilename}
                onChange={(e) => handleChange('textureFilename', e.target.value)}
                className="h-8 text-sm flex-1"
              />
              <button className="h-8 px-2 border border-border rounded-md hover:bg-muted transition-colors flex-shrink-0">
                <FolderOpen className="size-4 text-muted-foreground" />
              </button>
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={dept.textureTile}
              onChange={(e) => handleChange('textureTile', e.target.checked)}
              className="rounded border-border"
            />
            <span className="text-xs text-foreground">Tile</span>
          </label>
          <div>
            <div className="text-xs text-muted-foreground text-center mb-1">Preview</div>
            <div className="w-full h-24 border border-border rounded bg-muted/20 flex items-center justify-center">
              <span className="text-xs text-muted-foreground">No texture</span>
            </div>
          </div>
        </div>
      </fieldset>
      
      {/* Dates */}
      <div className="mx-3 mb-3 space-y-2.5">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Date pending:</label>
          <div className="flex items-center gap-2 mt-0.5">
            <input 
              type="checkbox" 
              checked={!!dept.datePending}
              onChange={(e) => handleChange('datePending', e.target.checked ? new Date().toISOString().split('T')[0] : null)}
              className="rounded border-border"
            />
            <Input 
              type="date"
              value={dept.datePending || ''}
              onChange={(e) => handleChange('datePending', e.target.value || null)}
              className="h-8 text-sm flex-1"
              disabled={!dept.datePending}
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Date live:</label>
          <div className="flex items-center gap-2 mt-0.5">
            <input 
              type="checkbox" 
              checked={!!dept.dateLive}
              onChange={(e) => handleChange('dateLive', e.target.checked ? new Date().toISOString().split('T')[0] : null)}
              className="rounded border-border"
            />
            <Input 
              type="date"
              value={dept.dateLive || ''}
              onChange={(e) => handleChange('dateLive', e.target.value || null)}
              className="h-8 text-sm flex-1"
              disabled={!dept.dateLive}
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Date finished:</label>
          <div className="flex items-center gap-2 mt-0.5">
            <input 
              type="checkbox" 
              checked={!!dept.dateFinished}
              onChange={(e) => handleChange('dateFinished', e.target.checked ? new Date().toISOString().split('T')[0] : null)}
              className="rounded border-border"
            />
            <Input 
              type="date"
              value={dept.dateFinished || ''}
              onChange={(e) => handleChange('dateFinished', e.target.value || null)}
              className="h-8 text-sm flex-1"
              disabled={!dept.dateFinished}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// ============ Section Properties ============
interface SectionData {
  id: string
  fixtureId: string
  label: string
  offsetX: number
  width: number
  shelfCount: number
  // Parent fixture info
  fixtureName: string
  fixtureType: string
  fixtureX: number
  fixtureY: number
  fixtureWidth: number
  fixtureDepth: number
  fixtureAngle: number
}

function EmptySectionState() {
  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
      <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
        <MousePointerClick className="size-6 text-muted-foreground/60" />
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">
        Please select any of the sections to view its properties
      </p>
    </div>
  )
}

function SectionContent({ data }: { data: SectionData }) {
  const sectionAssignments = useUIStore((s) => s.sectionAssignments)
  const departments = useUIStore((s) => s.departments)
  const assignment = sectionAssignments.find(a => a.sectionId === data.id)
  const assignedPlanogram = assignment ? demoPlanograms.find(p => p.id === assignment.planogramId) : null

  const [form, setForm] = useState({
    name: '',
    gln: '',
    width: String(data.width),
    height: '0',
    depth: '0',
    angle: '0',
    xPos: '0',
    yPos: '0',
    zPos: '0',
    canSeparate: true,
    // Door
    frameHeight: '0',
    frameWidth: '0',
    frameFillPattern: '0',
    frameColor: '#000000',
    showDoorHandle: false,
    doorHandleSide: 'Left',
  })

  const handleChange = (field: string, value: string | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="overflow-y-auto overscroll-y-contain">
      {/* Planogram reference */}
      <fieldset className="mx-3 mt-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Planogram</legend>
        <div className="space-y-2">
          <div>
            <label className="text-xs text-muted-foreground">ID:</label>
            <div className="text-sm font-medium text-foreground mt-0.5">{assignedPlanogram?.id ?? 'None'}</div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Name:</label>
            <div className="text-sm font-medium text-foreground mt-0.5">{assignedPlanogram?.name ?? ''}</div>
          </div>
          {assignedPlanogram && (
            <button className="h-7 px-3 text-xs font-medium border border-primary text-primary rounded-md hover:bg-primary/5 transition-colors">
              Details...
            </button>
          )}
        </div>
      </fieldset>

      {/* Identification */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Identification</legend>
        <div className="space-y-2">
          <div>
            <label className="text-xs text-muted-foreground">GLN:</label>
            <Input value={form.gln} onChange={(e) => handleChange('gln', e.target.value)} className="h-7 text-xs mt-0.5" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Part ID:</label>
            <Input value={data.id} readOnly className="h-7 text-xs mt-0.5 bg-muted/30" />
          </div>
        </div>
      </fieldset>

      {/* Location */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Location</legend>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          <div>
            <label className="text-xs text-muted-foreground">X:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={String(data.fixtureX + data.offsetX)} readOnly className="h-7 text-xs bg-muted/30" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Y:</label>
            <div className="flex items-center gap-1 mt-0.5">
              <Input type="number" value={String(data.fixtureY)} readOnly className="h-7 text-xs bg-muted/30" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
          </div>
          <div className="col-span-2">
            <label className="text-xs text-muted-foreground">Angle:</label>
            <Input type="number" value={form.angle} onChange={(e) => handleChange('angle', e.target.value)} className="h-7 text-xs mt-0.5 w-1/2" />
          </div>
        </div>
      </fieldset>

      {/* Department (assign section to a department per documentation) */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Department</legend>
        <select 
          defaultValue=""
          className="w-full h-7 text-xs rounded-md border border-input bg-background px-2"
        >
          <option value="">None</option>
          {departments.map(d => (
            <option key={d.id} value={d.id}>{d.name || d.id}</option>
          ))}
          {/* Fallback zone-based departments from floorplan data */}
          {demoFloorplan.zones
            .filter(z => z.department && !departments.some(d => d.name === z.department))
            .reduce((unique, z) => {
              if (!unique.find(u => u.department === z.department)) unique.push(z)
              return unique
            }, [] as typeof demoFloorplan.zones)
            .map(z => (
              <option key={z.id} value={`zone-${z.id}`}>{z.department}</option>
            ))}
        </select>
        <p className="mt-1.5 text-[10px] text-muted-foreground leading-relaxed">
          The department name is copied to the Planogram-level Department field for planograms, or the Section-level Department Current field for sections.
        </p>
      </fieldset>

      {/* Size */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Size</legend>
        <div className="space-y-2">
          {/* Column headers */}
          <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-x-2 items-end">
            <div className="w-12" />
            <div className="text-[10px] text-muted-foreground text-center font-medium">Planogram</div>
            <div className="text-[10px] text-muted-foreground text-center font-medium">Override</div>
            <div className="w-20" />
          </div>
          {/* Width */}
          <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-x-2 items-center">
            <label className="text-xs text-muted-foreground w-12">Width:</label>
            <div className="flex items-center gap-1">
              <Input type="number" value={String(data.width)} readOnly className="h-7 text-xs bg-muted/30" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
            <div className="flex items-center gap-1">
              <Input type="number" defaultValue="0" className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
            <label className="flex items-center gap-1.5 w-20">
              <input type="checkbox" defaultChecked={false} className="size-3.5 rounded border-input" />
              <span className="text-[10px] text-muted-foreground">Fill available</span>
            </label>
          </div>
          {/* Depth */}
          <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-x-2 items-center">
            <label className="text-xs text-muted-foreground w-12">Depth:</label>
            <div className="flex items-center gap-1">
              <Input type="number" value={String(data.fixtureDepth)} readOnly className="h-7 text-xs bg-muted/30" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
            <div className="flex items-center gap-1">
              <Input type="number" defaultValue="0" className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
            <label className="flex items-center gap-1.5 w-20">
              <input type="checkbox" defaultChecked={false} className="size-3.5 rounded border-input" />
              <span className="text-[10px] text-muted-foreground">Fill available</span>
            </label>
          </div>
          {/* Height */}
          <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-x-2 items-center">
            <label className="text-xs text-muted-foreground w-12">Height:</label>
            <div className="flex items-center gap-1">
              <Input type="number" value="6" readOnly className="h-7 text-xs bg-muted/30" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
            <div className="flex items-center gap-1">
              <Input type="number" defaultValue="0" className="h-7 text-xs" />
              <span className="text-[10px] text-muted-foreground">ft</span>
            </div>
            <div className="w-20" />
          </div>
        </div>
      </fieldset>

      {/* Current Segment */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Current Segment</legend>
        <div className="space-y-2">
          {/* Segment navigation */}
          <div className="flex items-center justify-between">
            <button className="text-[10px] text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
              <ArrowLeft className="size-3" />
              Previous Segment
            </button>
            <span className="text-xs font-semibold text-foreground">1</span>
            <button className="text-[10px] text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
              Next Segment
              <ArrowRight className="size-3" />
            </button>
          </div>

          {/* Segment visual preview */}
          <div className="w-full h-16 border border-border rounded-md bg-muted/20 flex items-center justify-center relative overflow-hidden">
            <div className="w-12 h-12 bg-yellow-200 border border-yellow-400 rounded-sm" />
          </div>

          {/* Segment actions */}
          <div className="flex items-center gap-1.5">
            <button className="flex-1 h-6 text-[10px] border border-border rounded hover:bg-muted/50 transition-colors">Split...</button>
            <button className="flex-1 h-6 text-[10px] border border-border rounded hover:bg-muted/50 transition-colors">Insert Before</button>
            <button className="flex-1 h-6 text-[10px] border border-border rounded hover:bg-muted/50 transition-colors">Insert After</button>
            <button className="flex-1 h-6 text-[10px] border border-border rounded text-destructive hover:bg-destructive/10 transition-colors">Delete</button>
          </div>

          {/* Segment fields */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div className="col-span-2">
              <label className="text-xs text-muted-foreground">Name:</label>
              <div className="flex items-center gap-2 mt-0.5">
                <Input value={form.name} onChange={(e) => handleChange('name', e.target.value)} className="h-7 text-xs flex-1" />
                <label className="flex items-center gap-1.5 flex-shrink-0">
                  <input type="checkbox" checked={form.canSeparate} onChange={(e) => handleChange('canSeparate', e.target.checked)} className="size-3.5 rounded border-input" />
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">Can separate from previous</span>
                </label>
              </div>
            </div>
            <div className="col-span-2">
              <label className="text-xs text-muted-foreground">GLN:</label>
              <Input value={form.gln} onChange={(e) => handleChange('gln', e.target.value)} className="h-7 text-xs mt-0.5" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Width:</label>
              <div className="flex items-center gap-1 mt-0.5">
                <Input type="number" value={String(data.width)} className="h-7 text-xs" readOnly />
                <span className="text-[10px] text-muted-foreground">ft</span>
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Height:</label>
              <div className="flex items-center gap-1 mt-0.5">
                <Input type="number" value={form.height} onChange={(e) => handleChange('height', e.target.value)} className="h-7 text-xs" />
                <span className="text-[10px] text-muted-foreground">ft</span>
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Depth:</label>
              <div className="flex items-center gap-1 mt-0.5">
                <Input type="number" value={form.depth} onChange={(e) => handleChange('depth', e.target.value)} className="h-7 text-xs" />
                <span className="text-[10px] text-muted-foreground">ft</span>
              </div>
            </div>
            <div className="text-[10px] text-muted-foreground self-end pb-1">(0=Default)</div>
          </div>
        </div>
      </fieldset>

      {/* 3D Placement */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">3D placement</legend>
        <div className="space-y-2">
          <div>
            <label className="text-xs text-muted-foreground">Angle:</label>
            <Input type="number" value={form.angle} onChange={(e) => handleChange('angle', e.target.value)} className="h-7 text-xs mt-0.5 w-1/2" />
          </div>
          <div className="grid grid-cols-3 gap-x-3">
            <div>
              <label className="text-xs text-muted-foreground">X:</label>
              <div className="flex items-center gap-1 mt-0.5">
                <Input type="number" value={form.xPos} onChange={(e) => handleChange('xPos', e.target.value)} className="h-7 text-xs" />
                <span className="text-[10px] text-muted-foreground">ft</span>
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Y:</label>
              <div className="flex items-center gap-1 mt-0.5">
                <Input type="number" value={form.yPos} onChange={(e) => handleChange('yPos', e.target.value)} className="h-7 text-xs" />
                <span className="text-[10px] text-muted-foreground">ft</span>
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Z:</label>
              <div className="flex items-center gap-1 mt-0.5">
                <Input type="number" value={form.zPos} onChange={(e) => handleChange('zPos', e.target.value)} className="h-7 text-xs" />
                <span className="text-[10px] text-muted-foreground">ft</span>
              </div>
            </div>
          </div>
          <button className="w-full h-7 text-xs border border-border rounded-md hover:bg-muted/50 transition-colors">
            Start Where Previous Segment Ends
          </button>
        </div>
      </fieldset>

      {/* Door */}
      <fieldset className="mx-3 mb-2 border border-border rounded-md p-3">
        <legend className="text-xs font-medium text-muted-foreground px-1">Door</legend>
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div>
              <label className="text-xs text-muted-foreground">Frame height:</label>
              <div className="flex items-center gap-1 mt-0.5">
                <Input type="number" value={form.frameHeight} onChange={(e) => handleChange('frameHeight', e.target.value)} className="h-7 text-xs" />
                <span className="text-[10px] text-muted-foreground">in</span>
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Frame width:</label>
              <div className="flex items-center gap-1 mt-0.5">
                <Input type="number" value={form.frameWidth} onChange={(e) => handleChange('frameWidth', e.target.value)} className="h-7 text-xs" />
                <span className="text-[10px] text-muted-foreground">in</span>
              </div>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Fill pattern:</label>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="flex-1 h-7 rounded-md border border-input bg-foreground" />
              <Input type="number" value={form.frameFillPattern} onChange={(e) => handleChange('frameFillPattern', e.target.value)} className="h-7 text-xs w-14" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="h-7 px-3 text-xs font-medium border border-border rounded-md hover:bg-muted/50 transition-colors">
              Frame Color...
            </button>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.showDoorHandle} onChange={(e) => handleChange('showDoorHandle', e.target.checked)} className="size-3.5 rounded border-input" />
            <span className="text-xs text-foreground">Show door handle</span>
          </label>
          <div>
            <select value={form.doorHandleSide} onChange={(e) => handleChange('doorHandleSide', e.target.value)} className="w-full h-7 text-xs rounded-md border border-input bg-background px-2">
              <option value="Left">Left</option>
              <option value="Right">Right</option>
            </select>
          </div>
        </div>
      </fieldset>

      {/* Assigned Planogram Properties (shown when a planogram is assigned) */}
      {assignedPlanogram && (
        <>
          <div className="mx-3 mb-1 mt-3">
            <div className="text-xs font-semibold text-foreground uppercase tracking-wider">Planogram Properties</div>
          </div>

          {/* Planogram Identification */}
          <fieldset className="mx-3 mb-2 border border-primary/30 rounded-md p-3 bg-primary/5">
            <legend className="text-xs font-medium text-primary px-1">Identification</legend>
            <div className="space-y-2">
              <div>
                <label className="text-xs text-muted-foreground">ID:</label>
                <Input value={assignedPlanogram.id} readOnly className="h-7 text-xs mt-0.5 bg-muted/30" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Name:</label>
                <Input value={assignedPlanogram.name} readOnly className="h-7 text-xs mt-0.5 bg-muted/30" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Abbrev. Name:</label>
                <Input value="" readOnly className="h-7 text-xs mt-0.5 bg-muted/30" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">GLN:</label>
                <Input value="" readOnly className="h-7 text-xs mt-0.5 bg-muted/30" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Part ID:</label>
                <Input value="" readOnly className="h-7 text-xs mt-0.5 bg-muted/30" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Department:</label>
                <select disabled className="w-full h-7 text-xs mt-0.5 rounded-md border border-input bg-muted/30 px-2">
                  <option>{assignedPlanogram.category}</option>
                  {departments.filter(d => d.name !== assignedPlanogram.category).map(d => (
                    <option key={d.id} value={d.id}>{d.name || d.id}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Category:</label>
                <select disabled className="w-full h-7 text-xs mt-0.5 rounded-md border border-input bg-muted/30 px-2">
                  <option>{assignedPlanogram.category}</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Sub-category:</label>
                <select disabled className="w-full h-7 text-xs mt-0.5 rounded-md border border-input bg-muted/30 px-2">
                  <option value="">-</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">PG Type:</label>
                <select disabled className="w-full h-7 text-xs mt-0.5 rounded-md border border-input bg-muted/30 px-2">
                  <option>{'<Not Applicable>'}</option>
                </select>
              </div>
            </div>
          </fieldset>

          {/* Planogram Size */}
          <fieldset className="mx-3 mb-2 border border-primary/30 rounded-md p-3 bg-primary/5">
            <legend className="text-xs font-medium text-primary px-1">Size</legend>
            <div className="grid grid-cols-3 gap-x-3">
              <div>
                <label className="text-xs text-muted-foreground">Width:</label>
                <div className="flex items-center gap-1 mt-0.5">
                  <Input type="number" value={String(assignedPlanogram.dimensions.width)} readOnly className="h-7 text-xs bg-muted/30" />
                  <span className="text-[10px] text-muted-foreground">ft</span>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Height:</label>
                <div className="flex items-center gap-1 mt-0.5">
                  <Input type="number" value={String(assignedPlanogram.dimensions.height)} readOnly className="h-7 text-xs bg-muted/30" />
                  <span className="text-[10px] text-muted-foreground">ft</span>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Depth:</label>
                <div className="flex items-center gap-1 mt-0.5">
                  <Input type="number" value={String(assignedPlanogram.dimensions.depth)} readOnly className="h-7 text-xs bg-muted/30" />
                  <span className="text-[10px] text-muted-foreground">ft</span>
                </div>
              </div>
            </div>
          </fieldset>

          {/* Planogram Options */}
          <fieldset className="mx-3 mb-2 border border-primary/30 rounded-md p-3 bg-primary/5">
            <legend className="text-xs font-medium text-primary px-1">Options</legend>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground">Color:</label>
                  <div className="flex items-center gap-2 mt-0.5">
                    <button className="h-7 px-3 text-xs font-medium border border-border rounded-md hover:bg-muted/50 transition-colors">
                      Color...
                    </button>
                    <div className="flex-1">
                      <label className="text-xs text-muted-foreground">Fill pattern:</label>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="flex-1 h-7 rounded-md border border-input bg-foreground" />
                        <Input type="number" value="0" readOnly className="h-7 text-xs w-14 bg-muted/30" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground text-center block">Overall transparency:</label>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-muted-foreground">Less</span>
                  <input type="range" min="0" max="100" defaultValue="0" className="flex-1 h-1.5 accent-primary" />
                  <span className="text-[10px] text-muted-foreground">More</span>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Texture override:</label>
                <div className="flex items-center gap-1 mt-0.5">
                  <Input value="" readOnly className="h-7 text-xs flex-1 bg-muted/30" />
                  <button className="h-7 px-2 border border-border rounded-md hover:bg-muted transition-colors flex-shrink-0">
                    <FolderOpen className="size-4 text-muted-foreground" />
                  </button>
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked={false} className="size-3.5 rounded border-input" />
                <span className="text-xs text-foreground">Show on all faces</span>
              </label>
              <div>
                <label className="text-xs text-muted-foreground">Model filename:</label>
                <div className="flex items-center gap-1 mt-0.5">
                  <Input value="" readOnly className="h-7 text-xs flex-1 bg-muted/30" />
                  <button className="h-7 px-2 border border-border rounded-md hover:bg-muted transition-colors flex-shrink-0">
                    <FolderOpen className="size-4 text-muted-foreground" />
                  </button>
                </div>
              </div>
            </div>
          </fieldset>

          {/* Planogram Dates */}
          <fieldset className="mx-3 mb-3 border border-primary/30 rounded-md p-3 bg-primary/5">
            <legend className="text-xs font-medium text-primary px-1">Dates</legend>
            <div className="space-y-2">
              <div>
                <label className="text-xs text-muted-foreground">Date pending:</label>
                <div className="flex items-center gap-2 mt-0.5">
                  <input type="checkbox" defaultChecked={false} className="rounded border-border" />
                  <Input type="date" className="h-7 text-xs flex-1" disabled />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Date live:</label>
                <div className="flex items-center gap-2 mt-0.5">
                  <input type="checkbox" defaultChecked={false} className="rounded border-border" />
                  <Input type="date" className="h-7 text-xs flex-1" disabled />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Date finished:</label>
                <div className="flex items-center gap-2 mt-0.5">
                  <input type="checkbox" defaultChecked={false} className="rounded border-border" />
                  <Input type="date" className="h-7 text-xs flex-1" disabled />
                </div>
              </div>
            </div>
          </fieldset>
        </>
      )}
    </div>
  )
}

function HighlightsContent() {
  const highlightPreset = useUIStore((s) => s.highlightPreset)
  const setHighlightPreset = useUIStore((s) => s.setHighlightPreset)
  const toggleVisibility = useUIStore((s) => s.toggleVisibility)
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  
  const currentPreset = highlightPresets[highlightPreset]
  const currentPresetIndex = highlightPresetOptions.findIndex(p => p.value === highlightPreset)
  
  const handlePrevious = () => {
    const prevIndex = currentPresetIndex > 0 ? currentPresetIndex - 1 : highlightPresetOptions.length - 1
    setHighlightPreset(highlightPresetOptions[prevIndex].value)
  }
  
  const handleNext = () => {
    const nextIndex = currentPresetIndex < highlightPresetOptions.length - 1 ? currentPresetIndex + 1 : 0
    setHighlightPreset(highlightPresetOptions[nextIndex].value)
  }
  
  const handleClear = () => {
    toggleVisibility('highlights')
  }
  
  return (
    <div className="flex flex-col h-full">
      {/* Dropdown and Clear */}
      <div className="px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <button
              className="w-full flex items-center gap-2 px-3 py-2 border border-border rounded-md bg-card hover:bg-muted/50 transition-colors"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <LayoutGrid className="size-4 text-muted-foreground" />
              <span className="flex-1 text-left text-sm">{currentPreset.label}</span>
              <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", isDropdownOpen && "rotate-180")} />
            </button>
            
{isDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-md shadow-lg z-10">
                    {highlightPresetOptions.map((option) => (
                  <button
                    key={option.value}
                    className={cn(
                      "w-full px-3 py-2 text-left text-sm hover:bg-muted/50 transition-colors first:rounded-t-md last:rounded-b-md",
                      option.value === highlightPreset && "bg-muted"
                    )}
                    onClick={() => {
                      setHighlightPreset(option.value)
                      setIsDropdownOpen(false)
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <button
            className="px-4 py-2 bg-foreground text-background rounded-md text-sm font-medium hover:bg-foreground/90 transition-colors"
            onClick={handleClear}
          >
            Clear
          </button>
        </div>
        
        <div className="flex items-center justify-between mt-3">
          <button
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            onClick={handlePrevious}
          >
            <ArrowLeft className="size-4" />
            <span>Previous</span>
          </button>
          <button
            className="flex items-center gap-1 text-sm text-foreground hover:text-foreground/80 transition-colors font-medium"
            onClick={handleNext}
          >
            <span>Next</span>
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
      
      {/* Legend items */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {/* Highlight preset colors */}
        <div className="space-y-2">
          {currentPreset.items.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <div 
                className="w-5 h-5 rounded border border-border flex-shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm text-foreground">{item.name}</span>
            </div>
          ))}
        </div>
        
        {/* Fixture Types Legend */}
        <div className="border-t border-border mt-4 pt-3">
          <div className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wider">Fixture Types</div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            {Object.entries(fixtureColors).map(([type, colors]) => (
              <div key={type} className="flex items-center gap-2">
                <span 
                  className="w-3.5 h-3.5 rounded-sm flex-shrink-0"
                  style={{ backgroundColor: colors.fill, border: `1px solid ${colors.stroke}` }}
                />
                <span className="text-xs text-muted-foreground capitalize">{type.replace('-', ' ')}</span>
              </div>
            ))}
          </div>
        </div>
        
        {/* Direction Arrows Legend */}
        <div className="border-t border-border mt-4 pt-3">
          <div className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wider">Direction Arrows</div>
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <svg width="16" height="12" viewBox="0 0 16 12" className="flex-shrink-0">
                <polygon points="8,12 0,0 8,0" fill="#15803d" />
                <polygon points="8,12 16,0 8,0" fill="#4ade80" />
              </svg>
              <span className="text-xs text-muted-foreground">Green - Combining with adjacent</span>
            </div>
            <div className="flex items-center gap-2.5">
              <svg width="16" height="12" viewBox="0 0 16 12" className="flex-shrink-0">
                <polygon points="8,12 0,0 8,0" fill="#b91c1c" />
                <polygon points="8,12 16,0 8,0" fill="#ef4444" />
              </svg>
              <span className="text-xs text-muted-foreground">Red - Cannot combine</span>
            </div>
            <div className="flex items-center gap-2.5">
              <svg width="16" height="12" viewBox="0 0 16 12" className="flex-shrink-0">
                <polygon points="8,12 0,0 8,0" fill="#a16207" />
                <polygon points="8,12 16,0 8,0" fill="#facc15" />
              </svg>
              <span className="text-xs text-muted-foreground">Yellow - Can combine, not aligned</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============ Comments Content ============
function formatTimeAgo(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  return `${diffDays}d ago`
}

function CommentThread({ comment }: { comment: Comment }) {
  const [isReplying, setIsReplying] = useState(false)
  const [replyText, setReplyText] = useState('')
  const resolveComment = useUIStore((s) => s.resolveComment)
  const addReply = useUIStore((s) => s.addReply)
  
  const handleReply = () => {
    if (!replyText.trim()) return
    addReply(comment.id, {
      id: `reply-${Date.now()}`,
      authorId: 'current-user',
      authorName: 'You',
      authorColor: '#3b82f6',
      content: replyText,
      timestamp: new Date(),
    })
    setReplyText('')
    setIsReplying(false)
  }
  
  return (
    <div className={cn(
      "border border-border rounded-lg p-3 transition-opacity",
      comment.resolved && "opacity-60"
    )}>
      {/* Main comment */}
      <div className="flex gap-2">
        <Avatar className="size-7 flex-shrink-0">
          <AvatarFallback 
            className="text-xs font-medium text-white"
            style={{ backgroundColor: comment.authorColor }}
          >
            {comment.authorName.charAt(0)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm text-foreground">{comment.authorName}</span>
            <span className="text-xs text-muted-foreground">{formatTimeAgo(comment.timestamp)}</span>
            {comment.resolved && (
              <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">Resolved</span>
            )}
          </div>
          <p className="text-sm text-foreground/90 mt-1">{comment.content}</p>
        </div>
      </div>
      
      {/* Replies */}
      {comment.replies.length > 0 && (
        <div className="ml-9 mt-3 space-y-3 border-l-2 border-border pl-3">
          {comment.replies.map((reply) => (
            <div key={reply.id} className="flex gap-2">
              <Avatar className="size-6 flex-shrink-0">
                <AvatarFallback 
                  className="text-[10px] font-medium text-white"
                  style={{ backgroundColor: reply.authorColor }}
                >
                  {reply.authorName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-xs text-foreground">{reply.authorName}</span>
                  <span className="text-xs text-muted-foreground">{formatTimeAgo(reply.timestamp)}</span>
                </div>
                <p className="text-sm text-foreground/90">{reply.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Actions */}
      <div className="flex items-center gap-2 mt-3 ml-9">
        <button
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          onClick={() => setIsReplying(!isReplying)}
        >
          <Reply className="size-3" />
          Reply
        </button>
        <button
          className={cn(
            "flex items-center gap-1 text-xs transition-colors",
            comment.resolved 
              ? "text-green-600 hover:text-green-700" 
              : "text-muted-foreground hover:text-foreground"
          )}
          onClick={() => resolveComment(comment.id)}
        >
          <Check className="size-3" />
          {comment.resolved ? 'Resolved' : 'Resolve'}
        </button>
      </div>
      
      {/* Reply input */}
      {isReplying && (
        <div className="mt-3 ml-9 flex gap-2">
          <input
            type="text"
            placeholder="Write a reply..."
            className="flex-1 text-sm px-3 py-1.5 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleReply()}
          />
          <button
            className="p-1.5 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            onClick={handleReply}
          >
            <Send className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}

function CommentsContent() {
  const comments = useUIStore((s) => s.comments)
  const isCommentModeActive = useUIStore((s) => s.isCommentModeActive)
  const toggleCommentMode = useUIStore((s) => s.toggleCommentMode)
  
  const unresolvedComments = comments.filter(c => !c.resolved)
  const resolvedComments = comments.filter(c => c.resolved)
  
  return (
    <div className="flex flex-col h-full">
      {/* Comment mode status */}
      <div className="px-4 py-3 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="size-4 text-muted-foreground" />
            <span className="text-sm font-medium">
              {comments.length} comment{comments.length !== 1 ? 's' : ''}
            </span>
          </div>
          <button
            className={cn(
              "px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
              isCommentModeActive 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
            onClick={toggleCommentMode}
          >
            {isCommentModeActive ? 'Adding comments...' : 'Add comment'}
          </button>
        </div>
        {isCommentModeActive && (
          <p className="text-xs text-muted-foreground mt-2">
            Click anywhere on the floorplan to add a comment
          </p>
        )}
      </div>
      
      {/* Comments list */}
      <div className="flex-1 overflow-y-auto">
        {comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
              <MessageCircle className="size-6 text-muted-foreground/60" />
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              No comments yet. Click the comment button to start a discussion.
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {/* Open comments */}
            {unresolvedComments.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Open ({unresolvedComments.length})
                </h4>
                {unresolvedComments.map((comment) => (
                  <CommentThread key={comment.id} comment={comment} />
                ))}
              </div>
            )}
            
            {/* Resolved comments */}
            {resolvedComments.length > 0 && (
              <div className="space-y-3 mt-4">
                <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Resolved ({resolvedComments.length})
                </h4>
                {resolvedComments.map((comment) => (
                  <CommentThread key={comment.id} comment={comment} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ============ Panel Tab ============
function PanelTab({ 
  type,
  isActive, 
  onSelect, 
  onUnpin,
  onClose 
}: { 
  type: RightPanelType
  isActive: boolean
  onSelect: () => void
  onUnpin: () => void
  onClose: () => void
}) {
  const [isHovered, setIsHovered] = useState(false)
  const label = tabLabels[type]
  
  return (
    <div 
      className={cn(
        "relative flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors",
        isActive 
          ? 'bg-card border-b-2 border-primary text-foreground font-semibold' 
          : 'bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted/50'
      )}
      onClick={onSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <span className="text-sm">{label}</span>
      
      {(isActive || isHovered) && (
        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                className={cn("p-1 rounded transition-colors", isActive ? 'hover:bg-muted' : 'hover:bg-muted/80')}
                onClick={(e) => {
                  e.stopPropagation()
                  onUnpin()
                }}
              >
                <PinOff className="size-3" />
              </button>
            </TooltipTrigger>
            <TooltipContent>Unpin</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                className={cn("p-1 rounded transition-colors", isActive ? 'hover:bg-muted' : 'hover:bg-muted/80')}
                onClick={(e) => {
                  e.stopPropagation()
                  onClose()
                }}
              >
                <X className="size-3" />
              </button>
            </TooltipTrigger>
            <TooltipContent>Close</TooltipContent>
          </Tooltip>
        </div>
      )}
    </div>
  )
}

// ============ Single Panel Header ============
function SinglePanelHeader({ 
  type, 
  onUnpin,
  onClose 
}: { 
  type: RightPanelType
  onUnpin: () => void
  onClose: () => void
}) {
  const label = tabLabels[type]
  
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
      <span className="font-semibold text-foreground">{label}</span>
      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <button 
              className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              onClick={onUnpin}
            >
              <PinOff className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent>Unpin</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <button 
              className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              onClick={onClose}
            >
              <X className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent>Close Panel</TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}

// ============ Planograms Content ============
const statusConfig: Record<Planogram['status'], { icon: React.ComponentType<{className?: string}>, color: string, bg: string }> = {
  'Live': { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  'Approved': { icon: Check, color: 'text-blue-600', bg: 'bg-blue-50' },
  'Pending Review': { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
  'Draft': { icon: FileEdit, color: 'text-slate-500', bg: 'bg-slate-50' },
  'Archived': { icon: Archive, color: 'text-gray-400', bg: 'bg-gray-50' },
}

function PlanogramsContent() {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<Planogram['status'] | 'All'>('All')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const startDrag = useUIStore((s) => s.startDrag)
  const endDrag = useUIStore((s) => s.endDrag)
  const ghostRef = React.useRef<HTMLDivElement | null>(null)

  const filtered = demoPlanograms.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = filterStatus === 'All' || p.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const selected = selectedId ? demoPlanograms.find(p => p.id === selectedId) : null

  if (selected) {
    const sc = statusConfig[selected.status]
    const StatusIcon = sc.icon
    return (
      <div className="flex flex-col h-full">
        {/* Detail header */}
        <div className="px-4 py-3 border-b border-border">
          <button onClick={() => setSelectedId(null)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-2">
            <ArrowLeft className="size-3.5" />
            Back to list
          </button>
          <h3 className="text-sm font-semibold text-foreground leading-tight">{selected.name}</h3>
          <div className="flex items-center gap-2 mt-1.5">
            <span className={cn('inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full', sc.bg, sc.color)}>
              <StatusIcon className="size-3" />
              {selected.status}
            </span>
            <span className="text-[10px] text-muted-foreground">v{selected.version}</span>
            <span className="text-[10px] text-muted-foreground">{selected.category}</span>
          </div>
        </div>

        {/* Detail content */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
          {/* Dimensions */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Ruler className="size-3.5 text-muted-foreground" />
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider">Dimensions</span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Width</span><span className="text-foreground font-medium">{selected.dimensions.width}&quot;</span></div>
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Height</span><span className="text-foreground font-medium">{selected.dimensions.height}&quot;</span></div>
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Depth</span><span className="text-foreground font-medium">{selected.dimensions.depth}&quot;</span></div>
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Shelves</span><span className="text-foreground font-medium">{selected.dimensions.shelfCount}</span></div>
            </div>
          </div>

          {/* Fixture Compatibility */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Layers className="size-3.5 text-muted-foreground" />
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider">Fixture Compatibility</span>
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap gap-1">
                {selected.fixtureCompatibility.fixtureTypes.map(ft => (
                  <span key={ft} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-muted text-foreground">{ft}</span>
                ))}
              </div>
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Min Width</span><span className="text-foreground font-medium">{selected.fixtureCompatibility.minWidth}&quot;</span></div>
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Max Width</span><span className="text-foreground font-medium">{selected.fixtureCompatibility.maxWidth}&quot;</span></div>
            </div>
          </div>

          {/* Performance */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <LayoutGrid className="size-3.5 text-muted-foreground" />
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider">Performance</span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Revenue</span><span className="text-foreground font-medium">${(selected.performanceMetrics.revenue as number)?.toLocaleString()}</span></div>
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Margin</span><span className="text-foreground font-medium">{((selected.performanceMetrics.margin as number) * 100).toFixed(0)}%</span></div>
            </div>
          </div>

          {/* Store Compatibility */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Store className="size-3.5 text-muted-foreground" />
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider">Store Compatibility</span>
            </div>
            <div className="flex justify-between text-xs"><span className="text-muted-foreground">Active Stores</span><span className="text-foreground font-medium">{(selected.storeCompatibility.storeCount as number)?.toLocaleString()}</span></div>
          </div>

          {/* Governance */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <FolderOpen className="size-3.5 text-muted-foreground" />
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider">Governance</span>
            </div>
            <div className="flex justify-between text-xs"><span className="text-muted-foreground">Owner</span><span className="text-foreground font-medium">{selected.governance.owner as string}</span></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Search & Filter header */}
      <div className="px-4 py-3 border-b border-border space-y-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search planograms..."
            className="pl-8 h-8 text-xs"
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          {(['All', 'Live', 'Approved', 'Pending Review', 'Draft', 'Archived'] as const).map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={cn(
                'text-[10px] font-medium px-2 py-1 rounded-md transition-colors',
                filterStatus === s
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Planogram list */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
              <LayoutGrid className="size-6 text-muted-foreground/60" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">No planograms found</p>
            <p className="text-xs text-muted-foreground/80 mt-1">Try adjusting your search or filter</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map(p => {
              const sc = statusConfig[p.status]
              const StatusIcon = sc.icon
              const canDrag = p.status !== 'Archived'
              return (
                <div
                  key={p.id}
                  draggable={canDrag}
                  onDragStart={(e) => {
                    if (!canDrag) { e.preventDefault(); return }
                    startDrag(p)
                    // Create custom ghost preview
                    const ghost = document.createElement('div')
                    ghost.style.cssText = 'position:fixed;left:-9999px;top:-9999px;padding:8px 12px;background:#1e293b;color:#fff;border-radius:8px;font-size:11px;font-family:Inter,system-ui,sans-serif;white-space:nowrap;display:flex;flex-direction:column;gap:2px;z-index:9999;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,0.25);'
                    ghost.innerHTML = `<span style="font-weight:600;">${p.name}</span><span style="opacity:0.7;font-size:10px;">Width: ${p.dimensions.width}" | ${p.fixtureCompatibility.fixtureTypes.join(', ')}</span>`
                    document.body.appendChild(ghost)
                    ghostRef.current = ghost
                    e.dataTransfer.setDragImage(ghost, 0, 0)
                    e.dataTransfer.setData('application/planogram-id', p.id)
                    e.dataTransfer.effectAllowed = 'move'
                  }}
                  onDragEnd={() => {
                    endDrag()
                    if (ghostRef.current) {
                      document.body.removeChild(ghostRef.current)
                      ghostRef.current = null
                    }
                  }}
                  onClick={() => setSelectedId(p.id)}
                  className={cn(
                    'w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors flex items-start gap-2',
                    canDrag ? 'cursor-grab active:cursor-grabbing' : 'opacity-60'
                  )}
                >
                  {canDrag && (
                    <GripVertical className="size-4 text-muted-foreground/40 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">{p.name}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{p.category} &middot; v{p.version}</p>
                      </div>
                      <span className={cn('inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full flex-shrink-0', sc.bg, sc.color)}>
                        <StatusIcon className="size-3" />
                        {p.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground">
                      <span>{p.dimensions.width}&quot;W x {p.dimensions.height}&quot;H</span>
                      <span>{p.dimensions.shelfCount} shelves</span>
                      <span>{(p.storeCompatibility.storeCount as number)} stores</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Footer count */}
      <div className="px-4 py-2 border-t border-border">
        <p className="text-[10px] text-muted-foreground">{filtered.length} of {demoPlanograms.length} planograms</p>
      </div>
    </div>
  )
}

// ============ Main Unified Panel ============
export function UnifiedRightPanel() {
  const isOpen = useUIStore((s) => s.isRightPanelOpen)
  const pinnedPanels = useUIStore((s) => s.pinnedPanels)
  const activeTab = useUIStore((s) => s.activeRightPanelTab)
  const setActiveTab = useUIStore((s) => s.setActiveRightPanelTab)
  const closeRightPanelTab = useUIStore((s) => s.closeRightPanelTab)
  const closeRightPanel = useUIStore((s) => s.closeRightPanel)
  const unpinPanel = useUIStore((s) => s.unpinPanel)
  const rightPanelColumns = useUIStore((s) => s.rightPanelColumns)
  const setRightPanelColumns = useUIStore((s) => s.setRightPanelColumns)
  
  // Find the active panel
  const activePanel = pinnedPanels.find(p => p.type === activeTab) || pinnedPanels[0]
  
  if (!isOpen || pinnedPanels.length === 0) return null
  
  const handleCloseTab = (type: RightPanelType) => {
    closeRightPanelTab(type)
  }
  
  const handleUnpinTab = (panel: PinnedPanel) => {
    unpinPanel(panel.id)
  }
  
  const renderContent = () => {
    if (!activePanel) return null
    
    switch (activePanel.type) {
      case 'position':
        const posData = activePanel.data as unknown as PositionData
        return posData?.id ? <PositionContent data={posData} /> : <EmptyPositionState />
      case 'fixture':
        const fixData = activePanel.data as unknown as FixtureData
        return fixData?.id ? <FixtureContent data={fixData} /> : <EmptyFixtureState />
      case 'section':
        const secData = activePanel.data as unknown as SectionData
        return secData?.id ? <SectionContent data={secData} /> : <EmptySectionState />
      case 'department':
        return <DepartmentContent />
      case 'highlights':
        return <HighlightsContent />
      case 'comments':
        return <CommentsContent />
      case 'planograms':
        return <PlanogramsContent />
      default:
        return null
    }
  }
  
  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="absolute top-0 right-0 bottom-8 z-20 bg-card border-l border-border flex flex-col transition-all duration-200 overscroll-y-contain"
  onWheel={(e) => e.stopPropagation()}
        style={{ width: getPanelWidth(rightPanelColumns) }}
      >
        {/* Panel Expander */}
        <PanelExpander
          currentColumns={rightPanelColumns}
          maxColumns={4}
          onColumnsChange={setRightPanelColumns}
        />
        
        {/* Tab Header - show if multiple panels */}
        {pinnedPanels.length > 1 && (
          <div className="flex border-b border-border">
            {pinnedPanels.map((panel) => (
              <PanelTab
                key={panel.type}
                type={panel.type}
                isActive={panel.type === activePanel?.type}
                onSelect={() => setActiveTab(panel.type)}
                onUnpin={() => handleUnpinTab(panel)}
                onClose={() => handleCloseTab(panel.type)}
              />
            ))}
          </div>
        )}
        
        {/* Single Panel Header - show if only one panel */}
        {pinnedPanels.length === 1 && activePanel && (
          <SinglePanelHeader
            type={activePanel.type}
            onUnpin={() => handleUnpinTab(activePanel)}
            onClose={closeRightPanel}
          />
        )}
        
        {/* Panel Content — overscroll-contain prevents wheel events leaking to canvas */}
        <div className="flex-1 overflow-y-auto overscroll-y-contain">
          {renderContent()}
        </div>
      </div>
    </TooltipProvider>
  )
}
