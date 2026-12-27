import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { Plus, Edit2, Trash2 } from 'lucide-react'
import { formatMoney } from '../utils'
import { Card, SectionTitle, Button } from './ui'
import type { MenuItem } from '../types'

interface MenuManagementProps {
  menu: MenuItem[]
  onAdd: (item: MenuItem) => void
  onUpdate: (item: MenuItem) => void
  onDelete: (id: string) => void
}

export default function MenuManagement({ menu, onAdd, onUpdate, onDelete }: MenuManagementProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('')
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)

  const categories = [...new Set(menu.map((m) => m.category))]

  const resetForm = () => {
    setEditingId(null)
    setName('')
    setPrice('')
    setCategory('')
    setFeedback(null)
  }

  const validate = (): MenuItem | null => {
    const nameTrimmed = name.trim()
    const categoryTrimmed = category.trim()
    const priceNum = Number(price)
    if (!nameTrimmed) return null
    if (!categoryTrimmed) return null
    if (!price || !Number.isFinite(priceNum) || priceNum <= 0) return null
    return { id: editingId ?? `menu-${Math.random().toString(36).slice(2, 9)}`, name: nameTrimmed, price: priceNum, category: categoryTrimmed }
  }

  const handleSubmit = (e: ChangeEvent<HTMLFormElement>) => {
    e.preventDefault()
    const item = validate()
    if (!item) {
      setFeedback({ kind: 'error', text: 'Name, category, and a price above ₹0 are required.' })
      return
    }
    if (editingId) {
      onUpdate(item)
      setFeedback({ kind: 'success', text: `Menu item “${item.name}” updated.` })
    } else {
      onAdd(item)
      setFeedback({ kind: 'success', text: `Menu item “${item.name}” added.` })
    }
    resetForm()
  }

  const editItem = (item: MenuItem) => {
    setEditingId(item.id)
    setName(item.name)
    setPrice(String(item.price))
    setCategory(item.category)
    setFeedback(null)
  }

  const deleteItem = (id: string) => {
    if (!window.confirm('Delete this menu item?')) return
    const item = menu.find((m) => m.id === id)
    onDelete(id)
    if (editingId === id) resetForm()
    if (item) setFeedback({ kind: 'success', text: `Menu item “${item.name}” deleted.` })
  }

  return (
    <div className="space-y-5">
      <SectionTitle>Menu Management</SectionTitle>

      <Card className="p-4">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-4 items-end">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600 uppercase">Item Name</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Margherita Pizza"
              autoFocus
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600 uppercase">Price (₹)</label>
            <input
              className="input"
              type="number"
              min="0.5"
              step="0.5"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="249"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600 uppercase">Category</label>
            <input
              className="input"
              list="cats"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Pizza"
            />
            <datalist id="cats">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div className="flex flex-col sm:flex-row items-end gap-2">
            <Button type="submit" className="w-full sm:w-auto">{editingId ? 'Save Changes' : 'Add Item'}</Button>
            <Button type="button" variant="outline" onClick={resetForm} className="w-full sm:w-auto">
              {editingId ? 'Cancel Edit' : 'Clear'}
            </Button>
          </div>
        </form>

        {feedback && (
          <div className={`mt-3 p-3 rounded-lg text-sm font-medium ${
            feedback.kind === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-700' : 'bg-rose-50 border border-rose-200 text-rose-700'
          }`}>
            {feedback.text}
          </div>
        )}
      </Card>

      <SectionTitle>Menu Items</SectionTitle>
      <div className="card overflow-x-auto">
        <table className="table w-full">
          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {menu.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center text-gray-500 py-8">
                  No menu items yet. Add one above.
                </td>
              </tr>
            ) : (
              menu.map((item) => (
                <tr key={item.id}>
                  <td className="font-medium">{item.name}</td>
                  <td>{item.category}</td>
                  <td>{formatMoney(item.price)}</td>
                  <td className="flex items-center gap-1">
                    <Button variant="outline" className="h-8 w-8 p-0" onClick={() => editItem(item)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="danger" className="h-8 w-8 p-0" onClick={() => deleteItem(item.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editingId && (
        <div className="card p-4 border-indigo-200 bg-indigo-50">
          <div className="flex items-center gap-2 mb-1">
            <Plus className="h-5 w-5 text-indigo-600" />
            <span className="text-sm font-medium text-indigo-800">Editing an item — changes save to localStorage immediately.</span>
          </div>
        </div>
      )}
    </div>
  )
}
