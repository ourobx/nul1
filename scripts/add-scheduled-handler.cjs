const fs = require("node:fs");
const path = require("node:path");

const workerPath = path.join(process.cwd(), ".open-next", "worker.js");
let source = fs.readFileSync(workerPath, "utf8");

if (!source.includes("export async function scheduled(")) {
  source += `

export async function scheduled(event, env, ctx) {
  const path = event.cron === "55 23 * * *"
    ? "/api/cron/distill"
    : "/api/cron/purge";

  ctx.waitUntil(
    fetch("https://nul1.live" + path, {
      method: "GET",
      headers: {
        "x-vercel-cron": "1",
        "x-nul1-cron": "cloudflare",
      },
    }).catch(() => undefined),
  );
}
`;
  fs.writeFileSync(workerPath, source);
}
