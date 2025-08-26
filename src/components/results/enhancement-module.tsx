
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { GitMerge, Loader2, Key } from 'lucide-react';
import { Button } from '../ui/button';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { parseFile } from '@/lib/utils';

type EnhancementModuleProps = {
  originalData: string; // The raw CSV data string
  qidAttributes: string[];
  onEnhancementComplete: (protectedData: string, details: {technique: string, details: string}) => void;
};

// Limit processing for performance in the browser.
const DATA_SAMPLE_LIMIT = 500; 

const downloadFile = (content: string, fileName: string, contentType: string) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// A simple utility to get only the first N rows from a CSV string for sampling
const getCsvSampleString = (csvString: string, limit: number): string => {
    const lines = csvString.split('\n');
    const headers = lines[0];
    const dataRows = lines.slice(1, limit + 1);
    return [headers, ...dataRows].join('\n');
}


export function EnhancementModule({ originalData, qidAttributes, onEnhancementComplete }: EnhancementModuleProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApplyHashing = async () => {
    setIsLoading(true);
    setError(null);

    // Use a short timeout to allow the UI to update to the loading state
    setTimeout(async () => {
        try {
          const dataSampleString = getCsvSampleString(originalData, DATA_SAMPLE_LIMIT);
          const tempFile = new File([dataSampleString], "temp.csv", { type: "text/csv" });
          
          // Parse the CSV sample string into an array of objects
          const parsedSample = await parseFile(tempFile);
          const datasetAsObjects = parsedSample.rows.map(row => {
              const obj: Record<string, any> = {};
              parsedSample.headers.forEach((header, i) => {
                  obj[header] = row[i];
              });
              return obj;
          });

          // Send the structured data to the API
          const response = await fetch('/api/anonymize-dataset', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                  dataset: datasetAsObjects, // Send array of objects
                  qidAttributes: qidAttributes 
              }),
          });

          if (!response.ok) {
              const err = await response.json();
              throw new Error(err.error || `Failed to anonymize the dataset.`);
          }

          const { protectedDataCSV } = await response.json();

          if (protectedDataCSV === undefined || protectedDataCSV === null) {
            throw new Error("API did not return the anonymized dataset.");
          }

          const details = {
            technique: 'Cryptographic Length-Preserving Hashing',
            details: `Applied a deterministic, length and character-type preserving SHA-256 hash to ${qidAttributes.length} QID column(s) on a sample of up to ${DATA_SAMPLE_LIMIT} records. This creates a consistent, irreversible pseudonym for each unique value.`
          }
          
          downloadFile(protectedDataCSV, 'protected_dataset.csv', 'text/csv');
          onEnhancementComplete(protectedDataCSV, details);

        } catch (e: any) {
            setError(e.message || "Failed to apply enhancement. Please check data format and QID selection.");
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    }, 50);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <GitMerge className="h-6 w-6 text-primary" />
          <div>
            <CardTitle>Step 3: Privacy Enhancement</CardTitle>
            <CardDescription>
              Apply a cryptographic, length-preserving hash to the QIDs in your dataset sample.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 border rounded-lg">
            <h4 className="font-semibold">Anonymization Algorithm: Cryptographic Length-Preserving Hashing</h4>
            <p className="text-sm text-muted-foreground mb-4">
                This algorithm uses a salted SHA-256 hash to create an irreversible, fixed-length pseudonym for each unique value. It intelligently maps the hash output to match the length and character complexity of the original data, ensuring format preservation.
            </p>
            <Button onClick={handleApplyHashing} disabled={isLoading} className="w-full">
              {isLoading ? <Loader2 className="animate-spin" /> : <> <Key className="mr-2" /> Apply Hashing & Download Sample</>}
            </Button>
            <p className="text-xs text-muted-foreground text-center mt-2">Note: For performance, this operates on a sample of the first {DATA_SAMPLE_LIMIT} records.</p>
        </div>
        {error && (
            <Alert variant="destructive">
                <AlertTitle>Enhancement Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}
      </CardContent>
    </Card>
  );
}
