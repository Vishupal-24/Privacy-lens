
import { LengthPreservingHash } from '@/lib/length-preserving-hash';
import { NextResponse } from 'next/server';
import { toCSV } from '@/lib/utils';
import type { ParsedFileData } from '@/lib/utils';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { dataset, qidAttributes, secretKey } = body;

    if (!Array.isArray(dataset) || !Array.isArray(qidAttributes)) {
      return NextResponse.json({ 
        error: 'dataset must be an array of objects and qidAttributes must be an array of strings' 
      }, { status: 400 });
    }

    if (dataset.length === 0) {
        return NextResponse.json({ protectedDataCSV: '' });
    }

    // The hasher is initialized with the secret from the environment as a fallback.
    const hasher = new LengthPreservingHash(secretKey);

    // Hash the specified columns using the provided class method
    const anonymizedDatasetObjects = hasher.hashDataset(dataset, qidAttributes);
    
    // The dataset is already in the correct object format, now convert to CSV for download
    const headers = Object.keys(anonymizedDatasetObjects[0]);
    const anonymizedRows = anonymizedDatasetObjects.map(obj => 
        headers.map(header => obj[header])
    );
    
    const protectedDataCSV = toCSV(headers, anonymizedRows);

    return NextResponse.json({ protectedDataCSV });

  } catch (error: any) {
    console.error('Anonymization API Error:', error);
    return NextResponse.json({ error: error.message || 'An internal server error occurred during anonymization.' }, { status: 500 });
  }
}
