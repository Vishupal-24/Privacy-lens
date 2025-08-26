
'use server';
/**
 * @fileOverview This file defines a Genkit flow for providing AI-driven QID recommendations.
 *
 * THIS FLOW IS DEPRECATED. It has been replaced by qid-recommendation-with-data.ts,
 * which provides the AI with more context (sample data rows) to make a better suggestion.
 * This file is kept for archival purposes.
 *
 * - suggestQids - A function that suggests QIDs from a list of headers.
 * - QidRecommendationInput - The input type for the suggestQids function.
 * - QidRecommendationOutput - The return type for the suggestQids function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const QidRecommendationInputSchema = z.object({
  headers: z.array(z.string()).describe('A list of all common column headers between the two datasets.'),
});
export type QidRecommendationInput = z.infer<typeof QidRecommendationInputSchema>;

const QidRecommendationOutputSchema = z.object({
  suggestedQids: z
    .array(z.string())
    .describe(
      'An array of strings, where each string is a header name that is a likely Quasi-Identifier. This should be a subset of the input headers.'
    ),
});
export type QidRecommendationOutput = z.infer<typeof QidRecommendationOutputSchema>;

export async function suggestQids(input: QidRecommendationInput): Promise<QidRecommendationOutput> {
  // If there are no headers, return an empty array to avoid calling the AI with no input.
  if (input.headers.length === 0) {
    return { suggestedQids: [] };
  }
  return qidRecommendationFlow(input);
}

const qidRecommendationPrompt = ai.definePrompt({
  name: 'qidRecommendationPrompt',
  input: {schema: QidRecommendationInputSchema},
  output: {schema: QidRecommendationOutputSchema},
  prompt: `You are an expert data privacy analyst. Your task is to identify likely Quasi-Identifiers (QIDs) from a list of database column headers.

A Quasi-Identifier is a piece of information that, while not unique on its own, can be combined with other QIDs to re-identify an individual.

GOOD QIDs are demographic or geographic attributes with limited categories:
- Date of Birth, Year of Birth, Age
- Gender, Sex
- ZIP Code, Postal Code, County, City (but not full street address)
- Race, Ethnicity
- Occupation, Job Title
- Marital Status

BAD QIDs (what to AVOID):
- Direct identifiers: Name, full_name, SSN, email, user_id, customer_id, phone_number
- High-cardinality or unique free-text: transaction_id, notes, comments, description, summary
- Vague or internal fields: id, pk, record_id, status, is_active, created_at, updated_at

Analyze the following list of column headers. Based on the definitions above, identify and return ONLY the headers that are strong candidates for being Quasi-Identifiers.

Column Headers:
{{#each headers}}
- {{{this}}}
{{/each}}
`,
});

const qidRecommendationFlow = ai.defineFlow(
  {
    name: 'qidRecommendationFlow',
    inputSchema: QidRecommendationInputSchema,
    outputSchema: QidRecommendationOutputSchema,
  },
  async (input) => {
    const {output} = await qidRecommendationPrompt(input);
    return output!;
  }
);
