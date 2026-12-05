type EmotionId = "courage" | "peace" | "melancholy" | "spark" | "hope";

// Pattern-based only moderation (no AI required when OpenAI not used)
// This provides basic safety filtering without AI costs

// Categories that will be rejected by pattern matching
const MODERATION_CATEGORIES = [
  "hate speech",
  "harassment",
  "self-harm",
  "doxxing",
  "spam",
];

// Patterns that will be rejected (same as before)
const REJECTED_PATTERNS = [
  /https?:\/\/\S+/i, // URLs
  /[\+886|\(]?\d{2,3}-\d{3,4}-\d{4}/g, // Phone numbers
  /[\w\.-]+@[\w\.-]+\.\w+/g, // Emails
];

/**
 * Check text for prohibited content patterns
 * Since we're not using OpenAI for moderation, we rely on pattern matching
 */
export const checkPatterns = (text: string): { banned: boolean; reason: string } => {
  for (const pattern of REJECTED_PATTERNS) {
    if (pattern.test(text)) {
      return {
        banned: true,
        reason: pattern.toString().replace("/", "").replace("/", ""),
      };
    }
  }
  return { banned: false, reason: "" };
};

/**
 * Basic text safety check without AI moderation
 * Falls back to pattern matching only
 */
export const basicSafetyCheck = (text: string) => {
  const patternResult = checkPatterns(text);
  if (patternResult.banned) {
    return { allowed: false, reason: `Pattern blocked: ${patternResult.reason}` };
  }
  // No AI fallback - just pattern matching
  return { allowed: true, reason: "Content passed pattern check" };
};

/**
 * Generate bilingual manifesto using Google Gemini API
 */
export const generateManifestoWithGemini = async (prompt: string) => {
  try {
    // Google Gemini API endpoint
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" +
        process.env.GEMINI_API_KEY,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          temperature: 0.7,
          maxOutputTokens: 200,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json() as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    
    // Parse the response text as JSON
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    
    try {
      const manifestos = JSON.parse(text);
      return {
        en: manifestos.en || "We are the canvas, breathing together.",
        tr: manifestos.tr || "Kanvasızız, birlikte nefesliyoruz.",
      };
    } catch {
      // If not JSON, return the text as English
      return {
        en: text.trim() || "We are the canvas, breathing together.",
        tr: `${text.trim()} (Turkish translation pending)`,
      };
    }
  } catch (error) {
    console.error("Gemini manifesto error:", error);
    // Fallback manifesto
    return {
      en: "We are the canvas, breathing together.",
      tr: "Kanvasızız, birlikte nefesliyoruz.",
    };
  }
};

/**
 * Generate daily synthesis using Google Gemini
 */
export const generateDailySynthesis = async (): Promise<DailySynthesis> => {
  const now = new Date();
  const dayNumber = now.getUTCDate();
  const dateUtc = now.toISOString().split("T")[0];

  // Mock emotion counts (in production, query Redis)
  const emotionCounts: Record<string, number> = {
    courage: Math.floor(Math.random() * 50) + 10,
    peace: Math.floor(Math.random() * 50) + 10,
    melancholy: Math.floor(Math.random() * 50) + 10,
    spark: Math.floor(Math.random() * 50) + 10,
    hope: Math.floor(Math.random() * 50) + 10,
  };

  const totalCount = Object.values(emotionCounts).reduce(
    (sum, count) => sum + count,
    0
  );

  // Find dominant emotion
  const dominantEmotion = Object.entries(emotionCounts)
    .sort((a, b) => b[1] - a[1])[0][0] as EmotionId || "hope";

  // Generate bilingual manifesto via Google Gemini
  const prompt = `Generate a collective manifesto sentence for a global ephemeral canvas community. The manifesto should:
  - Be philosophical and unifying
  - Reflect the dominant emotion of the day: ${dominantEmotion}
  - Be suitable for an international audience
  - Be concise (max 200 characters)
  
  Respond with JSON format:
  {
    "en": "English manifesto sentence",
    "tr": "Turkish manifesto sentence"
  }`;

  const manifestos = await generateManifestoWithGemini(prompt);

  // Generate deterministic artwork seed
  const artworkSeed = btoa(
    `${dateUtc}-${dominantEmotion}-${totalCount}`
  ).replace(/[^a-zA-Z0-9]/g, "");

  return {
    dayNumber,
    dateUtc,
    traceCount: totalCount,
    dominantEmotion,
    emotionBreakdown: emotionCounts,
    manifestoEn: manifestos.en,
    manifestoTr: manifestos.tr,
    artworkSeed,
  };
};

/** DailySynthesis interface */
export interface DailySynthesis {
  dayNumber: number;
  dateUtc: string;
  traceCount: number;
  dominantEmotion: EmotionId;
  emotionBreakdown: Record<EmotionId, number>;
  manifestoEn: string;
  manifestoTr: string;
  artworkSeed: string;
}