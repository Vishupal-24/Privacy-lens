'use client';

import {useEffect, useState} from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {
  Database,
  Link as LinkIcon,
  Printer,
  FileText,
  Lightbulb,
  GitMerge,
  Scale,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { PrivacyLensLogo } from '@/components/icons/privacy-lens-logo';

// This is a simplified report page. In a real app, you'd use a library like `react-to-print`
// or pass data via state management (e.g., Zustand, Redux) or query params.
// For this prototype, we'll use localStorage as a simple mechanism to transfer data.

export default function ReportPage() {
  const [reportData, setReportData] = useState<any>(null);

  useEffect(() => {
    // This code runs only on the client, so it's safe to use localStorage
    const storedData = localStorage.getItem('privacyLensReportData');
    if (storedData) {
      try {
        setReportData(JSON.parse(storedData));
      } catch (error) {
        console.error("Failed to parse report data from localStorage", error);
        setReportData(null);
      }
    }
  }, []);

  if (!reportData || !reportData.simulationResult) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-muted">
        <FileText className="h-12 w-12 text-muted-foreground mb-4" />
        <h1 className="text-2xl font-semibold">No Report Data Found</h1>
        <p className="text-muted-foreground">
          Please generate a report from the main dashboard first.
        </p>
         <Button onClick={() => window.location.href = '/'} className="mt-4">Go to Dashboard</Button>
      </div>
    );
  }

  const {simulationResult, qidSet, utilityMetrics, enhancement, mitigation} = reportData;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-background text-foreground min-h-screen">
       <div className="max-w-4xl mx-auto p-4 sm:p-8 print:p-0">
          <header className="flex justify-between items-center mb-8 print:hidden">
            <h1 className="text-2xl font-bold text-primary">Privacy-Utility Report</h1>
            <Button onClick={handlePrint}>
              <Printer className="mr-2 h-4 w-4" />
              Print / Save as PDF
            </Button>
          </header>

          <main className="p-8 border rounded-lg bg-card printable-area">
              <div className="flex items-center justify-between pb-4 border-b">
                 <div className="flex items-center gap-3">
                    <PrivacyLensLogo className="h-10 w-10 text-primary" />
                    <div>
                        <h2 className="text-2xl font-bold">PrivacyLens Analysis Report</h2>
                        <p className="text-sm text-muted-foreground">Generated on: {new Date().toLocaleDateString()}</p>
                    </div>
                 </div>
                 <Badge variant="outline">CONFIDENTIAL</Badge>
              </div>

              {/* Risk Assessment */}
              {simulationResult && qidSet && (
                <section className="mt-8">
                   <h3 className="text-xl font-semibold mb-4">1. Initial Risk Assessment</h3>
                   <Card>
                      <CardHeader>
                          <CardTitle>Simulation Results</CardTitle>
                           <CardDescription>
                              Privacy risk metrics for QID set: <span className="font-semibold">{qidSet.name} ({qidSet.description})</span>
                          </CardDescription>
                      </CardHeader>
                      <CardContent className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                          <div className="p-4 rounded-lg bg-red-500/10">
                              <p className="text-sm font-medium text-red-800">Re-identification Rate</p>
                              <p className="text-2xl font-bold">{simulationResult.reIdentificationRate.toFixed(2)}%</p>
                          </div>
                          <div className="p-4 rounded-lg bg-muted">
                              <p className="text-sm font-medium">k-Anonymity</p>
                              <p className="text-2xl font-bold">{simulationResult.kAnonymity}</p>
                          </div>
                          <div className="p-4 rounded-lg bg-muted">
                              <p className="text-sm font-medium">l-Diversity</p>
                              <p className="text-2xl font-bold">{simulationResult.lDiversity}</p>
                          </div>
                          <div className="p-4 rounded-lg bg-muted">
                              <p className="text-sm font-medium">t-Closeness</p>
                              <p className="text-2xl font-bold">{simulationResult.tCloseness.toFixed(2)}</p>
                          </div>
                      </CardContent>
                      <CardContent>
                           <div className="flex items-center gap-6 text-sm text-muted-foreground">
                              <div className="flex items-center gap-2">
                                  <LinkIcon className="h-4 w-4" />
                                  <strong>Linked:</strong> {simulationResult.linkedRecords.toLocaleString()}
                              </div>
                               <div className="flex items-center gap-2">
                                  <Database className="h-4 w-4" />
                                  <strong>NSO:</strong> {simulationResult.nsoRecords.toLocaleString()}
                              </div>
                               <div className="flex items-center gap-2">
                                  <Database className="h-4 w-4" />
                                  <strong>Auxiliary:</strong> {simulationResult.auxiliaryRecords.toLocaleString()}
                              </div>
                          </div>
                      </CardContent>
                   </Card>
                </section>
              )}

              {/* Mitigation */}
               {mitigation && mitigation.recommendations && mitigation.recommendations.length > 0 && (
                <section className="mt-8">
                  <h3 className="text-xl font-semibold mb-4">2. AI-Powered Mitigation Recommendations</h3>
                   <Card>
                      <CardHeader>
                          <CardTitle className="flex items-center gap-2"><Lightbulb />Mitigation Advisor</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                           {mitigation.recommendations.map((rec: any, index: number) => (
                            <div key={index}>
                              <p className="font-semibold">{rec.technique}</p>
                              <p className="text-sm text-muted-foreground">{rec.description}</p>
                            </div>
                          ))}
                      </CardContent>
                  </Card>
                </section>
              )}


              {/* Enhancement */}
              {enhancement && enhancement.details && (
                <section className="mt-8">
                   <h3 className="text-xl font-semibold mb-4">3. Applied Privacy Enhancement</h3>
                   <Card>
                      <CardHeader>
                          <CardTitle className="flex items-center gap-2"><GitMerge />Data Enhancement Details</CardTitle>
                      </CardHeader>
                      <CardContent>
                          <p><strong>Technique Applied:</strong> {enhancement.technique}</p>
                          <p className="text-sm text-muted-foreground">{enhancement.details}</p>
                      </CardContent>
                   </Card>
                </section>
              )}

              {/* Utility Measurement */}
              {utilityMetrics && (
                <section className="mt-8">
                   <h3 className="text-xl font-semibold mb-4">4. Data Utility Measurement</h3>
                   <Card>
                      <CardHeader>
                          <CardTitle className="flex items-center gap-2"><Scale />Information Loss Analysis</CardTitle>
                           <CardDescription>Comparison of statistical properties between original and protected data.</CardDescription>
                      </CardHeader>
                      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-4 rounded-lg bg-muted">
                              <p className="text-sm font-medium">Attribute Equivalence</p>
                              <p className="text-2xl font-bold">{(utilityMetrics.attributeEquivalence * 100).toFixed(2)}%</p>
                               <p className="text-xs text-muted-foreground">Percentage of non-QID values that remained unchanged.</p>
                          </div>
                          <div className="p-4 rounded-lg bg-muted">
                              <p className="text-sm font-medium">Record Similarity</p>
                              <p className="text-2xl font-bold">{(utilityMetrics.recordSimilarity * 100).toFixed(2)}%</p>
                               <p className="text-xs text-muted-foreground">Average similarity score across all records.</p>
                          </div>
                      </CardContent>
                   </Card>
                </section>
              )}
          </main>
       </div>
       <style jsx global>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .printable-area, .printable-area * {
              visibility: visible;
            }
            .printable-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              border: none !important;
              box-shadow: none !important;
            }
          }
       `}</style>
    </div>
  );
}
