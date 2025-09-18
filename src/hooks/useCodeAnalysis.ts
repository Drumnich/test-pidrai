import { useState } from 'react';
import { analyzeCode, type AnalysisReport } from '@/utils/codeAnalysis';

export function useCodeAnalysis() {
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(code: string, language?: string) {
    setRunning(true);
    setError(null);
    try {
      const result = await analyzeCode(code, language);
      setReport(result);
    } catch (e: any) {
      setError(e?.message || 'Failed to analyze code. Please try again.');
    } finally {
      setRunning(false);
    }
  }

  return { report, running, run, error };
}
