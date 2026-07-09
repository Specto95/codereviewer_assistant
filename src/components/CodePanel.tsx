import { useMemo } from 'react';
import type { Suggestion } from '../data/reviewEngine';

interface Props {
  code: string;
  fileName: string;
  suggestions: Suggestion[];
  activeId: string | null;
  onLineHover: (line: number | null) => void;
  hoveredLine: number | null;
}

const SEV_BAR: Record<string, string> = {
  issue: 'bg-danger',
  warning: 'bg-warn',
  note: 'bg-note',
};

export default function CodePanel({ code, fileName, suggestions, activeId, onLineHover, hoveredLine }: Props) {
  const lines = useMemo(() => code.split('\n'), [code]);

  const byLine = useMemo(() => {
    const map = new Map<number, Suggestion[]>();
    suggestions.forEach((s) => {
      const arr = map.get(s.line) ?? [];
      arr.push(s);
      map.set(s.line, arr);
    });
    return map;
  }, [suggestions]);

  const activeSuggestion = suggestions.find((s) => s.id === activeId);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-ink-100 bg-white">
        <span className="text-[13px] font-mono text-ink-500">{fileName}</span>
        <span className="text-[12px] font-sans text-ink-300">{lines.length} lines</span>
      </div>
      <div className="overflow-auto flex-1 scrollbar-thin bg-[#0f1117]">
        <table className="w-full border-collapse text-[13px] leading-[1.7] font-mono">
          <tbody>
            {lines.map((line, i) => {
              const lineNo = i + 1;
              const flags = byLine.get(lineNo) ?? [];
              const topSeverity = flags[0]?.severity;
              const isHovered = hoveredLine === lineNo;
              const isActive = activeSuggestion?.line === lineNo;
              return (
                <tr
                  key={lineNo}
                  onMouseEnter={() => onLineHover(lineNo)}
                  onMouseLeave={() => onLineHover(null)}
                  className={`transition-colors ${isActive ? 'bg-[#1c2130]' : isHovered ? 'bg-[#171b26]' : ''}`}
                >
                  <td className="select-none text-right pr-3 pl-4 text-ink-500/70 w-12 align-top">
                    {lineNo}
                  </td>
                  <td className="w-1 p-0 align-top">
                    {topSeverity && (
                      <div className={`h-[1.7em] w-[3px] ${SEV_BAR[topSeverity]}`} />
                    )}
                  </td>
                  <td className="pr-6 whitespace-pre text-[#d8dce6] align-top">
                    {line || ' '}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
