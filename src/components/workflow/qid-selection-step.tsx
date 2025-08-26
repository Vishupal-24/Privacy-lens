
import {Key, ListChecks, WandSparkles, Loader2} from 'lucide-react';
import {StepCard} from './step-card';
import {Checkbox} from '@/components/ui/checkbox';
import {Label} from '@/components/ui/label';
import {ScrollArea} from '../ui/scroll-area';
import { Button } from '../ui/button';

type QidSelectionStepProps = {
  availableQids: string[];
  selectedQids: string[];
  onQidChange: (qid: string, selected: boolean) => void;
  areFilesUploaded: boolean;
  onSuggestQids: () => void;
  isSuggestingQids: boolean;
};

export function QidSelectionStep({
  availableQids,
  selectedQids,
  onQidChange,
  areFilesUploaded,
  onSuggestQids,
  isSuggestingQids,
}: QidSelectionStepProps) {
  return (
    <StepCard
      step="2"
      title="Quasi-Identifier (QID) Selection"
      description="Choose attributes present in BOTH datasets that could uniquely identify individuals."
      icon={Key}
    >
      {!areFilesUploaded ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-4 text-center text-sm text-muted-foreground">
            <ListChecks className="h-6 w-6" />
            <p>Upload both NSO and auxiliary datasets to see common columns for QID selection.</p>
        </div>
      ) : availableQids.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-4 text-center text-sm text-muted-foreground">
            <ListChecks className="h-6 w-6" />
            <p>No common columns (headers) were found between the two datasets. Please check your files and try again.</p>
        </div>
      ) : (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <Label>Select columns to use as Quasi-Identifiers:</Label>
                <Button onClick={onSuggestQids} disabled={isSuggestingQids} variant="outline" size="sm">
                    {isSuggestingQids ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Suggesting...
                        </>
                    ) : (
                        <><WandSparkles className="mr-2 h-4 w-4" /> Suggest with AI</>
                    )}
                </Button>
            </div>
            <ScrollArea className="h-40 w-full rounded-md border p-4">
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {availableQids.map((qid, index) => (
                        <div key={`${qid}-${index}`} className="flex items-center space-x-2">
                            <Checkbox 
                                id={`qid-${qid}-${index}`}
                                checked={selectedQids.includes(qid)}
                                onCheckedChange={(checked) => onQidChange(qid, !!checked)}
                            />
                            <Label htmlFor={`qid-${qid}-${index}`} className="font-normal cursor-pointer">
                               {qid}
                            </Label>
                        </div>
                    ))}
                </div>
             </ScrollArea>
        </div>
      )}
    </StepCard>
  );
}
