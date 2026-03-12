'use client'

import React from "react"

import { useState } from 'react'
import { 
  Plus, 
  FolderCog, 
  FileCog, 
  Eye, 
  PieChart,
  Spline,
  ChevronUp,
  ChevronDown,
  Wrench,
  LayoutGrid,
  Grid2X2,
  ImageOff,
  Type,
  Target,
  Tag,
  Table,
  BoxSelect,
  Minus,
  Square,
  Circle,
  PenTool,
  Hexagon,
  ShieldAlert,
  LayoutDashboard,
  Ruler,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { useCanvasStore } from '@/lib/canvas/store'
import { useUIStore } from '@/lib/canvas/ui-store'
import type { ToolType } from '@/lib/canvas/types'
import { cn } from '@/lib/utils'

function CollapsedToolbar() {
  return (
    <div className="toolbar-vertical flex flex-col items-center gap-2 py-3">
      {/* Animated up chevrons */}
      <div className="flex flex-col items-center gap-0.5 animate-bounce-subtle">
        <ChevronUp className="size-4 text-muted-foreground/60" />
        <ChevronUp className="size-4 text-muted-foreground/40 -mt-2" />
      </div>
      
      {/* Wrench icon */}
      <div className="py-2">
        <Wrench className="size-5 text-muted-foreground" />
      </div>
      
      {/* Animated down chevrons */}
      <div className="flex flex-col items-center gap-0.5 animate-bounce-subtle-reverse">
        <ChevronDown className="size-4 text-muted-foreground/40 -mb-2" />
        <ChevronDown className="size-4 text-muted-foreground/60" />
      </div>
    </div>
  )
}

interface ToolButtonProps {
  icon: React.ReactNode
  label: string
  tooltip: string
  isActive?: boolean
  onClick?: () => void
  badge?: string
}

function ToolButton({ icon, label, tooltip, isActive, onClick, badge }: ToolButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          className={cn(
            'toolbar-icon-btn relative',
            isActive && 'bg-secondary text-secondary-foreground'
          )}
          onClick={onClick}
        >
          {icon}
          {badge && (
            <span className="absolute -top-1 -right-1 size-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center">
              {badge}
            </span>
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">{tooltip}</TooltipContent>
    </Tooltip>
  )
}

export function LeftToolbar() {
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isShowHideOpen, setIsShowHideOpen] = useState(false)
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const activeTool = useCanvasStore((s) => s.tool.activeTool)
  const setActiveTool = useCanvasStore((s) => s.setActiveTool)
  const isPanelOpen = useUIStore((s) => s.isFloorplansPanelOpen)
  const visibility = useUIStore((s) => s.visibility)
  const toggleVisibility = useUIStore((s) => s.toggleVisibility)
  const openHighlightsPanel = useUIStore((s) => s.openHighlightsPanel)
  const closeRightPanelTab = useUIStore((s) => s.closeRightPanelTab)
  const openDepartmentPanel = useUIStore((s) => s.openDepartmentPanel)
  const openRightPanelTab = useUIStore((s) => s.openRightPanelTab)
  const toolbarCollapsible = useUIStore((s) => s.toolbarCollapsible)
  
  // When collapsible is disabled, always show expanded
  const effectiveExpanded = !toolbarCollapsible || isExpanded
  
  // Panel width is 2/12 (16.67%), add 8px gap using calc
  const leftPosition = isPanelOpen ? 'left-[calc(16.67%+8px)]' : 'left-4'
  
  return (
    <TooltipProvider>
      <div 
        className={cn("absolute top-1/2 -translate-y-1/2 z-10 transition-all duration-200", leftPosition)}
        onMouseEnter={() => toolbarCollapsible && setIsExpanded(true)}
        onMouseLeave={() => toolbarCollapsible && !isCreateOpen && !isShowHideOpen && !isAnalysisOpen && setIsExpanded(false)}
      >
        {/* Collapsed State -- only rendered when collapsible is enabled */}
        {toolbarCollapsible && (
          <div className={cn(
            "transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] origin-center",
            effectiveExpanded 
              ? "opacity-0 scale-90 pointer-events-none absolute inset-0" 
              : "opacity-100 scale-100"
          )}>
            <CollapsedToolbar />
          </div>
        )}
        
        {/* Expanded State */}
        <div className={cn(
          "transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] origin-center",
          effectiveExpanded 
            ? "opacity-100 scale-100" 
            : "opacity-0 scale-90 pointer-events-none absolute inset-0"
        )}>
          <div className="toolbar-vertical flex flex-col items-center gap-1">
            {/* Create Menu */}
            <DropdownMenu open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DropdownMenuTrigger asChild>
                <div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        className={cn(
                          'toolbar-icon-btn',
                          isCreateOpen && 'bg-primary text-primary-foreground'
                        )}
                      >
                        <Plus />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right">Create</TooltipContent>
                  </Tooltip>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="start" sideOffset={8} className="w-48 p-2">
                <DropdownMenuItem 
                  className="gap-3 py-3"
                  onClick={() => {
                    setActiveTool('createDepartment')
                    openDepartmentPanel()
                    setIsCreateOpen(false)
                  }}
                >
                  <LayoutDashboard className="size-5" />
                  <span className="text-base">Department</span>
                </DropdownMenuItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="gap-3 py-3">
                    <LayoutGrid className="size-5" />
                    <span className="text-base">Fixture</span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="p-1">
                    <DropdownMenuItem 
                      className="gap-3 py-2.5"
                      onClick={() => {
                        setActiveTool('createFixture')
                        setIsCreateOpen(false)
                      }}
                    >
                      <BoxSelect className="size-4 text-red-500" />
                      <span>Regular</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="gap-3 py-2.5"
                      onClick={() => {
                        setActiveTool('createFixture')
                        setIsCreateOpen(false)
                      }}
                    >
                      <Spline className="size-4 text-red-500" />
                      <span>Irregular</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="gap-3 py-2.5"
                      onClick={() => {
                        setActiveTool('createFixture')
                        setIsCreateOpen(false)
                      }}
                    >
                      <ShieldAlert className="size-4 text-red-500" />
                      <span>Obstruction</span>
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="gap-3 py-3">
                    <PenTool className="size-5" />
                    <span className="text-base">Drawing</span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="p-1 w-44">
                    <DropdownMenuItem 
                      className="gap-3 py-2.5"
                      onClick={() => {
                        setActiveTool('drawLine')
                        setIsCreateOpen(false)
                      }}
                    >
                      <Minus className="size-4" />
                      <span>Line</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="gap-3 py-2.5"
                      onClick={() => {
                        setActiveTool('drawRectangle')
                        setIsCreateOpen(false)
                      }}
                    >
                      <Square className="size-4" />
                      <span>Rectangle</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="gap-3 py-2.5"
                      onClick={() => {
                        setActiveTool('drawCircle')
                        setIsCreateOpen(false)
                      }}
                    >
                      <Circle className="size-4" />
                      <span>Circle</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="gap-3 py-2.5"
                      onClick={() => {
                        setActiveTool('drawArc')
                        setIsCreateOpen(false)
                      }}
                    >
                      <Spline className="size-4" />
                      <span>Arc</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="gap-3 py-2.5"
                      onClick={() => {
                        setActiveTool('drawPolygon')
                        setIsCreateOpen(false)
                      }}
                    >
                      <Hexagon className="size-4" />
                      <span>Polygon</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="gap-3 py-2.5"
                      onClick={() => {
                        setActiveTool('drawText')
                        setIsCreateOpen(false)
                      }}
                    >
                      <Type className="size-4" />
                      <span>Text Box</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="gap-3 py-2.5"
                      onClick={() => {
                        setActiveTool('drawDimension')
                        setIsCreateOpen(false)
                      }}
                    >
                      <Ruler className="size-4" />
                      <span>Dimension</span>
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* Planograms */}
            <ToolButton
              icon={<LayoutGrid />}
              label="Planograms"
              tooltip="Planograms"
              onClick={() => openRightPanelTab('planograms')}
            />
            
            {/* Divider */}
            <div className="w-6 h-px bg-border my-1" />
            
            {/* File Properties */}
            <ToolButton
              icon={<FolderCog />}
              label="File Properties"
              tooltip="File Properties"
            />
            
            {/* Property Panel */}
            <ToolButton
              icon={<FileCog />}
              label="Property Panel"
              tooltip="Property Panel"
            />
            
            {/* Divider */}
            <div className="w-6 h-px bg-border my-1" />
            
            {/* Show/Hide */}
            <DropdownMenu open={isShowHideOpen} onOpenChange={setIsShowHideOpen}>
              <DropdownMenuTrigger asChild>
                <div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        className={cn(
                          'toolbar-icon-btn',
                          isShowHideOpen && 'bg-secondary text-secondary-foreground'
                        )}
                      >
                        <Eye />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right">Show/Hide</TooltipContent>
                  </Tooltip>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="start" sideOffset={8} className="w-52 p-2">
                <div className="flex items-center justify-between py-3 px-2">
                  <div className="flex items-center gap-3">
                    <Grid2X2 className="size-5 text-foreground" />
                    <span className="text-base">Highlights</span>
                  </div>
                  <Switch 
                    checked={visibility.highlights} 
                    onCheckedChange={() => {
                      if (!visibility.highlights) {
                        openHighlightsPanel()
                      } else {
                        closeRightPanelTab('highlights')
                      }
                    }}
                  />
                </div>
                <div className="flex items-center justify-between py-3 px-2">
                  <div className="flex items-center gap-3">
                    <ImageOff className="size-5 text-foreground" />
                    <span className="text-base">Bitmaps</span>
                  </div>
                  <Switch 
                    checked={visibility.bitmaps} 
                    onCheckedChange={() => toggleVisibility('bitmaps')}
                  />
                </div>
                <div className="flex items-center justify-between py-3 px-2">
                  <div className="flex items-center gap-3">
                    <Type className="size-5 text-foreground" />
                    <span className="text-base">Labels</span>
                  </div>
                  <Switch 
                    checked={visibility.labels} 
                    onCheckedChange={() => toggleVisibility('labels')}
                  />
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* Analysis Mode */}
            <DropdownMenu open={isAnalysisOpen} onOpenChange={setIsAnalysisOpen}>
              <DropdownMenuTrigger asChild>
                <div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        className={cn(
                          'toolbar-icon-btn',
                          isAnalysisOpen && 'bg-secondary text-secondary-foreground'
                        )}
                      >
                        <PieChart />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right">Analysis Mode</TooltipContent>
                  </Tooltip>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="start" sideOffset={8} className="w-48 p-2">
                <DropdownMenuItem className="gap-3 py-3">
                  <Target className="size-5" />
                  <span className="text-base">Charts</span>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="gap-3 py-3"
                  onClick={() => {
                    openHighlightsPanel()
                    setIsAnalysisOpen(false)
                  }}
                >
                  <Grid2X2 className="size-5" />
                  <span className="text-base">Highlights</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-3 py-3">
                  <Tag className="size-5" />
                  <span className="text-base">Labels</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-3 py-3">
                  <Table className="size-5" />
                  <span className="text-base">Tables</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
