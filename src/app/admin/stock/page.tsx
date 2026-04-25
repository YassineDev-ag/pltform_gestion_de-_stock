'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { Plus, Pencil, Trash2, Check, X, Search, Package } from 'lucide-react'
import { Topbar } from '@/components/layout/Topbar'
import { Modal, ConfirmModal } from '@/components/ui/Modal'
import { StockBadge } from '@/components/ui/Badge'
import { StockBar } from '@/components/ui/StockBar'
import { useLanguage } from '@/store/language'
import { useToast } from '@/store/toast'
import { StockItem, Category, Unit } from '@/types'
import { getStockStatus } from '@/lib/utils'

const categories: Category[] = ['Viande','Boulangerie','Sauces','Accompagnements','Epices','Emballage','Boissons','Produits_Laitiers','Legumes','Autres']
const units: Unit[]           = ['kg','L','unites','sachets','boites','portions','g']
const emptyForm               = { name:'', category:'Viande' as Category, qty:'', minQty:'', unit:'kg' as Unit, icon:'' }

export default function StockPage() {
  const { t } = useLanguage()
  const { addToast } = useToast()
  const qc = useQueryClient()
  const [search,    setSearch]    = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [addOpen,   setAddOpen]   = useState(false)
  const [editItem,  setEditItem]  = useState<StockItem | null>(null)
  const [deleteId,  setDeleteId]  = useState<string | null>(null)
  const [inline,    setInline]    = useState<{id:string;qty:string}|null>(null)
  const [form,      setForm]      = useState(emptyForm)

  const { data: items = [], isLoading } = useQuery<StockItem[]>({
    queryKey: ['stock'],
    queryFn: () => axios.get('/api/stock').then(r => r.data),
  })

  const createM = useMutation({
    mutationFn: (d: typeof emptyForm) => axios.post('/api/stock', d),
    onSuccess: () => { qc.invalidateQueries({queryKey:['stock']}); setAddOpen(false); setForm(emptyForm); addToast(t('itemAdded')) },
    onError: () => addToast(t('error'),'error'),
  })
  const updateM = useMutation({
    mutationFn: ({id,data}:{id:string;data:Partial<StockItem>}) => axios.patch(`/api/stock/${id}`,data),
    onSuccess: () => { qc.invalidateQueries({queryKey:['stock']}); setEditItem(null); setInline(null); addToast(t('stockUpdated')) },
    onError: () => addToast(t('error'),'error'),
  })
  const deleteM = useMutation({
    mutationFn: (id:string) => axios.delete(`/api/stock/${id}`),
    onSuccess: () => { qc.invalidateQueries({queryKey:['stock']}); setDeleteId(null); addToast(t('itemDeleted')) },
    onError: (e:any) => addToast(e?.response?.data?.error || t('error'),'error'),
  })

  const filtered = items
    .filter(i => !filterCat || i.category === filterCat)
    .filter(i => !search || i.name.toLowerCase().includes(search.toLowerCase()))

  const handleSubmit = () => {
    if (!form.name || !form.qty || !form.minQty) return
    if (editItem) updateM.mutate({ id: editItem.id, data: { ...form, qty: Number(form.qty), minQty: Number(form.minQty) } })
    else          createM.mutate(form)
  }
  const openEdit = (item: StockItem) => {
    setEditItem(item)
    setForm({ name: item.name, category: item.category, qty: String(item.qty), minQty: String(item.minQty), unit: item.unit, icon: item.icon || '' })
    setAddOpen(true)
  }

  return (
    <div className="min-h-screen bg-bg">
      <Topbar title={t('stockManagement')} />
      <div className="p-6 space-y-5 max-w-screen-xl">

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-txt2" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={`${t('search')}...`}
              className="w-full pl-9 pr-4 py-2.5 rounded-2xl border border-border font-jakarta text-sm text-txt focus:outline-none focus:border-violet focus:ring-4 focus:ring-violet/8 bg-white shadow-card"
            />
          </div>
          <select
            value={filterCat}
            onChange={e => setFilterCat(e.target.value)}
            className="px-4 py-2.5 rounded-2xl border border-border font-jakarta text-sm text-txt bg-white focus:outline-none focus:border-violet shadow-card"
          >
            <option value="">{t('allCategories')}</option>
            {categories.map(c => <option key={c} value={c}>{t(c as any)}</option>)}
          </select>
          <button
            onClick={() => { setEditItem(null); setForm(emptyForm); setAddOpen(true) }}
            className="flex items-center gap-2 bg-dark hover:bg-gray-900 text-white px-4 py-2.5 rounded-2xl font-jakarta text-sm font-semibold transition-all shadow-card"
          >
            <Plus size={15} strokeWidth={2.5} />
            {t('addItem')}
          </button>
        </div>

        {/* Table card */}
        <div className="bg-white rounded-3xl shadow-card border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50/80 border-b border-border">
                  {[t('itemName'), t('category'), t('quantity'), t('minQuantity'), t('status'), t('actions')].map((h, i) => (
                    <th key={h} className={`px-5 py-3.5 font-jakarta text-xs text-txt2 font-semibold uppercase tracking-wide ${i === 5 ? 'text-right' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="table-body divide-y divide-border">
                {isLoading ? (
                  <tr><td colSpan={6} className="px-5 py-12 text-center font-jakarta text-sm text-txt2">{t('loading')}</td></tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-14 text-center">
                      <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                        <Package size={24} className="text-txt2" />
                      </div>
                      <p className="font-grotesk font-bold text-txt text-sm">{t('noData')}</p>
                    </td>
                  </tr>
                ) : filtered.map(item => {
                  const isEditing = inline?.id === item.id
                  return (
                    <tr key={item.id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-xl w-8 text-center">{item.icon || '📦'}</span>
                          <span className="font-jakarta font-semibold text-sm text-txt">{item.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-jakarta text-xs text-txt2 font-semibold">{t(item.category as any)}</span>
                      </td>
                      <td className="px-5 py-4">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number" min="0" value={inline.qty}
                              onChange={e => setInline({...inline, qty: e.target.value})}
                              className="w-20 px-2.5 py-1.5 border-2 border-violet rounded-xl font-jakarta text-sm font-semibold focus:outline-none"
                              autoFocus
                            />
                            <button onClick={() => updateM.mutate({id: item.id, data:{qty: Number(inline.qty)}})} className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"><Check size={13} /></button>
                            <button onClick={() => setInline(null)} className="p-1.5 rounded-lg text-primary hover:bg-red-50 transition-colors"><X size={13} /></button>
                          </div>
                        ) : (
                          <button onClick={() => setInline({id: item.id, qty: String(item.qty)})} className="group flex items-center gap-2">
                            <StockBar qty={item.qty} minQty={item.minQty} unit={item.unit} />
                            <Pencil size={11} className="text-txt2 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </button>
                        )}
                      </td>
                      <td className="px-5 py-4 font-jakarta text-xs text-txt2 font-semibold tabular-nums">{item.minQty} {item.unit}</td>
                      <td className="px-5 py-4"><StockBadge status={getStockStatus(item.qty, item.minQty)} t={t} /></td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 justify-end">
                          <button onClick={() => openEdit(item)} className="w-8 h-8 rounded-xl border border-border flex items-center justify-center text-txt2 hover:text-txt hover:border-gray-300 hover:bg-gray-50 transition-all">
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => setDeleteId(item.id)} className="w-8 h-8 rounded-xl border border-red-100 flex items-center justify-center text-red-400 hover:text-primary hover:border-red-200 hover:bg-red-50 transition-all">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal open={addOpen} onClose={() => { setAddOpen(false); setEditItem(null) }} title={editItem ? t('editItem') : t('addItem')}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="font-jakarta text-sm font-semibold text-txt block mb-1.5">{t('itemName')} *</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Ex: Steak Haché 100g" className="w-full px-3.5 py-2.5 rounded-2xl border border-border font-jakarta text-sm focus:outline-none focus:border-violet focus:ring-4 focus:ring-violet/8 bg-white" />
            </div>
            <div>
              <label className="font-jakarta text-sm font-semibold text-txt block mb-1.5">{t('category')} *</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value as Category})} className="w-full px-3.5 py-2.5 rounded-2xl border border-border font-jakarta text-sm focus:outline-none focus:border-violet bg-white">
                {categories.map(c => <option key={c} value={c}>{t(c as any)}</option>)}
              </select>
            </div>
            <div>
              <label className="font-jakarta text-sm font-semibold text-txt block mb-1.5">{t('unit')} *</label>
              <select value={form.unit} onChange={e => setForm({...form, unit: e.target.value as Unit})} className="w-full px-3.5 py-2.5 rounded-2xl border border-border font-jakarta text-sm focus:outline-none focus:border-violet bg-white">
                {units.map(u => <option key={u} value={u}>{t(u as any)}</option>)}
              </select>
            </div>
            <div>
              <label className="font-jakarta text-sm font-semibold text-txt block mb-1.5">{t('quantity')} *</label>
              <input type="number" min="0" value={form.qty} onChange={e => setForm({...form, qty: e.target.value})} className="w-full px-3.5 py-2.5 rounded-2xl border border-border font-jakarta text-sm focus:outline-none focus:border-violet focus:ring-4 focus:ring-violet/8" />
            </div>
            <div>
              <label className="font-jakarta text-sm font-semibold text-txt block mb-1.5">{t('minQuantity')} *</label>
              <input type="number" min="0" value={form.minQty} onChange={e => setForm({...form, minQty: e.target.value})} className="w-full px-3.5 py-2.5 rounded-2xl border border-border font-jakarta text-sm focus:outline-none focus:border-violet focus:ring-4 focus:ring-violet/8" />
            </div>
            <div className="col-span-2">
              <label className="font-jakarta text-sm font-semibold text-txt block mb-1.5">{t('icon')} <span className="text-txt2 font-normal text-xs">(emoji)</span></label>
              <input value={form.icon} onChange={e => setForm({...form, icon: e.target.value})} placeholder="🥩" className="w-full px-3.5 py-2.5 rounded-2xl border border-border font-jakarta text-sm focus:outline-none focus:border-violet focus:ring-4 focus:ring-violet/8" />
            </div>
          </div>
          <div className="flex gap-2.5 justify-end pt-1">
            <button onClick={() => { setAddOpen(false); setEditItem(null) }} className="px-4 py-2.5 rounded-2xl border border-border font-jakarta text-sm text-txt2 font-semibold hover:bg-gray-50">{t('cancel')}</button>
            <button onClick={handleSubmit} disabled={createM.isPending || updateM.isPending} className="px-4 py-2.5 rounded-2xl bg-dark text-white font-jakarta text-sm font-semibold hover:bg-gray-900 transition-all disabled:opacity-55">{t('save')}</button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteId && deleteM.mutate(deleteId)} title={t('deleteItem')} message={t('confirmDelete')} confirmLabel={t('delete')} danger loading={deleteM.isPending} />
    </div>
  )
}
