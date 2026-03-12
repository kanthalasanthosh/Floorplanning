'use client'

import { useState } from 'react'
import { Search, LayoutGrid, List, Rows3, Filter, FolderOpen, Grid3X3 } from 'lucide-react'
import { demoCollectionItems } from '@/lib/canvas/navigation-store'
import { cn } from '@/lib/utils'

export function CollectionContent() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  
  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border">
        <h1 className="text-xl text-foreground">Collection</h1>
      </div>
      
      {/* Actions */}
      <div className="px-4 py-3 flex items-center justify-end gap-2 border-b border-border">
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
        <div className="h-4 w-px bg-border mx-1" />
        <button className="p-2 hover:bg-muted rounded-md transition-colors">
          <Filter className="size-4 text-muted-foreground" />
        </button>
      </div>
      
      {/* Grid Content */}
      <div className="flex-1 overflow-auto p-4">
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {demoCollectionItems.map((item) => (
              <div 
                key={item.id}
                className="group cursor-pointer"
              >
                {/* Thumbnail */}
                <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden mb-2 border border-border">
                  <div className="w-full h-full bg-gradient-to-b from-gray-200 to-gray-300 flex items-center justify-center">
                    <div className="w-full h-full relative">
                      {/* Simulated floorplan thumbnail */}
                      <div className="absolute inset-2 bg-gray-400 rounded">
                        <div className="absolute inset-x-1 top-1 bottom-1/2 flex gap-0.5">
                          {[...Array(8)].map((_, i) => (
                            <div key={i} className="flex-1 bg-amber-200 rounded-sm" />
                          ))}
                        </div>
                        <div className="absolute inset-x-1 top-1/2 bottom-1 flex gap-0.5">
                          {[...Array(8)].map((_, i) => (
                            <div key={i} className="flex-1 bg-amber-100 rounded-sm" />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Info */}
                <h3 className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                  {item.code} - {item.name}
                </h3>
                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <FolderOpen className="size-3" />
                    {item.folderCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <Grid3X3 className="size-3" />
                    {item.itemCount}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-1">
            {demoCollectionItems.map((item) => (
              <div 
                key={item.id}
                className="flex items-center gap-4 px-3 py-2 rounded-md hover:bg-muted/50 transition-colors cursor-pointer"
              >
                <div className="size-10 bg-muted rounded flex items-center justify-center">
                  <Grid3X3 className="size-5 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-foreground">{item.code} - {item.name}</h3>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{item.folderCount} folders</span>
                    <span>{item.itemCount} items</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
