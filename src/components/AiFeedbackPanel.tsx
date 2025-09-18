import React from 'react';
import { Button } from '@/components/ui/button';
import { useCodeAnalysis } from '@/hooks/useCodeAnalysis';
import { Loader2, Sparkles } from 'lucide-react';
import type { AnalysisReport } from '@/utils/codeAnalysis';

export const AiFeedbackPanel: React.FC<{ code: string }> = ({ code }) => {
  const { report, running, run, error } = useCodeAnalysis();

  const hasResults = Boolean(
    report && (
      report.errors?.length || report.warnings?.length || report.suggestions?.length || report.refactoredCode?.trim()
    )
  );

  return (
    <aside className="h-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">AI Feedback</h2>
        <Button
          onClick={() => run(code)}
          disabled={running || !code.trim()}
          className="inline-flex items-center gap-2"
        >
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {running ? 'Analyzing…' : 'Analyze Code'}
        </Button>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-destructive/15 text-destructive-foreground border border-destructive/30">
          {error}
        </div>
      )}

      {!hasResults && !running && (
        <div className="p-4 rounded-md bg-secondary/40 border border-border text-sm text-muted-foreground">
          Results will appear here. Click "Analyze Code" to begin.
        </div>
      )}

      {report && (
        <div className="flex-1 overflow-auto space-y-4">
          <section className="p-4 rounded-xl border bg-card/60 border-border">
            <h3 className="font-semibold mb-2">Errors</h3>
            {report.errors?.length ? (
              <ul className="space-y-2 text-sm">
                {report.errors.map((e, i) => (
                  <li key={i} className="p-3 rounded-lg bg-destructive/10 border border-destructive/30">
                    <span className="font-medium">{typeof e.line === 'number' ? `Line ${e.line}: ` : ''}</span>
                    {e.message}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">No errors found.</p>
            )}
          </section>

          <section className="p-4 rounded-xl border bg-card/60 border-border">
            <h3 className="font-semibold mb-2">Warnings</h3>
            {report.warnings?.length ? (
              <ul className="space-y-2 text-sm">
                {report.warnings.map((w, i) => (
                  <li key={i} className="p-3 rounded-lg bg-accent/10 border border-accent/30">
                    <span className="font-medium">{typeof w.line === 'number' ? `Line ${w.line}: ` : ''}</span>
                    {w.message}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">No warnings.</p>
            )}
          </section>

          <section className="p-4 rounded-xl border bg-card/60 border-border">
            <h3 className="font-semibold mb-2">Suggestions</h3>
            {report.suggestions?.length ? (
              <div className="space-y-3">
                {report.suggestions.map((s, i) => (
                  <article key={i} className="p-3 rounded-lg bg-muted/30 border border-border">
                    <p className="text-sm">{s.message}</p>
                    {s.patch && (
                      <pre className="mt-2 p-2 rounded bg-muted text-xs overflow-auto whitespace-pre-wrap font-mono">
                        {s.patch}
                      </pre>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No suggestions at this time.</p>
            )}
          </section>

          <section className="p-4 rounded-xl border bg-card/60 border-border">
            <h3 className="font-semibold mb-2">Refactored Code</h3>
            {report.refactoredCode?.trim() ? (
              <pre className="p-3 rounded-lg bg-muted/30 border border-border text-xs overflow-auto whitespace-pre font-mono">
                {report.refactoredCode}
              </pre>
            ) : (
              <p className="text-muted-foreground text-sm">No refactored code provided.</p>
            )}
          </section>
        </div>
      )}
    </aside>
  );
};

export default AiFeedbackPanel;
