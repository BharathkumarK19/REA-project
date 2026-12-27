export interface MenuItem {
  id: string
  name: string
  price: number
  category: string
}

export interface OrderItem {
  name: string
  price: number
  qty: number
}

export type OrderStatus = 'Pending' | 'Preparing' | 'Completed'

export interface Order {
  id: string
  items: OrderItem[]
  total: number
  status: OrderStatus
  /** Payment status — separate from preparation status. */
  paid: boolean
  createdAt: string
}
