import type { ButtonHTMLAttributes, ReactNode } from 'react'

export interface CardProps {
  title?: string
  children: ReactNode
  className?: string
}

export function Card({ title, children, className = '' }: CardProps) {
  return (
    <section className={`card ${className}`}>
      {title && (
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
          {title}
        </h2>
      )}
      {children}
    </section>
  )
}

export interface StatCardProps {
  label: string
  value: ReactNode
  note?: string
}

export function StatCard({ label, value, note }: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="mb-1 text-xs text-gray-500">{label}</p>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      {note && <p className="mt-1 text-xs text-gray-400">{note}</p>}
    </div>
  )
}

export function Badge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Pending: 'badge-pending',
    Preparing: 'badge-preparing',
    Completed: 'badge-completed',
    Paid: 'badge-paid',
    Unpaid: 'badge-unpaid',
  }
  return (
    <span className={map[status] ?? 'badge bg-gray-100 text-gray-700 border border-gray-200'}>
      {status}
    </span>
  )
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'danger'
}

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  const base = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-indigo-400',
    outline: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50',
    danger: 'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-400',
  }[variant]
  return (
    <button className={`btn ${base} ${className}`} {...props} />
  )
}

export interface SectionTitleProps {
  children: ReactNode
}

export function SectionTitle({ children }: SectionTitleProps) {
  return <h2 className="section-title">{children}</h2>
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center gap-2 p-12 text-center text-gray-500">
      <p className="text-base font-medium">{title}</p>
      <p className="text-sm">{description}</p>
    </div>
  )
}
