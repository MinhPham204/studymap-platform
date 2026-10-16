#!/usr/bin/env node
// migrate-free-plan.js
// Provisions a FREE subscription for every existing user who doesn't have one.
//
// Requirements:
//   Node.js 18+
//   npm install mysql2
//
// Usage:
//   node scripts/migrate-free-plan.js [options]
//
// Options:
//   --mysql-host   HOST   MySQL host           (default: 127.0.0.1)
//   --mysql-port   PORT   MySQL port           (default: 3306)
//   --mysql-user   USER   MySQL user           (default: root)
//   --mysql-pass   PASS   MySQL password       (env: MYSQL_PASSWORD)
//   --mysql-db     DB     MySQL database name  (default: profile_db)
//   --payment-url  URL    Base URL of payment-service
//                         (default: http://localhost:8087/payment)
//   --concurrency  N      Parallel requests    (default: 5)
//   --dry-run             Print user IDs without calling the API
//
// Examples:
//   node scripts/migrate-free-plan.js \
//     --mysql-host vps.example.com \
//     --mysql-user profileservice \
//     --mysql-pass profileservice \
//     --mysql-db   profile_service \
//     --payment-url http://localhost:8087/payment

"use strict";

let mysql2;
try {
  mysql2 = require("mysql2/promise");
} catch {
  console.error('\x1b[31m[ERROR]\x1b[0m mysql2 not found. Run:  npm install mysql2');
  process.exit(1);
}

// ── parse args ────────────────────────────────────────────────────────────────
function parseArgs() {
  const argv = process.argv.slice(2);
  const result = {
    mysqlHost:   "127.0.0.1",
    mysqlPort:   3306,
    mysqlUser:   "root",
    mysqlPass:   process.env.MYSQL_PASSWORD || "",
    mysqlDb:     "profile_db",
    paymentUrl:  (process.env.PAYMENT_SERVICE_URL || "http://localhost:8087/payment").replace(/\/$/, ""),
    concurrency: 5,
    dryRun:      false,
  };

  for (let i = 0; i < argv.length; i++) {
    switch (argv[i]) {
      case "--mysql-host":   result.mysqlHost   = argv[++i]; break;
      case "--mysql-port":   result.mysqlPort   = Number(argv[++i]); break;
      case "--mysql-user":   result.mysqlUser   = argv[++i]; break;
      case "--mysql-pass":   result.mysqlPass   = argv[++i]; break;
      case "--mysql-db":     result.mysqlDb     = argv[++i]; break;
      case "--payment-url":  result.paymentUrl  = argv[++i].replace(/\/$/, ""); break;
      case "--concurrency":  result.concurrency = Number(argv[++i]); break;
      case "--dry-run":      result.dryRun      = true; break;
      default:
        console.error(`Unknown option: ${argv[i]}`);
        process.exit(1);
    }
  }
  return result;
}

// ── colours ───────────────────────────────────────────────────────────────────
const c = {
  reset: "\x1b[0m", bold: "\x1b[1m",
  red: "\x1b[31m", green: "\x1b[32m", yellow: "\x1b[33m", cyan: "\x1b[36m",
};
const ts  = () => new Date().toTimeString().slice(0, 8);
const log  = (...m) => console.log(`${c.cyan}[${ts()}]${c.reset}`, ...m);
const ok   = (...m) => console.log(`${c.green}[OK]${c.reset}`, ...m);
const warn = (...m) => console.warn(`${c.yellow}[WARN]${c.reset}`, ...m);
const fail = (...m) => console.error(`${c.red}[FAIL]${c.reset}`, ...m);

// ── concurrent pool ───────────────────────────────────────────────────────────
async function pool(items, limit, fn) {
  const results = new Array(items.length);
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

// ── provision one user ────────────────────────────────────────────────────────
async function provisionUser(userId, provisionUrl) {
  const res = await fetch(provisionUrl, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ userId }),
    signal:  AbortSignal.timeout(10_000),
  });
  return { userId, ok: res.ok, status: res.status };
}

// ── main ─────────────────────────────────────────────────────────────────────
async function main() {
  const cfg = parseArgs();
  const provisionUrl = `${cfg.paymentUrl}/api/v1/subscriptions/provision-free`;

  // 1. connect
  log(`Connecting to MySQL ${cfg.mysqlUser}@${cfg.mysqlHost}:${cfg.mysqlPort}/${cfg.mysqlDb} ...`);
  let db;
  try {
    db = await mysql2.createConnection({
      host:     cfg.mysqlHost,
      port:     cfg.mysqlPort,
      user:     cfg.mysqlUser,
      password: cfg.mysqlPass,
      database: cfg.mysqlDb,
    });
  } catch (err) {
    fail(`MySQL connection failed: ${err.message}`);
    process.exit(1);
  }

  // 2. fetch user IDs
  let userIds;
  try {
    const [rows] = await db.execute(
      "SELECT user_id FROM `user` WHERE user_id IS NOT NULL AND user_id != '' ORDER BY id"
    );
    userIds = rows.map((r) => r.user_id);
  } finally {
    await db.end();
  }

  const total = userIds.length;
  if (total === 0) {
    warn("No users found in the database. Nothing to migrate.");
    return;
  }

  log(`Found ${c.bold}${total}${c.reset} user(s).`);

  // 3. dry run
  if (cfg.dryRun) {
    console.log(`\n${c.yellow}── DRY RUN — no API calls will be made ──${c.reset}`);
    userIds.forEach((id, i) => console.log(`  ${i + 1}. ${id}`));
    console.log(`${c.yellow}── ${total} user(s) would be provisioned ──${c.reset}\n`);
    return;
  }

  // 4. health check
  log(`Provision endpoint: ${provisionUrl}`);
  try {
    const h = await fetch(`${cfg.paymentUrl}/actuator/health`, { signal: AbortSignal.timeout(5_000) });
    if (h.ok) log("payment-service is healthy.");
    else warn("payment-service health check returned non-200 — continuing.");
  } catch {
    warn("Could not reach payment-service health endpoint — continuing.");
  }

  // 5. migrate
  log(`Provisioning (concurrency: ${cfg.concurrency}) ...\n`);

  let succeeded = 0, failed = 0;
  const errors = [];

  await pool(userIds, cfg.concurrency, async (userId, idx) => {
    const tag = `[${idx + 1}/${total}]`;
    try {
      const r = await provisionUser(userId, provisionUrl);
      if (r.ok) {
        succeeded++;
        ok(`${tag} ${userId}`);
      } else {
        failed++;
        errors.push(`${userId} → HTTP ${r.status}`);
        fail(`${tag} ${userId} (HTTP ${r.status})`);
      }
    } catch (err) {
      failed++;
      errors.push(`${userId} → ${err.message}`);
      fail(`${tag} ${userId} (${err.message})`);
    }
  });

  // 6. summary
  console.log(`\n${c.bold}────────────────── Migration Summary ──────────────────${c.reset}`);
  console.log(`  Total users  : ${c.bold}${total}${c.reset}`);
  console.log(`  ${c.green}Succeeded${c.reset}    : ${succeeded}`);
  console.log(`  ${c.red}Failed${c.reset}       : ${failed}`);

  if (errors.length > 0) {
    console.log(`\n${c.red}Failed user IDs:${c.reset}`);
    errors.forEach((e) => console.log(`  - ${e}`));
    console.log();
    warn("Re-run the script to retry — the endpoint is idempotent.");
    process.exit(1);
  }

  console.log();
  ok("Migration complete.");
}

main().catch((err) => {
  fail("Unexpected error:", err.message);
  process.exit(1);
});
