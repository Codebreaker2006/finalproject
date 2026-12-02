/**
 * AI meal photo scan. Sends the photo to the Anthropic API (Claude, vision-
 * capable) to identify what's on the plate and estimate portion sizes;
 * nutrition numbers then come from a USDA lookup for each identified food
 * (see route.ts), not from the model itself — Claude isn't a nutrition
 * database, it's the part that reads the photo.
 */

export interface IdentifiedFood {
  food: string;
  estimatedGrams: number;
}

const SYSTEM_PROMPT = `You identify food items in a photo of a meal and estimate each item's
weight in grams, based on typical portion sizes and visual cues in the photo.

Respond with ONLY a JSON array, no other text, in this exact shape:
[{"food": "grilled chicken breast", "estimatedGrams": 150}, {"food": "steamed broccoli", "estimatedGrams": 90}]

Use plain, generic food names (e.g. "white rice", not a brand name) so they can be
looked up in a nutrition database. If you can't identify anything, respond with [].`;

export async function identifyFoodsFromImage(base64Image: string, mediaType: string): Promise<IdentifiedFood[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set.");

  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: mediaType, data: base64Image } },
            { type: "text", text: "Identify the foods in this photo and estimate each item's weight in grams." },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `Anthropic API request failed (${res.status}). If this persists, check that ANTHROPIC_MODEL is a currently valid model id at docs.claude.com. ${text.slice(0, 300)}`
    );
  }

  const data = await res.json();
  const textBlock: string = data.content?.find((c: { type: string }) => c.type === "text")?.text ?? "[]";

  // The prompt asks for JSON only, but models occasionally wrap it in prose
  // or a code fence — extract the first [...] array rather than assuming
  // the whole response body is clean JSON.
  const match = textBlock.match(/\[[\s\S]*\]/);
  if (!match) return [];

  try {
    const parsed = JSON.parse(match[0]);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => typeof item?.food === "string" && typeof item?.estimatedGrams === "number")
      .map((item) => ({ food: item.food, estimatedGrams: item.estimatedGrams }));
  } catch {
    return [];
  }
}
