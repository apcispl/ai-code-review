import type {
  ReviewRequest,
  ReviewResponse,
} from "@/src/features/review/review.types";
import { reviewWithGemini } from "@/src/services/ai/gemini";
import { reviewWithOpenRouter } from "@/src/services/ai/openrouter";

export type ProviderName = "gemini" | "openrouter";

export type ReviewWithProvider = {
  provider: ProviderName;
  response: ReviewResponse;
};

function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Unknown error";
}

// Provider selection strategy:
// 1) Try Gemini first
// 2) Fallback to OpenRouter if Gemini fails
export async function reviewCode(input: ReviewRequest): Promise<ReviewWithProvider> {
  const errors: string[] = [];

  if (process.env.GEMINI_API_KEY) {
    try {
      const response = await reviewWithGemini(input);
      return { provider: "gemini", response };
    } catch (err) {
      errors.push(`gemini: ${errorMessage(err)}`);
    }
  } else {
    errors.push("gemini: not configured (missing GEMINI_API_KEY)");
  }

  if (process.env.OPENROUTER_API_KEY) {
    try {
      const response = await reviewWithOpenRouter(input);
      return { provider: "openrouter", response };
    } catch (err) {
      errors.push(`openrouter: ${errorMessage(err)}`);
    }
  } else {
    errors.push("openrouter: not configured (missing OPENROUTER_API_KEY)");
  }

  throw new Error(`All providers failed. ${errors.join(" | ")}`);
}

