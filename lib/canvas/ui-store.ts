'use client'

import { create } from 'zustand'

interface VisibilitySettings {
  highlights: boolean
  bitmaps: boolean
  labels: boolean
}

// Highlights presets and their legends
export type HighlightPreset = 'manufacturers' | 'categories' | 'brands' | 'performance'

export interface HighlightLegendItem {
  id: string
  name: string
  color: string
}

export const highlightPresetOptions: { value: HighlightPreset; label: string }[] = [
  { value: 'manufacturers', label: 'Manufacturers' },
  { value: 'categories', label: 'Categories' },
  { value: 'brands', label: 'Brands' },
  { value: 'performance', label: 'Performance' },
]

export const highlightPresets: Record<HighlightPreset, { label: string; items: HighlightLegendItem[] }> = {
  manufacturers: {
    label: 'Manufacturers',
    items: [
      { id: 'mfr-1', name: 'Golden Grain Foods', color: '#a5d8f5' },
      { id: 'mfr-2', name: 'Sunrise Cereals Co.', color: '#b8e6d4' },
      { id: 'mfr-3', name: 'NutriDelight Enterprises', color: '#e8d4f0' },
      { id: 'mfr-4', name: 'Morning Harvest Brands', color: '#e8e8e8' },
    ],
  },
  categories: {
    label: 'Categories',
    items: [
      { id: 'cat-1', name: 'Whole Grain', color: '#fde68a' },
      { id: 'cat-2', name: 'Kids Cereals', color: '#fca5a5' },
      { id: 'cat-3', name: 'Organic', color: '#86efac' },
      { id: 'cat-4', name: 'High Protein', color: '#93c5fd' },
    ],
  },
  brands: {
    label: 'Brands',
    items: [
      { id: 'brand-1', name: 'Crunchies', color: '#fda4af' },
      { id: 'brand-2', name: 'HealthyStart', color: '#a7f3d0' },
      { id: 'brand-3', name: 'KidsFun', color: '#c4b5fd' },
      { id: 'brand-4', name: 'NaturalChoice', color: '#fcd34d' },
    ],
  },
  performance: {
    label: 'Performance',
    items: [
      { id: 'perf-1', name: 'High Performer', color: '#86efac' },
      { id: 'perf-2', name: 'Average', color: '#fde68a' },
      { id: 'perf-3', name: 'Low Performer', color: '#fca5a5' },
      { id: 'perf-4', name: 'New Product', color: '#93c5fd' },
    ],
  },
}

export type RightPanelType = 'position' | 'fixture' | 'section' | 'department' | 'highlights' | 'comments' | 'planograms'

export type ViewMode = 'Front' | 'Side' | 'Top' | '3D' | 'Split'

export interface PinnedPanel {
  id: string
  type: RightPanelType
  data: Record<string, unknown>
}

// Comment types for collaboration
export interface Comment {
  id: string
  authorId: string
  authorName: string
  authorColor: string
  content: string
  timestamp: Date
  x: number
  y: number
  targetType: 'position' | 'fixture' | 'shelf' | 'canvas'
  targetId?: string
  resolved: boolean
  replies: CommentReply[]
}

export interface CommentReply {
  id: string
  authorId: string
  authorName: string
  authorColor: string
  content: string
  timestamp: Date
}

export interface DepartmentData {
  id: string
  name: string
  gln: string
  partId: string
  x: number
  y: number
  width: number
  height: number
  calculatedArea: number
  userOverrideArea: number
  primaryLabelFormat: string
  secondaryLabelFormat: string
  color: string
  fillPattern: number
  textureFilename: string
  textureTile: boolean
  datePending: string | null
  dateLive: string | null
  dateFinished: string | null
  // Department type (physical = drawn on floorplan, planogram = assigned attribute)
  departmentType: 'physical' | 'planogram'
  // Attachment settings
  attachObjectsToDepartments: boolean
}

// Snapshot for undo/redo
interface UndoableSnapshot {
  departments: DepartmentData[]
  selectedDepartmentId: string | null
}

// Planogram-to-section assignment (section lives inside a fixture)
export interface SectionAssignment {
  sectionId: string
  fixtureId: string
  planogramId: string
  assignedAt: string
}

// Drag state for planogram drag-and-drop
export interface DragState {
  planogramId: string
  planogram: Planogram
}

// Compatibility result when hovering a fixture during drag
export type CompatibilityLevel = 'compatible' | 'warning' | 'incompatible'
export interface CompatibilityResult {
  level: CompatibilityLevel
  reasons: string[]
  projectedRevenue?: number
  projectedMargin?: number
}

// Post-drop confirmation data
export interface DropConfirmation {
  fixtureId: string
  fixtureName: string
  sectionId: string
  sectionLabel: string
  planogram: Planogram
  replacingPlanogramId: string | null
  compatibility: CompatibilityResult
}

interface UIStore {
  isFloorplansPanelOpen: boolean
  selectedFloorplanId: string | null
  visibility: VisibilitySettings
  
  // Department drawing
  departments: DepartmentData[]
  selectedDepartmentId: string | null
  
  // Undo / Redo history
  undoStack: UndoableSnapshot[]
  redoStack: UndoableSnapshot[]
  
  // Planogram drag-and-drop (section-level)
  dragState: DragState | null
  sectionAssignments: SectionAssignment[]
  dropConfirmation: DropConfirmation | null
  
  // Toolbar collapse behavior
  toolbarCollapsible: boolean
  
  // View mode
  viewMode: ViewMode
  
  // Highlights
  highlightPreset: HighlightPreset
  
  // Comments / Collaboration
  isCommentModeActive: boolean
  comments: Comment[]
  
  // Unified panel width (1-4 columns, 1 column = 200px)
  rightPanelColumns: number
  activeRightPanelTab: RightPanelType | null
  
  // Right panel for pinned properties
  isRightPanelOpen: boolean
  pinnedPanels: PinnedPanel[]
  floatingPanels: PinnedPanel[]
  selectedPositionId: string | null
  selectedFixtureId: string | null
  selectedSectionId: string | null
  
  toggleFloorplansPanel: () => void
  openFloorplansPanel: () => void
  closeFloorplansPanel: () => void
  setSelectedFloorplan: (id: string | null) => void
  toggleVisibility: (key: keyof VisibilitySettings) => void
  
  // Toolbar collapse
  setToolbarCollapsible: (collapsible: boolean) => void
  
  // View mode actions
  setViewMode: (mode: ViewMode) => void
  
  // Highlights actions
  setHighlightPreset: (preset: HighlightPreset) => void
  openHighlightsPanel: () => void
  
  // Comment actions
  toggleCommentMode: () => void
  addComment: (comment: Comment) => void
  resolveComment: (commentId: string) => void
  addReply: (commentId: string, reply: CommentReply) => void
  
  // Unified panel actions
  setRightPanelColumns: (columns: number) => void
  setActiveRightPanelTab: (tab: RightPanelType | null) => void
  openRightPanelTab: (tab: RightPanelType) => void
  closeRightPanelTab: (tab: RightPanelType) => void
  
  // Undo / Redo
  pushSnapshot: () => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  
  // Planogram drag-and-drop actions (section-level)
  startDrag: (planogram: Planogram) => void
  endDrag: () => void
  assignPlanogram: (sectionId: string, fixtureId: string, planogramId: string) => void
  unassignPlanogram: (sectionId: string) => void
  setDropConfirmation: (confirmation: DropConfirmation | null) => void
  getSectionAssignment: (sectionId: string) => SectionAssignment | undefined
  getFixtureAssignments: (fixtureId: string) => SectionAssignment[]
  
  // Department actions
  addDepartment: (dept: DepartmentData) => void
  updateDepartment: (id: string, updates: Partial<DepartmentData>) => void
  setSelectedDepartmentId: (id: string | null) => void
  openDepartmentPanel: (dept?: DepartmentData) => void
  
  // Right panel actions
  pinPanel: (panel: PinnedPanel) => void
  unpinPanel: (panelId: string) => void
  closeRightPanel: () => void
  setSelectedPositionId: (id: string | null) => void
  setSelectedFixtureId: (id: string | null) => void
  setSelectedSectionId: (id: string | null) => void
  openSectionPanel: (sectionData: Record<string, unknown>) => void
  closeFloatingPanel: (panelId: string) => void
}

export const useUIStore = create<UIStore>((set, get) => ({
  isFloorplansPanelOpen: false,
  selectedFloorplanId: 'floorplan-01',
  departments: [],
  selectedDepartmentId: null,
  undoStack: [],
  redoStack: [],
  dragState: null,
  sectionAssignments: [],
  dropConfirmation: null,
  visibility: {
    highlights: false,
    bitmaps: false,
    labels: false,
  },
  toolbarCollapsible: true,
  viewMode: 'Front',
  highlightPreset: 'manufacturers',
  isCommentModeActive: false,
  comments: [
    // Demo comments
    {
      id: 'comment-1',
      authorId: 'user-1',
      authorName: 'Sarah Chen',
      authorColor: '#f97316',
      content: 'Can we move this product to eye level? It has better margins.',
      timestamp: new Date(Date.now() - 3600000),
      x: 150,
      y: 200,
      targetType: 'position',
      targetId: 'pos-1',
      resolved: false,
      replies: [
        {
          id: 'reply-1',
          authorId: 'user-2',
          authorName: 'Mike Johnson',
          authorColor: '#10b981',
          content: 'Good idea! I\'ll adjust the floorplan.',
          timestamp: new Date(Date.now() - 1800000),
        }
      ]
    },
    {
      id: 'comment-2',
      authorId: 'user-3',
      authorName: 'Emily Davis',
      authorColor: '#8b5cf6',
      content: 'This fixture needs to be wider for the new SKUs.',
      timestamp: new Date(Date.now() - 7200000),
      x: 400,
      y: 150,
      targetType: 'fixture',
      targetId: 'fixture-1',
      resolved: true,
      replies: []
    }
  ],
  rightPanelColumns: 1,
  activeRightPanelTab: null,
  isRightPanelOpen: false,
  pinnedPanels: [],
  floatingPanels: [],
  selectedPositionId: null,
  selectedFixtureId: null,
  selectedSectionId: null,
  
  toggleFloorplansPanel: () => set((state) => ({ 
    isFloorplansPanelOpen: !state.isFloorplansPanelOpen 
  })),
  
  openFloorplansPanel: () => set({ isFloorplansPanelOpen: true }),
  
  closeFloorplansPanel: () => set({ isFloorplansPanelOpen: false }),
  
  setSelectedFloorplan: (id) => set({ selectedFloorplanId: id }),
  
  toggleVisibility: (key) => set((state) => ({
    visibility: { ...state.visibility, [key]: !state.visibility[key] }
  })),
  
  setToolbarCollapsible: (collapsible) => set({ toolbarCollapsible: collapsible }),
  setViewMode: (mode) => set({ viewMode: mode }),
  
  setHighlightPreset: (preset) => set({ highlightPreset: preset }),
  
  // Open highlights panel from Analysis menu (enables visibility + opens panel)
  openHighlightsPanel: () => set((state) => {
    const highlightsPanel: PinnedPanel = { id: 'highlights', type: 'highlights', data: {} }
    const existingIndex = state.pinnedPanels.findIndex(p => p.type === 'highlights')
    let newPanels = [...state.pinnedPanels]
    if (existingIndex === -1) {
      newPanels.push(highlightsPanel)
    }
    return {
      visibility: { ...state.visibility, highlights: true },
      pinnedPanels: newPanels,
      isRightPanelOpen: true,
      activeRightPanelTab: 'highlights',
    }
  }),
  
  toggleCommentMode: () => set((state) => {
    const newMode = !state.isCommentModeActive
    if (newMode) {
      // Opening comment mode - add comments panel
      const commentsPanel: PinnedPanel = { id: 'comments', type: 'comments', data: {} }
      const existingIndex = state.pinnedPanels.findIndex(p => p.type === 'comments')
      let newPanels = [...state.pinnedPanels]
      if (existingIndex === -1) {
        newPanels.push(commentsPanel)
      }
      return {
        isCommentModeActive: newMode,
        pinnedPanels: newPanels,
        isRightPanelOpen: true,
        activeRightPanelTab: 'comments',
      }
    } else {
      // Just deactivate mode but keep panel open
      return { isCommentModeActive: newMode }
    }
  }),
  
  addComment: (comment) => set((state) => ({
    comments: [...state.comments, comment]
  })),
  
  resolveComment: (commentId) => set((state) => ({
    comments: state.comments.map(c => 
      c.id === commentId ? { ...c, resolved: !c.resolved } : c
    )
  })),
  
  addReply: (commentId, reply) => set((state) => ({
    comments: state.comments.map(c => 
      c.id === commentId ? { ...c, replies: [...c.replies, reply] } : c
    )
  })),
  
  setRightPanelColumns: (columns) => set({ 
    rightPanelColumns: Math.min(4, Math.max(1, columns)) 
  }),
  
  setActiveRightPanelTab: (tab) => set({ activeRightPanelTab: tab }),
  
  openRightPanelTab: (tab) => set((state) => {
    const existingIndex = state.pinnedPanels.findIndex(p => p.type === tab)
    if (existingIndex !== -1) {
      return { activeRightPanelTab: tab, isRightPanelOpen: true }
    }
    const newPanel: PinnedPanel = { id: tab, type: tab, data: {} }
    return {
      pinnedPanels: [...state.pinnedPanels, newPanel],
      activeRightPanelTab: tab,
      isRightPanelOpen: true,
    }
  }),
  
  closeRightPanelTab: (tab) => set((state) => {
    const newPanels = state.pinnedPanels.filter(p => p.type !== tab)
    // Also turn off visibility if closing highlights
    const newVisibility = tab === 'highlights' 
      ? { ...state.visibility, highlights: false }
      : state.visibility
    return {
      pinnedPanels: newPanels,
      isRightPanelOpen: newPanels.length > 0,
      activeRightPanelTab: newPanels.length > 0 ? newPanels[0].type : null,
      visibility: newVisibility,
    }
  }),
  
  pinPanel: (panel) => set((state) => {
    // Only allow one panel per type (position, fixture, highlights)
    // Replace existing panel of same type with new one
    const existingPanelIndex = state.pinnedPanels.findIndex(p => p.type === panel.type)
    
    let newPanels: PinnedPanel[]
    if (existingPanelIndex !== -1) {
      // Replace existing panel of same type with updated data
      newPanels = [...state.pinnedPanels]
      newPanels[existingPanelIndex] = panel
    } else {
      // Add new panel
      newPanels = [...state.pinnedPanels, panel]
    }
    
    return {
      pinnedPanels: newPanels,
      isRightPanelOpen: true,
      activeRightPanelTab: panel.type,
    }
  }),
  
  unpinPanel: (panelId) => set((state) => {
    const panelToFloat = state.pinnedPanels.find(p => p.id === panelId)
    const newPanels = state.pinnedPanels.filter(p => p.id !== panelId)
    
    // Only allow one floating panel per type - replace existing of same type
    let newFloatingPanels = state.floatingPanels
    if (panelToFloat) {
      newFloatingPanels = state.floatingPanels.filter(p => p.type !== panelToFloat.type)
      newFloatingPanels = [...newFloatingPanels, panelToFloat]
    }
    
    return {
      pinnedPanels: newPanels,
      isRightPanelOpen: newPanels.length > 0,
      floatingPanels: newFloatingPanels,
    }
  }),
  
  closeRightPanel: () => set({ isRightPanelOpen: false, pinnedPanels: [], selectedPositionId: null, selectedFixtureId: null, selectedSectionId: null }),
  
  // Undo / Redo
  pushSnapshot: () => set((state) => {
    const snapshot: UndoableSnapshot = {
      departments: state.departments.map(d => ({ ...d })),
      selectedDepartmentId: state.selectedDepartmentId,
    }
    return {
      undoStack: [...state.undoStack.slice(-49), snapshot], // cap at 50
      redoStack: [],
    }
  }),
  
  undo: () => set((state) => {
    if (state.undoStack.length === 0) return state
    const snapshot = state.undoStack[state.undoStack.length - 1]
    const currentSnapshot: UndoableSnapshot = {
      departments: state.departments.map(d => ({ ...d })),
      selectedDepartmentId: state.selectedDepartmentId,
    }
    return {
      undoStack: state.undoStack.slice(0, -1),
      redoStack: [...state.redoStack, currentSnapshot],
      departments: snapshot.departments,
      selectedDepartmentId: snapshot.selectedDepartmentId,
    }
  }),
  
  redo: () => set((state) => {
    if (state.redoStack.length === 0) return state
    const snapshot = state.redoStack[state.redoStack.length - 1]
    const currentSnapshot: UndoableSnapshot = {
      departments: state.departments.map(d => ({ ...d })),
      selectedDepartmentId: state.selectedDepartmentId,
    }
    return {
      redoStack: state.redoStack.slice(0, -1),
      undoStack: [...state.undoStack, currentSnapshot],
      departments: snapshot.departments,
      selectedDepartmentId: snapshot.selectedDepartmentId,
    }
  }),
  
  canUndo: () => get().undoStack.length > 0,
  canRedo: () => get().redoStack.length > 0,
  
  // Planogram drag-and-drop actions (section-level)
  startDrag: (planogram) => set({ dragState: { planogramId: planogram.id, planogram } }),
  endDrag: () => set({ dragState: null }),
  assignPlanogram: (sectionId, fixtureId, planogramId) => set((state) => {
    const existing = state.sectionAssignments.filter(a => a.sectionId !== sectionId)
    return {
      sectionAssignments: [...existing, { sectionId, fixtureId, planogramId, assignedAt: new Date().toISOString() }],
      dropConfirmation: null,
    }
  }),
  unassignPlanogram: (sectionId) => set((state) => ({
    sectionAssignments: state.sectionAssignments.filter(a => a.sectionId !== sectionId),
  })),
  setDropConfirmation: (confirmation) => set({ dropConfirmation: confirmation }),
  getSectionAssignment: (sectionId) => get().sectionAssignments.find(a => a.sectionId === sectionId),
  getFixtureAssignments: (fixtureId) => get().sectionAssignments.filter(a => a.fixtureId === fixtureId),
  
  // Department actions (auto-snapshot before mutating)
  addDepartment: (dept) => {
    const state = get()
    const snapshot: UndoableSnapshot = {
      departments: state.departments.map(d => ({ ...d })),
      selectedDepartmentId: state.selectedDepartmentId,
    }
    set({
      undoStack: [...state.undoStack.slice(-49), snapshot],
      redoStack: [],
      departments: [...state.departments, dept],
      selectedDepartmentId: dept.id,
    })
  },
  
  updateDepartment: (id, updates) => {
    const state = get()
    const snapshot: UndoableSnapshot = {
      departments: state.departments.map(d => ({ ...d })),
      selectedDepartmentId: state.selectedDepartmentId,
    }
    set({
      undoStack: [...state.undoStack.slice(-49), snapshot],
      redoStack: [],
      departments: state.departments.map(d => d.id === id ? { ...d, ...updates } : d),
    })
  },
  
  setSelectedDepartmentId: (id) => set({ selectedDepartmentId: id }),
  
  openDepartmentPanel: (dept) => set((state) => {
    const deptPanel: PinnedPanel = { 
      id: 'department', 
      type: 'department', 
      data: dept ? (dept as unknown as Record<string, unknown>) : {} 
    }
    const existingIndex = state.pinnedPanels.findIndex(p => p.type === 'department')
    let newPanels = [...state.pinnedPanels]
    if (existingIndex !== -1) {
      newPanels[existingIndex] = deptPanel
    } else {
      newPanels.push(deptPanel)
    }
    return {
      pinnedPanels: newPanels,
      isRightPanelOpen: true,
      activeRightPanelTab: 'department',
    }
  }),
  
  setSelectedPositionId: (id) => set({ selectedPositionId: id }),
  
  setSelectedFixtureId: (id) => set({ selectedFixtureId: id }),
  
  setSelectedSectionId: (id) => set({ selectedSectionId: id }),
  
  openSectionPanel: (sectionData) => set((state) => {
    const sectionPanel: PinnedPanel = {
      id: 'section',
      type: 'section',
      data: sectionData,
    }
    const existingIndex = state.pinnedPanels.findIndex(p => p.type === 'section')
    let newPanels = [...state.pinnedPanels]
    if (existingIndex !== -1) {
      newPanels[existingIndex] = sectionPanel
    } else {
      newPanels.push(sectionPanel)
    }
    return {
      pinnedPanels: newPanels,
      isRightPanelOpen: true,
      activeRightPanelTab: 'section',
    }
  }),
  
  closeFloatingPanel: (panelId) => set((state) => ({
    floatingPanels: state.floatingPanels.filter(p => p.id !== panelId),
  })),
}))

// Planogram interfaces & demo data
export interface Planogram {
  id: string
  name: string
  version: string
  category: string
  status: 'Draft' | 'Pending Review' | 'Approved' | 'Live' | 'Archived'
  dimensions: {
    width: number
    height: number
    depth: number
    shelfCount: number
  }
  fixtureCompatibility: {
    fixtureTypes: string[]
    minWidth: number
    maxWidth: number
  }
  merchandisingStrategy: Record<string, unknown>
  performanceMetrics: Record<string, unknown>
  optimizationMetadata: Record<string, unknown>
  storeCompatibility: Record<string, unknown>
  governance: Record<string, unknown>
}

export const demoPlanograms: Planogram[] = [
  {
    id: 'plano-1', name: 'WATER - Standard 8ft', version: '3.2', category: 'Beverages',
    status: 'Live',
    dimensions: { width: 48, height: 72, depth: 24, shelfCount: 5 },
    fixtureCompatibility: { fixtureTypes: ['Gondola', 'Wall Bay'], minWidth: 20, maxWidth: 80 },
    merchandisingStrategy: { flow: 'Left to Right', blocking: 'Vertical' },
    performanceMetrics: { revenue: 12400, margin: 0.32 },
    optimizationMetadata: {}, storeCompatibility: { storeCount: 245 }, governance: { owner: 'Sarah Chen' },
  },
  {
    id: 'plano-2', name: 'COLA CARBONATES - Promo End', version: '1.0', category: 'Beverages',
    status: 'Approved',
    dimensions: { width: 48, height: 72, depth: 24, shelfCount: 4 },
    fixtureCompatibility: { fixtureTypes: ['End Cap', 'Gondola'], minWidth: 16, maxWidth: 80 },
    merchandisingStrategy: { flow: 'Top to Bottom', blocking: 'Brand' },
    performanceMetrics: { revenue: 8900, margin: 0.28 },
    optimizationMetadata: {}, storeCompatibility: { storeCount: 180 }, governance: { owner: 'Mike Johnson' },
  },
  {
    id: 'plano-3', name: 'FLAVOURED CARBONATES - 12ft', version: '2.1', category: 'Beverages',
    status: 'Live',
    dimensions: { width: 47, height: 72, depth: 24, shelfCount: 6 },
    fixtureCompatibility: { fixtureTypes: ['Gondola'], minWidth: 30, maxWidth: 60 },
    merchandisingStrategy: { flow: 'Left to Right', blocking: 'Sub-Category' },
    performanceMetrics: { revenue: 18600, margin: 0.35 },
    optimizationMetadata: {}, storeCompatibility: { storeCount: 312 }, governance: { owner: 'Emily Davis' },
  },
  {
    id: 'plano-4', name: 'UHT JUICE - Wall Bay 4ft', version: '1.3', category: 'Beverages',
    status: 'Pending Review',
    dimensions: { width: 48, height: 84, depth: 18, shelfCount: 5 },
    fixtureCompatibility: { fixtureTypes: ['Wall Bay'], minWidth: 16, maxWidth: 80 },
    merchandisingStrategy: { flow: 'Left to Right', blocking: 'Brand' },
    performanceMetrics: { revenue: 4200, margin: 0.41 },
    optimizationMetadata: {}, storeCompatibility: { storeCount: 98 }, governance: { owner: 'Sarah Chen' },
  },
  {
    id: 'plano-5', name: 'WHITE WINES - Premium 8ft', version: '4.0', category: 'Alcohol',
    status: 'Live',
    dimensions: { width: 96, height: 60, depth: 20, shelfCount: 4 },
    fixtureCompatibility: { fixtureTypes: ['Gondola', 'Wall Bay'], minWidth: 30, maxWidth: 80 },
    merchandisingStrategy: { flow: 'Left to Right', blocking: 'Region' },
    performanceMetrics: { revenue: 32100, margin: 0.44 },
    optimizationMetadata: {}, storeCompatibility: { storeCount: 156 }, governance: { owner: 'Emily Davis' },
  },
  {
    id: 'plano-6', name: 'CRAFT BEER - Seasonal', version: '1.1', category: 'Alcohol',
    status: 'Draft',
    dimensions: { width: 72, height: 60, depth: 20, shelfCount: 3 },
    fixtureCompatibility: { fixtureTypes: ['End Cap', 'Gondola'], minWidth: 16, maxWidth: 80 },
    merchandisingStrategy: { flow: 'Top to Bottom', blocking: 'Style' },
    performanceMetrics: { revenue: 6800, margin: 0.38 },
    optimizationMetadata: {}, storeCompatibility: { storeCount: 72 }, governance: { owner: 'Mike Johnson' },
  },
  {
    id: 'plano-7', name: 'SPARKLING WINE - Holiday', version: '2.0', category: 'Alcohol',
    status: 'Archived',
    dimensions: { width: 48, height: 60, depth: 20, shelfCount: 3 },
    fixtureCompatibility: { fixtureTypes: ['End Cap'], minWidth: 16, maxWidth: 30 },
    merchandisingStrategy: { flow: 'Left to Right', blocking: 'Price' },
    performanceMetrics: { revenue: 15400, margin: 0.46 },
    optimizationMetadata: {}, storeCompatibility: { storeCount: 210 }, governance: { owner: 'Sarah Chen' },
  },
  {
    id: 'plano-8', name: 'LAGERS - Standard 6ft', version: '3.5', category: 'Alcohol',
    status: 'Live',
    dimensions: { width: 47, height: 72, depth: 24, shelfCount: 4 },
    fixtureCompatibility: { fixtureTypes: ['Gondola', 'End Cap'], minWidth: 16, maxWidth: 80 },
    merchandisingStrategy: { flow: 'Left to Right', blocking: 'Brand' },
    performanceMetrics: { revenue: 22300, margin: 0.29 },
    optimizationMetadata: {}, storeCompatibility: { storeCount: 340 }, governance: { owner: 'Mike Johnson' },
  },
]

// Demo planograms data
export interface Floorplan {
  id: string
  name: string
  segmentCount: number
  thumbnail?: string
}

export const demoFloorplans: Floorplan[] = [
  { id: 'floorplan-01', name: 'Downtown Flagship - Level 1', segmentCount: 3 },
  { id: 'floorplan-02', name: 'Westfield Mall - Main Hall', segmentCount: 5 },
  { id: 'floorplan-03', name: 'Harbor Point - Ground Floor', segmentCount: 5 },
  { id: 'floorplan-04', name: 'Northgate Center - East Wing', segmentCount: 5 },
]

// Map raw fixture type strings to planogram-compatible display names
const fixtureTypeDisplayMap: Record<string, string> = {
  'gondola': 'Gondola',
  'endcap': 'End Cap',
  'cooler': 'Cooler',
  'freezer': 'Freezer',
  'display': 'Wall Bay',      // display fixtures act as wall bays
  'checkout-counter': 'Checkout',
  'table': 'Table',
}

// Compatibility checking utility
// Checks whether a planogram can be assigned to a specific section of a fixture.
// `sectionWidth` is the width of the individual section bay (not the full fixture).
export function checkCompatibility(
  planogram: Planogram,
  fixture: { id: string; width: number; height: number; type: string },
  sectionWidth: number
): CompatibilityResult {
  const reasons: string[] = []
  let level: CompatibilityLevel = 'compatible'

  // Fixture type check using the canonical display name
  const displayName = fixtureTypeDisplayMap[fixture.type] ?? fixture.type
  const typeMatch = planogram.fixtureCompatibility.fixtureTypes.some(
    ft => ft.toLowerCase() === displayName.toLowerCase()
  )

  if (!typeMatch) {
    level = 'incompatible'
    reasons.push(`Type "${displayName}" not compatible (needs ${planogram.fixtureCompatibility.fixtureTypes.join(', ')})`)
  }

  // Width check — using the section width
  const fw = sectionWidth
  if (fw < planogram.fixtureCompatibility.minWidth) {
    level = 'incompatible'
    reasons.push(`Section too narrow (${Math.round(fw)}" < min ${planogram.fixtureCompatibility.minWidth}")`)
  } else if (fw > planogram.fixtureCompatibility.maxWidth) {
    level = 'incompatible'
    reasons.push(`Section too wide (${Math.round(fw)}" > max ${planogram.fixtureCompatibility.maxWidth}")`)
  }

  // Status check
  if (planogram.status === 'Archived') {
    level = 'incompatible'
    reasons.push('Planogram is archived')
  } else if (planogram.status === 'Draft') {
    if (level !== 'incompatible') level = 'warning'
    reasons.push('Planogram is still in draft')
  } else if (planogram.status === 'Pending Review') {
    if (level !== 'incompatible') level = 'warning'
    reasons.push('Planogram pending review')
  }

  // Suboptimal width fit
  const usageRatio = fw / planogram.dimensions.width
  if (level === 'compatible' && (usageRatio < 0.7 || usageRatio > 1.3)) {
    level = 'warning'
    reasons.push('Suboptimal width fit for this section')
  }

  if (level === 'compatible') {
    reasons.push('All checks passed')
  }

  const revenue = planogram.performanceMetrics.revenue as number ?? 0
  const margin = planogram.performanceMetrics.margin as number ?? 0

  return {
    level,
    reasons,
    projectedRevenue: Math.round(revenue * (usageRatio > 0 ? Math.min(usageRatio, 1.2) : 1)),
    projectedMargin: Math.round(margin * 100),
  }
}
