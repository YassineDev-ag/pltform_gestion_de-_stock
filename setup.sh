#!/bin/bash
set -e

echo "╔══════════════════════════════════════╗"
echo "║   StockHub — Setup & Launch Script   ║"
echo "╚══════════════════════════════════════╝"
echo ""

# Detect PostgreSQL port
PG_PORT=5433
if pg_lsclusters 2>/dev/null | grep -q "5433"; then
  PG_PORT=5433
elif pg_lsclusters 2>/dev/null | grep -q "5432"; then
  PG_PORT=5432
fi
echo "📡 PostgreSQL detected on port: $PG_PORT"

# Update .env with correct port
sed -i "s|localhost:[0-9]*/StockManager_DB|localhost:${PG_PORT}/StockManager_DB|g" .env
echo "📝 .env updated with port $PG_PORT"

# Create DB user and database
echo ""
echo "🗄️  Setting up database..."
echo "   (You may be prompted for the postgres superuser password)"

# Try to run setup.sql
if command -v psql &>/dev/null; then
  psql -p "$PG_PORT" -U postgres -f prisma/setup.sql 2>/dev/null || \
  sudo -u postgres psql -p "$PG_PORT" -f prisma/setup.sql 2>/dev/null || \
  echo "⚠️  Could not auto-create DB. Please run manually:"
  echo "     psql -p $PG_PORT -U postgres -f prisma/setup.sql"
else
  echo "⚠️  psql not found. Please create the database manually."
fi

# Generate Prisma client
echo ""
echo "⚙️  Generating Prisma client..."
node node_modules/.bin/prisma generate

# Push schema to database
echo ""
echo "📊 Pushing schema to database..."
node node_modules/.bin/prisma db push

# Run seed
echo ""
echo "🌱 Seeding database with test data..."
node node_modules/.bin/ts-node --compiler-options '{"module":"CommonJS"}' prisma/seed.ts

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║              ✅ Setup Complete!              ║"
echo "╠══════════════════════════════════════════════╣"
echo "║  Run: npm run dev                            ║"
echo "║  Open: http://localhost:3000                 ║"
echo "╠══════════════════════════════════════════════╣"
echo "║  📧 Test Accounts:                           ║"
echo "║  Admin:   admin@stockhub.ma                  ║"
echo "║  Yacoub:  Yacoub@CTRChicken.ma               ║"
echo "║  ANFA:    ANFA@CTRChicken.ma                 ║"
echo "║  Maârif:  X@CTRChicken.ma                    ║"
echo "║  Password for all: Franchise@2024!           ║"
echo "║  Admin password:   Admin@2024!               ║"
echo "╚══════════════════════════════════════════════╝"
