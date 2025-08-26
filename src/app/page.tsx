
'use client';

import {useState, useEffect} from 'react';
import type {LinkageAttackSimulationOutput} from '@/ai/flows/linkage-attack-simulation';
import {Header} from '@/components/layout/header';
import {toast} from '@/hooks/use-toast';
import {Workflow} from '@/components/workflow/workflow';
import {ResultsDashboard} from '@/components/results/results-dashboard';
import type {QIDSet} from '@/types';
import {Button} from '@/components/ui/button';
import Link from 'next/link';
import {parseFile, toCSV} from '@/lib/utils';
import type {MitigationRecommendationsOutput} from '@/ai/flows/mitigation-recommendations';
import type { ParsedFileData } from '@/lib/utils';
import { suggestQidsWithData } from '@/ai/flows/qid-recommendation-with-data';

export type SimulationState = 'idle' | 'loading' | 'success' | 'error';
export type FileState = File | null;
export type AppStep = 'setup' | 'results';

// Real Linkage Attack Function
const runRealLinkageAttack = (
  nsoData: ParsedFileData,
  auxiliaryData: ParsedFileData,
  qidSet: string[]
): LinkageAttackSimulationOutput => {
  const nsoParsed = nsoData;
  const auxParsed = auxiliaryData;

  const nsoQidIndices = qidSet.map(qid => nsoParsed.headers.indexOf(qid));
  const auxQidIndices = qidSet.map(qid => auxParsed.headers.indexOf(qid));

  if (nsoQidIndices.some(i => i === -1) || auxQidIndices.some(i => i === -1)) {
    const missingInNso = qidSet.filter(qid => !nsoParsed.headers.includes(qid));
    const missingInAux = qidSet.filter(qid => !auxParsed.headers.includes(qid));
    const errorParts: string[] = [];
    if (missingInNso.length > 0) {
      errorParts.push(`QIDs not found in NSO file: ${missingInNso.join(', ')}`);
    }
    if (missingInAux.length > 0) {
      errorParts.push(`QIDs not found in Auxiliary file: ${missingInAux.join(', ')}`);
    }
    throw new Error(`One or more QIDs are not present in both datasets. ${errorParts.join('; ')}`);
  }

  // Create a Map of auxiliary data for quick lookups
  const auxMap = new Map<string, number>();
  for (const row of auxParsed.rows) {
    const key = auxQidIndices.map(i => row[i]).join('||');
    auxMap.set(key, (auxMap.get(key) || 0) + 1);
  }

  let linkedRecords = 0;
  const equivalenceClasses = new Map<string, number>();

  for (const row of nsoParsed.rows) {
    const key = nsoQidIndices.map(i => row[i]).join('||');
    
    // Check for linkage
    if (auxMap.has(key)) {
      linkedRecords++;
    }
    
    // For k-anonymity calculation
    equivalenceClasses.set(key, (equivalenceClasses.get(key) || 0) + 1);
  }
  
  const nsoRecords = nsoParsed.rows.length;
  const reIdentificationRate = nsoRecords > 0 ? (linkedRecords / nsoRecords) * 100 : 0;
  
  // Calculate k-anonymity
  let kAnonymity = Infinity;
  if (equivalenceClasses.size > 0) {
      for(const count of equivalenceClasses.values()) {
          if (count < kAnonymity) {
              kAnonymity = count;
          }
      }
  } else {
      kAnonymity = 0; // No records, no k-anonymity
  }


  return {
    reIdentificationRate,
    // For l-diversity and t-closeness, we'll return placeholder values
    // as their calculation requires identifying sensitive attributes, which is beyond the current scope.
    kAnonymity: kAnonymity === Infinity ? 1 : kAnonymity,
    lDiversity: 1, // Placeholder
    tCloseness: 0.5, // Placeholder
    linkedRecords,
    nsoRecords,
    auxiliaryRecords: auxParsed.rows.length,
  };
};


export default function Home() {
  const [appStep, setAppStep] = useState<AppStep>('setup');
  const [simulationState, setSimulationState] =
    useState<SimulationState>('idle');
  const [nsoFile, setNsoFile] = useState<FileState>(null);
  const [nsoFileData, setNsoFileData] = useState<ParsedFileData | null>(null);
  const [auxiliaryFile, setAuxiliaryFile] = useState<FileState>(null);
  const [auxiliaryFileData, setAuxiliaryFileData] = useState<ParsedFileData | null>(null);
  const [simulationResult, setSimulationResult] =
    useState<LinkageAttackSimulationOutput | null>(null);

  const [availableQids, setAvailableQids] = useState<string[]>([]);
  const [selectedQids, setSelectedQids] = useState<string[]>([]);
  const [isSuggestingQids, setIsSuggestingQids] = useState(false);

  // State for the new modules
  const [mitigationResult, setMitigationResult] =
    useState<MitigationRecommendationsOutput | null>(null);
  const [protectedData, setProtectedData] = useState<string | null>(null);
  const [utilityMetrics, setUtilityMetrics] = useState<any>(null);
  const [enhancementDetails, setEnhancementDetails] = useState<{
    technique: string;
    details: string;
  } | null>(null);
  const [isReportReady, setIsReportReady] = useState(false);

  const selectedQidSet: QIDSet = {
    id: 'custom',
    name: 'Custom QID Set',
    description: `{${selectedQids.join(', ')}}`,
    attributes: selectedQids,
  };

  useEffect(() => {
    // This consolidated effect handles all QID state changes atomically.
    if (nsoFileData && auxiliaryFileData) {
      const nsoHeaders = new Set(nsoFileData.headers);
      const newAvailableQids = auxiliaryFileData.headers.filter((h) => nsoHeaders.has(h));
      setAvailableQids(newAvailableQids);
      
      // Reconcile selected QIDs against the new list of available QIDs.
      setSelectedQids((currentSelectedQids) =>
        currentSelectedQids.filter((qid) => newAvailableQids.includes(qid))
      );
    } else {
      // If one or both files are missing, reset everything.
      setAvailableQids([]);
      setSelectedQids([]);
    }
  }, [nsoFileData, auxiliaryFileData]);


  const handleFileChange = async (
    type: 'nso' | 'auxiliary',
    file: File | null
  ) => {
    const setFile = type === 'nso' ? setNsoFile : setAuxiliaryFile;
    const setFileData = type === 'nso' ? setNsoFileData : setAuxiliaryFileData;
    
    setFile(file);

    if (!file) {
      setFileData(null);
      return;
    }

    try {
      // Make sure parsing is complete before setting data
      const parsedData = await parseFile(file);
      setFileData(parsedData);
    } catch (error: any) {
      console.error('File parsing error:', error);
      setFile(null);
      setFileData(null);
      toast({
        title: 'File Error',
        description: error.message || 'There was an error parsing your file. Please ensure it is a valid CSV file.',
        variant: 'destructive',
      });
    }
  };

  const handleQidChange = (qid: string, isSelected: boolean) => {
    if (isSelected) {
      setSelectedQids((prev) => [...prev, qid]);
    } else {
      setSelectedQids((prev) => prev.filter((q) => q !== qid));
    }
  };

  const handleSuggestQids = async () => {
    if (!nsoFileData || !auxiliaryFileData) {
        toast({
            title: 'Missing Data',
            description: 'Please upload both files before getting suggestions.',
            variant: 'destructive',
        });
        return;
    }

    setIsSuggestingQids(true);

    try {
        const getSampleData = (data: ParsedFileData) => {
            // Re-filter the headers to ensure we only use common ones for the sample
            const commonHeaders = data.headers.filter(h => availableQids.includes(h));
            const commonQidIndices = commonHeaders.map(qid => data.headers.indexOf(qid));
            const sampleRows = data.rows.slice(0, 5).map(row => 
                commonQidIndices.map(index => row[index])
            );
            return toCSV(commonHeaders, sampleRows);
        };
        
        const nsoSample = getSampleData(nsoFileData);
        const auxSample = getSampleData(auxiliaryFileData);

        const result = await suggestQidsWithData({ 
            commonHeaders: availableQids,
            nsoDataSample: nsoSample,
            auxiliaryDataSample: auxSample
        });
        
        // Only select the QIDs that are actually available to prevent errors
        const validSuggestions = result.suggestedQids.filter(qid => availableQids.includes(qid));
        setSelectedQids(validSuggestions);
        
        toast({
            title: 'AI Suggestions Applied',
            description: `Selected ${validSuggestions.length} potential QIDs for your review.`,
        });

    } catch (e: any) {
        console.error(e);
        toast({
            title: 'Suggestion Failed',
            description: 'The AI failed to suggest QIDs. Please select them manually.',
            variant: 'destructive',
        });
    } finally {
        setIsSuggestingQids(false);
    }
  };

  const handleRunSimulation = async () => {
    if (!nsoFileData || !auxiliaryFileData || selectedQids.length === 0) {
      toast({
        title: 'Missing Information',
        description:
          'Please select both datasets and at least one QID to proceed.',
        variant: 'destructive',
      });
      return;
    }

    setSimulationState('loading');
    setSimulationResult(null);

    try {
      // This now calls our REAL linkage attack function
      const result = runRealLinkageAttack(
        nsoFileData,
        auxiliaryFileData,
        selectedQids
      );

      setSimulationResult(result);
      setSimulationState('success');
      setAppStep('results');
      toast({
        title: 'Analysis Complete',
        description: 'The linkage analysis has finished successfully.',
      });
    } catch (e: any) {
      console.error(e);
      setSimulationState('error');
      toast({
        title: 'Analysis Failed',
        description:
          e.message ||
          'An error occurred during the analysis. Please check the console and try again.',
        variant: 'destructive',
      });
    }
  };

  const handleReset = () => {
    setAppStep('setup');
    setSimulationState('idle');
    setNsoFile(null);
    setAuxiliaryFile(null);
    setSimulationResult(null);
    setNsoFileData(null);
    setAuxiliaryFileData(null);
    setMitigationResult(null);
    setProtectedData(null);
    setUtilityMetrics(null);
    setEnhancementDetails(null);
    setIsReportReady(false);
  };

  const handleGenerateReport = () => {
    // Save all relevant data to localStorage for the report page to access
    localStorage.setItem(
      'privacyLensReportData',
      JSON.stringify({
        simulationResult: simulationResult,
        qidSet: selectedQidSet,
        mitigation: mitigationResult,
        enhancement: enhancementDetails,
        utilityMetrics,
      })
    );
    setIsReportReady(true);
  };

  const pageTitle =
    appStep === 'setup' ? 'Risk Analysis Dashboard' : 'Analysis Results & Enhancement';
    
  const originalDataAsCsv = nsoFileData ? toCSV(nsoFileData.headers, nsoFileData.rows) : '';

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10">
        <div className="mx-auto grid w-full max-w-6xl gap-2">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-semibold">{pageTitle}</h1>
            {appStep !== 'setup' && (
              <Button onClick={handleReset} variant="outline">
                Start New Analysis
              </Button>
            )}
          </div>
        </div>
        <div className="mx-auto grid w-full max-w-6xl items-start gap-6">
          {appStep === 'setup' && (
            <Workflow
              availableQids={availableQids}
              selectedQids={selectedQids}
              onQidChange={handleQidChange}
              onFileChange={handleFileChange}
              onRunSimulation={handleRunSimulation}
              simulationState={simulationState}
              nsoFile={nsoFile}
              auxiliaryFile={auxiliaryFile}
              onSuggestQids={handleSuggestQids}
              isSuggestingQids={isSuggestingQids}
            />
          )}

          {appStep === 'results' && simulationResult && (
            <ResultsDashboard
              state={simulationState}
              result={simulationResult}
              qidSet={selectedQidSet}
              originalData={originalDataAsCsv}
              // Pass state and handlers for new modules
              mitigationResult={mitigationResult}
              onMitigationResultChange={setMitigationResult}
              protectedData={protectedData}
              onProtectedDataChange={setProtectedData}
              enhancementDetails={enhancementDetails}
              onEnhancementDetailsChange={setEnhancementDetails}
              utilityMetrics={utilityMetrics}
              onUtilityMetricsChange={setUtilityMetrics}
              onGenerateReport={handleGenerateReport}
            />
          )}

          {isReportReady && (
            <div className="flex justify-center mt-4">
              <Button asChild>
                <Link href="/report" target="_blank" rel="noopener noreferrer">
                  View & Download Report
                </Link>
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
