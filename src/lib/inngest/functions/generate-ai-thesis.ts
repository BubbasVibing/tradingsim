import { inngest } from "../client";
import Anthropic from "@anthropic-ai/sdk";
import { sql } from "@vercel/postgres";

export const generateAIThesis = inngest.createFunction(
  { id: "generate-ai-thesis", retries: 2 },
  { event: "event/created" },
  async ({ event, step }) => {
    const eventData = event.data as {
      id: number;
      type: string;
      timestamp: string;
      description: string;
      impactScore: number;
    };

    // Step 1: Fetch historical context for similar events
    const historicalContext = await step.run("fetch-context", async () => {
      const { rows } = await sql`
        SELECT type, timestamp, description, impact_score
        FROM events
        WHERE type = ${eventData.type}
          AND timestamp < ${eventData.timestamp}
        ORDER BY timestamp DESC
        LIMIT 10
      `;
      return rows;
    });

    // Step 2: Generate AI thesis via Claude
    const thesis = await step.run("generate-thesis", async () => {
      const anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY!,
      });

      const response = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2000,
        messages: [
          {
            role: "user",
            content: `You are a quantitative analyst specializing in event-driven trading. Analyze this economic event and generate a precise market impact thesis.

Event: ${eventData.description}
Type: ${eventData.type}
Timestamp: ${eventData.timestamp}
Reported Impact Score: ${eventData.impactScore}

Historical Similar Events:
${JSON.stringify(historicalContext, null, 2)}

Generate ONLY a valid JSON response (no markdown, no explanation outside JSON) with this exact structure:
{
  "priceImpactPercent": <number between -10 and +10>,
  "affectedSectors": [
    { "sector": "<sector name>", "impact": <number between -10 and +10> }
  ],
  "volatilityMultiplier": <number between 1.0 and 3.0>,
  "durationDays": <number between 1 and 60>,
  "confidence": <number between 0 and 1>,
  "reasoning": "<2-3 sentence explanation of your analysis>"
}

Base your analysis on historical patterns, economic theory, and market microstructure.`,
          },
        ],
      });

      const content = response.content[0];
      if (content.type === "text") {
        return JSON.parse(content.text);
      }
      throw new Error("Unexpected response format from Claude");
    });

    // Step 3: Save thesis to database
    await step.run("save-thesis", async () => {
      await sql`
        INSERT INTO ai_theses (event_id, thesis, confidence, model_version)
        VALUES (
          ${eventData.id},
          ${JSON.stringify(thesis)},
          ${thesis.confidence},
          ${"claude-sonnet-4-20250514"}
        )
      `;
    });

    return { success: true, eventId: eventData.id, thesis };
  }
);
