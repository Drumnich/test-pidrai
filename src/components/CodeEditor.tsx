import React from 'react';
import Editor from '@monaco-editor/react';

export interface CodeEditorProps {
  value: string;
  language?: 'javascript' | 'typescript' | 'python' | 'java' | 'c' | 'cpp' | 'go' | 'rust' | string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({ value, onChange, language = 'javascript', placeholder }) => {
  return (
    <div className="h-full w-full">
      <Editor
        height="100%"
        defaultLanguage={language}
        language={language}
        value={value}
        onChange={(val) => onChange(val || '')}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          roundedSelection: false,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
          folding: true,
          bracketPairColorization: { enabled: true },
          renderWhitespace: 'selection',
          contextmenu: true,
          quickSuggestions: true,
          acceptSuggestionOnCommitCharacter: true,
          acceptSuggestionOnEnter: 'on',
          accessibilitySupport: 'auto',
        }}
        loading={<div className="flex items-center justify-center h-full text-muted-foreground">Loading editor...</div>}
      />
    </div>
  );
};

export default CodeEditor;
