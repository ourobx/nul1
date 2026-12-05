/**
 * NUL1 Cloudflare Configuration
 * 
 * This project can be deployed to Cloudflare Pages.
 * Note: Next.js App Router has experimental Cloudflare support.
 * 
 * For full Cloudflare Workers compatibility, API routes would need
 * to be converted to Cloudflare Worker format using Wrangler.
 * 
 * Current setup: Next.js on Cloudflare Pages with limitations.
 * 
 * Services still used (not tied to Vercel):
 * - Upstash Redis (external)
 * - Google Gemini API (external)  
 * - Supabase/Neon PostgreSQL (external)
 * - Cloudflare Turnstile (built-in)
 * - Cloudflare DNS (built-in)
 */

export const projectConfig = {
  // Cloudflare-specific settings
  name: "nul1",
  accountId: "", // Fill in your Cloudflare account ID
  
  // KV namespace for metadata (optional)
  // kvNamespaces: ["nul1-metadata"],
  
  // D1 database config (optional, alternative to Supabase)
  // d1Databases: ["nul1-db"],
  
  // Workers routes (if using Workers instead of Pages)
  // routes: {
  //   "/api/*": "src/workers_handler.ts",
  // },
  
  // Cron trigger configuration (if using Cloudflare Cron)
  // cronTriggers: [
  //   {
  //     path: "/api/cron/midnight",
  //     schedule: "0 0 * * *", // 00:00 UTC daily
  //   },
  // ],
};

export default projectConfig;