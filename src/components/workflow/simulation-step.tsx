import {Link as LinkIcon, Loader2} from 'lucide-react';
import type {SimulationState} from '@/app/page';
import {Button} from '@/components/ui/button';
import {StepCard} from './step-card';

type SimulationStepProps = {
  onRunSimulation: () => void;
  simulationState: SimulationState;
  isReady: boolean;
};

export function SimulationStep({
  onRunSimulation,
  simulationState,
  isReady,
}: SimulationStepProps) {
  const isLoading = simulationState === 'loading';

  return (
    <StepCard
      step="3"
      title="Linkage Attack Simulation"
      description="Run matching algorithms to link records between the datasets based on the selected QIDs."
      icon={LinkIcon}
    >
      <div>
        <Button
          className="w-full md:w-auto"
          onClick={onRunSimulation}
          disabled={isLoading || !isReady}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            'Run Linkage Analysis'
          )}
        </Button>
        {!isReady && (
            <p className="text-xs text-muted-foreground mt-2">Please upload both datasets and select at least one QID to begin.</p>
        )}
      </div>
    </StepCard>
  );
}
