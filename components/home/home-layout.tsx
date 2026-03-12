'use client'

import React from "react"

import { History, LayoutGrid, FolderOpen, Grid3X3, Settings } from 'lucide-react'
import { useNavigationStore, type HomeTab } from '@/lib/canvas/navigation-store'
import { cn } from '@/lib/utils'
import { RecentsContent } from './recents-content'
import { CollectionContent } from './collection-content'
import { ProjectsContent } from './projects-content'
import { FloorplansContent } from './planograms-content'

interface SidebarItem {
  id: HomeTab | 'settings'
  label: string
  icon: React.ReactNode
}

const sidebarItems: SidebarItem[] = [
  { id: 'recents', label: 'Recents', icon: <History className="size-5" /> },
  { id: 'collection', label: 'Collection', icon: <LayoutGrid className="size-5" /> },
  { id: 'projects', label: 'Projects', icon: <FolderOpen className="size-5" /> },
  { id: 'floorplans', label: 'Floorplans', icon: <Grid3X3 className="size-5" /> },
]

export function HomeLayout() {
  const homeTab = useNavigationStore((s) => s.homeTab)
  const setHomeTab = useNavigationStore((s) => s.setHomeTab)
  
  const renderContent = () => {
    switch (homeTab) {
      case 'recents':
        return <RecentsContent />
      case 'collection':
        return <CollectionContent />
      case 'projects':
        return <ProjectsContent />
      case 'floorplans':
        return <FloorplansContent />
      default:
        return <RecentsContent />
    }
  }
  
  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <aside className="w-[180px] flex flex-col border-r border-border bg-background">
        {/* Navigation Items */}
        <nav className="flex-1 py-2">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => item.id !== 'settings' && setHomeTab(item.id as HomeTab)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors",
                homeTab === item.id 
                  ? "bg-muted font-medium text-foreground" 
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        
        {/* Settings at bottom */}
        <div className="border-t border-border py-2">
          <button
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors"
          >
            <Settings className="size-5" />
            <span>Settings</span>
          </button>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-background">
        {renderContent()}
      </main>
    </div>
  )
}
