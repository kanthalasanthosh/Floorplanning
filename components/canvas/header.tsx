'use client'

import { ChevronDown, LayoutGrid, Bell, PanelRightOpen, MessageCircle, Sun, Moon, Settings, LogOut, User } from 'lucide-react'
import { useTheme } from 'next-themes'
import { MainMenu } from './main-menu'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { useProjectStore } from '@/lib/canvas/project-store'
import { useUIStore, demoFloorplans } from '@/lib/canvas/ui-store'
import { useNavigationStore } from '@/lib/canvas/navigation-store'
import { cn } from '@/lib/utils'

export function Header() {
  const project = useProjectStore((s) => s.project)
  const { theme, setTheme } = useTheme()
  
  return (
    <header className="flex items-center justify-between h-[38px] px-4 bg-[#0a1628]">
      {/* Left - Logo and Title */}
      <div className="flex items-center gap-2">
        {/* User Avatar Icon */}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white/60">
          <path fillRule="evenodd" clipRule="evenodd" d="M12 15.7931C13.7134 15.7931 15.1034 17.1832 15.1034 18.8966C15.1034 20.6099 13.7134 22 12 22C10.2866 22 8.90463 20.618 8.89655 18.8966C8.89655 17.1832 10.2866 15.7931 12 15.7931ZM18.7955 8.89655C20.5647 8.89655 22 10.2866 22 12C22 13.7134 20.5647 15.1034 18.7955 15.1034C18.3115 15.1034 17.8525 14.9984 17.4353 14.8125L12.7955 12.695L12.6994 12.6433C12.4854 12.5084 12.3448 12.2768 12.3448 12.0081C12.3448 11.7091 12.5284 11.4423 12.7955 11.305L17.4353 9.1875L17.6444 9.10141C18.0004 8.96951 18.3922 8.89655 18.7955 8.89655ZM5.20448 8.89655C5.68849 8.89655 6.14747 9.00175 6.56472 9.18788L11.2045 11.3081L11.3006 11.3599C11.5146 11.495 11.6552 11.7269 11.6552 11.996C11.6552 12.3035 11.4716 12.5624 11.2045 12.6919L6.56472 14.8121L6.35559 14.8983C5.99958 15.0304 5.60782 15.1034 5.20448 15.1034C3.43534 15.1034 2 13.7115 2 11.996C2 10.2804 3.43534 8.89655 5.20448 8.89655ZM12 2C13.7134 2 15.1034 3.39009 15.1034 5.10345C15.1034 6.81681 13.7134 8.2069 12 8.2069C10.2866 8.2069 8.89655 6.81681 8.89655 5.10345C8.89655 3.39009 10.2866 2 12 2Z" fill="currentColor"/>
        </svg>
        
        <span className="text-sm font-medium text-white/80">Floor Planning</span>
      </div>
      
      {/* Right - Actions */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-medium text-emerald-400 border border-emerald-400/80 rounded px-2 py-0.5">DEV</span>
        
        <Button variant="ghost" size="icon" className="size-7 text-white/60 hover:text-white hover:bg-white/10">
          <MessageCircle className="size-4" />
        </Button>
        
        <Button variant="ghost" size="icon" className="size-7 text-white/60 hover:text-white hover:bg-white/10">
          <Bell className="size-4" />
        </Button>
        
        {/* Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="focus:outline-none focus:ring-2 focus:ring-ring rounded-full">
              <Avatar className="size-7 ml-1 ring-2 ring-white/20 cursor-pointer hover:ring-white/40 transition-all">
                <AvatarFallback className="text-xs bg-gradient-to-br from-orange-400 to-pink-500 text-white">U</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 mt-2 bg-popover border-border">
            {/* User Info */}
            <div className="px-2 py-1.5 border-b border-border">
              <p className="text-sm font-medium text-foreground">User</p>
              <p className="text-xs text-muted-foreground">user@example.com</p>
            </div>
            
            {/* Theme Toggle */}
            <div className="px-2 py-1.5">
              <p className="text-xs text-muted-foreground mb-2">Appearance</p>
              <div className="flex gap-1">
                <Button
                  variant={theme === 'light' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setTheme('light')}
                  className="flex-1 justify-start gap-2"
                >
                  <Sun className="size-4" />
                  Light
                </Button>
                <Button
                  variant={theme === 'dark' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setTheme('dark')}
                  className="flex-1 justify-start gap-2"
                >
                  <Moon className="size-4" />
                  Dark
                </Button>
              </div>
            </div>
            
            <DropdownMenuSeparator />
            
            {/* Settings */}
            <DropdownMenuItem className="cursor-pointer">
              <User className="mr-2 size-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer">
              <Settings className="mr-2 size-4" />
              Settings
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
            
            {/* Logout */}
            <DropdownMenuItem className="cursor-pointer text-red-500 focus:text-red-500">
              <LogOut className="mr-2 size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

export function ProjectHeader() {
  const project = useProjectStore((s) => s.project)
  const isPanelOpen = useUIStore((s) => s.isFloorplansPanelOpen)
  const toggleFloorplansPanel = useUIStore((s) => s.toggleFloorplansPanel)
  const selectedFloorplanId = useUIStore((s) => s.selectedFloorplanId)
  const navigateToHome = useNavigationStore((s) => s.navigateToHome)
  const selectedFloorplan = demoFloorplans.find(fp => fp.id === selectedFloorplanId)
  
  // Hide toolbar when panel is open
  if (isPanelOpen) return null
  
  return (
    <div className="absolute top-4 left-4 z-10">
      <div className="toolbar flex items-center gap-2">
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                className="toolbar-icon-btn"
                onClick={() => navigateToHome('recents')}
              >
                <LayoutGrid className="text-foreground" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Home</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <MainMenu>
          <button className="toolbar-icon-btn">
            <ChevronDown className="size-4 text-muted-foreground" />
          </button>
        </MainMenu>
        
        <span className="font-medium text-foreground px-1">{selectedFloorplan?.name ?? project?.name ?? 'Untitled Project'}</span>
        
        <button className="toolbar-icon-btn" onClick={toggleFloorplansPanel}>
          <PanelRightOpen className="text-foreground" />
        </button>
      </div>
    </div>
  )
}

export function CollaboratorsHeader() {
  const project = useProjectStore((s) => s.project)
  const isRightPanelOpen = useUIStore((s) => s.isRightPanelOpen)
  const pinnedPanels = useUIStore((s) => s.pinnedPanels)
  const rightPanelColumns = useUIStore((s) => s.rightPanelColumns)
  const isCommentModeActive = useUIStore((s) => s.isCommentModeActive)
  const toggleCommentMode = useUIStore((s) => s.toggleCommentMode)
  const collaborators = project?.collaborators ?? []
  
  // Calculate right position based on unified panel (200px per column)
  const getRightPosition = () => {
    if (isRightPanelOpen && pinnedPanels.length > 0) {
      return `${rightPanelColumns * 200 + 8}px`
    }
    return '16px'
  }
  
  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="absolute top-4 z-10 transition-all duration-300"
        style={{ right: getRightPosition() }}
      >
        <div className="toolbar flex items-center gap-2">
          {/* Live collaborators with tooltips */}
          <div className="flex -space-x-2 ml-1">
            {collaborators.slice(0, 3).map((collab) => (
              <Tooltip key={collab.id}>
                <TooltipTrigger asChild>
                  <Avatar 
                    className="size-8 border-2 border-card cursor-pointer hover:z-10 hover:scale-110 transition-transform"
                    style={{ backgroundColor: collab.color }}
                  >
                    <AvatarFallback 
                      className="text-xs font-medium"
                      style={{ backgroundColor: collab.color, color: 'white' }}
                    >
                      {collab.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="font-medium">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-2 h-2 rounded-full animate-pulse"
                      style={{ backgroundColor: collab.color }}
                    />
                    {collab.name}
                    <span className="text-muted-foreground text-xs">(Active)</span>
                  </div>
                </TooltipContent>
              </Tooltip>
            ))}
            {collaborators.length > 3 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Avatar className="size-8 border-2 border-card bg-muted cursor-pointer hover:z-10 hover:scale-110 transition-transform">
                    <AvatarFallback className="text-xs text-muted-foreground">
                      +{collaborators.length - 3}
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <div className="space-y-1">
                    {collaborators.slice(3).map((collab) => (
                      <div key={collab.id} className="flex items-center gap-2">
                        <div 
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: collab.color }}
                        />
                        <span className="text-sm">{collab.name}</span>
                      </div>
                    ))}
                  </div>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
          
          {/* Comment mode toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                className={cn(
                  "toolbar-icon-btn transition-colors",
                  isCommentModeActive && "bg-primary text-primary-foreground hover:bg-primary/90"
                )}
                onClick={toggleCommentMode}
              >
                <MessageCircle className={isCommentModeActive ? "text-primary-foreground" : "text-foreground"} />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {isCommentModeActive ? 'Exit comment mode' : 'Start commenting'}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  )
}
