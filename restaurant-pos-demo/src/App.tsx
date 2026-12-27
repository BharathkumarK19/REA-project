import { useState } from 'react'
import Dashboard from './components/Dashboard'
import POSBilling from './components/POSBilling'
import MenuManagement from './components/MenuManagement'
import Orders from './components/Orders'
import { loadMenu, loadOrders, saveMenu, saveOrders } from './data'
import type { MenuItem, Order, OrderStatus } from './types'

type Section = 'Dashboard' | 'POS' | 'Menu' | 'Orders'

const sections: Section[] = ['Dashboard', 'POS', 'Menu', 'Orders']

export default function App() {
  const [section, setSection] = useState<Section>('Dashboard')

  // Single source of truth for menu items and orders.
  const [menu, setMenu] = useState<MenuItem[]>(() => loadMenu())
  const [orders, setOrders] = useState<Order[]>(() => loadOrders())

  const persistMenu = (next: MenuItem[]) => {
    setMenu(next)
    saveMenu(next)
  }

  const persistOrders = (next: Order[]) => {
    setOrders(next)
    saveOrders(next)
  }

  // Menu handlers
  const addMenuItem = (item: MenuItem) => persistMenu([...menu, item])
  const updateMenuItem = (item: MenuItem) =>
    persistMenu(menu.map((m) => (m.id === item.id ? item : m)))
  const deleteMenuItem = (id: string) => persistMenu(menu.filter((m) => m.id !== id))

  // Order handlers
  const placeOrder = (order: Order) => persistOrders([...orders, order])
  const updateOrderStatus = (id: string, status: OrderStatus) =>
    persistOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)))
  const setOrderPaid = (id: string, paid: boolean) =>
    persistOrders(orders.map((o) => (o.id === id ? { ...o, paid } : o)))
  const deleteOrder = (id: string) => persistOrders(orders.filter((o) => o.id !== id))

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile nav */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
        <h1 className="text-lg font-bold text-gray-900">Fresh Plate POS</h1>
        <nav className="flex gap-1 overflow-x-auto" aria-label="Sections">
          {sections.map((s) => (
            <button
              key={s}
              onClick={() => setSection(s)}
              aria-current={section === s ? 'page' : undefined}
              className={`px-2 py-1 rounded text-sm whitespace-nowrap ${
                section === s ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-gray-600'
              }`}
            >
              {s}
            </button>
          ))}
        </nav>
      </header>

      <div className="lg:flex">
        {/* Desktop sidebar */}
        <nav className="hidden lg:block w-64 bg-white border-r border-gray-200 flex-shrink-0 py-4" aria-label="Sections">
          <h2 className="text-lg font-medium text-gray-800 pb-4 border-b border-gray-200 px-3 mb-4">Fresh Plate</h2>
          <div className="flex flex-col space-y-1.5">
            {sections.map((s) => (
              <button
                key={s}
                onClick={() => setSection(s)}
                aria-current={section === s ? 'page' : undefined}
                className={`w-full text-left px-3 py-2 rounded mb-1 ${
                  section === s ? 'bg-indigo-100 text-indigo-800 font-semibold' : 'text-gray-700'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </nav>

        {/* Main content */}
        <main className="flex-1 p-4">
          {section === 'Dashboard' && <Dashboard orders={orders} menu={menu} />}
          {section === 'POS' && <POSBilling menu={menu} onPlaceOrder={placeOrder} />}
          {section === 'Menu' && (
            <MenuManagement
              menu={menu}
              onAdd={addMenuItem}
              onUpdate={updateMenuItem}
              onDelete={deleteMenuItem}
            />
          )}
          {section === 'Orders' && (
            <Orders
              orders={orders}
              onStatusChange={updateOrderStatus}
              onPaidChange={setOrderPaid}
              onDelete={deleteOrder}
            />
          )}
        </main>
      </div>
    </div>
  )
}
