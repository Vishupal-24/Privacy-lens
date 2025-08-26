'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/mitigation-recommendations.ts';
import '@/ai/flows/linkage-attack-simulation.ts';
import '@/ai/flows/qid-recommendation-with-data.ts';
