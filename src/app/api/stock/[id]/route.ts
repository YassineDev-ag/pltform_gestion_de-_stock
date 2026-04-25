import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, getStockStatus } from '@/lib/utils'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireAuth('admin')
  if (error) return error

  const body = await req.json()
  const { name, category, qty, minQty, unit, icon } = body

  const item = await prisma.stockItem.update({
    where: { id: params.id },
    data: {
      ...(name !== undefined && { name }),
      ...(category !== undefined && { category }),
      ...(qty !== undefined && { qty: parseInt(qty) }),
      ...(minQty !== undefined && { minQty: parseInt(minQty) }),
      ...(unit !== undefined && { unit }),
      ...(icon !== undefined && { icon }),
    },
  })

  return NextResponse.json({
    ...item,
    status: getStockStatus(item.qty, item.minQty),
    updatedAt: item.updatedAt.toISOString(),
    createdAt: item.createdAt.toISOString(),
  })
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireAuth('admin')
  if (error) return error

  const ordersCount = await prisma.order.count({ where: { stockItemId: params.id } })
  if (ordersCount > 0) {
    return NextResponse.json({ error: 'Cannot delete item with existing orders' }, { status: 400 })
  }

  await prisma.stockItem.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
