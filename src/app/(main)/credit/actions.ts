'use server';

import { z } from 'zod';
import {
  generateCreditScoreCoaching,
  type CreditAdviceResult,
} from '@/lib/gemini';

const inputSchema = z.object({
  creditScore: z.coerce.number().min(300).max(850),
});

export async function getCreditScoreAdvice(
  score: number
): Promise<{ message: string; data: CreditAdviceResult | null }> {
  const validatedFields = inputSchema.safeParse({
    creditScore: score,
  });

  if (!validatedFields.success) {
    return {
      message: 'Invalid credit score provided.',
      data: null,
    };
  }

  try {
    const result = await generateCreditScoreCoaching(validatedFields.data.creditScore);
    return {
      message: 'success',
      data: result,
    };
  } catch (error) {
    console.error('Error in getCreditScoreAdvice action:', error);
    const message =
      error instanceof Error
        ? error.message
        : 'An error occurred while generating credit advice.';
    return {
      message,
      data: null,
    };
  }
}
