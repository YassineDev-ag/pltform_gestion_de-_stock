'use client'
import { X, CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import { useToast } from '@/store/toast'

const cfg = {
  success: { icon: CheckCircle2,  bar: 'bg-emerald-500',  iconColor: 'text-emerald-500',  bg: 'bg-white' },
  error:   { icon: AlertCircle,   bar: 'bg-primary',      iconColor: 'text-primary',       bg: 'bg-white' },
  warning: { icon: AlertTriangle, bar: 'bg-secondary',    iconColor: 'text-secondary',     bg: 'bg-white' },
  info:    { icon: Info,          bar: 'bg-violet',       iconColor: 'text-violet',        bg: 'bg-white' },
}

export function ToastContainer() {
  const { toasts, removeToast } = useToast()
  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2.5 pointer-events-none">
      {toasts.map(t => {
        const c = cfg[t.type]
        const Icon = c.icon
        return (
          <div
            key={t.id}
            className={`pointer-events-auto animate-slideInR ${c.bg} rounded-2xl shadow-toast border border-border flex items-center gap-3 min-w-[280px] max-w-[380px] overflow-hidden`}
          >
            <div className={`w-1 self-stretch ${c.bar} rounded-l-2xl flex-shrink-0`} />
            <div className="py-3.5 pr-1 flex items-center gap-3 flex-1">
              <Icon className={`w-4.5 h-4.5 flex-shrink-0 ${c.iconColor}`} size={18} strokeWidth={2} />
              <span className="font-jakarta text-sm text-txt font-semibold leading-snug">{t.message}</span>
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="mr-3 text-txt2/50 hover:text-txt2 transition-colors p-0.5"
            >
              <X size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
