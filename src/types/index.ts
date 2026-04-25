export type Role = 'admin' | 'franchise'

export type OrderStatus = 'pending' | 'validated' | 'refused' | 'delivered'

export type Priority = 'normal' | 'urgent' | 'planned'

export type Category =
  | 'Viande'
  | 'Boulangerie'
  | 'Sauces'
  | 'Accompagnements'
  | 'Epices'
  | 'Emballage'
  | 'Boissons'
  | 'Produits_Laitiers'
  | 'Legumes'
  | 'Autres'

export type Unit = 'kg' | 'L' | 'unites' | 'sachets' | 'boites' | 'portions' | 'g'

export type StockStatus = 'available' | 'low' | 'out'

export interface StockItem {
  id: string
  name: string
  category: Category
  qty: number
  minQty: number
  unit: Unit
  icon?: string | null
  updatedAt: string
  createdAt: string
  status?: StockStatus
}

export interface Franchise {
  id: string
  name: string
  city: string
  createdAt: string
}

export interface User {
  id: string
  email: string
  name: string
  role: Role
  franchiseId?: string | null
  franchise?: Franchise | null
  createdAt: string
}

export interface Order {
  id: string
  orderId: string
  franchiseId: string
  franchise: Franchise
  stockItemId: string
  stockItem: StockItem
  qtyRequested: number
  status: OrderStatus
  priority: Priority
  note?: string | null
  createdAt: string
  updatedAt: string
}

export interface DashboardStats {
  totalItems: number
  totalQty: number
  pendingOrders: number
  deliveredOrders: number
  lowStockItems: StockItem[]
  recentOrders: Order[]
}

export type Language = 'fr' | 'ar' | 'en'
