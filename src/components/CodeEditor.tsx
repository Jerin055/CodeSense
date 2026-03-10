//CodeEditor.tsx
import { Editor } from '@monaco-editor/react';
import { Card } from './ui/card';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function CodeEditor({ value, onChange }: CodeEditorProps) {
  return (
    <Card className="h-full border-border/50 bg-card/50 backdrop-blur overflow-hidden">
      <Editor
        height="100%"
        defaultLanguage="c"
        value={value}
        onChange={(value) => onChange(value || '')}
        theme="vs-dark"
        options={{
          fontSize: 14,
          fontFamily: 'JetBrains Mono, Fira Code, Consolas, monospace',
          minimap: { enabled: false },
          lineNumbers: 'on',
          roundedSelection: true,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          padding: { top: 16, bottom: 16 },
        }}
      />
    </Card>
  );
}
