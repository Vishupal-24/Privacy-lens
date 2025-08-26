'use client';

import {useState} from 'react';
import {
  getMitigationRecommendations,
  type MitigationRecommendationsInput,
  type MitigationRecommendationsOutput,
} from '@/ai/flows/mitigation-recommendations';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {
  GitMerge,
  EyeOff,
  Plus,
  ShieldCheck,
  Lightbulb,
  Loader2,
  AlertTriangle,
  WandSparkles,
  type LucideIcon,
} from 'lucide-react';
import {Alert, AlertDescription, AlertTitle} from '@/components/ui/alert';
import {Skeleton} from '@/components/ui/skeleton';

type MitigationAdvisorProps = {
  simulationData: MitigationRecommendationsInput;
  onRecommendations: (recommendations: MitigationRecommendationsOutput) => void;
};

type Technique = 'Generalization' | 'Suppression' | 'Noise Addition' | 'Differential Privacy' | 'Other';

const iconMap: Record<Technique, LucideIcon> = {
  Generalization: GitMerge,
  Suppression: EyeOff,
  'Noise Addition': Plus,
  'Differential Privacy': ShieldCheck,
  Other: WandSparkles,
};

export function MitigationAdvisor({simulationData, onRecommendations}: MitigationAdvisorProps) {
  const [recommendations, setRecommendations] =
    useState<MitigationRecommendationsOutput['recommendations']>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setRecommendations([]);
    try {
      const result = await getMitigationRecommendations(simulationData);
      setRecommendations(result.recommendations);
      onRecommendations(result);
    } catch (e) {
      setError('Failed to generate recommendations. Please try again later.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Lightbulb className="h-6 w-6 text-primary" />
          <div>
            <CardTitle>Step 2: AI Mitigation Advisor</CardTitle>
            <CardDescription>
              Generate AI-powered recommendations to enhance data privacy based on your results.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {recommendations.length === 0 && !isLoading && !error && (
          <div className="text-center text-sm text-muted-foreground p-4 border-dashed border-2 rounded-lg flex flex-col items-center gap-2">
            <p>
              Generate tailored recommendations based on your analysis results.
            </p>
            <Button onClick={handleGenerate} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <><WandSparkles className="mr-2" /> Generate Recommendations</>
              )}
            </Button>
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {isLoading && (
          <div className="space-y-4 pt-2">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex items-start gap-4">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="w-full space-y-2">
                  <Skeleton className="h-5 w-1/4" />
                  <Skeleton className="h-8 w-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {recommendations.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-semibold">Recommended Actions:</h4>
            <ul className="space-y-4">
              {recommendations.map((rec, index) => {
                const Icon = iconMap[rec.technique] || WandSparkles;
                return (
                  <li key={index} className="flex items-start gap-4">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                       <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold">{rec.technique}</p>
                      <p className="text-sm text-muted-foreground">
                        {rec.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
             <Button onClick={handleGenerate} disabled={isLoading} variant="outline" size="sm" className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Regenerating...
                </>
              ) : (
                'Regenerate'
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
