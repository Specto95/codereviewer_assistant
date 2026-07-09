import { useMemo, useState } from 'react';
import { SquareCode, GitBranch, Link2, ChevronDown, Sparkles } from 'lucide-react';
import CodePanel from './components/CodePanel';
import CommentCard from './components/CommentCard';
import SeverityDot from './components/SeverityDot';
import { analyzeCode, DEFAULT_SNIPPET, type ReviewResult, type Suggestion } from './data/reviewEngine';

const LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'Go', 'Ruby'];

function App() {
  const [code, setCode] = useState(DEFAULT_SNIPPET);
  const [language, setLanguage] = useState('JavaScript');
  const [fileName] = useState('src/user.js');
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReviewResult | null>(() =>
    analyzeCode(DEFAULT_SNIPPET, 'JavaScript', 'src/user.js')
  );
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [hoveredLine, setHoveredLine] = useState<number | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const suggestions: Suggestion[] = useMemo(() => {
    if (!result) return [];
    return result.suggestions.filter((s) => !dismissed.has(s.id));
  }, [result, dismissed]);

  const counts = useMemo(() => {
    const c = { issue: 0, warning: 0, note: 0 };
    suggestions.forEach((s) => (c[s.severity] += 1));
    return c;
  }, [suggestions]);

  const activeLine = useMemo(() => {
    if (hoveredLine != null) return hoveredLine;
    return null;
  }, [hoveredLine]);

  function runReview() {
    setLoading(true);
    setDismissed(new Set());
    setActiveId(null);
    setEditing(false);
    window.setTimeout(() => {
      setResult(analyzeCode(code, language, fileName));
      setLoading(false);
    }, 650);
  }

  function handleDismiss(id: string) {
    setDismissed((prev) => new Set(prev).add(id));
  }

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      {/* Header */}
      <header className="border-b border-ink-100 bg-white">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-ink-950 flex items-center justify-center">
              <SquareCode size={17} className="text-paper" strokeWidth={2.25} />
            </div>
            <span className="font-display text-[19px] font-semibold text-ink-950 tracking-tight">
              Reviewer
            </span>
          </div>
          <div className="flex items-center gap-5">
            <div className="hidden sm:flex items-center gap-1.5 text-[13px] text-ink-400 font-sans">
              <GitBranch size={14} />
              <span>main · {fileName}</span>
            </div>
            <button className="flex items-center gap-1.5 text-[13px] font-medium font-sans text-ink-800 bg-ink-50 hover:bg-ink-100 border border-ink-100 px-3.5 py-2 rounded-md transition-colors">
              <Link2 size={13.5} />
              Connect repo
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-[1200px] mx-auto px-6 py-9 w-full flex-1">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-6">
          <div>
            <h1 className="font-display text-[30px] font-semibold text-ink-950 tracking-tight">
              Code review
            </h1>
            <p className="mt-1.5 text-[14.5px] text-ink-500 font-sans">
              Paste a snippet or link a pull request. Get inline suggestions in seconds.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="appearance-none text-[13.5px] font-sans font-medium text-ink-800 bg-white border border-ink-200 rounded-md pl-3.5 pr-9 py-2.5 cursor-pointer hover:border-ink-300 focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent transition-colors"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
            </div>
            <button
              onClick={runReview}
              disabled={loading}
              className="flex items-center gap-2 text-[13.5px] font-semibold font-sans text-white bg-ink-950 hover:bg-ink-800 disabled:opacity-60 px-4 py-2.5 rounded-md transition-colors shadow-panel"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Reviewing…
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  Review code
                </>
              )}
            </button>
          </div>
        </div>

        {/* Summary chips */}
        <div className="flex items-center gap-2.5 mb-4 flex-wrap">
          <span className="flex items-center gap-1.5 text-[12.5px] font-sans font-medium text-danger bg-danger/[0.08] border border-danger/15 px-2.5 py-1 rounded-full">
            <SeverityDot severity="issue" />
            {counts.issue} {counts.issue === 1 ? 'issue' : 'issues'}
          </span>
          <span className="flex items-center gap-1.5 text-[12.5px] font-sans font-medium text-warn bg-warn/[0.10] border border-warn/20 px-2.5 py-1 rounded-full">
            <SeverityDot severity="warning" />
            {counts.warning} {counts.warning === 1 ? 'warning' : 'warnings'}
          </span>
          <span className="flex items-center gap-1.5 text-[12.5px] font-sans font-medium text-note bg-note/[0.08] border border-note/20 px-2.5 py-1 rounded-full">
            <SeverityDot severity="note" />
            {counts.note} {counts.note === 1 ? 'note' : 'notes'}
          </span>
        </div>

        {/* Panel */}
        <div className="border border-ink-100 rounded-lg overflow-hidden shadow-panel bg-white">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px]">
            <div className="border-b lg:border-b-0 lg:border-r border-ink-100 h-[520px] flex flex-col relative">
              {editing ? (
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-ink-100 bg-white">
                    <span className="text-[13px] font-mono text-ink-500">{fileName}</span>
                    <button
                      onClick={() => setEditing(false)}
                      className="text-[12px] font-sans font-medium text-accent hover:text-accent-dark"
                    >
                      Done editing
                    </button>
                  </div>
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    spellCheck={false}
                    className="flex-1 resize-none bg-[#0f1117] text-[#d8dce6] text-[13px] leading-[1.7] font-mono px-4 py-3 focus:outline-none scrollbar-thin"
                  />
                </div>
              ) : (
                <>
                  <CodePanel
                    code={code}
                    fileName={fileName}
                    suggestions={suggestions}
                    activeId={activeId}
                    hoveredLine={activeLine}
                    onLineHover={setHoveredLine}
                  />
                  <button
                    onClick={() => setEditing(true)}
                    className="absolute top-2.5 right-4 text-[12px] font-sans font-medium text-ink-300 hover:text-white bg-white/0 hover:bg-white/10 px-2.5 py-1 rounded-md transition-colors"
                  >
                    Edit snippet
                  </button>
                </>
              )}
            </div>

            <div className="h-[520px] overflow-auto scrollbar-thin bg-white">
              <div className="px-4 py-2.5 border-b border-ink-100 sticky top-0 bg-white z-10">
                <span className="text-[13px] font-sans font-semibold text-ink-800">Comments</span>
              </div>
              {loading ? (
                <div className="flex flex-col items-center justify-center h-[80%] gap-2.5 text-ink-300">
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulseDot" />
                  <span className="text-[13px] font-sans">Analyzing snippet…</span>
                </div>
              ) : suggestions.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-[80%] gap-1.5 text-center px-6">
                  <span className="text-[13px] font-sans font-medium text-ink-600">All clear</span>
                  <span className="text-[12.5px] font-sans text-ink-400">
                    No open comments on this snippet.
                  </span>
                </div>
              ) : (
                suggestions.map((s) => (
                  <CommentCard
                    key={s.id}
                    suggestion={s}
                    isActive={activeLine === s.line || activeId === s.id}
                    onHover={setHoveredLine}
                    onDismiss={handleDismiss}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        <p className="text-center text-[12.5px] font-sans text-ink-300 mt-8">
          Prototype · AI suggestions are advisory. Review before merging.
        </p>
      </main>
    </div>
  );
}

export default App;
