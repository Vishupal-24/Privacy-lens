
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Scale, Users } from 'lucide-react';
import { MetricCard } from './metric-card';
import { parseFile } from '@/lib/utils';
import type { ParsedFileData } from '@/lib/utils';


type UtilityMeasurementProps = {
  originalData: string;
  protectedData: string;
  onMetricsCalculated: (metrics: any) => void;
};

// A simple utility to create a File object from a string
const createFileFromString = (content: string, fileName: string, contentType: string): File => {
    const blob = new Blob([content], { type: contentType });
    // Force the type to be arraybuffer for the robust parser
    return new File([blob], fileName, { type: "application/octet-stream" });
};


export function UtilityMeasurement({ originalData, protectedData, onMetricsCalculated }: UtilityMeasurementProps) {
  
  const [metrics, setMetrics] = useState<any>(null);
  const [error, setError] = useState<string|null>(null);

  useEffect(() => {
    const calculateMetrics = async () => {
        setError(null);
        try {
            // This is a simplified utility measurement. A real implementation would be more complex.
            const originalFile = createFileFromString(originalData, 'original.csv', 'text/csv');
            const protectedFile = createFileFromString(protectedData, 'protected.csv', 'text/csv');

            const [originalParsed, protectedParsed] = await Promise.all([
                parseFile(originalFile),
                parseFile(protectedFile)
            ]);

            const originalRows = originalParsed.rows;
            const protectedRows = protectedParsed.rows;

            if (originalRows.length === 0 || protectedRows.length === 0) {
              throw new Error("One of the datasets for comparison is empty.");
            }
            
            if (originalRows[0].length !== protectedRows[0].length) {
                throw new Error(`Column count mismatch between original (${originalRows[0].length}) and protected (${protectedRows[0].length}) data.`);
            }

            // Ensure we only compare the number of rows that were processed
            const comparisonLength = Math.min(originalRows.length, protectedRows.length);

            let totalCells = 0;
            let matchingCells = 0;
            let totalSimilarity = 0;

            for(let i=0; i<comparisonLength; i++) {
                let recordMatches = 0;
                for(let j=0; j<originalRows[i].length; j++) {
                    if (originalRows[i][j] === protectedRows[i][j]) {
                        matchingCells++;
                        recordMatches++;
                    }
                    totalCells++;
                }
                totalSimilarity += recordMatches / originalRows[i].length;
            }

            const calculatedMetrics = {
                attributeEquivalence: totalCells > 0 ? matchingCells / totalCells : 0,
                recordSimilarity: comparisonLength > 0 ? totalSimilarity / comparisonLength : 0,
            };
            setMetrics(calculatedMetrics);
            onMetricsCalculated(calculatedMetrics);
        } catch (e: any) {
            console.error("Failed to calculate utility metrics:", e);
            setError(e.message || "An unknown error occurred during utility calculation.");
            // Set error state and clear any previous metrics
            setMetrics(null);
            onMetricsCalculated(null);
        }
    };
    calculateMetrics();
  }, [originalData, protectedData, onMetricsCalculated]);
  


  if (error) {
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <Scale className="h-6 w-6 text-destructive" />
                    <div>
                        <CardTitle>Step 4: Data Utility Measurement</CardTitle>
                        <CardDescription className="text-destructive">
                            Could not calculate information loss.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-destructive">{error}</p>
            </CardContent>
        </Card>
    )
  }
  
  if (!metrics) {
      return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                  <Scale className="h-6 w-6 text-primary" />
                  <div>
                    <CardTitle>Step 4: Data Utility Measurement</CardTitle>
                    <CardDescription>
                      Calculating information loss...
                    </CardDescription>
                  </div>
                </div>
            </CardHeader>
            <CardContent>
                <p>Please wait while we compare the original and protected datasets.</p>
            </CardContent>
        </Card>
      )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Scale className="h-6 w-6 text-primary" />
          <div>
            <CardTitle>Step 4: Data Utility Measurement</CardTitle>
            <CardDescription>
              Measure the information loss after applying privacy enhancements to the data sample.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2">
            <MetricCard
                title="Attribute Equivalence"
                value={`${(metrics.attributeEquivalence * 100).toFixed(2)}%`}
                icon={Scale}
                tooltip="The percentage of individual data cells that remained unchanged after enhancement. Higher is better for utility."
            />
             <MetricCard
                title="Record Similarity"
                value={`${(metrics.recordSimilarity * 100).toFixed(2)}%`}
                icon={Users}
                tooltip="The average percentage of matching attributes between original and protected records. Higher is better for utility."
            />
        </div>
      </CardContent>
    </Card>
  );
}
