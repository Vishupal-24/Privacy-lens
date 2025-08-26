import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FileUp, ShieldCheck, GitMerge, Scale, FileText, CheckCircle } from 'lucide-react';

const steps = [
    {
        icon: FileUp,
        title: 'Step 1: Data Selection',
        description: 'Upload your de-identified dataset and a public auxiliary dataset to serve as the basis for the analysis.',
    },
    {
        icon: ShieldCheck,
        title: 'Step 2: Risk Analysis & Mitigation',
        description: 'Select Quasi-Identifiers (QIDs), run a linkage attack simulation to assess risk, and get AI-powered mitigation advice.',
    },
    {
        icon: GitMerge,
        title: 'Step 3: Privacy Enhancement',
        description: 'Apply a recommended privacy-enhancing technique (e.g., generalization, top/bottom coding) to the dataset.',
    },
    {
        icon: Scale,
        title: 'Step 4: Utility Measurement',
        description: 'Compare the protected dataset against the original to measure information loss and assess data utility.',
    },
    {
        icon: FileText,
        title: 'Step 5: Generate Report',
        description: 'Generate a comprehensive report containing all analysis results, actions taken, and utility metrics for auditing and review.',
    },
];


export function AnalysisBlueprint() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="hidden md:flex">
          Analysis Blueprint
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>The PrivacyLens Workflow</DialogTitle>
          <DialogDescription>
            An overview of the end-to-end process for risk analysis and data enhancement.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
            {steps.map((step, index) => (
                 <div key={index} className="flex items-start gap-4">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                       <step.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold">{step.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </div>
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
