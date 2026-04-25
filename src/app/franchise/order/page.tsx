'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { ShoppingCart, Minus, Plus, Search, Package } from 'lucide-react'
import { Topbar } from '@/components/layout/Topbar'
import { Modal } from '@/components/ui/Modal'
import { StockBadge } from '@/components/ui/Badge'
import { useLanguage } from '@/store/language'
import { useToast } from '@/store/toast'
import { StockItem, Priority } from '@/types'
import { getStockStatus } from '@/lib/utils'

const priorities: Priority[] = ['normal','urgent','planned']
const prioStyle: Record<Priority,string> = {
  normal:  'border-dark bg-dark text-white',
  urgent:  'border-primary bg-primary text-white',
  planned: 'border-violet bg-violet text-white',
}
const prioInactive = 'border-border bg-white text-txt2 hover:border-gray-300 hover:bg-gray-50'

export default function FranchiseOrderPage() {
  const { t } = useLanguage()
  const { addToast } = useToast()
  const qc = useQueryClient()
  const [search,   setSearch]   = useState('')
  const [selected, setSelected] = useState<StockItem|null>(null)
  const [qty,      setQty]      = useState(1)
  const [priority, setPriority] = useState<Priority>('normal')
  const [note,     setNote]     = useState('')

  const { data: items = [], isLoading } = useQuery<StockItem[]>({
    queryKey: ['stock'],
    queryFn: () => axios.get('/api/stock').then(r => r.data),
  })

  const orderM = useMutation({
    mutationFn: (data: object) => axios.post('/api/orders', data),
    onSuccess: () => { qc.invalidateQueries({queryKey:['my-orders']}); setSelected(null); setQty(1); setPriority('normal'); setNote(''); addToast(t('orderSuccess')) },
    onError: (e:any) => addToast(e?.response?.data?.error || t('error'),'error'),
  })

  const filtered = items.filter(i => !search || i.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="min-h-screen bg-bg">
      <Topbar title={t('orderMaterials')} />
      <div className="p-6 space-y-5 max-w-screen-xl">

        {/* Search */}
        <div className="relative max-w-sm">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-txt2" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder={`${t('search')} une matière...`}
            className="w-full pl-9 pr-4 py-2.5 rounded-2xl border border-border font-jakarta text-sm focus:outline-none focus:border-violet focus:ring-4 focus:ring-violet/8 bg-white shadow-card"
          />
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="text-center py-14 font-jakarta text-sm text-txt2">{t('loading')}</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(item => {
              const status = getStockStatus(item.qty, item.minQty)
              const isOut  = item.qty === 0
              return (
                <div
                  key={item.id}
                  onClick={() => !isOut && setSelected(item)}
                  className={`relative bg-white rounded-3xl border overflow-hidden transition-all duration-200 ${
                    isOut
                      ? 'border-border opacity-55 cursor-not-allowed'
                      : 'border-border cursor-pointer hover:shadow-card2 hover:-translate-y-0.5 hover:border-violet/30'
                  }`}
                >
                  <div className={`h-[3px] ${isOut?'bg-gray-200':status==='low'?'bg-gradient-to-r from-amber-400 to-orange-400':'bg-gradient-to-r from-emerald-400 to-teal-400'}`} />
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3.5">
                      <span className="text-[2.2rem] leading-none">{item.icon||'📦'}</span>
                      <StockBadge status={status} t={t} />
                    </div>
                    <h3 className="font-grotesk font-bold text-txt text-sm tracking-tight mb-0.5">{item.name}</h3>
                    <p className="font-jakarta text-xs text-txt2 font-semibold mb-3">{t(item.category as any)}</p>
                    <div className="flex items-center justify-between pt-3 border-t border-border">
                      <span className="font-jakarta text-xs text-txt2 font-semibold">{t('stockAvailable')}</span>
                      <span className={`font-grotesk font-bold text-sm tabular-nums ${isOut?'text-primary':'text-txt'}`}>
                        {item.qty} {item.unit}
                      </span>
                    </div>
                  </div>
                  {!isOut && (
                    <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 w-7 h-7 rounded-xl bg-violet flex items-center justify-center transition-opacity">
                      <Plus size={14} className="text-white" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Order Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={t('newOrder')}>
        {selected && (
          <div>
            {/* Preview */}
            <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4 mb-5 border border-border">
              <span className="text-4xl">{selected.icon||'📦'}</span>
              <div>
                <p className="font-grotesk font-bold text-txt text-base">{selected.name}</p>
                <p className="font-jakarta text-xs text-txt2 font-semibold mt-0.5">
                  {t(selected.category as any)} · {t('stockAvailable')}: <strong className="text-txt tabular-nums">{selected.qty} {selected.unit}</strong>
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Qty */}
              <div>
                <label className="font-jakarta text-sm font-bold text-txt block mb-2">{t('orderQuantity')} *</label>
                <div className="flex items-center gap-3">
                  <button onClick={() => setQty(Math.max(1,qty-1))} className="w-10 h-10 rounded-2xl border border-border flex items-center justify-center text-txt2 hover:bg-gray-50 hover:border-gray-300 transition-all">
                    <Minus size={16} />
                  </button>
                  <input type="number" min={1} max={selected.qty} value={qty}
                    onChange={e => setQty(Math.min(selected.qty, Math.max(1, parseInt(e.target.value)||1)))}
                    className="w-20 text-center px-3 py-2.5 border-2 border-violet rounded-2xl font-grotesk text-lg font-bold focus:outline-none" />
                  <button onClick={() => setQty(Math.min(selected.qty,qty+1))} className="w-10 h-10 rounded-2xl border border-border flex items-center justify-center text-txt2 hover:bg-gray-50 hover:border-gray-300 transition-all">
                    <Plus size={16} />
                  </button>
                  <span className="font-jakarta text-sm text-txt2 font-semibold">{selected.unit}</span>
                </div>
                {qty>selected.qty && <p className="font-jakarta text-xs text-primary mt-1.5 font-semibold">{t('insufficientStock')}</p>}
              </div>

              {/* Priority */}
              <div>
                <label className="font-jakarta text-sm font-bold text-txt block mb-2">{t('priority')}</label>
                <div className="grid grid-cols-3 gap-2">
                  {priorities.map(p => (
                    <button key={p} onClick={() => setPriority(p)}
                      className={`py-2.5 rounded-2xl font-jakarta text-xs font-bold border-2 transition-all ${priority===p ? prioStyle[p] : prioInactive}`}>
                      {t(p)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="font-jakarta text-sm font-bold text-txt block mb-2">{t('orderNote')}</label>
                <textarea value={note} onChange={e => setNote(e.target.value)} rows={2} placeholder="Précisions supplémentaires..."
                  className="w-full px-3.5 py-2.5 border border-border rounded-2xl font-jakarta text-sm focus:outline-none focus:border-violet resize-none" />
              </div>

              <div className="flex gap-2.5 pt-1">
                <button onClick={() => setSelected(null)} className="flex-1 py-3 rounded-2xl border border-border font-jakarta text-sm text-txt2 font-semibold hover:bg-gray-50">{t('cancel')}</button>
                <button onClick={() => orderM.mutate({stockItemId:selected.id,qtyRequested:qty,priority,note})}
                  disabled={qty>selected.qty || orderM.isPending}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-dark text-white font-jakarta text-sm font-bold hover:bg-gray-900 transition-all disabled:opacity-50 shadow-card">
                  <ShoppingCart size={15} />
                  {t('submitOrder')}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
