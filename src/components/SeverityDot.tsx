import type { Severity } from '../data/reviewEngine';

const COLORS: Record<Severity, string> = {
  issue: 'bg-danger',
  warning: 'bg-warn',
  note: 'bg-note',
};

export default function SeverityDot({ severity, className = '' }: { severity: Severity; className?: string }) {
  return <span className={`inline-block w-1.5 h-1.5 rounded-full ${COLORS[severity]} ${className}`} />;
}
