#!/bin/bash

set -e

echo "Starting Ticketing Module Services..."
echo ""

# Step 1: Start PostgreSQL and Redis
echo "Starting PostgreSQL and Redis..."
docker compose up -d postgres redis

# Step 2: Wait for PostgreSQL to be healthy
echo "Waiting for PostgreSQL to be ready..."
until docker compose exec -T postgres pg_isready -U authuser -d postgres > /dev/null 2>&1; do
  echo "   Waiting for PostgreSQL..."
  sleep 2
done
echo "PostgreSQL is ready!"

# Wait a bit more to ensure full initialization
sleep 3

# Step 3: Run migrations for authservice
echo "Running authservice migrations..."
cd authservice
npm run migrate
cd ..
echo "Authservice migrations completed!"

# Step 4: Run migrations for ticketservice
echo "Running ticketservice migrations..."
cd ticketservice
npm run migrate:all
cd ..
echo "Ticketservice migrations completed!"

# Step 5: Build and start authservice and ticketservice
echo "Building and starting authservice and ticketservice..."
docker compose up --build -d authservice ticketservice

echo ""
echo "All services started successfully!"
echo ""

