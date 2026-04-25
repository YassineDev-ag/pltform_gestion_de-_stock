'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Package, ChevronRight } from 'lucide-react'
import { Topbar } from '@/components/layout/Topbar'
import { StatusBadge, PriorityBadge } from '@/components/ui/Badge'
import { useLanguage } from '@/store/language'
import { Order, OrderStatus } from '@/types'
import { formatDate } from '@/lib/utils'

const statuses: OrderStatus[] = ['pending','validated','refused','delivered']
const prog: Record<OrderStatus,number>  = { pending:25, validated:65, refused:100, delivered:100 }
const progColor: Record<OrderStatus,string> = {
  pending:   'bg-gradient-to-r from-amber-400 to-orange-400',
  validated: 'bg-gradient-to-r from-violet to-indigo-500',
  refused:   'bg-gradient-to-r from-primary to-red-500',
  delivered: 'bg-gradient-to-r from-emerald-500 to-teal-400',
}

export default function FranchiseOrdersPage() {
  const { t, language } = useLanguage()
  const [filterStatus, setFilterStatus] = useState('')

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ['my-orders', filterStatus],
    queryFn: () => axios.get(`/api/orders${filterStatus ? `?status=${filterStatus}` : ''}`).then(r => r.data),
  })

  return (
    <div className="min-h-screen bg-bg">
      <Topbar title={t('myOrdersTitle')} />
      <div className="p-6 space-y-5 max-w-screen-xl">

        {/* Filter pills */}
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilterStatus('')}
            className={`px-4 py-2 rounded-2xl font-jakarta text-xs font-bold transition-all border-2 ${!filterStatus?'bg-dark text-white border-dark':'bg-white text-txt2 border-border hover:border-gray-300'}`}>
            {t('allStatuses')}
          </button>
          {statuses.map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-4 py-2 rounded-2xl font-jakarta text-xs font-bold transition-all border-2 ${filterStatus===s?'bg-dark text-white border-dark':'bg-white text-txt2 border-border hover:border-gray-300'}`}>
              {t(s)}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="text-center py-14 font-jakarta text-sm text-txt2">{t('loading')}</div>
        ) : orders.length===0 ? (
          <div className="bg-white rounded-3xl shadow-card border border-border p-14 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <Package size={28} className="text-txt2" />
            </div>
            <p className="font-grotesk font-bold text-txt mb-1">{t('noData')}</p>
            <p className="font-jakarta text-sm text-txt2">Aucune commande trouvée</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-3xl shadow-card border border-border overflow-hidden hover:shadow-card2 transition-all">
                {/* Progress line at top */}
                <div className="h-[3px] bg-gray-100 relative overflow-hidden">
                  <div className={`h-full ${progColor[order.status]} transition-all duration-700 rounded-full`} style={{width:`${prog[order.status]}%`}} />
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center text-3xl border border-border flex-shrink-0">
                        {order.stockItem.icon||'📦'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <span className="font-mono text-[0.65rem] font-bold text-txt2 tracking-widest uppercase">{order.orderId}</span>
                          <StatusBadge status={order.status} t={t} />
                          <PriorityBadge priority={order.priority} t={t} />
                        </div>
                        <p className="font-grotesk font-bold text-txt text-base tracking-tight">{order.stockItem.name}</p>
                        <p className="font-jakarta text-xs text-txt2 font-semibold mt-0.5 tabular-nums">
                          {order.qtyRequested} {order.stockItem.unit} · {t(order.stockItem.category as any)}
                        </p>
                        {order.note && <p className="font-jakarta text-xs text-txt2 italic mt-1.5">&ldquo;{order.note}&rdquo;</p>}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-jakarta text-xs text-txt2">{formatDate(order.createdAt, language)}</p>
                    </div>
                  </div>

                  {/* Progress steps */}
                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="flex items-center justify-between">
                      {(['pending','validated','delivered'] as const).map((step, i) => {
                        const stepOrder = {pending:0, validated:1, delivered:2, refused:3}
                        const currentOrder = {pending:0, validated:1, delivered:2, refused:1}
                        return (
                          <div key={step} className="flex items-center gap-2 flex-1">
                            <div className="flex flex-col items-center">
                              <div className={`w-2 h-2 rounded-full transition-all ${
                                order.status === step ? 'bg-violet scale-125'
                                : prog[order.status] >= prog[step as OrderStatus] ? 'bg-emerald-500' : 'bg-gray-200'
                              }`} />
                              <span className="font-jakarta text-[0.6rem] text-txt2 mt-1 font-semibold whitespace-nowrap">{t(step)}</span>
                            </div>
                            {i<2 && <div className="flex-1 h-px bg-gray-200 mx-1" />}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
