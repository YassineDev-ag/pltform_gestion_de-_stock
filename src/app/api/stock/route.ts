import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, getStockStatus } from '@/lib/utils'

export async function GET() {
  const { error } = await requireAuth()
  if (error) return error

  const items = await prisma.stockItem.findMany({
    orderBy: { name: 'asc' },
  })

  const data = items.map((item) => ({
    ...item,
    status: getStockStatus(item.qty, item.minQty),
    updatedAt: item.updatedAt.toISOString(),
    createdAt: item.createdAt.toISOString(),
  }))

  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const { error } = await requireAuth('admin')
  if (error) return error

  const body = await req.json()
  const { name, category, qty, minQty, unit, icon } = body

  if (!name || !category || qty === undefined || !minQty === undefined || !unit) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const item = await prisma.stockItem.create({
    data: { name, category, qty: parseInt(qty), minQty: parseInt(minQty), unit, icon },
  })

  return NextResponse.json({
    ...item,
    status: getStockStatus(item.qty, item.minQty),
    updatedAt: item.updatedAt.toISOString(),
    createdAt: item.createdAt.toISOString(),
  }, { status: 201 })
}
