
'use server';
/**
 * @fileOverview This file defines a Genkit flow for providing AI-driven QID recommendations
 * by analyzing sample data from the user's uploaded files.
 *
 * - suggestQidsWithData - A function that suggests QIDs based on headers and data samples.
 * - QidRecommendationWithDataInput - The input type for the suggestQidsWithData function.
 * - QidRecommendationWithDataOutput - The return type for the suggestQidsWithData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const QidRecommendationWithDataInputSchema = z.object({
  commonHeaders: z.array(z.string()).describe('A list of all common column headers between the two datasets.'),
  nsoDataSample: z.string().describe('A CSV string containing the header and the first 5 rows of data from the NSO dataset. Only common columns are included.'),
  auxiliaryDataSample: z.string().describe('A CSV string containing the header and the first 5 rows of data from the Auxiliary dataset. Only common columns are included.'),
});
export type QidRecommendationWithDataInput = z.infer<typeof QidRecommendationWithDataInputSchema>;

const QidRecommendationWithDataOutputSchema = z.object({
  suggestedQids: z
    .array(z.string())
    .describe(
      'An array of strings, where each string is a header name that is a likely Quasi-Identifier. This should be a subset of the input commonHeaders.'
    ),
});
export type QidRecommendationWithDataOutput = z.infer<typeof QidRecommendationWithDataOutputSchema>;

export async function suggestQidsWithData(input: QidRecommendationWithDataInput): Promise<QidRecommendationWithDataOutput> {
  if (input.commonHeaders.length === 0) {
    return { suggestedQids: [] };
  }
  return qidRecommendationWithDataFlow(input);
}

const qidRecommendationWithDataPrompt = ai.definePrompt({
  name: 'qidRecommendationWithDataPrompt',
  input: {schema: QidRecommendationWithDataInputSchema},
  output: {schema: QidRecommendationWithDataOutputSchema},
  prompt: `You are an expert data privacy analyst. Your task is to identify likely Quasi-Identifiers (QIDs) from a list of database column headers by analyzing the headers and sample data from two files.

A Quasi-Identifier is a piece of information that, while not unique on its own, can be combined with other QIDs to re-identify an individual.

GOOD QIDs are demographic or geographic attributes with limited categories. Examples:
- Date of Birth, Year of Birth, Age
- Gender, Sex
- ZIP Code, Postal Code, County, City (but not full street address)
- Race, Ethnicity
- Occupation, Job Title
- Marital Status

BAD QIDs (what to AVOID):
- Direct identifiers: Name, full_name, SSN, email, user_id, customer_id, phone_number
- High-cardinality, unique, or free-text fields: transaction_id, record_id, notes, comments, description, summary
- Vague internal fields: id, pk, status, is_active, created_at, updated_at
- Fields with very low variation (e.g., all rows have the same value).

Analyze the following column headers AND the sample data provided for each file. Based on the data's structure and content, identify and return ONLY the headers that are strong candidates for being Quasi-Identifiers from the list of Common Column Headers.

Common Column Headers:
{{#each commonHeaders}}
- {{{this}}}
{{/each}}

NSO Data Sample (Top 5 rows):
\`\`\`csv
{{{nsoDataSample}}}
\`\`\`

Auxiliary Data Sample (Top 5 rows):
\`\`\`csv
{{{auxiliaryDataSample}}}
\`\`\`
`,
});

const qidRecommendationWithDataFlow = ai.defineFlow(
  {
    name: 'qidRecommendationWithDataFlow',
    inputSchema: QidRecommendationWithDataInputSchema,
    outputSchema: QidRecommendationWithDataOutputSchema,
  },
  async (input) => {
    const {output} = await qidRecommendationWithDataPrompt(input);
    return output!;
  }
);
