#!/bin/bash
set -e

# Create the database and user for the application
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" <<-EOSQL
        CREATE DATABASE intia_assurance;
        DO $$
        BEGIN
            IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'intia_user') THEN
                CREATE USER intia_user WITH PASSWORD 'atdc_postgres-123';
                ALTER ROLE intia_user WITH CREATEDB;
            ELSE
                ALTER ROLE intia_user WITH PASSWORD 'atdc_postgres-123';
            END IF;
        END
        $$;
        GRANT ALL PRIVILEGES ON DATABASE intia_assurance TO intia_user;
EOSQL
