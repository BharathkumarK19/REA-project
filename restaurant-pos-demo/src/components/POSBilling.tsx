import { useState } from 'react'
import { Plus, Minus, Trash2, ShoppingCart, CheckCircle } from 'lucide-react'
import { formatMoney } from '../utils'
import { Card, SectionTitle, Button, EmptyState } from './ui'
import { newId } from '../data'
import type { MenuItem, Order } from '../types'

interface POSBillingProps {
  menu: MenuItem[]
  onPlaceOrder: (order: Order) => void
}

export default function POSBilling({ menu, onPlaceOrder }: POSBillingProps) {
  const [cart, setCart] = useState<{ itemId: string; qty: number }[]>([])
  const [placedId, setPlacedId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const cartItems = cart
    .map((line) => {
      const item = menu.find((m) => m.id === line.itemId)
      return item ? { ...line, item } : null
    })
    .filter((line): line is { itemId: string; qty: number; item: MenuItem } => line !== null)

  const subtotal = cartItems.reduce((sum, line) => sum + line.item.price * line.qty, 0)

  const addToCart = (itemId: string) => {
    setCart((c) => {
      const existing = c.find((l) => l.itemId === itemId)
      if (existing) return c.map((l) => (l.itemId === itemId ? { ...l, qty: l.qty + 1 } : l))
      return [...c, { itemId, qty: 1 }]
    })
  }

  const changeQty = (itemId: string, delta: number) => {
    setCart((c) => {
      const line = c.find((l) => l.itemId === itemId)
      if (!line) return c
      const nextQty = line.qty + delta
      if (nextQty <= 0) return c.filter((l) => l.itemId !== itemId)
      return c.map((l) => (l.itemId === itemId ? { ...l, qty: nextQty } : l))
    })
  }

  const removeItem = (itemId: string) => {
    setCart((c) => c.filter((l) => l.itemId !== itemId))
  }

  const placeOrder = () => {
    if (cartItems.length === 0) {
      setError('Cart is empty — add items before placing an order.')
      return
    }
    if (subtotal <= 0) {
      setError('Order total must be above ₹0.')
      return
    }
    const order: Order = {
      id: newId('ord-'),
      items: cartItems.map((line) => ({
        name: line.item.name,
        price: line.item.price,
        qty: line.qty,
      })),
      total: subtotal,
      status: 'Pending',
      paid: false,
      createdAt: new Date().toISOString(),
    }
    onPlaceOrder(order)
    setCart([])
    setPlacedId(order.id)
    setError(null)
  }

  return (
    <div className="flex flex-col lg:flex-row gap-5 h-full">
      {/* Left: menu */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-3">
          <SectionTitle>POS Billing</SectionTitle>
          <p className="text-sm text-gray-500">{menu.length} items on the menu</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {menu.length === 0 && <EmptyState title="No menu items" description="Add items in Menu Management first." />}
          {menu.map((item) => {
            const line = cart.find((l) => l.itemId === item.id)
            const inCart = Boolean(line)
            return (
              <Card key={item.id}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-gray-900">{item.name}</h3>
                  <span className="text-xs font-medium bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{item.category}</span>
                </div>
                <p className="text-gray-600">{formatMoney(item.price)}</p>
                <div className="mt-3 flex items-center gap-2">
                  {!inCart ? (
                    <Button variant="outline" onClick={() => addToCart(item.id)}>
                      Add
                    </Button>
                  ) : (
                    <div className="flex items-center gap-1">
                      <Button variant="outline" className="h-8 w-8 p-0" onClick={() => changeQty(item.id, -1)}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-6 text-center font-medium">{line?.qty}</span>
                      <Button variant="outline" className="h-8 w-8 p-0" onClick={() => changeQty(item.id, 1)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button variant="danger" className="h-8 w-8 p-0" onClick={() => removeItem(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Right: cart */}
      <div className="w-full lg:w-72 card sticky top-3">
        <div className="flex items-center justify-between mb-4">
          <SectionTitle>Cart</SectionTitle>
          <span className="text-sm font-semibold text-indigo-600">{cartItems.reduce((n, l) => n + l.qty, 0)} items</span>
        </div>
        {cartItems.length === 0 ? (
          <EmptyState title="Cart is empty" description="Tap Add on any item to start billing." />
        ) : (
          <div className="space-y-2">
            {cartItems.map((line) => (
              <div key={line.item.id} className="flex justify-between items-center gap-2 px-2 py-2 rounded bg-gray-50">
                <div>
                  <p className="text-sm font-medium">{line.item.name}</p>
                  <p className="text-xs text-gray-500">{formatMoney(line.item.price)} each</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" className="h-8 w-8 p-0" onClick={() => changeQty(line.item.id, -1)}>
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-6 text-center font-medium">{line.qty}</span>
                  <Button variant="outline" className="h-8 w-8 p-0" onClick={() => changeQty(line.item.id, 1)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button variant="danger" className="h-8 w-8 p-0" onClick={() => removeItem(line.item.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            <div className="mt-4 border-t border-gray-200 pt-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              <div className="flex justify-between mt-2 text-lg font-bold">
                <span>Total</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
            </div>
            <Button disabled={cartItems.length === 0} onClick={placeOrder} className="mt-4 w-full">
              <ShoppingCart className="h-4 w-4 mr-2" /> Place Order
            </Button>
            {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
          </div>
        )}
        {placedId && (
          <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-emerald-600" />
              <p className="text-sm text-emerald-800 font-medium">Order #{placedId.slice(0, 4)} placed</p>
            </div>
            <p className="text-xs text-emerald-600 mt-1">Status: Pending — it appears in Orders and Dashboard.</p>
          </div>
        )}
      </div>
    </div>
  )
}
