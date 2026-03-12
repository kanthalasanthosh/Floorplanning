export interface Wall {
  id: string
  x1: number
  y1: number
  x2: number
  y2: number
  type: 'permanent' | 'temporary'
  thickness: number
}

export interface Column {
  id: string
  x: number
  y: number
  radius: number
}

export interface Entrance {
  id: string
  x: number
  y: number
  width: number
  rotation: number // degrees
  type: 'main' | 'emergency' | 'service'
  label: string
}

export interface Zone {
  id: string
  x: number
  y: number
  width: number
  height: number
  name: string
  type: 'selling' | 'backroom' | 'service' | 'checkout'
  department?: string
  color: string
  allocSqft: number
}

export interface Section {
  id: string
  fixtureId: string
  label: string        // "A", "B", "C" etc.
  offsetX: number      // offset from fixture left edge (fixture-local coords)
  width: number        // section width in same units as fixture
  shelfCount: number
}

export interface Fixture {
  id: string
  x: number
  y: number
  width: number
  height: number
  rotation: number
  type: 'gondola' | 'endcap' | 'cooler' | 'freezer' | 'display' | 'checkout-counter' | 'table'
  label: string
  sections: Section[]
}

export interface FloorplanData {
  storeWidth: number
  storeDepth: number
  totalSqft: number
  sellingArea: number
  nonSellingArea: number
  ceilingHeight: number
  gridSize: number
  walls: Wall[]
  columns: Column[]
  entrances: Entrance[]
  zones: Zone[]
  fixtures: Fixture[]
}

// Auto-generate sections for a fixture based on type and width
function generateSections(fixtureId: string, fixtureWidth: number, fixtureType: string): Section[] {
  const labels = ['A', 'B', 'C', 'D', 'E', 'F']
  let sectionCount = 1

  if (fixtureType === 'gondola') {
    if (fixtureWidth >= 120) sectionCount = 3
    else if (fixtureWidth >= 60) sectionCount = 2
  } else if (fixtureType === 'cooler' || fixtureType === 'freezer') {
    if (fixtureWidth >= 100) sectionCount = 2
  }
  // endcap, display, table, checkout-counter => 1 section

  const sectionWidth = fixtureWidth / sectionCount
  return Array.from({ length: sectionCount }, (_, i) => ({
    id: `${fixtureId}-sec-${labels[i]}`,
    fixtureId,
    label: labels[i],
    offsetX: i * sectionWidth,
    width: sectionWidth,
    shelfCount: fixtureType === 'gondola' ? 5 : fixtureType === 'cooler' || fixtureType === 'freezer' ? 4 : 3,
  }))
}

// Helper to create a fixture with auto-generated sections
function mkFixture(
  id: string, x: number, y: number, w: number, h: number, rotation: number,
  type: Fixture['type'], label: string
): Fixture {
  return { id, x, y, width: w, height: h, rotation, type, label, sections: generateSections(id, w, type) }
}

// Demo retail store floor plan
export const demoFloorplan: FloorplanData = {
  storeWidth: 800,
  storeDepth: 600,
  totalSqft: 48000,
  sellingArea: 36000,
  nonSellingArea: 12000,
  ceilingHeight: 16,
  gridSize: 20,

  walls: [
    // Outer walls
    { id: 'w-top', x1: 0, y1: 0, x2: 800, y2: 0, type: 'permanent', thickness: 8 },
    { id: 'w-bottom', x1: 0, y1: 600, x2: 800, y2: 600, type: 'permanent', thickness: 8 },
    { id: 'w-left', x1: 0, y1: 0, x2: 0, y2: 600, type: 'permanent', thickness: 8 },
    { id: 'w-right', x1: 800, y1: 0, x2: 800, y2: 600, type: 'permanent', thickness: 8 },
    // Backroom divider
    { id: 'w-back-1', x1: 0, y1: 480, x2: 340, y2: 480, type: 'permanent', thickness: 6 },
    { id: 'w-back-2', x1: 400, y1: 480, x2: 800, y2: 480, type: 'permanent', thickness: 6 },
    // Restroom walls
    { id: 'w-rest-1', x1: 700, y1: 480, x2: 700, y2: 600, type: 'permanent', thickness: 6 },
    { id: 'w-rest-2', x1: 700, y1: 540, x2: 800, y2: 540, type: 'permanent', thickness: 4 },
  ],

  columns: [
    { id: 'col-1', x: 200, y: 150, radius: 8 },
    { id: 'col-2', x: 400, y: 150, radius: 8 },
    { id: 'col-3', x: 600, y: 150, radius: 8 },
    { id: 'col-4', x: 200, y: 330, radius: 8 },
    { id: 'col-5', x: 400, y: 330, radius: 8 },
    { id: 'col-6', x: 600, y: 330, radius: 8 },
  ],

  entrances: [
    { id: 'ent-main', x: 400, y: 0, width: 80, rotation: 0, type: 'main', label: 'Main Entrance' },
    { id: 'ent-service', x: 370, y: 480, width: 60, rotation: 0, type: 'service', label: 'Service Door' },
    { id: 'ent-emergency-1', x: 0, y: 240, width: 40, rotation: 90, type: 'emergency', label: 'Emergency Exit' },
    { id: 'ent-emergency-2', x: 800, y: 240, width: 40, rotation: 90, type: 'emergency', label: 'Emergency Exit' },
  ],

  zones: [
    // Selling zones
    { id: 'z-produce', x: 40, y: 30, width: 200, height: 180, name: 'Fresh Produce', type: 'selling', department: 'Produce', color: '#86efac', allocSqft: 3600 },
    { id: 'z-bakery', x: 260, y: 30, width: 180, height: 180, name: 'Bakery & Deli', type: 'selling', department: 'Bakery', color: '#fde68a', allocSqft: 3240 },
    { id: 'z-dairy', x: 460, y: 30, width: 160, height: 180, name: 'Dairy & Eggs', type: 'selling', department: 'Dairy', color: '#bfdbfe', allocSqft: 2880 },
    { id: 'z-frozen', x: 640, y: 30, width: 140, height: 180, name: 'Frozen Foods', type: 'selling', department: 'Frozen', color: '#c7d2fe', allocSqft: 2520 },
    { id: 'z-grocery', x: 40, y: 230, width: 350, height: 230, name: 'Grocery Aisles', type: 'selling', department: 'Grocery', color: '#fecaca', allocSqft: 8050 },
    { id: 'z-beverages', x: 410, y: 230, width: 170, height: 230, name: 'Beverages', type: 'selling', department: 'Beverages', color: '#fed7aa', allocSqft: 3910 },
    { id: 'z-hba', x: 600, y: 230, width: 180, height: 230, name: 'Health & Beauty', type: 'selling', department: 'HBA', color: '#fbcfe8', allocSqft: 4140 },
    // Checkout
    { id: 'z-checkout', x: 120, y: 8, width: 240, height: 18, name: 'Checkout', type: 'checkout', color: '#d1d5db', allocSqft: 1800 },
    // Backroom
    { id: 'z-backroom', x: 10, y: 490, width: 320, height: 100, name: 'Backroom / Storage', type: 'backroom', color: '#e2e8f0', allocSqft: 8000 },
    // Service areas
    { id: 'z-office', x: 410, y: 490, width: 280, height: 100, name: 'Manager Office', type: 'service', color: '#e0e7ff', allocSqft: 2000 },
    { id: 'z-restroom-m', x: 710, y: 490, width: 80, height: 42, name: 'Restroom (M)', type: 'service', color: '#e0f2fe', allocSqft: 400 },
    { id: 'z-restroom-f', x: 710, y: 548, width: 80, height: 42, name: 'Restroom (F)', type: 'service', color: '#fce7f3', allocSqft: 400 },
  ],

  fixtures: [
    // Produce area fixtures
    mkFixture('f-produce-1', 60, 60, 70, 20, 0, 'table', 'Produce Table 1'),
    mkFixture('f-produce-2', 60, 100, 70, 20, 0, 'table', 'Produce Table 2'),
    mkFixture('f-produce-3', 60, 140, 70, 20, 0, 'table', 'Produce Table 3'),
    mkFixture('f-produce-4', 155, 60, 70, 20, 0, 'display', 'Fruit Display'),
    mkFixture('f-produce-5', 155, 100, 70, 20, 0, 'display', 'Veggie Display'),
    mkFixture('f-produce-6', 155, 140, 70, 20, 0, 'display', 'Organic Display'),
    // Bakery
    mkFixture('f-bakery-1', 280, 55, 60, 16, 0, 'display', 'Bread Shelf'),
    mkFixture('f-bakery-2', 280, 90, 60, 16, 0, 'display', 'Pastry Case'),
    mkFixture('f-bakery-3', 280, 125, 60, 16, 0, 'display', 'Deli Counter'),
    mkFixture('f-bakery-4', 360, 55, 60, 16, 0, 'display', 'Cake Display'),
    mkFixture('f-bakery-5', 360, 90, 60, 16, 0, 'display', 'Rolls'),
    // Dairy coolers
    mkFixture('f-dairy-1', 475, 50, 120, 22, 0, 'cooler', 'Milk Cooler'),
    mkFixture('f-dairy-2', 475, 90, 120, 22, 0, 'cooler', 'Yogurt Cooler'),
    mkFixture('f-dairy-3', 475, 130, 120, 22, 0, 'cooler', 'Cheese Cooler'),
    mkFixture('f-dairy-4', 475, 170, 120, 22, 0, 'cooler', 'Egg Section'),
    // Frozen
    mkFixture('f-frozen-1', 655, 50, 110, 22, 0, 'freezer', 'Freezer Aisle 1'),
    mkFixture('f-frozen-2', 655, 90, 110, 22, 0, 'freezer', 'Freezer Aisle 2'),
    mkFixture('f-frozen-3', 655, 130, 110, 22, 0, 'freezer', 'Freezer Aisle 3'),
    mkFixture('f-frozen-4', 655, 170, 110, 22, 0, 'freezer', 'Ice Cream'),
    // Grocery gondolas
    mkFixture('f-groc-1', 60, 250, 140, 16, 0, 'gondola', 'Aisle 1 - Cereals'),
    mkFixture('f-groc-2', 60, 282, 140, 16, 0, 'gondola', 'Aisle 2 - Snacks'),
    mkFixture('f-groc-3', 60, 314, 140, 16, 0, 'gondola', 'Aisle 3 - Canned'),
    mkFixture('f-groc-4', 60, 346, 140, 16, 0, 'gondola', 'Aisle 4 - Baking'),
    mkFixture('f-groc-5', 60, 378, 140, 16, 0, 'gondola', 'Aisle 5 - Condiments'),
    mkFixture('f-groc-6', 60, 410, 140, 16, 0, 'gondola', 'Aisle 6 - Pasta'),
    mkFixture('f-groc-7', 230, 250, 140, 16, 0, 'gondola', 'Aisle 7 - Rice'),
    mkFixture('f-groc-8', 230, 282, 140, 16, 0, 'gondola', 'Aisle 8 - Spices'),
    mkFixture('f-groc-9', 230, 314, 140, 16, 0, 'gondola', 'Aisle 9 - Oils'),
    mkFixture('f-groc-10', 230, 346, 140, 16, 0, 'gondola', 'Aisle 10 - Sauces'),
    mkFixture('f-groc-11', 230, 378, 140, 16, 0, 'gondola', 'Aisle 11 - Coffee'),
    mkFixture('f-groc-12', 230, 410, 140, 16, 0, 'gondola', 'Aisle 12 - Tea'),
    // Beverage gondolas
    mkFixture('f-bev-1', 425, 250, 140, 16, 0, 'gondola', 'Sodas'),
    mkFixture('f-bev-2', 425, 282, 140, 16, 0, 'gondola', 'Water'),
    mkFixture('f-bev-3', 425, 314, 140, 16, 0, 'gondola', 'Juice'),
    mkFixture('f-bev-4', 425, 346, 140, 16, 0, 'gondola', 'Sports Drinks'),
    mkFixture('f-bev-5', 425, 378, 140, 16, 0, 'gondola', 'Energy Drinks'),
    mkFixture('f-bev-6', 425, 410, 140, 16, 0, 'gondola', 'Craft Beverages'),
    // HBA gondolas
    mkFixture('f-hba-1', 615, 250, 150, 16, 0, 'gondola', 'Skincare'),
    mkFixture('f-hba-2', 615, 282, 150, 16, 0, 'gondola', 'Haircare'),
    mkFixture('f-hba-3', 615, 314, 150, 16, 0, 'gondola', 'Oral Care'),
    mkFixture('f-hba-4', 615, 346, 150, 16, 0, 'gondola', 'Vitamins'),
    mkFixture('f-hba-5', 615, 378, 150, 16, 0, 'gondola', 'First Aid'),
    mkFixture('f-hba-6', 615, 410, 150, 16, 0, 'gondola', 'Personal Care'),
    // Checkout counters
    mkFixture('f-checkout-1', 130, 10, 40, 14, 0, 'checkout-counter', 'Register 1'),
    mkFixture('f-checkout-2', 180, 10, 40, 14, 0, 'checkout-counter', 'Register 2'),
    mkFixture('f-checkout-3', 230, 10, 40, 14, 0, 'checkout-counter', 'Register 3'),
    mkFixture('f-checkout-4', 280, 10, 40, 14, 0, 'checkout-counter', 'Register 4'),
    mkFixture('f-checkout-5', 330, 10, 40, 14, 0, 'checkout-counter', 'Self Checkout'),
    // Endcaps
    mkFixture('f-endcap-1', 200, 250, 20, 16, 0, 'endcap', 'Promo Endcap'),
    mkFixture('f-endcap-2', 200, 410, 20, 16, 0, 'endcap', 'Seasonal Endcap'),
    mkFixture('f-endcap-3', 370, 250, 20, 16, 0, 'endcap', 'New Items'),
    mkFixture('f-endcap-4', 565, 250, 20, 16, 0, 'endcap', 'Sale Endcap'),
  ],
}

// Colors for fixture types
export const fixtureColors: Record<string, { fill: string; stroke: string }> = {
  'gondola':          { fill: '#94a3b8', stroke: '#64748b' },
  'endcap':           { fill: '#f59e0b', stroke: '#d97706' },
  'cooler':           { fill: '#38bdf8', stroke: '#0284c7' },
  'freezer':          { fill: '#818cf8', stroke: '#6366f1' },
  'display':          { fill: '#a78bfa', stroke: '#7c3aed' },
  'checkout-counter': { fill: '#fb923c', stroke: '#ea580c' },
  'table':            { fill: '#4ade80', stroke: '#16a34a' },
}
