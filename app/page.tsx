'use client'

import { SpacePlanningCanvas } from '@/components/canvas/space-planning-canvas'
import { HomeLayout } from '@/components/home/home-layout'
import { Header } from '@/components/canvas/header'
import { useNavigationStore } from '@/lib/canvas/navigation-store'

export default function Page() {
  const currentView = useNavigationStore((s) => s.currentView)
  
  if (currentView === 'home') {
    return (
      <div className="flex flex-col h-screen bg-background">
        {/* Top Header - same dark header */}
        <Header />
        
        {/* Main Content Area with Dark Shell */}
        <div className="flex-1 relative overflow-hidden bg-[#0a1628] p-1">
          <div className="absolute inset-1 rounded-xl bg-background overflow-hidden">
            <HomeLayout />
          </div>
        </div>
      </div>
    )
  }
  
  return <SpacePlanningCanvas />
}
