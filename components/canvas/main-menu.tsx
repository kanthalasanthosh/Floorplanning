'use client'

import React from "react"

import { ChevronRight } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuShortcut,
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { useUIStore } from '@/lib/canvas/ui-store'

interface MainMenuProps {
  children: React.ReactNode
}

export function MainMenu({ children }: MainMenuProps) {
  const openHighlightsPanel = useUIStore((s) => s.openHighlightsPanel)
  const toolbarCollapsible = useUIStore((s) => s.toolbarCollapsible)
  const setToolbarCollapsible = useUIStore((s) => s.setToolbarCollapsible)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {children}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        {/* File Menu */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>File</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-48">
            <DropdownMenuItem>
              New <DropdownMenuShortcut>Ctrl+N</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>Duplicate</DropdownMenuItem>
            <DropdownMenuItem>Download</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Share</DropdownMenuItem>
            <DropdownMenuItem>Properties</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              Print <DropdownMenuShortcut>Ctrl+P</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        {/* Edit Menu */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Edit</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-48">
            <DropdownMenuItem>
              Undo <DropdownMenuShortcut>Ctrl+Z</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Redo <DropdownMenuShortcut>Ctrl+Y</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              Cut <DropdownMenuShortcut>Ctrl+X</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Copy <DropdownMenuShortcut>Ctrl+C</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Paste <DropdownMenuShortcut>Ctrl+V</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>Delete</DropdownMenuItem>
            <DropdownMenuItem>
              Duplicate <DropdownMenuShortcut>Ctrl+D</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              Select All <DropdownMenuShortcut>Ctrl+A</DropdownMenuShortcut>
            </DropdownMenuItem>
            
            {/* Select Submenu */}
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Select</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-48">
                <DropdownMenuItem>Floorplan</DropdownMenuItem>
                <DropdownMenuItem>All Positions</DropdownMenuItem>
                <DropdownMenuItem>Similar Positions</DropdownMenuItem>
                <DropdownMenuItem>All Fixtures</DropdownMenuItem>
                <DropdownMenuItem>Similar Fixtures</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>Enable</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="w-40">
                    <DropdownMenuItem>Floorplans</DropdownMenuItem>
                    <DropdownMenuItem>Segments</DropdownMenuItem>
                    <DropdownMenuItem>Fixtures</DropdownMenuItem>
                    <DropdownMenuItem>Pegboards</DropdownMenuItem>
                    <DropdownMenuItem>Drawings</DropdownMenuItem>
                    <DropdownMenuItem>Snap Fixtures</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            {/* Manipulation Submenu */}
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Manipulation</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-48">
                <DropdownMenuItem>Sub-floorplan Space</DropdownMenuItem>
                <DropdownMenuItem>Replicate</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Join</DropdownMenuItem>
                <DropdownMenuItem>Split</DropdownMenuItem>
                <DropdownMenuItem>Add Divider</DropdownMenuItem>
                <DropdownMenuItem>Adjust Y</DropdownMenuItem>
                <DropdownMenuItem>Adjust Merch</DropdownMenuItem>
                <DropdownMenuItem>Location IDs</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Find</DropdownMenuItem>
                <DropdownMenuItem>Clone</DropdownMenuItem>
                <DropdownMenuItem>Duplicate</DropdownMenuItem>
                <DropdownMenuItem>Remove Unused</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            {/* Floorplan Submenu */}
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Floorplan</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-48">
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>Orientation</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="w-40">
                    <DropdownMenuItem>Front</DropdownMenuItem>
                    <DropdownMenuItem>Side</DropdownMenuItem>
                    <DropdownMenuItem>Top</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Normal</DropdownMenuItem>
                    <DropdownMenuItem>Turned</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Flip</DropdownMenuItem>
                    <DropdownMenuItem>Custom</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>Facings</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="w-44">
                    <DropdownMenuItem>Increase Horizontal</DropdownMenuItem>
                    <DropdownMenuItem>Decrease Horizontal</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Increase Vertical</DropdownMenuItem>
                    <DropdownMenuItem>Decrease Vertical</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Increase Depth</DropdownMenuItem>
                    <DropdownMenuItem>Decrease Depth</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuItem>
                  Group <DropdownMenuShortcut>Ctrl+G</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  Ungroup <DropdownMenuShortcut>Ctrl+U</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem>Location IDs</DropdownMenuItem>
                <DropdownMenuItem>Force to Inventory</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            {/* Fixtures Submenu */}
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Fixtures</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-48">
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>Align</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="w-44">
                    <DropdownMenuItem>Left</DropdownMenuItem>
                    <DropdownMenuItem>Horizontal Center</DropdownMenuItem>
                    <DropdownMenuItem>Right</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Top</DropdownMenuItem>
                    <DropdownMenuItem>Vertical Center</DropdownMenuItem>
                    <DropdownMenuItem>Bottom</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Distribute Horizontally</DropdownMenuItem>
                    <DropdownMenuItem>Distribute Vertically</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>Merch Direction</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="w-36">
                    <DropdownMenuItem>Right</DropdownMenuItem>
                    <DropdownMenuItem>Left</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Up</DropdownMenuItem>
                    <DropdownMenuItem>Down</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Front</DropdownMenuItem>
                    <DropdownMenuItem>Behind</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuItem>Multiple</DropdownMenuItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>Dimensions</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="w-36">
                    <DropdownMenuItem>Products</DropdownMenuItem>
                    <DropdownMenuItem>Fixtures</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuItem>Edit Bitmap</DropdownMenuItem>
                <DropdownMenuItem>Mirror</DropdownMenuItem>
                <DropdownMenuItem>Renumber</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Products</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-40">
                <DropdownMenuItem>Find</DropdownMenuItem>
                <DropdownMenuItem>Replace</DropdownMenuItem>
                <DropdownMenuItem>Swap</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Positions</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-40">
                <DropdownMenuItem>Lock</DropdownMenuItem>
                <DropdownMenuItem>Unlock</DropdownMenuItem>
                <DropdownMenuItem>Reset</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Adjust</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-40">
                <DropdownMenuItem>Size</DropdownMenuItem>
                <DropdownMenuItem>Position</DropdownMenuItem>
                <DropdownMenuItem>Rotation</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        {/* View Menu */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>View</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-48">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Show/Hide</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-44">
                <DropdownMenuItem>Project Explorer</DropdownMenuItem>
                <DropdownMenuItem>Main Toolbar</DropdownMenuItem>
                <DropdownMenuItem>Power Bar</DropdownMenuItem>
                <DropdownMenuItem>Quick Access Bar</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Show/Hide</DropdownMenuItem>
                <DropdownMenuItem>Labels</DropdownMenuItem>
                <DropdownMenuItem>Individual Facin...</DropdownMenuItem>
                <DropdownMenuItem>Bitmaps</DropdownMenuItem>
                <DropdownMenuItem>Highlighting</DropdownMenuItem>
                <DropdownMenuItem>Warnings</DropdownMenuItem>
                <DropdownMenuItem>Shapes/Models</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Quick Access...</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-52">
                <div
                  className="flex items-center justify-between py-1.5 px-2 rounded-sm cursor-pointer hover:bg-accent"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setToolbarCollapsible(!toolbarCollapsible)
                  }}
                >
                  <span className="text-sm">Auto Hide Toolbar</span>
                  <Switch
                    checked={toolbarCollapsible}
                    onCheckedChange={setToolbarCollapsible}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Product Library</DropdownMenuItem>
                <DropdownMenuItem>Fixture Library</DropdownMenuItem>
                <DropdownMenuItem>Project Propertie...</DropdownMenuItem>
                <DropdownMenuItem>Object Properties</DropdownMenuItem>
                <DropdownMenuItem>Show/Hide</DropdownMenuItem>
                <DropdownMenuItem>Analysis</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem>View Properties</DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Floorplan View</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-40">
                <DropdownMenuItem>Floorplan</DropdownMenuItem>
                <DropdownMenuItem>Segment</DropdownMenuItem>
                <DropdownMenuItem>Fixture</DropdownMenuItem>
                <DropdownMenuItem>Position</DropdownMenuItem>
                <DropdownMenuItem>Drawing</DropdownMenuItem>
                <DropdownMenuItem>OLE Object</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              Zoom in <DropdownMenuShortcut>Ctrl++</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Zoom out <DropdownMenuShortcut>Ctrl+-</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Zoom to Fit <DropdownMenuShortcut>Ctrl+1</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Zoom Selection <DropdownMenuShortcut>Ctrl+2</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Refresh</DropdownMenuItem>
            <DropdownMenuItem>Draw Mode</DropdownMenuItem>
            <DropdownMenuItem>Save Picture</DropdownMenuItem>
            <DropdownMenuItem>Reload Bitmaps</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        {/* Build Menu */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Build</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-48">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Fixtures</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-44">
                <DropdownMenuItem>Shelf</DropdownMenuItem>
                <DropdownMenuItem>Chest</DropdownMenuItem>
                <DropdownMenuItem>Bin</DropdownMenuItem>
                <DropdownMenuItem>Rod</DropdownMenuItem>
                <DropdownMenuItem>Lateral Rod</DropdownMenuItem>
                <DropdownMenuItem>Curved Rod</DropdownMenuItem>
                <DropdownMenuItem>Jar</DropdownMenuItem>
                <DropdownMenuItem>Pegboard</DropdownMenuItem>
                <DropdownMenuItem>Multi-row Pegboard</DropdownMenuItem>
                <DropdownMenuItem>Polygonal Shelf</DropdownMenuItem>
                <DropdownMenuItem>Gravity Feed</DropdownMenuItem>
                <DropdownMenuItem>Obstruction</DropdownMenuItem>
                <DropdownMenuItem>Sign</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem>Products</DropdownMenuItem>
            <DropdownMenuItem>Position</DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Drawings</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-36">
                <DropdownMenuItem>Text</DropdownMenuItem>
                <DropdownMenuItem>Line</DropdownMenuItem>
                <DropdownMenuItem>Rectangle</DropdownMenuItem>
                <DropdownMenuItem>Circle</DropdownMenuItem>
                <DropdownMenuItem>Arc</DropdownMenuItem>
                <DropdownMenuItem>Polygon</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        {/* Analysis Menu */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Analysis</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-48">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Tables</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-40">
                <DropdownMenuItem>Create</DropdownMenuItem>
                <DropdownMenuItem>Open Presets</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Charts</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-40">
                <DropdownMenuItem>Create</DropdownMenuItem>
                <DropdownMenuItem>Open Presets</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Highlighting</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-40">
                <DropdownMenuItem>Create</DropdownMenuItem>
                <DropdownMenuItem onClick={openHighlightsPanel}>Open Presets</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Labels</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-40">
                <DropdownMenuItem>Create</DropdownMenuItem>
                <DropdownMenuItem>Open Presets</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        {/* Data Menu */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Data</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-44">
            <DropdownMenuItem>Import</DropdownMenuItem>
            <DropdownMenuItem>Export</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Sync</DropdownMenuItem>
            <DropdownMenuItem>Refresh Data</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        {/* Libraries Menu */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Libraries</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-44">
            <DropdownMenuItem>Product Library</DropdownMenuItem>
            <DropdownMenuItem>Fixture Library</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Manage Libraries</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        {/* 3D Menu */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>3D</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-44">
            <DropdownMenuItem>Front</DropdownMenuItem>
            <DropdownMenuItem>Side</DropdownMenuItem>
            <DropdownMenuItem>Top</DropdownMenuItem>
            <DropdownMenuItem>3D</DropdownMenuItem>
            <DropdownMenuItem>Split</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
