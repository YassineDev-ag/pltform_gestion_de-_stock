import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  color: 'red' | 'orange' | 'violet' | 'green'
  trend?: string
  sub?: string
}

const colorMap = {
  red:    { gradient: 'from-primary to-red-600',     iconBg: 'bg-primary/10',    iconColor: 'text-primary',  bar: 'from-primary/80 to-red-500/40' },
  orange: { gradient: 'from-secondary to-amber-500', iconBg: 'bg-secondary/10',  iconColor: 'text-secondary',bar: 'from-secondary/80 to-amber-500/40' },
  violet: { gradient: 'from-violet to-indigo-500',   iconBg: 'bg-violet/10',     iconColor: 'text-violet',   bar: 'from-violet/80 to-indigo-500/40' },
  green:  { gradient: 'from-emerald-500 to-teal-500',iconBg: 'bg-emerald-50',    iconColor: 'text-emerald-600',bar:'from-emerald-500/80 to-teal-500/40' },
}

export function StatCard({ title, value, icon: Icon, color, trend, sub }: StatCardProps) {
  const c = colorMap[color]
  return (
    <div className="relative bg-white rounded-3xl shadow-card overflow-hidden group hover:shadow-card2 transition-all duration-300">
      {/* Top gradient bar */}
      <div className={`h-[3px] bg-gradient-to-r ${c.bar}`} />

      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-11 h-11 rounded-2xl ${c.iconBg} flex items-center justify-center`}>
            <Icon className={`w-5 h-5 ${c.iconColor}`} strokeWidth={2} />
          </div>
          {trend && (
            <span className="font-jakarta text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{trend}</span>
          )}
        </div>
        <p className="font-jakarta text-txt2 text-xs font-semibold uppercase tracking-wide mb-1">{title}</p>
        <p className="font-grotesk font-bold text-txt text-3xl tracking-tight">{value}</p>
        {sub && <p className="font-jakarta text-txt2 text-xs mt-1">{sub}</p>}
      </div>

      {/* Hover glow */}
      <div className={`absolute inset-0 bg-gradient-to-br ${c.gradient} opacity-0 group-hover:opacity-[0.03] transition-opacity pointer-events-none`} />
    </div>
  )
}
