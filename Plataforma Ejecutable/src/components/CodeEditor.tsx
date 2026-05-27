import { useRef } from 'react';
import Editor, { type OnMount, type BeforeMount } from '@monaco-editor/react';

interface Props {
  value: string;
  onChange: (v: string) => void;
  isDark: boolean;
  onRun?: () => void;
  readOnly?: boolean;
}

export default function CodeEditor({ value, onChange, isDark, onRun, readOnly }: Props) {
  const runRef = useRef<(() => void) | undefined>(onRun);
  runRef.current = onRun;

  const beforeMount: BeforeMount = (monaco) => {
    // Tema oscuro a juego con el fondo de la plataforma (GitHub Dark)
    monaco.editor.defineTheme('pe-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '8b949e', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'ff7b72' },
        { token: 'string', foreground: 'a5d6ff' },
        { token: 'number', foreground: '79c0ff' },
        { token: 'function', foreground: 'd2a8ff' },
      ],
      colors: {
        'editor.background': '#0d1117',
        'editor.foreground': '#e6edf3',
        'editorLineNumber.foreground': '#484f58',
        'editorLineNumber.activeForeground': '#8b949e',
        'editor.selectionBackground': '#264f78',
        'editor.lineHighlightBackground': '#161b22',
        'editorCursor.foreground': '#2f81f7',
        'editorIndentGuide.background1': '#21262d',
      },
    });
    monaco.editor.defineTheme('pe-light', {
      base: 'vs',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#ffffff',
        'editor.lineHighlightBackground': '#f6f8fa',
      },
    });
  };

  const onMount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      runRef.current?.();
    });
  };

  return (
    <Editor
      language="python"
      theme={isDark ? 'pe-dark' : 'pe-light'}
      value={value}
      beforeMount={beforeMount}
      onMount={onMount}
      onChange={(v) => onChange(v ?? '')}
      loading={
        <div className="flex h-full items-center justify-center gap-2 text-xs text-muted">
          <span className="spinner h-4 w-4" /> Cargando editor…
        </div>
      }
      options={{
        readOnly,
        fontSize: 13.5,
        fontFamily: "'JetBrains Mono', ui-monospace, monospace",
        fontLigatures: true,
        minimap: { enabled: false },
        lineNumbers: 'on',
        scrollBeyondLastLine: false,
        automaticLayout: true,
        padding: { top: 12, bottom: 12 },
        tabSize: 4,
        renderWhitespace: 'selection',
        smoothScrolling: true,
        cursorBlinking: 'smooth',
        roundedSelection: true,
        scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
        overviewRulerLanes: 0,
        guides: { indentation: true },
      }}
    />
  );
}
