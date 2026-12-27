import { formatMoney } from '../utils'
import type { MenuItem, Order } from '../types'
import { Card, StatCard, Badge, SectionTitle, EmptyState } from './ui'

interface DashboardProps {
  orders: Order[]
  menu: MenuItem[]
}

export default function Dashboard({ orders, menu }: DashboardProps) {
  const today = new Date().toISOString().slice(0, 10)
  const todayOrders = orders.filter((o) => o.createdAt.startsWith(today))
  const todaysPaidSales = todayOrders
    .filter((o) => o.paid)
    .reduce((sum, o) => sum + o.total, 0)
  const todaysUnpaidSales = todayOrders
    .filter((o) => !o.paid)
    .reduce((sum, o) => sum + o.total, 0)
  const totalOrders = orders.length
  const avgOrderValue =
    todayOrders.length > 0
      ? todayOrders.reduce((sum, o) => sum + o.total, 0) / todayOrders.length
      : 0
  const pendingCount = orders.filter((o) => o.status === 'Pending').length
  const preparingCount = orders.filter((o) => o.status === 'Preparing').length
  const completedCount = orders.filter((o) => o.status === 'Completed').length
  const unpaidCount = orders.filter((o) => !o.paid).length
  const recent = [...orders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5)
  const categories = [...new Set(menu.map((m) => m.category))]

  return (
    <div>
      <SectionTitle>Dashboard</SectionTitle>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Today's Sales (paid)"
          value={formatMoney(todaysPaidSales)}
          note={`paid today: ${todayOrders.filter((o) => o.paid).length} orders`}
        />
        <StatCard
          label="Today's Sales (unpaid)"
          value={formatMoney(todaysUnpaidSales)}
          note={`unpaid today: ${todayOrders.filter((o) => !o.paid).length} orders`}
        />
        <StatCard label="Total Orders" value={totalOrders} note="all time" />
        <StatCard
          label="Avg Order Value (today)"
          value={formatMoney(avgOrderValue)}
          note="all of today's orders"
        />
        <StatCard label="Menu Categories" value={categories.length} note={`${menu.length} items`} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
        <StatCard label="Pending Orders" value={pendingCount} />
        <StatCard label="Preparing Orders" value={preparingCount} />
        <StatCard label="Completed Orders" value={completedCount} />
        <StatCard label="Unpaid Orders" value={unpaidCount} />
      </div>

      <div className="mt-8">
        <SectionTitle>Recent Orders</SectionTitle>
        <div className="card overflow-x-auto">
          {recent.length === 0 ? (
            <EmptyState title="No orders yet" description="Orders will appear here once placed from the POS section." />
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
                </tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.id}>
                    <td>{o.createdAt.slice(0, 10)}</td>
                    <td className="font-medium">{o.id}</td>
                    <td>{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                    <td>{formatMoney(o.total)}</td>
                    <td>
                      <Badge status={o.status} />
                    </td>
                    <td>
                      <Badge status={o.paid ? 'Paid' : 'Unpaid'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="mt-8">
        <SectionTitle>Menu Overview</SectionTitle>
        {menu.length === 0 ? (
          <EmptyState title="No menu items" description="Add items in the Menu Management section." />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {menu.map((m) => (
              <Card key={m.id}>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{m.category}</p>
                <h3 className="mt-1 font-medium text-gray-900">{m.name}</h3>
                <p className="mt-1 text-lg font-semibold text-indigo-600">{formatMoney(m.price)}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
