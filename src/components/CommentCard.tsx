import { useState } from 'react';
import { Check, ThumbsUp, X } from 'lucide-react';
import type { Suggestion } from '../data/reviewEngine';
import SeverityDot from './SeverityDot';

interface Props {
  suggestion: Suggestion;
  isActive: boolean;
  onHover: (line: number | null) => void;
  onDismiss: (id: string) => void;
}

const TITLE_COLOR: Record<string, string> = {
  issue: 'text-danger',
  warning: 'text-warn',
  note: 'text-note',
};

export default function CommentCard({ suggestion, isActive, onHover, onDismiss }: Props) {
  const [applied, setApplied] = useState(false);
  const [helpful, setHelpful] = useState(false);

  return (
    <div
      onMouseEnter={() => onHover(suggestion.line)}
      onMouseLeave={() => onHover(null)}
      className={`px-4 py-3.5 border-b border-ink-100 animate-fadeUp transition-colors ${
        isActive ? 'bg-accent/[0.04]' : 'bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <SeverityDot severity={suggestion.severity} className="mt-0.5 shrink-0" />
          <h3 className={`text-[13.5px] font-semibold font-sans truncate ${TITLE_COLOR[suggestion.severity]}`}>
            {suggestion.title}
          </h3>
        </div>
        <span className="text-[11px] font-mono text-ink-300 shrink-0 mt-0.5">L{suggestion.line}</span>
      </div>

      <p className="mt-1.5 text-[13px] leading-[1.55] text-ink-600 font-sans">
        {suggestion.body}
      </p>

      {suggestion.fix && (
        <pre className="mt-2.5 bg-ink-950 text-[#c9d1d9] text-[12px] font-mono px-3 py-2 rounded-md overflow-x-auto scrollbar-thin">
          {suggestion.fix}
        </pre>
      )}

      <div className="mt-2.5 flex items-center gap-4 text-[12.5px] font-sans">
        {suggestion.fix && (
          <button
            onClick={() => setApplied(true)}
            disabled={applied}
            className={`flex items-center gap-1 font-medium transition-colors ${
              applied ? 'text-emerald-600' : 'text-accent hover:text-accent-dark'
            }`}
          >
            {applied ? <Check size={13} /> : null}
            {applied ? 'Applied' : 'Apply'}
          </button>
        )}
        <button
          onClick={() => setHelpful((v) => !v)}
          className={`flex items-center gap-1 transition-colors ${
            helpful ? 'text-ink-800 font-medium' : 'text-ink-400 hover:text-ink-700'
          }`}
        >
          <ThumbsUp size={12} className={helpful ? 'fill-ink-800' : ''} />
          Helpful
        </button>
        <button
          onClick={() => onDismiss(suggestion.id)}
          className="flex items-center gap-1 text-ink-400 hover:text-ink-700 transition-colors"
        >
          <X size={12} />
          Dismiss
        </button>
      </div>
    </div>
  );
}
