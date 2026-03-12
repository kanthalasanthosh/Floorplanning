'use client'

import { useState } from 'react'
import { Search, LayoutGrid, List, FolderOpen, Grid3X3, Workflow, FileSearch } from 'lucide-react'
import { useNavigationStore, demoRecentItems, type RecentItem } from '@/lib/canvas/navigation-store'
import { cn } from '@/lib/utils'

type RecentFilter = 'all' | 'projects' | 'optimizer' | 'floorplans'

const filterTabs: { id: RecentFilter; label: string; countKey: RecentItem['type'] | 'all' }[] = [
  { id: 'projects', label: 'Projects', countKey: 'project' },
  { id: 'optimizer', label: 'Optimizer Projects', countKey: 'optimizer' },
  { id: 'floorplans', label: 'Floorplans', countKey: 'floorplan' },
]

function getStatusColor(status: RecentItem['status']) {
  switch (status) {
    case 'Ongoing':
      return 'bg-amber-100 text-amber-700 border-amber-300'
    case 'In Progress':
      return 'bg-orange-100 text-orange-700 border-orange-300'
    case 'Completed':
      return 'bg-green-100 text-green-700 border-green-300'
    case 'New':
      return 'bg-gray-100 text-gray-700 border-gray-300'
    default:
      return 'bg-gray-100 text-gray-700 border-gray-300'
  }
}

function getTypeIcon(type: RecentItem['type']) {
  switch (type) {
    case 'project':
      return <FolderOpen className="size-4 text-muted-foreground" />
    case 'optimizer':
      return <Workflow className="size-4 text-muted-foreground" />
    case 'floorplan':
      return <Grid3X3 className="size-4 text-muted-foreground" />
  }
}

export function RecentsContent() {
  const [filter, setFilter] = useState<RecentFilter>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  const setHomeTab = useNavigationStore((s) => s.setHomeTab)
  
  // For demo, we'll show empty state option
  const [showEmpty] = useState(false)
  
  const filteredItems = filter === 'all' 
    ? demoRecentItems 
    : demoRecentItems.filter(item => {
        if (filter === 'projects') return item.type === 'project'
        if (filter === 'optimizer') return item.type === 'optimizer'
        if (filter === 'floorplans') return item.type === 'floorplan'
        return true
      })
  
  const getCounts = (type: RecentItem['type']) => {
    return demoRecentItems.filter(item => item.type === type).length.toString().padStart(2, '0')
  }
  
  if (showEmpty || demoRecentItems.length === 0) {
    return (
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="px-4 py-3 border-b border-border">
          <h1 className="text-xl text-muted-foreground">Recents</h1>
        </div>
        
        {/* Empty State */}
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-[280px]">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-muted/30 flex items-center justify-center">
              <FileSearch className="size-6 text-muted-foreground/60" />
            </div>
            <h2 className="text-xl font-medium text-muted-foreground mb-2">No Recent Files</h2>
            <p className="text-sm text-foreground leading-relaxed mb-5">
              This page displays the floorplans and projects that have been worked on recently.
            </p>
            <button 
              onClick={() => setHomeTab('collection')}
              className="px-4 py-2 bg-foreground text-background rounded-md text-sm font-medium hover:bg-foreground/90 transition-colors"
            >
              Go to Collections
            </button>
          </div>
        </div>
      </div>
    )
  }
  
  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border">
        <h1 className="text-xl text-foreground">Recents</h1>
      </div>
      
      {/* Filters and Actions */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-border">
        {/* Filter Tabs */}
        <div className="flex items-center gap-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm border transition-colors",
                filter === tab.id
                  ? "bg-muted border-border text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              {tab.id === 'projects' && <FolderOpen className="size-4" />}
              {tab.id === 'optimizer' && <Workflow className="size-4" />}
              {tab.id === 'floorplans' && <Grid3X3 className="size-4" />}
              <span>{tab.label}</span>
              <span className="text-muted-foreground">({getCounts(tab.countKey as RecentItem['type'])})</span>
            </button>
          ))}
        </div>
        
        {/* Actions */}
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-muted rounded-md transition-colors">
            <Search className="size-4 text-muted-foreground" />
          </button>
          <div className="h-4 w-px bg-border mx-1" />
          <button 
            onClick={() => setViewMode('grid')}
            className={cn("p-2 rounded-md transition-colors", viewMode === 'grid' ? "bg-muted" : "hover:bg-muted")}
          >
            <LayoutGrid className="size-4 text-muted-foreground" />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={cn("p-2 rounded-md transition-colors", viewMode === 'list' ? "bg-muted" : "hover:bg-muted")}
          >
            <List className="size-4 text-muted-foreground" />
          </button>
        </div>
      </div>
      
      {/* Table Header */}
      <div className="px-4 py-2 grid grid-cols-[2fr_1fr_1fr_1fr] gap-4 text-sm text-muted-foreground border-b border-border bg-muted/20">
        <div className="pl-8">Name</div>
        <div>Category</div>
        <div>Status</div>
        <div>Last Modified</div>
      </div>
      
      {/* Table Body */}
      <div className="flex-1 overflow-auto">
        {filteredItems.map((item) => (
          <div 
            key={item.id}
            className="px-4 py-3 grid grid-cols-[2fr_1fr_1fr_1fr] gap-4 items-center border-b border-border hover:bg-muted/30 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              {getTypeIcon(item.type)}
              <span className="text-sm text-primary hover:underline">{item.name}</span>
            </div>
            <div className="text-sm text-muted-foreground">{item.category}</div>
            <div>
              <span className={cn("text-xs px-2 py-1 rounded border", getStatusColor(item.status))}>
                {item.status}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">{item.lastModified}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
