'use client';

import type {
  LinkageAttackSimulationOutput,
} from '@/ai/flows/linkage-attack-simulation';
import type {QIDSet} from '@/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {Skeleton} from '@/components/ui/skeleton';
import {
  AlertCircle,
  Users,
  Database,
  Link as LinkIcon,
  Shield,
  Layers,
  Scale,
  FileText,
} from 'lucide-react';
import {MetricCard} from './metric-card';
import {MitigationAdvisor} from './mitigation-advisor';
import type { MitigationRecommendationsOutput } from '@/ai/flows/mitigation-recommendations';
import { EnhancementModule } from './enhancement-module';
import { UtilityMeasurement } from './utility-measurement';
import { Button } from '../ui/button';

type ResultsDashboardProps = {
  state: 'loading' | 'success' | 'error';
  result: LinkageAttackSimulationOutput | null;
  qidSet: QIDSet;
  originalData: string;
  // New props for state management from parent
  mitigationResult: MitigationRecommendationsOutput | null;
  onMitigationResultChange: (result: MitigationRecommendationsOutput | null) => void;
  protectedData: string | null;
  onProtectedDataChange: (data: string | null) => void;
  enhancementDetails: {technique: string, details: string} | null;
  onEnhancementDetailsChange: (details: {technique: string, details: string} | null) => void;
  utilityMetrics: any;
  onUtilityMetricsChange: (metrics: any) => void;
  onGenerateReport: () => void;
};

export function ResultsDashboard({
  state,
  result,
  qidSet,
  originalData,
  mitigationResult,
  onMitigationResultChange,
  protectedData,
  onProtectedDataChange,
  enhancementDetails,
  onEnhancementDetailsChange,
  utilityMetrics,
  onUtilityMetricsChange,
  onGenerateReport,
}: ResultsDashboardProps) {

  if (state === 'loading') {
    return <LoadingSkeleton />;
  }

  if (state === 'error' || !result) {
    return (
      <Card className="bg-destructive/10 border-destructive">
        <CardHeader>
          <div className="flex items-center gap-3">
            <AlertCircle className="h-6 w-6 text-destructive" />
            <div>
              <CardTitle>Analysis Error</CardTitle>
              <CardDescription>
                Something went wrong during the analysis.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">
            Please ensure QIDs exist in both files and try again. Check the browser console for details.
          </p>
        </CardContent>
      </Card>
    );
  }

  const {
    reIdentificationRate,
    kAnonymity,
    lDiversity,
    tCloseness,
    linkedRecords,
    nsoRecords,
    auxiliaryRecords,
  } = result;

  const simulationDataForAdvisor = {
    reIdentificationRate,
    kAnonymity,
    lDiversity,
tCloseness,
    qidSet: qidSet.attributes.join(', '),
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Step 1: Real Linkage Analysis Results</CardTitle>
          <CardDescription>
            Actual privacy risk metrics calculated from linking your datasets using{' '}
            <span className="font-semibold">{qidSet.name}</span>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Re-identification Rate"
              value={`${reIdentificationRate.toFixed(2)}%`}
              icon={Shield}
              className="bg-red-500/10 border-red-500/20"
              tooltip="The actual percentage of records in the NSO dataset that were successfully re-identified by linking them to the auxiliary dataset on the selected QIDs."
            />
            <MetricCard
              title="k-Anonymity"
              value={String(kAnonymity)}
              icon={Users}
              tooltip="The smallest number of individuals an attacker can narrow down a record to. A value of 1 means a unique record was found. Higher is better."
            />
            <MetricCard
              title="l-Diversity"
              value={`${lDiversity} (simulated)`}
              icon={Layers}
              tooltip="Extends k-anonymity by also requiring that each equivalence class (a group of k-indistinguishable records) has at least l different sensitive values. This is a simulated value."
            />
            <MetricCard
              title="t-Closeness"
              value={`${tCloseness.toFixed(2)} (simulated)`}
              icon={Scale}
              tooltip="A refinement of l-diversity. It requires that the distribution of a sensitive attribute in any equivalence class is close to its distribution in the overall dataset (within a threshold t). This is a simulated value."
            />
          </div>
          <div className="mt-4 border-t pt-4">
            <div className="grid gap-2 grid-cols-2 md:grid-cols-3 text-sm">
                 <div className="flex items-center gap-2 text-muted-foreground">
                    <LinkIcon className="h-4 w-4" />
                    <strong>Linked Records:</strong>
                    <span>{linkedRecords.toLocaleString()}</span>
                </div>
                 <div className="flex items-center gap-2 text-muted-foreground">
                    <Database className="h-4 w-4" />
                    <strong>NSO Records:</strong>
                    <span>{nsoRecords.toLocaleString()}</span>
                </div>
                 <div className="flex items-center gap-2 text-muted-foreground">
                    <Database className="h-4 w-4" />
                    <strong>Auxiliary Records:</strong>
                    <span>{auxiliaryRecords.toLocaleString()}</span>
                </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <MitigationAdvisor simulationData={simulationDataForAdvisor} onRecommendations={onMitigationResultChange}/>
      
      {mitigationResult && (
        <EnhancementModule 
            originalData={originalData}
            qidAttributes={qidSet.attributes}
            onEnhancementComplete={(data, details) => {
                onProtectedDataChange(data)
                onEnhancementDetailsChange(details)
            }}
        />
      )}

      {protectedData && enhancementDetails && (
        <UtilityMeasurement 
            originalData={originalData}
            protectedData={protectedData}
            onMetricsCalculated={onUtilityMetricsChange}
        />
      )}

      {utilityMetrics && (
        <Card>
            <CardHeader>
                <CardTitle>Step 5: Generate Report</CardTitle>
                <CardDescription>Your analysis is complete. You can now generate a downloadable report.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button onClick={onGenerateReport}>
                    <FileText className="mr-2" />
                    Generate Report
                </Button>
            </CardContent>
        </Card>
      )}

    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-1/3" />
           <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent>
           <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
