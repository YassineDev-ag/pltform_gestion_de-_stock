'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  LayoutDashboard, Package, ClipboardList, Truck,
  ShoppingCart, LogOut, ChevronRight
} from 'lucide-react'
import { useLanguage } from '@/store/language'

const adminNav = [
  { href: '/admin',             icon: LayoutDashboard, key: 'dashboard' as const },
  { href: '/admin/stock',       icon: Package,         key: 'stock'     as const },
  { href: '/admin/orders',      icon: ClipboardList,   key: 'orders'    as const },
  { href: '/admin/deliveries',  icon: Truck,           key: 'deliveries'as const },
]

const franchiseNav = [
  { href: '/franchise',         icon: LayoutDashboard, key: 'dashboard' as const },
  { href: '/franchise/order',   icon: ShoppingCart,    key: 'newOrder'  as const },
  { href: '/franchise/orders',  icon: ClipboardList,   key: 'myOrders'  as const },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const { t, isRTL } = useLanguage()
  const isAdmin = session?.user?.role === 'admin'
  const nav = isAdmin ? adminNav : franchiseNav

  const initial = session?.user?.name?.charAt(0)?.toUpperCase() ?? '?'
  const accentColor = isAdmin ? '#e30613' : '#634BBE'

  return (
    <aside className={`fixed top-0 ${isRTL ? 'right-0' : 'left-0'} h-screen w-[240px] bg-[#0E0C15] flex flex-col z-40 sidebar-glow`}>
      {/* Top gradient accent */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      {/* Logo */}
      <div className="px-5 pt-6 pb-5 flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-glow"
          style={{ background: accentColor }}
        >
          <Package className="w-4.5 h-4.5 text-white" strokeWidth={2.5} size={18} />
        </div>
        <div>
          <div className="font-grotesk font-bold text-white text-[1.05rem] leading-none tracking-tight">StockHub</div>
          <div className="font-jakarta text-white/35 text-[0.7rem] mt-0.5 font-medium">
            {isAdmin ? t('headOffice') : t('restaurant')}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-5 h-px bg-white/7 mb-3" />

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto py-1">
        {nav.map(({ href, icon: Icon, key }) => {
          const exact = href === '/admin' || href === '/franchise'
          const isActive = exact ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-jakarta text-sm transition-all group relative ${
                isActive
                  ? 'text-white'
                  : 'text-white/45 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              {/* Active pill */}
              {isActive && (
                <span
                  className="absolute inset-0 rounded-xl opacity-100"
                  style={{ background: `${accentColor}22` }}
                />
              )}
              {isActive && (
                <span
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
                  style={{ background: accentColor }}
                />
              )}
              <Icon
                size={16}
                className={`flex-shrink-0 relative z-10 transition-colors ${isActive ? 'text-white' : 'text-white/40 group-hover:text-white/70'}`}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className="font-semibold relative z-10 tracking-tight">{t(key)}</span>
              {isActive && <ChevronRight size={13} className="ml-auto text-white/40 relative z-10" />}
            </Link>
          )
        })}
      </nav>

      {/* Divider */}
      <div className="mx-5 h-px bg-white/7 mb-3" />

      {/* User & Logout */}
      <div className="px-3 pb-5 space-y-0.5">
        <div className="px-3 py-2 flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 font-grotesk font-bold text-white text-sm"
            style={{ background: `${accentColor}33`, border: `1.5px solid ${accentColor}44` }}
          >
            {initial}
          </div>
          <div className="min-w-0">
            <p className="font-jakarta font-semibold text-white text-xs truncate">{session?.user?.name}</p>
            <p className="font-jakarta text-white/35 text-[0.65rem] truncate mt-0.5">{session?.user?.email}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/40 hover:text-white/80 hover:bg-white/5 font-jakarta text-sm font-semibold transition-all"
        >
          <LogOut size={15} className="flex-shrink-0" />
          {t('logout')}
        </button>
      </div>
    </aside>
  )
}
