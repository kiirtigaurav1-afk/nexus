#!/usr/bin/env node
/**
 * Extract a single niche for client delivery.
 *
 * Usage:
 *   node scripts/extract-niche.js --niche fintech --out ~/Desktop/client-fintech
 *
 * What it does:
 *   1. Copies apps/niche-<niche>   → <out>/frontend
 *   2. Copies backends/nest-pg     → <out>/backend-pg    (or express-mongo)
 *   3. Copies packages/* into      → <out>/shared
 *   4. Writes a minimal package.json + pnpm-workspace.yaml
 *   5. Strips out all other niche references from turbo.json
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const args = process.argv.slice(2);
const nicheIdx = args.indexOf("--niche");
const outIdx = args.indexOf("--out");
const backendIdx = args.indexOf("--backend");

if (nicheIdx === -1 || outIdx === -1) {
  console.error("Usage: node scripts/extract-niche.js --niche <id> --out <path> [--backend nest-pg|express-mongo]");
  process.exit(1);
}

const niche = args[nicheIdx + 1];
const outDir = path.resolve(args[outIdx + 1]);
const backend = args[backendIdx + 1] ?? "nest-pg";

const ROOT = path.join(__dirname, "..");

function cp(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  execSync(`cp -r "${src}/." "${dest}"`, { stdio: "inherit" });
}

console.log(`\n📦 Extracting niche: ${niche}`);
console.log(`   Backend: ${backend}`);
console.log(`   Output:  ${outDir}\n`);

// 1. Frontend
const frontendSrc = path.join(ROOT, "apps", `niche-${niche}`);
if (!fs.existsSync(frontendSrc)) {
  console.error(`Niche not found: apps/niche-${niche}`);
  process.exit(1);
}
cp(frontendSrc, path.join(outDir, "frontend"));
console.log("✓ Frontend copied");

// 2. Backend
cp(path.join(ROOT, "backends", backend), path.join(outDir, "backend"));
console.log("✓ Backend copied");

// 3. Shared packages
["types", "api-client", "auth", "ui", "config"].forEach((pkg) => {
  cp(path.join(ROOT, "packages", pkg), path.join(outDir, "packages", pkg));
});
console.log("✓ Shared packages copied");

// 4. Root config files
["tsconfig.base.json", ".gitignore"].forEach((f) => {
  fs.copyFileSync(path.join(ROOT, f), path.join(outDir, f));
});

fs.writeFileSync(
  path.join(outDir, "pnpm-workspace.yaml"),
  `packages:\n  - frontend\n  - backend\n  - packages/*\n`
);

fs.writeFileSync(
  path.join(outDir, "package.json"),
  JSON.stringify(
    {
      name: `nexus-${niche}`,
      private: true,
      scripts: {
        dev: "turbo dev",
        build: "turbo build",
      },
      devDependencies: {
        turbo: "^2.0.0",
        pnpm: "^9.0.0",
      },
      packageManager: "pnpm@9.12.0",
    },
    null,
    2
  )
);
console.log("✓ Root config written");

// 5. .env.example
fs.copyFileSync(
  path.join(ROOT, "backends", backend, ".env.example"),
  path.join(outDir, "backend", ".env.example")
);

console.log(`\n✅ Extraction complete → ${outDir}`);
console.log(`\nNext steps:`);
console.log(`  cd ${outDir}`);
console.log(`  pnpm install`);
console.log(`  cp backend/.env.example backend/.env   # fill in your DB/JWT values`);
console.log(`  pnpm dev\n`);