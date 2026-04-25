'use client'
import { useQuery } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import axios from 'axios'
import { ShoppingCart, Clock, CheckCircle2, Truck, ArrowRight, Package } from 'lucide-react'
import Link from 'next/link'
import { Topbar } from '@/components/layout/Topbar'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge } from '@/components/ui/Badge'
import { useLanguage } from '@/store/language'
import { Order } from '@/types'
import { formatDate } from '@/lib/utils'

export default function FranchiseDashboard() {
  const { t, language } = useLanguage()
  const { data: session } = useSession()

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ['my-orders'],
    queryFn: () => axios.get('/api/orders').then(r => r.data),
  })

  const pending   = orders.filter(o => o.status==='pending').length
  const validated = orders.filter(o => o.status==='validated').length
  const delivered = orders.filter(o => o.status==='delivered').length
  const recent    = orders.slice(0,5)

  return (
    <div className="min-h-screen bg-bg">
      <Topbar title={t('dashboard')} />
      <div className="p-6 space-y-6 max-w-screen-xl">

        {/* Hero */}
        <div className="relative bg-dark rounded-3xl p-7 overflow-hidden">
          <div className="absolute inset-0 bg-mesh-dark pointer-events-none" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <div className="absolute -top-10 right-20 w-48 h-48 rounded-full bg-violet/20 blur-3xl pointer-events-none animate-float" />

          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/8 border border-white/12 rounded-full px-3.5 py-1.5 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse2" />
                <span className="font-jakarta text-white/70 text-xs font-semibold">{session?.user?.franchiseName}</span>
              </div>
              <h2 className="font-grotesk font-bold text-white text-2xl tracking-tight">{t('dashboard')}</h2>
              <p className="font-jakarta text-white/45 text-sm mt-1">{t('welcomeSubtitle')}</p>
            </div>
            <Link href="/franchise/order"
              className="flex items-center gap-2 bg-secondary hover:bg-amber-600 text-white px-5 py-2.5 rounded-2xl font-jakarta text-sm font-bold transition-all shadow-sm flex-shrink-0">
              <ShoppingCart size={15} />
              {t('newOrder')}
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <StatCard title={t('pendingOrders')}   value={isLoading?'—':pending}   icon={Clock}       color="orange" />
          <StatCard title={t('validated')}        value={isLoading?'—':validated} icon={CheckCircle2}color="violet" />
          <StatCard title={t('deliveredOrders')}  value={isLoading?'—':delivered} icon={Truck}       color="green"  />
        </div>

        {/* CTA + recent */}
        <div className="grid lg:grid-cols-5 gap-4">
          {/* Quick action */}
          <div className="lg:col-span-2 bg-white rounded-3xl shadow-card border border-border p-6 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-violet/8 rounded-3xl flex items-center justify-center mb-5">
              <ShoppingCart size={28} className="text-violet" strokeWidth={1.5} />
            </div>
            <h3 className="font-grotesk font-bold text-txt text-lg mb-2">{t('newOrder')}</h3>
            <p className="font-jakarta text-txt2 text-sm mb-6 leading-relaxed max-w-[220px]">
              Commandez vos matières premières depuis le stock disponible
            </p>
            <Link href="/franchise/order"
              className="w-full flex items-center justify-center gap-2 bg-dark hover:bg-gray-900 text-white py-3 rounded-2xl font-jakarta text-sm font-bold transition-all shadow-card">
              {t('newOrder')} <ArrowRight size={14} />
            </Link>
          </div>

          {/* Recent orders */}
          <div className="lg:col-span-3 bg-white rounded-3xl shadow-card border border-border overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <span className="font-grotesk font-bold text-txt text-sm">{t('recentOrders')}</span>
              <Link href="/franchise/orders" className="font-jakarta text-xs text-violet font-semibold hover:underline flex items-center gap-1">
                {t('myOrders')} <ArrowRight size={11} />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/80">
                    {[t('orderId'),t('material'),t('requestedQty'),t('status'),t('date')].map(h => (
                      <th key={h} className="px-5 py-3 text-left font-jakarta text-xs text-txt2 font-semibold uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="table-body divide-y divide-border">
                  {isLoading ? (
                    <tr><td colSpan={5} className="py-8 text-center font-jakarta text-sm text-txt2">{t('loading')}</td></tr>
                  ) : recent.length===0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center">
                        <Package size={24} className="text-txt2 mx-auto mb-2" />
                        <p className="font-jakarta text-sm text-txt2">{t('noData')}</p>
                      </td>
                    </tr>
                  ) : recent.map(order => (
                    <tr key={order.id}>
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-txt2">{order.orderId}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{order.stockItem.icon||'📦'}</span>
                          <span className="font-jakarta text-xs font-semibold text-txt">{order.stockItem.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-jakarta font-bold text-sm text-txt tabular-nums">{order.qtyRequested} <span className="text-xs font-normal text-txt2">{order.stockItem.unit}</span></td>
                      <td className="px-5 py-3.5"><StatusBadge status={order.status} t={t} /></td>
                      <td className="px-5 py-3.5 font-jakarta text-xs text-txt2">{formatDate(order.createdAt, language)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
