'use server';
/**
 * @fileOverview This file defines a Genkit flow for simulating a linkage attack.
 *
 * THIS FLOW IS DEPRECATED AND NO LONGER USED.
 * The application now performs a real, programmatic linkage attack on the client-side.
 * This file is kept for archival purposes but is not called by the application.
 *
 * - simulateLinkageAttack - A function that simulates the attack and returns privacy risk metrics.
 * - LinkageAttackSimulationInput - The input type for the simulateLinkageAttack function.
 * - LinkageAttackSimulationOutput - The return type for the simulateLinkageAttack function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const LinkageAttackSimulationInputSchema = z.object({
  nsoData: z.string().describe('The de-identified NSO dataset as a CSV string.'),
  auxiliaryData: z.string().describe('The auxiliary public dataset as a CSV string.'),
  qidSet: z.array(z.string()).describe('The set of Quasi-Identifiers to use for the linkage.'),
});
export type LinkageAttackSimulationInput = z.infer<typeof LinkageAttackSimulationInputSchema>;

const LinkageAttackSimulationOutputSchema = z.object({
  reIdentificationRate: z.number().describe('The re-identification rate from the linkage attack simulation.'),
  kAnonymity: z.number().describe('The k-anonymity score of the dataset.'),
  lDiversity: z.number().describe('The l-diversity score of the dataset.'),
  tCloseness: z.number().describe('The t-closeness score of the dataset.'),
  linkedRecords: z.number().describe('The number of linked records.'),
  nsoRecords: z.number().describe('The total number of records in the NSO dataset.'),
  auxiliaryRecords: z.number().describe('The total number of records in the auxiliary dataset.'),
});
export type LinkageAttackSimulationOutput = z.infer<typeof LinkageAttackSimulationOutputSchema>;

export async function simulateLinkageAttack(input: LinkageAttackSimulationInput): Promise<LinkageAttackSimulationOutput> {
  return linkageAttackSimulationFlow(input);
}

const linkageAttackSimulationPrompt = ai.definePrompt({
  name: 'linkageAttackSimulationPrompt',
  input: {schema: LinkageAttackSimulationInputSchema},
  output: {schema: LinkageAttackSimulationOutputSchema},
  prompt: `You are a data privacy expert. Your task is to simulate a linkage attack.
You are given the first 5 rows of two datasets: a de-identified NSO dataset and a public auxiliary dataset. You are also given a set of Quasi-Identifiers (QIDs).

NSO Dataset (first 5 rows):
\`\`\`
{{{nsoData}}}
\`\`\`

Auxiliary Dataset (first 5 rows):
\`\`\`
{{{auxiliaryData}}}
\`\`\`

QID set: {{#each qidSet}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Based on the structure of this data and the QIDs, generate realistic but simulated values for the following privacy metrics. Do not attempt to process the full files. Create plausible numbers that reflect a real-world scenario for data of this nature.

- nsoRecords: Provide a realistic count for a national dataset (e.g., between 50,000 and 500,000).
- auxiliaryRecords: Provide a realistic count for a public dataset (e.g., between 100,000 and 1,000,000).
- linkedRecords: Simulate a realistic number of records that could be linked between these two datasets. This should be less than nsoRecords.
- reIdentificationRate: Calculate this as (linkedRecords / nsoRecords) * 100.
- kAnonymity: Estimate a plausible k-anonymity value. Given it's a national dataset, this value might be low (e.g., between 2 and 20).
- lDiversity: Estimate a plausible l-diversity value, which should be less than or equal to the k-anonymity value.
- tCloseness: Estimate a plausible t-closeness value (a float between 0 and 1).

Return the results in the specified JSON output format.`,
});

const linkageAttackSimulationFlow = ai.defineFlow(
  {
    name: 'linkageAttackSimulationFlow',
    inputSchema: LinkageAttackSimulationInputSchema,
    outputSchema: LinkageAttackSimulationOutputSchema,
  },
  async (input) => {
    // To avoid token limits, we'll only send the headers and a few rows of data.
    const getHead = (data: string, lines = 6) => data.split('\n').slice(0, lines).join('\n');

    const result = await linkageAttackSimulationPrompt({
        ...input,
        nsoData: getHead(input.nsoData),
        auxiliaryData: getHead(input.auxiliaryData),
    });
    
    return result.output!;
  }
);
