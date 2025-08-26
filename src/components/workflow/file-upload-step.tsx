import {Database} from 'lucide-react';
import type {FileState} from '@/app/page';
import {StepCard} from './step-card';
import {FileInput} from './file-input';

type FileUploadStepProps = {
  onFileChange: (type: 'nso' | 'auxiliary', file: File | null) => void;
  nsoFile: FileState;
  auxiliaryFile: FileState;
};

export function FileUploadStep({
  onFileChange,
  nsoFile,
  auxiliaryFile,
}: FileUploadStepProps) {
  return (
    <StepCard
      step="1"
      title="Data Selection"
      description="Upload the de-identified NSO dataset and an auxiliary public dataset."
      icon={Database}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FileInput
          id="nso-dataset"
          label="NSO De-Identified Dataset (.csv)"
          onFileChange={(file) => onFileChange('nso', file)}
          file={nsoFile}
        />
        <FileInput
          id="aux-dataset"
          label="Auxiliary Public Dataset (.csv)"
          onFileChange={(file) => onFileChange('auxiliary', file)}
          file={auxiliaryFile}
        />
      </div>
    </StepCard>
  );
}
