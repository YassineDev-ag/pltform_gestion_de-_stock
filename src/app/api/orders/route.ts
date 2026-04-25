import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, generateOrderId } from '@/lib/utils'

export async function GET(req: NextRequest) {
  const { error, session } = await requireAuth()
  if (error || !session) return error!

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const franchiseId = searchParams.get('franchiseId')

  const where: Record<string, unknown> = {}
  if (status && status !== 'all') where.status = status

  if (session.user.role === 'franchise') {
    where.franchiseId = session.user.franchiseId
  } else if (franchiseId) {
    where.franchiseId = franchiseId
  }

  const orders = await prisma.order.findMany({
    where,
    include: { franchise: true, stockItem: true },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(
    orders.map((o) => ({
      ...o,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
      stockItem: { ...o.stockItem, updatedAt: o.stockItem.updatedAt.toISOString(), createdAt: o.stockItem.createdAt.toISOString() },
      franchise: { ...o.franchise, createdAt: o.franchise.createdAt.toISOString() },
    }))
  )
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth('franchise')
  if (error || !session) return error!

  const body = await req.json()
  const { stockItemId, qtyRequested, priority, note } = body

  if (!stockItemId || !qtyRequested) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const qty = parseInt(String(qtyRequested))
  if (qty <= 0) return NextResponse.json({ error: 'Quantity must be positive' }, { status: 400 })

  const stockItem = await prisma.stockItem.findUnique({ where: { id: stockItemId } })
  if (!stockItem) return NextResponse.json({ error: 'Stock item not found' }, { status: 404 })
  if (stockItem.qty === 0) return NextResponse.json({ error: 'Item is out of stock' }, { status: 400 })
  if (qty > stockItem.qty) return NextResponse.json({ error: 'Requested quantity exceeds available stock' }, { status: 400 })

  let orderId = generateOrderId()
  for (let i = 0; i < 5; i++) {
    const existing = await prisma.order.findUnique({ where: { orderId } })
    if (!existing) break
    orderId = generateOrderId()
  }

  const order = await prisma.order.create({
    data: {
      orderId,
      franchiseId: session.user.franchiseId!,
      stockItemId,
      qtyRequested: qty,
      priority: priority || 'normal',
      note: note || null,
      status: 'pending',
    },
    include: { franchise: true, stockItem: true },
  })

  return NextResponse.json({
    ...order,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    stockItem: { ...order.stockItem, updatedAt: order.stockItem.updatedAt.toISOString(), createdAt: order.stockItem.createdAt.toISOString() },
    franchise: { ...order.franchise, createdAt: order.franchise.createdAt.toISOString() },
  }, { status: 201 })
}
