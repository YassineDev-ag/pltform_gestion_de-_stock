import { OrderStatus, Priority, StockStatus } from '@/types'

interface BadgeProps { label: string; variant: 'success'|'warning'|'danger'|'info'|'neutral'|'violet' }

const variants = {
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  warning: 'bg-amber-50  text-amber-700  border-amber-200/80',
  danger:  'bg-red-50    text-red-700    border-red-200/80',
  info:    'bg-blue-50   text-blue-700   border-blue-200/80',
  neutral: 'bg-gray-100  text-gray-600   border-gray-200',
  violet:  'bg-violet/8  text-violet     border-violet/20',
}

export function Badge({ label, variant }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-jakarta font-semibold border ${variants[variant]}`}>
      {label}
    </span>
  )
}

const statusDot: Record<OrderStatus, string> = {
  pending:   'bg-amber-400',
  validated: 'bg-violet',
  refused:   'bg-primary',
  delivered: 'bg-emerald-500',
}
const statusVariant: Record<OrderStatus, BadgeProps['variant']> = {
  pending:   'warning',
  validated: 'violet',
  refused:   'danger',
  delivered: 'success',
}

export function StatusBadge({ status, t }: { status: OrderStatus; t: (k: string) => string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-jakarta font-semibold border ${variants[statusVariant[status]]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${statusDot[status]}`} />
      {t(status)}
    </span>
  )
}

export function StockBadge({ status, t }: { status: StockStatus; t: (k: string) => string }) {
  const map: Record<StockStatus, { variant: BadgeProps['variant']; label: string }> = {
    available: { variant: 'success', label: t('available') },
    low:       { variant: 'warning', label: t('low') },
    out:       { variant: 'danger',  label: t('outOfStock') },
  }
  return <Badge label={map[status].label} variant={map[status].variant} />
}

export function PriorityBadge({ priority, t }: { priority: Priority; t: (k: string) => string }) {
  const map: Record<Priority, BadgeProps['variant']> = { normal: 'neutral', urgent: 'danger', planned: 'violet' }
  return <Badge label={t(priority)} variant={map[priority]} />
}
