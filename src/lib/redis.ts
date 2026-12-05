"use client";

import { Redis } from "@upstash/redis";

// Type for serialized trace in Redis
export interface RedisTrace {
  id: string;
  text: string;
  emotion: string;
  locale: string;
  createdAt: number;
  expiresAt: number;
  seed: number;
}

// Sorted set key for active traces
export const ACTIVE_TRACES_KEY = "nul1:traces:active";

// Rate limit key per IP hash
export const ratelimitKey = (ipHash: string) => `nul1:ratelimit:${ipHash}`;

// Initialize Redis client
// In production, configure with environment variables:
// const redis = new Redis({
//   url: process.env.UPSTASH_REDIS_REST_URL!,
//   token: process.env.UPSTASH_REDIS_REST_TOKEN!,
//});

// For development, export a mock client object with required methods
export const redisClient = {
  // Add a member to sorted set scored by createdAt
  async zadd(key: string, member: string, score: number) {
    console.log(`REDIS MOCK: ZADD ${key}`, { member, score });
    return { error: null };
  },

  // Get all members from sorted set, ordered by score
  async zrange(key: string, start: number, stop: number) {
    console.log(`REDIS MOCK: ZRANGE ${key}`, { start, stop });
    return [] as RedisTrace[];
  },

  // Delete a key
  async del(key: string) {
    console.log(`REDIS MOCK: DEL ${key}`);
  },

  // Increment a counter with optional expiry
  async incr(key: string) {
    console.log(`REDIS MOCK: INCR ${key}`);
    return 1;
  },

  // Get a value by key
  async get(key: string) {
    console.log(`REDIS MOCK: GET ${key}`);
    return null;
  },

  // Set a key with expiry
  async set(key: string, value: string, expiry?: number) {
    console.log(`REDIS MOCK: SET ${key}`, { value, expiry });
  },
};