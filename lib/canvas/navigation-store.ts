'use client'

import { create } from 'zustand'

export type NavigationView = 'canvas' | 'home'
export type HomeTab = 'recents' | 'collection' | 'projects' | 'floorplans'

export interface NavigationStore {
  currentView: NavigationView
  homeTab: HomeTab
  setCurrentView: (view: NavigationView) => void
  setHomeTab: (tab: HomeTab) => void
  navigateToHome: (tab?: HomeTab) => void
  navigateToCanvas: () => void
}

export const useNavigationStore = create<NavigationStore>((set) => ({
  currentView: 'canvas',
  homeTab: 'recents',
  
  setCurrentView: (view) => set({ currentView: view }),
  setHomeTab: (tab) => set({ homeTab: tab }),
  
  navigateToHome: (tab) => set({ 
    currentView: 'home', 
    homeTab: tab ?? 'recents' 
  }),
  
  navigateToCanvas: () => set({ currentView: 'canvas' }),
}))

// Demo data types
export interface RecentItem {
  id: string
  name: string
  type: 'project' | 'optimizer' | 'floorplan'
  category: string
  status: 'Ongoing' | 'In Progress' | 'Completed' | 'New'
  lastModified: string
}

export interface CollectionItem {
  id: string
  name: string
  code: string
  thumbnail: string
  folderCount: number
  itemCount: number
}

export interface ProjectItem {
  id: string
  name: string
  category: string
  status: 'Ongoing' | 'In Progress' | 'Completed' | 'New'
  lastModified: string
}

export interface FloorplanItem {
  id: string
  name: string
  store: string
  format: string
  status: 'New' | 'In Progress' | 'Completed' | 'Draft' | 'Approved'
  version: number
  sellingArea: string
  salesPerSqft: string
  allocPercent: string
  risk: 'Low' | 'Medium' | 'High'
  lastModified: string
}

export interface StoreLocation {
  id: string
  name: string
  city: string
  state: string
  region: string
  lat: number
  lng: number
  format: string
  totalSqft: number
  floorplanIds: string[]
  completionPercent: number
  salesPerSqft: string
  riskScore: 'Low' | 'Medium' | 'High'
  status: 'Published' | 'In Review' | 'Draft' | 'Archived'
}

export const demoStoreLocations: StoreLocation[] = [
  { id: 's1', name: 'Downtown Flagship', city: 'New York', state: 'NY', region: 'Northeast', lat: 40.7128, lng: -74.0060, format: 'Superstore', totalSqft: 45000, floorplanIds: ['1', '4', '9'], completionPercent: 85, salesPerSqft: '$620', riskScore: 'Low', status: 'Published' },
  { id: 's2', name: 'Westfield Mall', city: 'Los Angeles', state: 'CA', region: 'West', lat: 34.0522, lng: -118.2437, format: 'Express', totalSqft: 18000, floorplanIds: ['2', '6'], completionPercent: 62, salesPerSqft: '$890', riskScore: 'Medium', status: 'In Review' },
  { id: 's3', name: 'Harbor Point', city: 'Miami', state: 'FL', region: 'Southeast', lat: 25.7617, lng: -80.1918, format: 'Superstore', totalSqft: 38000, floorplanIds: ['3', '7'], completionPercent: 34, salesPerSqft: '$384', riskScore: 'High', status: 'Draft' },
  { id: 's4', name: 'Northgate Center', city: 'Chicago', state: 'IL', region: 'Midwest', lat: 41.8781, lng: -87.6298, format: 'Standard', totalSqft: 28000, floorplanIds: ['5', '8'], completionPercent: 71, salesPerSqft: '$418', riskScore: 'Low', status: 'Published' },
  { id: 's5', name: 'Eastside Plaza', city: 'Houston', state: 'TX', region: 'South', lat: 29.7604, lng: -95.3698, format: 'Standard', totalSqft: 22000, floorplanIds: ['10'], completionPercent: 15, salesPerSqft: '$780', riskScore: 'Medium', status: 'Draft' },
  { id: 's6', name: 'Pacific Heights', city: 'San Francisco', state: 'CA', region: 'West', lat: 37.7749, lng: -122.4194, format: 'Express', totalSqft: 12000, floorplanIds: [], completionPercent: 92, salesPerSqft: '$1,100', riskScore: 'Low', status: 'Published' },
  { id: 's7', name: 'Lakefront Store', city: 'Seattle', state: 'WA', region: 'West', lat: 47.6062, lng: -122.3321, format: 'Superstore', totalSqft: 42000, floorplanIds: [], completionPercent: 58, salesPerSqft: '$520', riskScore: 'Medium', status: 'In Review' },
  { id: 's8', name: 'Peachtree Plaza', city: 'Atlanta', state: 'GA', region: 'Southeast', lat: 33.7490, lng: -84.3880, format: 'Standard', totalSqft: 26000, floorplanIds: [], completionPercent: 45, salesPerSqft: '$395', riskScore: 'High', status: 'Draft' },
  { id: 's9', name: 'Liberty Market', city: 'Philadelphia', state: 'PA', region: 'Northeast', lat: 39.9526, lng: -75.1652, format: 'Superstore', totalSqft: 35000, floorplanIds: [], completionPercent: 78, salesPerSqft: '$510', riskScore: 'Low', status: 'Published' },
  { id: 's10', name: 'Desert Springs', city: 'Phoenix', state: 'AZ', region: 'West', lat: 33.4484, lng: -112.0740, format: 'Standard', totalSqft: 20000, floorplanIds: [], completionPercent: 28, salesPerSqft: '$340', riskScore: 'High', status: 'In Review' },
  { id: 's11', name: 'Rocky Mountain', city: 'Denver', state: 'CO', region: 'West', lat: 39.7392, lng: -104.9903, format: 'Express', totalSqft: 15000, floorplanIds: [], completionPercent: 88, salesPerSqft: '$680', riskScore: 'Low', status: 'Published' },
  { id: 's12', name: 'Capital Center', city: 'Washington', state: 'DC', region: 'Northeast', lat: 38.9072, lng: -77.0369, format: 'Superstore', totalSqft: 40000, floorplanIds: [], completionPercent: 55, salesPerSqft: '$590', riskScore: 'Medium', status: 'In Review' },
  { id: 's13', name: 'Motor City Mall', city: 'Detroit', state: 'MI', region: 'Midwest', lat: 42.3314, lng: -83.0458, format: 'Standard', totalSqft: 24000, floorplanIds: [], completionPercent: 40, salesPerSqft: '$310', riskScore: 'High', status: 'Draft' },
  { id: 's14', name: 'Gateway Plaza', city: 'Dallas', state: 'TX', region: 'South', lat: 32.7767, lng: -96.7970, format: 'Superstore', totalSqft: 36000, floorplanIds: [], completionPercent: 67, salesPerSqft: '$455', riskScore: 'Low', status: 'Published' },
  { id: 's15', name: 'Bayshore Center', city: 'Boston', state: 'MA', region: 'Northeast', lat: 42.3601, lng: -71.0589, format: 'Express', totalSqft: 14000, floorplanIds: [], completionPercent: 95, salesPerSqft: '$920', riskScore: 'Low', status: 'Published' },
  { id: 's16', name: 'Twin Cities Hub', city: 'Minneapolis', state: 'MN', region: 'Midwest', lat: 44.9778, lng: -93.2650, format: 'Standard', totalSqft: 25000, floorplanIds: [], completionPercent: 52, salesPerSqft: '$410', riskScore: 'Medium', status: 'In Review' },
]

// Demo data
export const demoRecentItems: RecentItem[] = [
  { id: '1', name: 'Frosted Flakes Galore - Q4', type: 'optimizer', category: 'Breakfast', status: 'Ongoing', lastModified: '07/08/2025' },
  { id: '2', name: 'Breakfast Cereals - Q3 2025', type: 'optimizer', category: 'Breakfast', status: 'Ongoing', lastModified: '07/08/2025' },
  { id: '3', name: 'Frosted Flakes Galore - Q4', type: 'optimizer', category: 'Breakfast', status: 'Ongoing', lastModified: '07/08/2025' },
  { id: '4', name: 'Nutty Nibbles', type: 'project', category: 'Breakfast', status: 'Ongoing', lastModified: '07/08/2025' },
  { id: '5', name: 'Nutty Nibbles', type: 'project', category: 'Breakfast', status: 'Ongoing', lastModified: '07/08/2025' },
  { id: '6', name: 'Main Entrance Layout', type: 'floorplan', category: 'Retail', status: 'In Progress', lastModified: '02/12/2026' },
  { id: '7', name: 'Grocery Aisle West', type: 'floorplan', category: 'Grocery', status: 'In Progress', lastModified: '02/10/2026' },
]

export const demoCollectionItems: CollectionItem[] = [
  { id: '1', name: 'WATER', code: '10840', thumbnail: '/planogram-thumb.jpg', folderCount: 1, itemCount: 126 },
  { id: '2', name: 'COLA CARBONATES', code: '10900', thumbnail: '/planogram-thumb.jpg', folderCount: 1, itemCount: 89 },
  { id: '3', name: 'FLAVOURED CARBONATES', code: '10920', thumbnail: '/planogram-thumb.jpg', folderCount: 0, itemCount: 235 },
  { id: '4', name: 'UHT JUICE', code: '11210', thumbnail: '/planogram-thumb.jpg', folderCount: 0, itemCount: 48 },
  { id: '5', name: 'LUNCHBOX DRINKS', code: '11220', thumbnail: '/planogram-thumb.jpg', folderCount: 0, itemCount: 24 },
  { id: '6', name: 'WHITE WINES', code: '17530', thumbnail: '/planogram-thumb.jpg', folderCount: 0, itemCount: 158 },
  { id: '7', name: 'ROSE WINE', code: '17540', thumbnail: '/planogram-thumb.jpg', folderCount: 0, itemCount: 10 },
  { id: '8', name: 'SPARKLING WINE', code: '17570', thumbnail: '/planogram-thumb.jpg', folderCount: 0, itemCount: 260 },
  { id: '9', name: 'SPIRITS & FORT WINES', code: '17630', thumbnail: '/planogram-thumb.jpg', folderCount: 0, itemCount: 640 },
  { id: '10', name: 'LAGERS', code: '17701', thumbnail: '/planogram-thumb.jpg', folderCount: 0, itemCount: 60 },
  { id: '11', name: 'CRAFT BEER', code: '17711', thumbnail: '/planogram-thumb.jpg', folderCount: 0, itemCount: 74 },
  { id: '12', name: 'ALES', code: '17721', thumbnail: '/planogram-thumb.jpg', folderCount: 2, itemCount: 3526 },
]

export const demoFloorplanItems: FloorplanItem[] = [
  { id: '1', name: 'Main Entrance Layout', store: 'Downtown Flagship', format: 'Superstore', status: 'Approved', version: 3, sellingArea: '12,400 sqft', salesPerSqft: '$485', allocPercent: '18.2%', risk: 'Low', lastModified: '02/14/2026' },
  { id: '2', name: 'Grocery Aisle West', store: 'Westfield Mall', format: 'Express', status: 'In Progress', version: 2, sellingArea: '4,800 sqft', salesPerSqft: '$612', allocPercent: '9.5%', risk: 'Medium', lastModified: '02/12/2026' },
  { id: '3', name: 'Fresh Produce Section', store: 'Harbor Point', format: 'Superstore', status: 'Draft', version: 1, sellingArea: '8,200 sqft', salesPerSqft: '$378', allocPercent: '14.1%', risk: 'High', lastModified: '02/10/2026' },
  { id: '4', name: 'Checkout Zone Redesign', store: 'Downtown Flagship', format: 'Superstore', status: 'In Progress', version: 5, sellingArea: '2,100 sqft', salesPerSqft: '$920', allocPercent: '4.2%', risk: 'Low', lastModified: '02/09/2026' },
  { id: '5', name: 'Bakery & Deli Corner', store: 'Northgate Center', format: 'Standard', status: 'Approved', version: 2, sellingArea: '3,600 sqft', salesPerSqft: '$540', allocPercent: '7.8%', risk: 'Low', lastModified: '02/07/2026' },
  { id: '6', name: 'Electronics Wing', store: 'Westfield Mall', format: 'Express', status: 'New', version: 1, sellingArea: '6,500 sqft', salesPerSqft: '$1,240', allocPercent: '12.3%', risk: 'Medium', lastModified: '02/05/2026' },
  { id: '7', name: 'Seasonal Display Area', store: 'Harbor Point', format: 'Standard', status: 'Completed', version: 4, sellingArea: '1,800 sqft', salesPerSqft: '$390', allocPercent: '3.1%', risk: 'High', lastModified: '01/28/2026' },
  { id: '8', name: 'Home & Garden Layout', store: 'Northgate Center', format: 'Superstore', status: 'In Progress', version: 3, sellingArea: '9,100 sqft', salesPerSqft: '$295', allocPercent: '15.6%', risk: 'Medium', lastModified: '01/25/2026' },
  { id: '9', name: 'Frozen Foods Corridor', store: 'Downtown Flagship', format: 'Superstore', status: 'Approved', version: 6, sellingArea: '5,400 sqft', salesPerSqft: '$445', allocPercent: '10.8%', risk: 'Low', lastModified: '01/20/2026' },
  { id: '10', name: 'Pharmacy & Wellness', store: 'Eastside Plaza', format: 'Standard', status: 'Draft', version: 1, sellingArea: '2,900 sqft', salesPerSqft: '$780', allocPercent: '5.4%', risk: 'Medium', lastModified: '01/18/2026' },
]
