
import type {QIDSet} from '@/types';
import type {SimulationState, FileState} from '@/app/page';
import {FileUploadStep} from './file-upload-step';
import {QidSelectionStep} from './qid-selection-step';
import {SimulationStep} from './simulation-step';

type WorkflowProps = {
  availableQids: string[];
  selectedQids: string[];
  onQidChange: (qid: string, selected: boolean) => void;
  onFileChange: (type: 'nso' | 'auxiliary', file: File | null) => void;
  onRunSimulation: () => void;
  simulationState: SimulationState;
  nsoFile: FileState;
  auxiliaryFile: FileState;
  onSuggestQids: () => void;
  isSuggestingQids: boolean;
};

export function Workflow({
  availableQids,
  selectedQids,
  onQidChange,
  onFileChange,
  onRunSimulation,
  simulationState,
  nsoFile,
  auxiliaryFile,
  onSuggestQids,
  isSuggestingQids,
}: WorkflowProps) {
  return (
    <div className="space-y-6">
      <FileUploadStep onFileChange={onFileChange} nsoFile={nsoFile} auxiliaryFile={auxiliaryFile} />
      <QidSelectionStep
        availableQids={availableQids}
        selectedQids={selectedQids}
        onQidChange={onQidChange}
        areFilesUploaded={!!nsoFile && !!auxiliaryFile}
        onSuggestQids={onSuggestQids}
        isSuggestingQids={isSuggestingQids}
      />
      <SimulationStep
        onRunSimulation={onRunSimulation}
        simulationState={simulationState}
        isReady={!!nsoFile && !!auxiliaryFile && selectedQids.length > 0}
      />
    </div>
  );
}
