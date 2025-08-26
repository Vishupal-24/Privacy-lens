import Link from 'next/link';
import {PrivacyLensLogo} from '@/components/icons/privacy-lens-logo';
import { AnalysisBlueprint } from './analysis-blueprint';

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 sm:px-6">
      <Link href="/" className="flex items-center gap-2 font-semibold">
        <PrivacyLensLogo className="h-8 w-8 text-primary" />
        <span className="text-xl">PrivacyLens</span>
      </Link>
      <div className="relative ml-auto flex-1 md:grow-0">
        <AnalysisBlueprint />
      </div>
    </header>
  );
}
