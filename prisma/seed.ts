import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create franchises
  const [f1, f2, f3] = await Promise.all([
    prisma.franchise.upsert({
      where: { id: 'f1-yacoub-ctr' },
      update: {},
      create: { id: 'f1-yacoub-ctr', name: 'CTR Chicken Yacoub', city: 'Casablanca' },
    }),
    prisma.franchise.upsert({
      where: { id: 'f2-anfa-ctr' },
      update: {},
      create: { id: 'f2-anfa-ctr', name: 'CTR Chicken ANFA', city: 'Casablanca' },
    }),
    prisma.franchise.upsert({
      where: { id: 'f3-maarif-ctr' },
      update: {},
      create: { id: 'f3-maarif-ctr', name: 'CTR Chicken Maârif', city: 'Casablanca' },
    }),
  ])

  const adminHash = await bcrypt.hash('Admin@2024!', 12)
  const franchiseHash = await bcrypt.hash('Franchise@2024!', 12)

  // Create users
  await prisma.user.upsert({
    where: { email: 'admin@stockhub.ma' },
    update: {},
    create: {
      email: 'admin@stockhub.ma',
      passwordHash: adminHash,
      name: 'Admin StockHub',
      role: 'admin',
    },
  })

  await prisma.user.upsert({
    where: { email: 'Yacoub@CTRChicken.ma' },
    update: {},
    create: {
      email: 'Yacoub@CTRChicken.ma',
      passwordHash: franchiseHash,
      name: 'Yacoub Alami',
      role: 'franchise',
      franchiseId: f1.id,
    },
  })

  await prisma.user.upsert({
    where: { email: 'ANFA@CTRChicken.ma' },
    update: {},
    create: {
      email: 'ANFA@CTRChicken.ma',
      passwordHash: franchiseHash,
      name: 'Rachid Bennani',
      role: 'franchise',
      franchiseId: f2.id,
    },
  })

  await prisma.user.upsert({
    where: { email: 'X@CTRChicken.ma' },
    update: {},
    create: {
      email: 'X@CTRChicken.ma',
      passwordHash: franchiseHash,
      name: 'Sara Idrissi',
      role: 'franchise',
      franchiseId: f3.id,
    },
  })

  // Create stock items
  const stockItems = [
    { name: 'Steak Haché 100g', category: 'Viande', qty: 500, minQty: 100, unit: 'portions', icon: '🥩' },
    { name: 'Escalope de Poulet', category: 'Viande', qty: 350, minQty: 80, unit: 'kg', icon: '🍗' },
    { name: 'Nuggets de Poulet', category: 'Viande', qty: 45, minQty: 50, unit: 'kg', icon: '🍗' },
    { name: 'Bun Brioche', category: 'Boulangerie', qty: 800, minQty: 200, unit: 'unites', icon: '🍞' },
    { name: 'Pain Pita', category: 'Boulangerie', qty: 600, minQty: 150, unit: 'unites', icon: '🫓' },
    { name: 'Sauce Big Mac', category: 'Sauces', qty: 80, minQty: 30, unit: 'L', icon: '🫙' },
    { name: 'Ketchup Heinz', category: 'Sauces', qty: 120, minQty: 40, unit: 'L', icon: '🍅' },
    { name: 'Mayonnaise', category: 'Sauces', qty: 0, minQty: 20, unit: 'L', icon: '🫙' },
    { name: 'Sauce Harissa', category: 'Sauces', qty: 25, minQty: 15, unit: 'L', icon: '🌶️' },
    { name: 'Frites Surgelées', category: 'Accompagnements', qty: 400, minQty: 100, unit: 'kg', icon: '🍟' },
    { name: 'Salade Iceberg', category: 'Legumes', qty: 60, minQty: 20, unit: 'kg', icon: '🥬' },
    { name: 'Tomates', category: 'Legumes', qty: 80, minQty: 25, unit: 'kg', icon: '🍅' },
    { name: 'Fromage Cheddar', category: 'Produits_Laitiers', qty: 30, minQty: 20, unit: 'kg', icon: '🧀' },
    { name: 'Sel Fin', category: 'Epices', qty: 15, minQty: 5, unit: 'kg', icon: '🧂' },
    { name: 'Paprika Fumé', category: 'Epices', qty: 12, minQty: 3, unit: 'kg', icon: '🌶️' },
    { name: 'Boîtes Emballage L', category: 'Emballage', qty: 2000, minQty: 500, unit: 'unites', icon: '📦' },
    { name: 'Sachets Kraft', category: 'Emballage', qty: 1500, minQty: 400, unit: 'sachets', icon: '🛍️' },
    { name: 'Coca-Cola 33cl', category: 'Boissons', qty: 480, minQty: 120, unit: 'unites', icon: '🥤' },
    { name: 'Eau Minérale 50cl', category: 'Boissons', qty: 300, minQty: 100, unit: 'unites', icon: '💧' },
  ] as const

  for (const item of stockItems) {
    await prisma.stockItem.upsert({
      where: { id: `stock-${item.name.toLowerCase().replace(/\s+/g, '-')}` },
      update: { qty: item.qty },
      create: {
        id: `stock-${item.name.toLowerCase().replace(/\s+/g, '-')}`,
        name: item.name,
        category: item.category as any,
        qty: item.qty,
        minQty: item.minQty,
        unit: item.unit as any,
        icon: item.icon,
      },
    })
  }

  console.log('✅ Database seeded successfully!')
  console.log('')
  console.log('📧 Test accounts:')
  console.log('  Admin:   admin@stockhub.ma          / Admin@2024!')
  console.log('  Yacoub:  Yacoub@CTRChicken.ma        / Franchise@2024!')
  console.log('  ANFA:    ANFA@CTRChicken.ma          / Franchise@2024!')
  console.log('  Maarif:  X@CTRChicken.ma             / Franchise@2024!')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
