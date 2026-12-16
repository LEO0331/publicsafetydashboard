#!/bin/sh
set -eu
image="$1"
test "$(docker run --rm --entrypoint id "$image" -u)" != 0
docker run --rm --entrypoint sh "$image" -c 'test ! -f /app/data/seed/initial_announcements.json'
# Check native dependencies in the final runtime, not the build stage.
docker run --rm --entrypoint node "$image" -e 'const db = require("better-sqlite3")(":memory:"); if(db.prepare("SELECT 1 AS n").get().n !== 1) process.exit(1); db.close()'
docker run --rm --entrypoint python3 "$image" -c 'import sqlite3, ssl, pdfplumber, pypdfium2, cryptography, PIL; assert sqlite3.connect(":memory:").execute("SELECT 1").fetchone() == (1,)'
container=$(docker run -d --rm -p 127.0.0.1::3000 -e ADMIN_TOKEN=synthetic-ci-secret -e PSD_SEED_PATH=/fixture.json -v "$PWD/tests/fixtures/synthetic-seed.json:/fixture.json:ro" "$image")
trap 'docker rm -f "$container" >/dev/null 2>&1 || true' EXIT
port=$(docker port "$container" 3000/tcp | cut -d: -f2)
for i in $(seq 1 90); do
  if curl -fsS "http://127.0.0.1:$port/api/health" | grep -q '"ready"'; then
    curl -fsS "http://127.0.0.1:$port/api/stats" | node -e 'let x="";process.stdin.on("data",d=>x+=d);process.stdin.on("end",()=>{if(JSON.parse(x).totalRecords!==1)process.exitCode=1})'
    curl -fsS "http://127.0.0.1:$port/api/records" | node -e 'let x="";process.stdin.on("data",d=>x+=d);process.stdin.on("end",()=>{const r=JSON.parse(x).rows;if(r.length!==1||Object.keys(r[0]).sort().join(",")!=="count,violation_count,violation_types_json")process.exitCode=1})'
    exit 0
  fi
  sleep 1
done
docker logs "$container" || true
exit 1
