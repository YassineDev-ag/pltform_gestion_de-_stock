'use client'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Package, ShoppingCart, Truck, AlertTriangle, TrendingUp, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Topbar } from '@/components/layout/Topbar'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge, PriorityBadge, StockBadge } from '@/components/ui/Badge'
import { useLanguage } from '@/store/language'
import { DashboardStats } from '@/types'
import { formatDate, getStockStatus } from '@/lib/utils'

export default function AdminDashboard() {
  const { t, language } = useLanguage()
  const { data, isLoading } = useQuery<DashboardStats>({
    queryKey: ['dashboard'],
    queryFn: () => axios.get('/api/dashboard/admin').then(r => r.data),
  })

  return (
    <div className="min-h-screen bg-bg">
      <Topbar title={t('dashboard')} subtitle={t('welcomeSubtitle')} />

      <div className="p-6 space-y-6 max-w-screen-xl">

        {/* ── Hero Banner ───────────────────────────────────── */}
        <div className="relative bg-dark rounded-3xl overflow-hidden p-7">
          <div className="absolute inset-0 bg-mesh-dark pointer-events-none" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full bg-primary/15 blur-3xl pointer-events-none animate-float" />
          <div className="absolute -bottom-10 left-1/3 w-48 h-48 rounded-full bg-violet/20 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/8 border border-white/12 rounded-full px-3.5 py-1.5 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse2" />
                <span className="font-jakarta text-white/70 text-xs font-semibold">Head Office — Administrateur</span>
              </div>
              <h2 className="font-grotesk font-bold text-white text-2xl tracking-tight mb-1">{t('welcomeTitle')}</h2>
              <p className="font-jakarta text-white/45 text-sm">{t('welcomeSubtitle')}</p>
            </div>
            <Link href="/admin/orders" className="flex items-center gap-2 bg-white/10 hover:bg-white/16 border border-white/15 text-white px-4 py-2.5 rounded-2xl font-jakarta text-sm font-semibold transition-all flex-shrink-0">
              {t('orders')}
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {/* ── KPI Cards ────────────────────────────────────── */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard title={t('totalItems')}      value={isLoading ? '—' : data?.totalItems ?? 0}       icon={Package}      color="violet" />
          <StatCard title={t('totalQty')}        value={isLoading ? '—' : data?.totalQty ?? 0}         icon={TrendingUp}   color="violet" />
          <StatCard title={t('pendingOrders')}   value={isLoading ? '—' : data?.pendingOrders ?? 0}    icon={ShoppingCart} color="orange" />
          <StatCard title={t('deliveredOrders')} value={isLoading ? '—' : data?.deliveredOrders ?? 0}  icon={Truck}        color="green" />
        </div>

        {/* ── Bottom row ───────────────────────────────────── */}
        <div className="grid lg:grid-cols-5 gap-4">

          {/* Low stock alerts */}
          <div className="lg:col-span-2 bg-white rounded-3xl shadow-card border border-border overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-xl bg-amber-50 flex items-center justify-center">
                  <AlertTriangle size={14} className="text-amber-500" strokeWidth={2.5} />
                </div>
                <span className="font-grotesk font-bold text-txt text-sm">{t('lowStockAlerts')}</span>
              </div>
              {!!data?.lowStockItems?.length && (
                <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center font-grotesk font-bold">
                  {data.lowStockItems.length}
                </span>
              )}
            </div>
            <div className="divide-y divide-border">
              {isLoading ? (
                <div className="px-5 py-10 text-center font-jakarta text-sm text-txt2">{t('loading')}</div>
              ) : !data?.lowStockItems?.length ? (
                <div className="px-5 py-10 text-center">
                  <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-2.5">
                    <Package size={20} className="text-emerald-500" />
                  </div>
                  <p className="font-jakarta text-sm text-txt2 font-semibold">Tous les stocks sont OK</p>
                </div>
              ) : (
                data.lowStockItems.map(item => (
                  <div key={item.id} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50/70 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="text-xl w-8 text-center">{item.icon || '📦'}</span>
                      <div>
                        <p className="font-jakarta font-semibold text-xs text-txt">{item.name}</p>
                        <p className="font-jakarta text-xs text-txt2 mt-0.5 tabular-nums">{item.qty} / {item.minQty} {item.unit}</p>
                      </div>
                    </div>
                    <StockBadge status={getStockStatus(item.qty, item.minQty)} t={t} />
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent orders */}
          <div className="lg:col-span-3 bg-white rounded-3xl shadow-card border border-border overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <span className="font-grotesk font-bold text-txt text-sm">{t('recentOrders')}</span>
              <Link href="/admin/orders" className="font-jakarta text-xs text-violet font-semibold hover:underline flex items-center gap-1">
                Voir tout <ArrowRight size={11} />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/80">
                    {[t('orderId'), t('franchise'), t('material'), t('status'), t('date')].map(h => (
                      <th key={h} className="px-5 py-3 text-left font-jakarta text-xs text-txt2 font-semibold uppercase tracking-wide first:rounded-tl-none">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="table-body divide-y divide-border">
                  {isLoading ? (
                    <tr><td colSpan={5} className="px-5 py-10 text-center font-jakarta text-sm text-txt2">{t('loading')}</td></tr>
                  ) : !data?.recentOrders?.length ? (
                    <tr><td colSpan={5} className="px-5 py-10 text-center font-jakarta text-sm text-txt2">{t('noData')}</td></tr>
                  ) : data.recentOrders.map(order => (
                    <tr key={order.id}>
                      <td className="px-5 py-3.5 font-mono text-xs font-medium text-txt2">{order.orderId}</td>
                      <td className="px-5 py-3.5 font-jakarta font-semibold text-xs text-txt">{order.franchise.name}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-base">{order.stockItem.icon || '📦'}</span>
                          <span className="font-jakarta text-xs text-txt">{order.stockItem.name}</span>
                        </div>
                      </td>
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
