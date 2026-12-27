import { useState } from 'react'
import type { ChangeEvent, MouseEvent } from 'react'
import { Trash2, Eye, EyeOff, IndianRupee } from 'lucide-react'
import { formatMoney } from '../utils'
import { SectionTitle, Button, Badge, EmptyState } from './ui'
import type { Order, OrderStatus } from '../types'

interface OrdersProps {
  orders: Order[]
  onStatusChange: (id: string, status: OrderStatus) => void
  onPaidChange: (id: string, paid: boolean) => void
  onDelete: (id: string) => void
}

export default function Orders({ orders, onStatusChange, onPaidChange, onDelete }: OrdersProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selected = orders.find((o) => o.id === selectedId) ?? null

  const stopAnd = (fn: () => void) => (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    fn()
  }

  const handleStatusChange = (id: string) => (e: ChangeEvent<HTMLSelectElement>) => {
    onStatusChange(id, e.target.value as OrderStatus)
  }

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this order?')) {
      onDelete(id)
      if (selectedId === id) setSelectedId(null)
    }
  }

  return (
    <div className="space-y-5">
      <SectionTitle>Orders</SectionTitle>

      <div className="card overflow-x-auto">
        {orders.length === 0 ? (
          <EmptyState title="No orders yet" description="Orders will appear once placed from the POS section." />
        ) : (
          <table className="table w-full">
            <thead>
              <tr>
                <th>Date</th>
                <th>Order</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr
                  key={o.id}
                  className={`cursor-pointer ${selectedId === o.id ? 'bg-indigo-50' : 'hover:bg-gray-50'}`}
                  onClick={() => setSelectedId(selectedId === o.id ? null : o.id)}
                >
                  <td>{o.createdAt.slice(0, 10)} {o.createdAt.slice(11, 16)}</td>
                  <td className="font-medium">{o.id}</td>
                  <td>{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                  <td>{formatMoney(o.total)}</td>
                  <td><Badge status={o.status} /></td>
                  <td><Badge status={o.paid ? 'Paid' : 'Unpaid'} /></td>
                  <td className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      className="h-8 w-8 p-0"
                      title={selectedId === o.id ? 'Hide details' : 'View details'}
                      onClick={stopAnd(() => setSelectedId(selectedId === o.id ? null : o.id))}
                    >
                      {selectedId === o.id ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant={o.paid ? 'outline' : 'primary'}
                      className="h-8 px-2 text-xs"
                      title={o.paid ? 'Mark as Unpaid' : 'Mark as Paid'}
                      onClick={stopAnd(() => onPaidChange(o.id, !o.paid))}
                    >
                      <IndianRupee className="h-4 w-4" />
                      {o.paid ? 'Unpay' : 'Pay'}
                    </Button>
                    <Button
                      variant="danger"
                      className="h-8 w-8 p-0"
                      title="Delete order"
                      onClick={stopAnd(() => handleDelete(o.id))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div className="card border-indigo-200 bg-indigo-50">
          <div className="flex items-start justify-between gap-2">
            <SectionTitle>Order Details — {selected.id}</SectionTitle>
            <Button variant="outline" className="h-8 w-8 p-0" title="Close details" onClick={() => setSelectedId(null)}>
              <EyeOff className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid gap-2 text-sm text-gray-600 sm:grid-cols-2">
            <p><strong>Date:</strong> {selected.createdAt.slice(0, 10)}</p>
            <p><strong>Time:</strong> {selected.createdAt.slice(11, 19)} UTC</p>
            <p><strong>Total:</strong> {formatMoney(selected.total)}</p>
            <p><strong>Units:</strong> {selected.items.reduce((n, i) => n + i.qty, 0)}</p>
            <p>
              <strong>Preparation status:</strong> <Badge status={selected.status} />
            </p>
            <p>
              <strong>Payment status:</strong> <Badge status={selected.paid ? 'Paid' : 'Unpaid'} />
            </p>
          </div>

          <div className="mt-4">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-gray-400">Items</h3>
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Unit price</th>
                  <th>Qty</th>
                  <th>Line total</th>
                </tr>
              </thead>
              <tbody>
                {selected.items.map((item, idx) => (
                  <tr key={`${selected.id}-${idx}`}>
                    <td className="font-medium">{item.name}</td>
                    <td>{formatMoney(item.price)}</td>
                    <td>{item.qty}</td>
                    <td>{formatMoney(item.price * item.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap items-end gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-600 uppercase">Preparation status</label>
              <select
                className="input"
                value={selected.status}
                onChange={handleStatusChange(selected.id)}
                aria-label="Preparation status"
              >
                <option value="Pending">Pending</option>
                <option value="Preparing">Preparing</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <Button
              variant={selected.paid ? 'outline' : 'primary'}
              onClick={() => onPaidChange(selected.id, !selected.paid)}
            >
              {selected.paid ? 'Mark as Unpaid' : 'Mark as Paid'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
