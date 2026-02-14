import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest/client";
import { generateAIThesis } from "@/lib/inngest/functions/generate-ai-thesis";
import { importOHLCVData } from "@/lib/inngest/functions/import-ohlcv-data";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [generateAIThesis, importOHLCVData],
});
