import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { NextResponse } from 'next/server'
import { StockStatus } from '@/types'

export async function requireAuth(role?: 'admin' | 'franchise') {
  const session = await getServerSession(authOptions)
  if (!session) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }), session: null }
  }
  if (role && session.user.role !== role) {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }), session: null }
  }
  return { error: null, session }
}

export function getStockStatus(qty: number, minQty: number): StockStatus {
  if (qty === 0) return 'out'
  if (qty < minQty) return 'low'
  return 'available'
}

export function generateOrderId(): string {
  const num = Math.floor(Math.random() * 9000) + 1000
  return `CMD-${num}`
}

export function formatDate(dateStr: string, lang = 'fr'): string {
  const date = new Date(dateStr)
  const locales: Record<string, string> = { fr: 'fr-FR', ar: 'ar-MA', en: 'en-US' }
  return date.toLocaleDateString(locales[lang] || 'fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}
