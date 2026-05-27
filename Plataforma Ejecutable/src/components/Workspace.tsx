import { useState } from 'react';
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  Github,
  ChevronRight,
  Eye,
  Loader2,
} from 'lucide-react';
import type { Exercise, RunResult, RunStatus } from '../types';
import { topicMeta } from '../data/topics';
import { repoLabel, prettyCategory } from '../data/exercises';
import { COLOR_CLASSES, cx } from '../lib/ui';
import { TopicIcon } from '../lib/icons';
import CodeEditor from './CodeEditor';
import Console from './Console';
import Visualizer from './visualizers/Visualizer';

interface Props {
  exercise: Exercise;
  code: string;
  onChangeCode: (v: string) => void;
  onResetCode: () => void;
  isDark: boolean;
  status: RunStatus;
  progress: string;
  result: RunResult | null;
  onRun: () => void;
  stdin: string;
  onStdin: (v: string) => void;
}

export default function Workspace({
  exercise,
  code,
  onChangeCode,
  onResetCode,
  isDark,
  status,
  progress,
  result,
  onRun,
  stdin,
  onStdin,
}: Props) {
  const [copied, setCopied] = useState(false);
  const meta = topicMeta(exercise.topic);
  const color = COLOR_CLASSES[meta.color];
  const busy = status === 'loading' || status === 'running';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Breadcrumb + descripción */}
      <div className="flex shrink-0 flex-wrap items-center gap-x-1.5 gap-y-1 border-b border-line bg-elev px-3 py-1.5 text-2xs text-muted">
        <span>{repoLabel(exercise.repo)}</span>
        <ChevronRight className="h-3 w-3" />
        <span>{prettyCategory(exercise.category)}</span>
        <ChevronRight className="h-3 w-3" />
        <span className="font-medium text-dim">{exercise.name}</span>
        <span className={cx('ml-1 inline-flex items-center gap-1 rounded px-1.5 py-0.5', color.bg, color.text)}>
          <TopicIcon name={meta.icon} className="h-3 w-3" />
          {meta.label}
        </span>
        {exercise.description && (
          <span className="ml-auto hidden max-w-[40ch] truncate text-muted lg:inline" title={exercise.description}>
            {exercise.description}
          </span>
        )}
      </div>

      {/* Split screen */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Editor */}
        <section className="flex min-h-[280px] flex-1 flex-col border-b border-line lg:min-h-0 lg:w-[47%] lg:flex-none lg:border-b-0 lg:border-r">
          <div className="flex h-9 shrink-0 items-center gap-2 border-b border-line bg-elev px-3">
            <span className="font-mono text-2xs text-dim">{exercise.filename}</span>
            <span className="text-2xs text-muted">· {exercise.lines} líneas · Python</span>
            <div className="flex-1" />
            <button
              onClick={copy}
              className="grid h-6 w-6 place-items-center rounded text-muted transition-colors hover:bg-hover hover:text-fg"
              title="Copiar código"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-ok" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={onResetCode}
              className="grid h-6 w-6 place-items-center rounded text-muted transition-colors hover:bg-hover hover:text-fg"
              title="Restaurar código original"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <a
              href={exercise.github_url}
              target="_blank"
              rel="noreferrer"
              className="grid h-6 w-6 place-items-center rounded text-muted transition-colors hover:bg-hover hover:text-fg"
              title="Ver en GitHub"
            >
              <Github className="h-3.5 w-3.5" />
            </a>
            <button
              onClick={onRun}
              disabled={busy}
              className="ml-1 flex items-center gap-1.5 rounded-md bg-ok px-3 py-1 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              title="Ejecutar (Ctrl/Cmd + Enter)"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
              {busy ? 'Ejecutando' : 'Ejecutar'}
            </button>
          </div>
          <div className="min-h-0 flex-1">
            <CodeEditor value={code} onChange={onChangeCode} isDark={isDark} onRun={onRun} />
          </div>
        </section>

        {/* Columna derecha: visualizador + consola */}
        <div className="flex min-h-0 flex-1 flex-col">
          <section className="flex min-h-[220px] flex-[5] flex-col border-b border-line">
            <div className="flex h-9 shrink-0 items-center gap-2 border-b border-line bg-elev px-3">
              <Eye className="h-3.5 w-3.5 text-muted" />
              <span className="text-2xs font-semibold uppercase tracking-wide text-dim">
                Visualizador
              </span>
              <span className={cx('rounded px-1.5 py-0.5 text-2xs', color.bg, color.text)}>
                {meta.label}
              </span>
              <div className="flex-1" />
              {meta.hasVisualizer && <span className="text-2xs text-muted">interactivo</span>}
            </div>
            <div className="min-h-0 flex-1 overflow-auto">
              <Visualizer topic={exercise.topic} />
            </div>
          </section>

          <section className="flex min-h-[160px] flex-[4] flex-col">
            <Console
              status={status}
              progress={progress}
              result={result}
              interactive={exercise.interactive}
              stdin={stdin}
              onStdin={onStdin}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
