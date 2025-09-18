import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Save, Play, CheckCircle } from 'lucide-react';
import { useAutoSave } from '@/hooks/useAutoSave';
import { CodeEditor } from '@/components/CodeEditor';
interface CodeEditorPanelProps {
  projectId: string;
  code: string;
  language: string;
  fileName: string;
  onCodeChange: (code: string) => void;
  onSave?: () => void;
  onRun?: () => void;
}
const CodeEditorPanel: React.FC<CodeEditorPanelProps> = ({
  projectId,
  code,
  language,
  fileName,
  onCodeChange,
  onSave,
  onRun
}) => {
  const [lastSavedCode, setLastSavedCode] = useState(code);
  const [showSavedIndicator, setShowSavedIndicator] = useState(false);
  const {
    hasUnsavedChanges
  } = useAutoSave({
    projectId,
    code,
    enabled: true,
    delay: 2000
  });

  // Show autosave indicator when code is saved
  useEffect(() => {
    if (!hasUnsavedChanges && code !== lastSavedCode && code.trim()) {
      setShowSavedIndicator(true);
      setLastSavedCode(code);

      // Hide indicator after 2 seconds
      const timer = setTimeout(() => {
        setShowSavedIndicator(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [hasUnsavedChanges, code, lastSavedCode]);
  const handleSave = useCallback(() => {
    onSave?.();
    setLastSavedCode(code);
    setShowSavedIndicator(true);
    setTimeout(() => setShowSavedIndicator(false), 2000);
  }, [onSave, code]);
  const handleRun = useCallback(() => {
    onRun?.();
  }, [onRun]);
  const languageDisplayName = useMemo(() => {
    const languageMap: Record<string, string> = {
      javascript: 'JavaScript',
      typescript: 'TypeScript',
      python: 'Python',
      java: 'Java',
      cpp: 'C++',
      c: 'C',
      go: 'Go',
      rust: 'Rust'
    };
    return languageMap[language] || language;
  }, [language]);
  return <div className="h-full flex flex-col">
      <Card className="flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{languageDisplayName}</Badge>
              <span className="text-sm font-medium">{fileName}</span>
            </div>
            {showSavedIndicator && <div className="flex items-center gap-1 text-green-600 animate-fade-in">
                <CheckCircle className="h-4 w-4" />
                <span className="text-xs">✅ Saved</span>
              </div>}
          </div>
          
          
        </div>

        {/* Editor */}
        <div className="flex-1 p-4">
          <CodeEditor value={code} onChange={onCodeChange} language={language} placeholder={`Write your ${languageDisplayName} code here...`} />
        </div>
      </Card>
    </div>;
};
export default CodeEditorPanel;