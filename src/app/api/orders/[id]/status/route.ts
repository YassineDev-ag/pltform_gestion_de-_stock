import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/utils'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireAuth('admin')
  if (error) return error

  const { status, note } = await req.json()

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { stockItem: true },
  })

  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  }

  if (status === 'validated') {
    if (order.stockItem.qty < order.qtyRequested) {
      return NextResponse.json({ error: 'Insufficient stock' }, { status: 400 })
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (status === 'delivered') {
      await tx.stockItem.update({
        where: { id: order.stockItemId },
        data: { qty: { decrement: order.qtyRequested } },
      })
    }

    return tx.order.update({
      where: { id: params.id },
      data: { status, ...(note && { note }) },
      include: { franchise: true, stockItem: true },
    })
  })

  return NextResponse.json({
    ...updated,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
    stockItem: {
      ...updated.stockItem,
      updatedAt: updated.stockItem.updatedAt.toISOString(),
      createdAt: updated.stockItem.createdAt.toISOString(),
    },
    franchise: {
      ...updated.franchise,
      createdAt: updated.franchise.createdAt.toISOString(),
    },
  })
}
