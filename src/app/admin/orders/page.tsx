'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { CheckCircle2, XCircle, Truck, Search, ClipboardList } from 'lucide-react'
import { Topbar } from '@/components/layout/Topbar'
import { ConfirmModal } from '@/components/ui/Modal'
import { StatusBadge, PriorityBadge } from '@/components/ui/Badge'
import { useLanguage } from '@/store/language'
import { useToast } from '@/store/toast'
import { Order, OrderStatus } from '@/types'
import { formatDate } from '@/lib/utils'

const statuses: OrderStatus[] = ['pending','validated','refused','delivered']

export default function AdminOrdersPage() {
  const { t, language } = useLanguage()
  const { addToast } = useToast()
  const qc = useQueryClient()
  const [filterStatus, setFilterStatus] = useState('')
  const [search, setSearch]             = useState('')
  const [action, setAction]             = useState<{order:Order; type:'validate'|'refuse'|'deliver'}|null>(null)
  const [refuseNote, setRefuseNote]     = useState('')

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ['orders', filterStatus],
    queryFn: () => axios.get(`/api/orders${filterStatus ? `?status=${filterStatus}` : ''}`).then(r => r.data),
  })

  const statusM = useMutation({
    mutationFn: ({id,status,note}:{id:string;status:string;note?:string}) => axios.patch(`/api/orders/${id}/status`,{status,note}),
    onSuccess: (_,{status}) => {
      qc.invalidateQueries({queryKey:['orders']}); qc.invalidateQueries({queryKey:['dashboard']}); qc.invalidateQueries({queryKey:['stock']})
      setAction(null); setRefuseNote('')
      addToast(status==='validated'?t('orderValidated'):status==='refused'?t('orderRefused'):t('orderDelivered'), status==='refused'?'warning':'success')
    },
    onError: (e:any) => addToast(e?.response?.data?.error || t('error'),'error'),
  })

  const filtered = orders.filter(o =>
    !search || o.orderId.toLowerCase().includes(search.toLowerCase()) ||
    o.franchise.name.toLowerCase().includes(search.toLowerCase()) ||
    o.stockItem.name.toLowerCase().includes(search.toLowerCase())
  )

  const doAction = () => {
    if (!action) return
    const map = { validate:'validated', refuse:'refused', deliver:'delivered' }
    statusM.mutate({ id: action.order.id, status: map[action.type], note: action.type==='refuse'?refuseNote:undefined })
  }

  const canValidate = (o: Order) => o.stockItem.qty >= o.qtyRequested

  return (
    <div className="min-h-screen bg-bg">
      <Topbar title={t('ordersManagement')} />
      <div className="p-6 space-y-5 max-w-screen-xl">

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-txt2" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder={`${t('search')}...`}
              className="w-full pl-9 pr-4 py-2.5 rounded-2xl border border-border font-jakarta text-sm focus:outline-none focus:border-violet focus:ring-4 focus:ring-violet/8 bg-white shadow-card" />
          </div>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 rounded-2xl border border-border font-jakarta text-sm bg-white focus:outline-none focus:border-violet shadow-card">
            <option value="">{t('allStatuses')}</option>
            {statuses.map(s => <option key={s} value={s}>{t(s)}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-3xl shadow-card border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50/80 border-b border-border">
                  {[t('orderId'),t('franchise'),t('material'),t('requestedQty'),t('priority'),t('status'),t('date'),t('actions')].map((h,i) => (
                    <th key={h} className={`px-4 py-3.5 font-jakarta text-xs text-txt2 font-semibold uppercase tracking-wide ${i===7?'text-right':'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="table-body divide-y divide-border">
                {isLoading ? (
                  <tr><td colSpan={8} className="py-12 text-center font-jakarta text-sm text-txt2">{t('loading')}</td></tr>
                ) : filtered.length===0 ? (
                  <tr>
                    <td colSpan={8} className="py-14 text-center">
                      <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                        <ClipboardList size={24} className="text-txt2" />
                      </div>
                      <p className="font-grotesk font-bold text-txt text-sm">{t('noData')}</p>
                    </td>
                  </tr>
                ) : filtered.map(order => (
                  <tr key={order.id}>
                    <td className="px-4 py-4 font-mono text-xs font-bold text-txt2">{order.orderId}</td>
                    <td className="px-4 py-4">
                      <p className="font-jakarta font-bold text-xs text-txt">{order.franchise.name}</p>
                      <p className="font-jakarta text-xs text-txt2 mt-0.5">{order.franchise.city}</p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{order.stockItem.icon||'📦'}</span>
                        <span className="font-jakarta text-xs font-semibold text-txt">{order.stockItem.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-jakarta font-bold text-sm text-txt tabular-nums">{order.qtyRequested} <span className="text-xs font-normal text-txt2">{order.stockItem.unit}</span></td>
                    <td className="px-4 py-4"><PriorityBadge priority={order.priority} t={t} /></td>
                    <td className="px-4 py-4"><StatusBadge status={order.status} t={t} /></td>
                    <td className="px-4 py-4 font-jakarta text-xs text-txt2">{formatDate(order.createdAt, language)}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5 justify-end">
                        {order.status==='pending' && <>
                          <button
                            onClick={() => canValidate(order) && setAction({order, type:'validate'})}
                            disabled={!canValidate(order)}
                            title={!canValidate(order) ? t('insufficientStock') : t('validate')}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-jakarta font-semibold bg-violet/8 text-violet hover:bg-violet/16 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                          >
                            <CheckCircle2 size={12} strokeWidth={2.5} />
                            {t('validate')}
                          </button>
                          <button onClick={() => setAction({order, type:'refuse'})}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-jakarta font-semibold bg-red-50 text-primary hover:bg-red-100 transition-all">
                            <XCircle size={12} strokeWidth={2.5} />
                            {t('refuse')}
                          </button>
                        </>}
                        {order.status==='validated' && (
                          <button onClick={() => setAction({order, type:'deliver'})}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-jakarta font-semibold bg-amber-50 text-secondary hover:bg-amber-100 transition-all">
                            <Truck size={12} strokeWidth={2.5} />
                            {t('deliver')}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={!!action}
        onClose={() => { setAction(null); setRefuseNote('') }}
        onConfirm={doAction}
        title={action?.type==='validate'?t('confirmValidate'):action?.type==='refuse'?t('confirmRefuse'):t('confirmDeliver')}
        message={`${t('orderId')}: ${action?.order.orderId} — ${action?.order.stockItem.name}`}
        confirmLabel={action?.type==='validate'?t('validate'):action?.type==='refuse'?t('refuse'):t('deliver')}
        danger={action?.type==='refuse'}
        loading={statusM.isPending}
      >
        {action?.type==='refuse' && (
          <div className="mt-2">
            <label className="font-jakarta text-xs text-txt2 font-semibold block mb-1">{t('refuseReason')}</label>
            <textarea value={refuseNote} onChange={e => setRefuseNote(e.target.value)} rows={2}
              className="w-full px-3 py-2 border border-border rounded-2xl font-jakarta text-sm focus:outline-none focus:border-violet resize-none" />
          </div>
        )}
      </ConfirmModal>
    </div>
  )
}
