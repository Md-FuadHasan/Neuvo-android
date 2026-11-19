'use server';

import { z } from 'zod';
import { getCreditScoreAdvice as getAdvice, type GetCreditScoreAdviceInput, type GetCreditScoreAdviceOutput } from '@/ai/flows/credit-coach';

const inputSchema = z.object({
    creditScore: z.coerce.number().min(300).max(850),
});

// Updated to accept a plain number instead of FormData for simplicity and reliability.
export async function getCreditScoreAdvice(
    score: number
): Promise<{ message: string; data: GetCreditScoreAdviceOutput | null; }> {
    const validatedFields = inputSchema.safeParse({
        creditScore: score,
    });

    if (!validatedFields.success) {
        return {
            message: "Invalid credit score provided.",
            data: null,
        };
    }

    try {
        const result = await getAdvice(validatedFields.data as GetCreditScoreAdviceInput);
        return {
            message: "success",
            data: result,
        };
    } catch (error) {
        console.error("Error in getCreditScoreAdvice action:", error);
        return {
            message: "An error occurred while generating credit advice.",
            data: null,
        }
    }
}
