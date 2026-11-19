
'use server';
/**
 * @fileOverview An AI credit coach that provides personalized advice for improving credit scores.
 *
 * - getCreditScoreAdvice - A function that analyzes a credit score and provides improvement tips.
 * - GetCreditScoreAdviceInput - The input type for the getCreditScoreAdvice function.
 * - GetCreditScoreAdviceOutput - The return type for the getCreditScoreAdvice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetCreditScoreAdviceInputSchema = z.object({
  creditScore: z
    .number()
    .describe('The user\'s current credit score.'),
});
export type GetCreditScoreAdviceInput = z.infer<typeof GetCreditScoreAdviceInputSchema>;

const AdviceTipSchema = z.object({
    title: z.string().describe("A short, catchy title for the credit improvement tip."),
    content: z.string().describe("The detailed explanation of the credit improvement tip. This should be a paragraph of actionable advice."),
});

const GetCreditScoreAdviceOutputSchema = z.object({
  analysis: z.string().describe("A brief, one-sentence analysis of what the user's score range generally means."),
  tips: z.array(AdviceTipSchema).describe("An array of 3-5 specific, actionable tips to help the user improve their credit score. Start with the most impactful actions first."),
});
export type GetCreditScoreAdviceOutput = z.infer<typeof GetCreditScoreAdviceOutputSchema>;

export async function getCreditScoreAdvice(input: GetCreditScoreAdviceInput): Promise<GetCreditScoreAdviceOutput> {
  return creditCoachFlow(input);
}

const prompt = ai.definePrompt({
  name: 'creditCoachPrompt',
  input: {schema: GetCreditScoreAdviceInputSchema},
  output: {schema: GetCreditScoreAdviceOutputSchema},
  prompt: `You are an AI Credit Coach. Your goal is to provide clear, encouraging, and actionable advice to users who want to improve their credit score.

User's current credit score: {{{creditScore}}}

Based on this score, provide:
1.  A brief, one-sentence analysis of what this score range generally means (e.g., "A score in this range is considered 'Good' and typically qualifies you for most loans at competitive interest rates.").
2.  An array of 3-5 specific, actionable tips to help them improve it. Each tip should have a short title and a paragraph of content. Frame the advice in a friendly and encouraging tone. Start with the most impactful actions first.
`,
});

const creditCoachFlow = ai.defineFlow(
  {
    name: 'creditCoachFlow',
    inputSchema: GetCreditScoreAdviceInputSchema,
    outputSchema: GetCreditScoreAdviceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
