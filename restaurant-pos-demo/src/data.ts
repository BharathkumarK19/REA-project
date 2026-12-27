import type { MenuItem, Order, OrderItem, OrderStatus } from './types'

const MENU_KEY = 'pos-demo-menu'
const ORDERS_KEY = 'pos-demo-orders'

const seedMenu: MenuItem[] = [
  { id: 'm1', name: 'Margherita Pizza', price: 249, category: 'Pizza' },
  { id: 'm2', name: 'Paneer Tikka', price: 299, category: 'Starters' },
  { id: 'm3', name: 'Veggie Burger', price: 199, category: 'Burgers' },
  { id: 'm4', name: 'Masala Dosa', price: 149, category: 'South Indian' },
  { id: 'm5', name: 'Cold Brew Coffee', price: 129, category: 'Beverages' },
  { id: 'm6', name: 'Gulab Jamun', price: 89, category: 'Desserts' },
  { id: 'm7', name: 'Cheesy Garlic Bread', price: 159, category: 'Starters' },
  { id: 'm8', name: 'Pasta Alfredo', price: 229, category: 'Pasta' },
]

function seedOrders(): Order[] {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const iso = (offsetDays: number, hh: number, mm: number) => {
    const d = new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000)
    return `${d.toISOString().slice(0, 10)}T${pad(hh)}:${pad(mm)}:00.000Z`
  }
  return [
    {
      id: 'o1',
      items: [
        { name: 'Margherita Pizza', price: 249, qty: 2 },
        { name: 'Cold Brew Coffee', price: 129, qty: 1 },
      ],
      total: 627,
      status: 'Completed',
      paid: true,
      createdAt: iso(-2, 12, 30),
    },
    {
      id: 'o2',
      items: [
        { name: 'Paneer Tikka', price: 299, qty: 1 },
        { name: 'Masala Dosa', price: 149, qty: 2 },
      ],
      total: 597,
      status: 'Preparing',
      paid: false,
      createdAt: iso(-1, 19, 15),
    },
    {
      id: 'o3',
      items: [{ name: 'Veggie Burger', price: 199, qty: 3 }],
      total: 597,
      status: 'Pending',
      paid: true,
      createdAt: iso(0, now.getUTCHours(), now.getUTCMinutes()),
    },
  ]
}

/** Validates a stored menu entry; invalid entries are dropped. */
function isValidMenuItem(value: unknown): value is MenuItem {
  if (typeof value !== 'object' || value === null) return false
  const m = value as Record<string, unknown>
  return (
    typeof m.id === 'string' &&
    m.id.length > 0 &&
    typeof m.name === 'string' &&
    m.name.length > 0 &&
    typeof m.category === 'string' &&
    typeof m.price === 'number' &&
    Number.isFinite(m.price) &&
    m.price >= 0
  )
}

/** Normalizes a stored order; returns null if unusable. Migrates missing `paid` to false. */
function normalizeOrder(value: unknown): Order | null {
  if (typeof value !== 'object' || value === null) return null
  const o = value as Record<string, unknown>
  if (typeof o.id !== 'string' || o.id.length === 0) return null
  if (!Array.isArray(o.items)) return null
  const items: OrderItem[] = []
  for (const raw of o.items) {
    if (typeof raw !== 'object' || raw === null) continue
    const it = raw as Record<string, unknown>
    if (typeof it.name !== 'string' || typeof it.price !== 'number' || typeof it.qty !== 'number') continue
    if (!Number.isFinite(it.price) || !Number.isFinite(it.qty) || it.qty <= 0) continue
    items.push({ name: it.name, price: it.price, qty: it.qty })
  }
  if (items.length === 0) return null
  const total =
    typeof o.total === 'number' && Number.isFinite(o.total)
      ? o.total
      : items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const status: OrderStatus =
    o.status === 'Preparing' || o.status === 'Completed' ? o.status : 'Pending'
  const paid = typeof o.paid === 'boolean' ? o.paid : false
  const createdAt = typeof o.createdAt === 'string' ? o.createdAt : new Date().toISOString()
  return { id: o.id, items, total, status, paid, createdAt }
}

export function loadMenu(): MenuItem[] {
  let menu: MenuItem[] | null = null
  try {
    const raw = localStorage.getItem(MENU_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        const valid = parsed.filter(isValidMenuItem)
        // Only accept the stored data if at least one entry survived validation
        // or the user deliberately emptied the menu (empty array stored cleanly).
        if (valid.length > 0 || parsed.length === 0) menu = valid
      }
    }
  } catch {
    /* corrupt JSON — fall through to seed */
  }
  if (menu === null) {
    menu = seedMenu
    saveMenu(menu)
  }
  return menu
}

export function saveMenu(menu: MenuItem[]): void {
  try {
    localStorage.setItem(MENU_KEY, JSON.stringify(menu))
  } catch {
    /* storage unavailable (private mode, quota) — app keeps working in memory */
  }
}

export function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        const valid = parsed.map(normalizeOrder).filter((o): o is Order => o !== null)
        if (valid.length > 0 || parsed.length === 0) {
          // Persist the normalized form (also migrates old data missing `paid`)
          saveOrders(valid)
          return valid
        }
      }
    }
  } catch {
    /* corrupt JSON — fall through to seed */
  }
  const orders = seedOrders()
  saveOrders(orders)
  return orders
}

export function saveOrders(orders: Order[]): void {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders))
  } catch {
    /* storage unavailable — app keeps working in memory */
  }
}

export function newId(prefix: string): string {
  return prefix + Math.random().toString(36).slice(2, 9)
}
