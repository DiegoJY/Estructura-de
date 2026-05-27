import { Terminal, CheckCircle2, XCircle, Loader2, ChevronRight } from 'lucide-react';
import type { RunResult, RunStatus } from '../types';

interface Props {
  status: RunStatus;
  progress: string;
  result: RunResult | null;
  interactive: boolean;
  stdin: string;
  onStdin: (v: string) => void;
}

export default function Console({ status, progress, result, interactive, stdin, onStdin }: Props) {
  const busy = status === 'loading' || status === 'running';

  return (
    <div className="flex h-full flex-col bg-bg">
      {/* Header */}
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-line bg-elev px-3">
        <Terminal className="h-3.5 w-3.5 text-muted" />
        <span className="text-2xs font-semibold uppercase tracking-wide text-dim">Consola</span>
        <div className="flex-1" />
        {status === 'done' && result && (
          <span className="flex items-center gap-1 text-2xs text-ok">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {result.durationMs} ms
          </span>
        )}
        {status === 'error' && (
          <span className="flex items-center gap-1 text-2xs text-danger">
            <XCircle className="h-3.5 w-3.5" />
            Error
          </span>
        )}
        {busy && (
          <span className="flex items-center gap-1 text-2xs text-accent">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {status === 'loading' ? 'Preparando…' : 'Ejecutando…'}
          </span>
        )}
      </div>

      {/* Entrada estándar para ejercicios interactivos */}
      {interactive && (
        <div className="shrink-0 border-b border-line bg-elev/60 px-3 py-2">
          <label className="mb-1 block text-2xs font-medium text-muted">
            Entrada (stdin) — una línea por cada input():
          </label>
          <textarea
            value={stdin}
            onChange={(e) => onStdin(e.target.value)}
            rows={2}
            placeholder="Escribe aquí los datos que pediría input()…"
            className="w-full resize-none rounded border border-line bg-panel px-2 py-1 font-mono text-xs text-fg placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>
      )}

      {/* Cuerpo */}
      <div className="flex-1 overflow-auto p-3 font-mono text-[12.5px] leading-relaxed">
        {busy && (
          <div className="flex items-center gap-2 text-accent">
            <span className="spinner h-3.5 w-3.5" />
            <span>{progress || 'Trabajando…'}</span>
          </div>
        )}

        {!busy && !result && (
          <div className="flex h-full select-none flex-col items-center justify-center gap-2 text-center text-muted">
            <Terminal className="h-7 w-7 opacity-40" />
            <p className="text-xs">
              Presiona <kbd className="rounded border border-line bg-panel px-1">Ejecutar</kbd> para
              ver la salida aquí.
            </p>
            <p className="text-2xs opacity-70">Atajo: Ctrl/Cmd + Enter</p>
          </div>
        )}

        {!busy && result && (
          <div className="space-y-2">
            {result.stdout && (
              <pre className="whitespace-pre-wrap break-words text-fg">
                <span className="select-none text-ok">
                  <ChevronRight className="mr-1 inline h-3 w-3" />
                </span>
                {result.stdout}
              </pre>
            )}
            {result.stderr && (
              <pre className="whitespace-pre-wrap break-words text-danger">{result.stderr}</pre>
            )}
            {result.ok && !result.stdout && (
              <p className="text-muted">
                ✓ Ejecución completada sin salida en consola.
                <br />
                <span className="text-2xs opacity-80">
                  (Este ejercicio probablemente define clases/funciones sin imprimir nada. Puedes
                  añadir <code className="text-fg">print(...)</code> para ver resultados.)
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
