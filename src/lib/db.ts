import { Pool } from "pg";

// Configure Postgres connection
// In production, use: const pool = new Pool({ connectionString: process.env.DATABASE_URL });
// For development, use a mock pool
export const pool = new Pool({
  // Mock connection for development
});

// Query helper for single result
export async function query(text: string, params?: any[]) {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result;
  } catch (error) {
    console.error("DB query error:", error);
    throw error;
  } finally {
    client.release();
  }
}

// Create the daily_syntheses table (run once in production)
export const initializeDb = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS daily_syntheses (
      id SERIAL PRIMARY KEY,
      day_number INTEGER NOT NULL,
      date_utc DATE NOT NULL UNIQUE,
      trace_count INTEGER NOT NULL DEFAULT 0,
      dominant_emotion VARCHAR(20) NOT NULL,
      emotion_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
      manifesto_en TEXT NOT NULL,
      manifesto_tr TEXT NOT NULL,
      artwork_seed VARCHAR(64) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);
};