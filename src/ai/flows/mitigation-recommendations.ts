'use server';

/**
 * @fileOverview This file defines a Genkit flow for providing AI-driven mitigation recommendations for data de-identification.
 *
 * - getMitigationRecommendations - A function that generates mitigation recommendations based on the provided input.
 * - MitigationRecommendationsInput - The input type for the getMitigationRecommendations function.
 * - MitigationRecommendationsOutput - The return type for the getMitigationRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const MitigationRecommendationsInputSchema = z.object({
  reIdentificationRate: z.number().describe('The re-identification rate from the linkage attack simulation.'),
  kAnonymity: z.number().describe('The k-anonymity score of the dataset.'),
  lDiversity: z.number().describe('The l-diversity score of the dataset.'),
  tCloseness: z.number().describe('The t-closeness score of the dataset.'),
  qidSet: z.string().describe('The QID set used in the linkage attack simulation.'),
});
export type MitigationRecommendationsInput = z.infer<typeof MitigationRecommendationsInputSchema>;

const RecommendationSchema = z.object({
  technique: z.enum(['Generalization', 'Suppression', 'Noise Addition', 'Differential Privacy', 'Other']),
  description: z.string().describe('A detailed explanation of the recommendation and how it addresses the identified risks.'),
});

const MitigationRecommendationsOutputSchema = z.object({
  recommendations: z.array(RecommendationSchema).describe('A list of mitigation recommendations, each with a technique and description.'),
});
export type MitigationRecommendationsOutput = z.infer<typeof MitigationRecommendationsOutputSchema>;

export async function getMitigationRecommendations(input: MitigationRecommendationsInput): Promise<MitigationRecommendationsOutput> {
  return mitigationRecommendationsFlow(input);
}

const mitigationRecommendationsPrompt = ai.definePrompt({
  name: 'mitigationRecommendationsPrompt',
  input: {schema: MitigationRecommendationsInputSchema},
  output: {schema: MitigationRecommendationsOutputSchema},
  prompt: `You are an AI assistant specialized in data de-identification and privacy-enhancing technologies.
A linkage attack simulation was performed with the following results:
- QID Set Used: {{qidSet}}
- Re-identification Rate: {{reIdentificationRate}}%
- k-Anonymity: {{kAnonymity}}
- l-Diversity: {{lDiversity}}
- t-Closeness: {{tCloseness}}

Based on these risk metrics, provide a list of specific, actionable mitigation recommendations to enhance data privacy. For each recommendation, specify the technique (e.g., Generalization, Suppression) and provide a clear, concise explanation. Focus on the most impactful recommendations for the given results.`,
});

const mitigationRecommendationsFlow = ai.defineFlow(
  {
    name: 'mitigationRecommendationsFlow',
    inputSchema: MitigationRecommendationsInputSchema,
    outputSchema: MitigationRecommendationsOutputSchema,
  },
  async (input) => {
    const {output} = await mitigationRecommendationsPrompt(input);
    return output!;
  }
);
