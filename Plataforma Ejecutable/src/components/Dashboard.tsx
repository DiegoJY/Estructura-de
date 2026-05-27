import { useMemo } from 'react';
import {
  ArrowRight,
  Github,
  RefreshCw,
  Sparkles,
  Cpu,
  BookOpen,
  Boxes,
  Play,
} from 'lucide-react';
import type { Exercise, RepoGroup, Topic } from '../types';
import { TOPICS, topicMeta } from '../data/topics';
import { COLOR_CLASSES, cx } from '../lib/ui';
import { TopicIcon } from '../lib/icons';

interface Props {
  repos: RepoGroup[];
  exercises: Exercise[];
  onOpenExercise: (ex: Exercise) => void;
  onPickTopic: (t: Topic) => void;
  onRefresh: () => void;
  refreshing: boolean;
  refreshError: string | null;
  lastSync: string | null;
}

export default function Dashboard({
  repos,
  exercises,
  onOpenExercise,
  onPickTopic,
  onRefresh,
  refreshing,
  refreshError,
  lastSync,
}: Props) {
  const topicCounts = useMemo(() => {
    const map = new Map<Topic, number>();
    exercises.forEach((e) => map.set(e.topic, (map.get(e.topic) ?? 0) + 1));
    return map;
  }, [exercises]);

  const topicsSorted = useMemo(
    () => ([...topicCounts.entries()] as [Topic, number][]).sort((a, b) => b[1] - a[1]),
    [topicCounts],
  );

  const featured = useMemo(
    () => exercises.find((e) => e.topic === 'ordenamiento') ?? exercises[0],
    [exercises],
  );

  const stats = [
    { icon: BookOpen, label: 'Ejercicios', value: exercises.length },
    { icon: Boxes, label: 'Repositorios', value: repos.length },
    { icon: Sparkles, label: 'Temas', value: topicCounts.size },
    { icon: Cpu, label: 'Ejecución', value: 'Navegador' },
  ];

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8">
        {/* Hero */}
        <div className="animate-fade-in">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-2xs font-medium text-accent">
                <Sparkles className="h-3 w-3" />
                Portafolio interactivo
              </span>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
                Estructura de Datos, en vivo.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-dim">
                Explora, lee y <span className="font-medium text-fg">ejecuta</span> los ejercicios
                del curso directamente en tu navegador. El código Python corre con Pyodide
                (WebAssembly) y algunas estructuras incluyen una visualización animada paso a paso.
              </p>
            </div>
            <button
              onClick={onRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-md border border-line bg-panel px-3 py-2 text-xs font-medium text-dim transition-colors hover:bg-hover hover:text-fg disabled:opacity-60"
              title="Volver a leer los repositorios desde la API de GitHub"
            >
              <RefreshCw className={cx('h-3.5 w-3.5', refreshing && 'animate-spin')} />
              {refreshing ? 'Sincronizando…' : 'Refrescar desde GitHub'}
            </button>
          </div>

          {refreshError && (
            <p className="mt-3 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">
              {refreshError}
            </p>
          )}
          {lastSync && !refreshError && (
            <p className="mt-2 text-2xs text-muted">Última sincronización con GitHub: {lastSync}</p>
          )}
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-lg border border-line bg-elev p-3.5 transition-colors hover:border-accent/40"
            >
              <s.icon className="h-4 w-4 text-accent" />
              <p className="mt-2 text-xl font-bold text-fg">{s.value}</p>
              <p className="text-2xs uppercase tracking-wide text-muted">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Repo cards */}
        <h2 className="mt-9 text-sm font-semibold uppercase tracking-wide text-muted">
          Repositorios
        </h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          {repos.map((repo) => (
            <div
              key={repo.repo}
              className="group flex flex-col rounded-xl border border-line bg-elev p-5 transition-all hover:border-accent/50 hover:shadow-lg hover:shadow-black/20"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent/15 text-accent ring-1 ring-accent/30">
                  <Github className="h-5 w-5" />
                </div>
                <span className="rounded-full border border-line bg-panel px-2 py-0.5 text-2xs text-dim">
                  {repo.count} ejercicios
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-fg">{repo.label}</h3>
              <p className="text-xs text-muted">
                <code className="font-mono">{repo.owner}</code> · {repo.groups.length} prácticas
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {repo.groups.slice(0, 6).map((g) => (
                  <span
                    key={g.category}
                    className="rounded border border-line bg-panel px-1.5 py-0.5 text-2xs text-dim"
                  >
                    {g.label}
                  </span>
                ))}
              </div>
              <div className="mt-auto flex items-center gap-2 pt-5">
                <button
                  onClick={() => onOpenExercise(repo.groups[0].exercises[0])}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-accent px-3 py-2 text-xs font-semibold text-accent-fg transition-opacity hover:opacity-90"
                >
                  Explorar ejercicios
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="grid h-8 w-8 place-items-center rounded-md border border-line text-dim transition-colors hover:bg-hover hover:text-fg"
                  aria-label="Abrir en GitHub"
                >
                  <Github className="h-4 w-4" />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Featured */}
        {featured && (
          <button
            onClick={() => onOpenExercise(featured)}
            className="mt-4 flex w-full items-center gap-4 rounded-xl border border-purple/40 bg-purple/10 p-4 text-left transition-colors hover:bg-purple/15"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-purple/20 text-purple">
              <Play className="h-5 w-5" />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-semibold text-fg">
                Prueba rápida: {featured.name}
              </span>
              <span className="block text-xs text-dim">
                Ábrelo, presiona “Ejecutar” y mira la visualización del algoritmo.
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-purple" />
          </button>
        )}

        {/* Topics */}
        <h2 className="mt-9 text-sm font-semibold uppercase tracking-wide text-muted">
          Explora por tema
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {topicsSorted.map(([topic, count]) => {
            const meta = topicMeta(topic);
            const c = COLOR_CLASSES[meta.color];
            return (
              <button
                key={topic}
                onClick={() => onPickTopic(topic)}
                className={cx(
                  'flex flex-col rounded-lg border bg-elev p-3.5 text-left transition-all hover:-translate-y-0.5',
                  c.border,
                )}
              >
                <span className={cx('grid h-8 w-8 place-items-center rounded-md', c.bg, c.text)}>
                  <TopicIcon name={meta.icon} className="h-4 w-4" />
                </span>
                <span className="mt-2.5 text-sm font-semibold text-fg">{meta.label}</span>
                <span className="text-2xs text-muted">
                  {count} {count === 1 ? 'ejercicio' : 'ejercicios'}
                  {meta.hasVisualizer && (
                    <span className={cx('ml-1 font-medium', c.text)}>· visualizable</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-10 border-t border-line pt-5 text-center text-2xs text-muted">
          Construido con React + Vite + Tailwind · Monaco Editor · Pyodide · D3/SVG · Framer Motion
        </p>
      </div>
    </div>
  );
}
