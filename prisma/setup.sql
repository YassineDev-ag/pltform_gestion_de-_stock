-- StockHub Database Setup
-- Run this script as a PostgreSQL superuser ONCE before starting the app
-- Usage: psql -U postgres -f prisma/setup.sql

-- Create user
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'stockmanager_user') THEN
    CREATE USER stockmanager_user WITH PASSWORD 'StockHub2024!';
  END IF;
END
$$;

-- Create database
SELECT 'CREATE DATABASE "StockManager_DB" OWNER stockmanager_user'
  WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'StockManager_DB')\gexec

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE "StockManager_DB" TO stockmanager_user;

\c "StockManager_DB"
GRANT ALL ON SCHEMA public TO stockmanager_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO stockmanager_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO stockmanager_user;

\echo '✅ Database setup complete!'
\echo '   User:     stockmanager_user'
\echo '   Password: StockHub2024!'
\echo '   Database: StockManager_DB'
