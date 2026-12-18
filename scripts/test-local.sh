set -eu
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3131 &
server=$!
trap 'kill "$server"' EXIT
sleep 1
node scripts/check.mjs 3131 > screens/measurements.txt &
shots=$!
node scripts/verify.mjs 3131
wait "$shots"
node scripts/report.cjs
