import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, getStockStatus } from '@/lib/utils'

export async function GET() {
  const { error } = await requireAuth('admin')
  if (error) return error

  const [totalItems, stockItems, pendingOrders, deliveredOrders, recentOrders] = await Promise.all([
    prisma.stockItem.count(),
    prisma.stockItem.findMany({ orderBy: { qty: 'asc' } }),
    prisma.order.count({ where: { status: 'pending' } }),
    prisma.order.count({ where: { status: 'delivered' } }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { franchise: true, stockItem: true },
    }),
  ])

  const totalQty = stockItems.reduce((sum, i) => sum + i.qty, 0)
  const lowStockItems = stockItems
    .filter((i) => i.qty < i.minQty || i.qty === 0)
    .map((i) => ({
      ...i,
      status: getStockStatus(i.qty, i.minQty),
      updatedAt: i.updatedAt.toISOString(),
      createdAt: i.createdAt.toISOString(),
    }))

  return NextResponse.json({
    totalItems,
    totalQty,
    pendingOrders,
    deliveredOrders,
    lowStockItems,
    recentOrders: recentOrders.map((o) => ({
      ...o,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
      stockItem: {
        ...o.stockItem,
        updatedAt: o.stockItem.updatedAt.toISOString(),
        createdAt: o.stockItem.createdAt.toISOString(),
      },
      franchise: {
        ...o.franchise,
        createdAt: o.franchise.createdAt.toISOString(),
      },
    })),
  })
}
