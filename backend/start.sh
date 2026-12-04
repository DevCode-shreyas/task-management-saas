
#!/bin/sh
set -e

echo "Running database migrations..."
./node_modules/.bin/node-pg-migrate up

echo "Starting backend..."
exec node src/server.js
