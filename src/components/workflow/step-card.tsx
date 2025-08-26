import type {LucideIcon} from 'lucide-react';
import type {ReactNode} from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';

type StepCardProps = {
  step: string;
  title: string;
  description: string;
  icon: LucideIcon;
  children: ReactNode;
};

export function StepCard({
  step,
  title,
  description,
  icon: Icon,
  children,
}: StepCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start gap-4 space-y-0">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-2 border-primary bg-primary/10 text-lg font-bold text-primary">
          {step}
        </div>
        <div className="flex-grow">
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <Icon className="h-6 w-6 text-muted-foreground" />
      </CardHeader>
      <CardContent className="pl-16">{children}</CardContent>
    </Card>
  );
}
