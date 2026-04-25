'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { Truck, CheckCircle2, Clock, MapPin } from 'lucide-react'
import { Topbar } from '@/components/layout/Topbar'
import { ConfirmModal } from '@/components/ui/Modal'
import { PriorityBadge } from '@/components/ui/Badge'
import { useLanguage } from '@/store/language'
import { useToast } from '@/store/toast'
import { Order } from '@/types'
import { formatDate } from '@/lib/utils'

export default function DeliveriesPage() {
  const { t, language } = useLanguage()
  const { addToast } = useToast()
  const qc = useQueryClient()
  const [tab, setTab] = useState<'validated'|'delivered'>('validated')
  const [deliverId, setDeliverId] = useState<string|null>(null)

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ['orders', tab],
    queryFn: () => axios.get(`/api/orders?status=${tab}`).then(r => r.data),
  })

  const deliverM = useMutation({
    mutationFn: (id:string) => axios.patch(`/api/orders/${id}/status`,{status:'delivered'}),
    onSuccess: () => {
      qc.invalidateQueries({queryKey:['orders']}); qc.invalidateQueries({queryKey:['stock']}); qc.invalidateQueries({queryKey:['dashboard']})
      setDeliverId(null); addToast(t('orderDelivered'))
    },
    onError: () => addToast(t('error'),'error'),
  })

  return (
    <div className="min-h-screen bg-bg">
      <Topbar title={t('deliveriesManagement')} />
      <div className="p-6 space-y-5 max-w-screen-xl">

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-2xl p-1 shadow-card border border-border w-fit">
          {(['validated','delivered'] as const).map(s => (
            <button
              key={s}
              onClick={() => setTab(s)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-jakarta text-sm font-semibold transition-all ${
                tab===s ? 'bg-dark text-white shadow-sm' : 'text-txt2 hover:text-txt'
              }`}
            >
              {s==='validated' ? <Clock size={14} /> : <CheckCircle2 size={14} />}
              {s==='validated' ? t('inProgress') : t('completed')}
              {tab===s && orders.length>0 && (
                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">{orders.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* Cards */}
        {isLoading ? (
          <div className="text-center py-14 font-jakarta text-sm text-txt2">{t('loading')}</div>
        ) : orders.length===0 ? (
          <div className="bg-white rounded-3xl shadow-card border border-border p-14 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <Truck size={28} className="text-txt2" />
            </div>
            <p className="font-grotesk font-bold text-txt mb-1">{t('noData')}</p>
            <p className="font-jakarta text-sm text-txt2">Aucune livraison {tab==='validated' ? 'en cours' : 'finalisée'}</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-3xl shadow-card border border-border overflow-hidden hover:shadow-card2 transition-all group">
                {/* Top colored stripe */}
                <div className={`h-1 ${tab==='validated' ? 'bg-gradient-to-r from-secondary to-amber-400' : 'bg-gradient-to-r from-emerald-500 to-teal-400'}`} />
                <div className="p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="font-mono text-[0.65rem] text-txt2 font-bold tracking-widest uppercase mb-1">{order.orderId}</p>
                      <p className="font-grotesk font-bold text-txt text-sm">{order.franchise.name}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <MapPin size={10} className="text-txt2" />
                        <p className="font-jakarta text-xs text-txt2">{order.franchise.city}</p>
                      </div>
                    </div>
                    <PriorityBadge priority={order.priority} t={t} />
                  </div>

                  {/* Product */}
                  <div className="flex items-center gap-3 bg-gray-50 rounded-2xl p-3 mb-4">
                    <span className="text-2xl">{order.stockItem.icon||'📦'}</span>
                    <div>
                      <p className="font-jakarta font-bold text-sm text-txt">{order.stockItem.name}</p>
                      <p className="font-grotesk font-bold text-sm text-txt mt-0.5 tabular-nums">{order.qtyRequested} <span className="text-xs font-normal text-txt2">{order.stockItem.unit}</span></p>
                    </div>
                  </div>

                  {order.note && <p className="font-jakarta text-xs text-txt2 italic mb-3 line-clamp-1">"{order.note}"</p>}

                  <div className="flex items-center justify-between">
                    <span className="font-jakarta text-xs text-txt2">{formatDate(order.createdAt, language)}</span>
                    {tab==='validated' ? (
                      <button onClick={() => setDeliverId(order.id)}
                        className="flex items-center gap-1.5 px-3 py-2 bg-secondary hover:bg-amber-600 text-white rounded-xl font-jakarta text-xs font-bold transition-all shadow-sm">
                        <Truck size={12} />
                        {t('confirmDelivery')}
                      </button>
                    ) : (
                      <span className="flex items-center gap-1 text-emerald-600 font-jakarta text-xs font-bold">
                        <CheckCircle2 size={13} />
                        {t('delivered')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal open={!!deliverId} onClose={() => setDeliverId(null)} onConfirm={() => deliverId && deliverM.mutate(deliverId)} title={t('confirmDelivery')} message={t('confirmDeliver')} confirmLabel={t('deliver')} loading={deliverM.isPending} />
    </div>
  )
}
