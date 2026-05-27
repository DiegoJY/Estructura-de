import { useMemo, useState } from 'react';
import { ChevronRight, FileCode2, Lock, Search, X, FolderGit2 } from 'lucide-react';
import type { Exercise, RepoGroup, Topic } from '../types';
import { TOPICS, topicMeta } from '../data/topics';
import { COLOR_CLASSES, cx } from '../lib/ui';

interface Props {
  groups: RepoGroup[];
  totalCount: number;
  filteredCount: number;
  selectedId: string | null;
  onSelect: (ex: Exercise) => void;
  query: string;
  onQuery: (q: string) => void;
  topicFilter: Topic | 'all';
  onTopicFilter: (t: Topic | 'all') => void;
}

export default function Sidebar({
  groups,
  totalCount,
  filteredCount,
  selectedId,
  onSelect,
  query,
  onQuery,
  topicFilter,
  onTopicFilter,
}: Props) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const searching = query.trim().length > 0 || topicFilter !== 'all';

  const usedTopics = useMemo(() => {
    const set = new Set<Topic>();
    groups.forEach((r) => r.groups.forEach((g) => g.exercises.forEach((e) => set.add(e.topic))));
    return set;
  }, [groups]);

  const toggle = (key: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const isOpen = (key: string) => searching || !collapsed.has(key);

  return (
    <aside className="flex h-full w-full flex-col bg-elev">
      {/* Buscador */}
      <div className="space-y-2 border-b border-line p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Buscar ejercicio…"
            className="w-full rounded-md border border-line bg-panel py-1.5 pl-8 pr-7 text-sm text-fg placeholder:text-muted focus:border-accent focus:outline-none"
            aria-label="Buscar ejercicios"
          />
          {query && (
            <button
              onClick={() => onQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-fg"
              aria-label="Limpiar búsqueda"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <select
          value={topicFilter}
          onChange={(e) => onTopicFilter(e.target.value as Topic | 'all')}
          className="w-full rounded-md border border-line bg-panel px-2 py-1.5 text-xs text-dim focus:border-accent focus:outline-none"
          aria-label="Filtrar por tema"
        >
          <option value="all">Todos los temas</option>
          {(Object.keys(TOPICS) as Topic[])
            .filter((t) => usedTopics.has(t) || topicFilter === t)
            .map((t) => (
              <option key={t} value={t}>
                {TOPICS[t].label}
              </option>
            ))}
        </select>

        <p className="text-2xs text-muted">
          Mostrando <span className="font-semibold text-dim">{filteredCount}</span> de {totalCount}{' '}
          ejercicios
        </p>
      </div>

      {/* Árbol */}
      <nav className="flex-1 overflow-y-auto px-2 py-2" aria-label="Lista de ejercicios">
        {groups.length === 0 && (
          <p className="px-2 py-8 text-center text-xs text-muted">
            Sin resultados para tu búsqueda.
          </p>
        )}

        {groups.map((repo) => {
          const repoKey = `r:${repo.repo}`;
          return (
            <div key={repo.repo} className="mb-1">
              <button
                onClick={() => toggle(repoKey)}
                className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-hover"
              >
                <ChevronRight
                  className={cx(
                    'h-3.5 w-3.5 shrink-0 text-muted transition-transform',
                    isOpen(repoKey) && 'rotate-90',
                  )}
                />
                <FolderGit2 className="h-3.5 w-3.5 shrink-0 text-accent" />
                <span className="flex-1 truncate text-xs font-semibold uppercase tracking-wide text-dim">
                  {repo.label}
                </span>
                <span className="rounded-full bg-panel px-1.5 text-2xs text-muted">{repo.count}</span>
              </button>

              {isOpen(repoKey) && (
                <div className="ml-2 border-l border-line pl-1.5">
                  {repo.groups.map((g) => {
                    const catKey = `c:${repo.repo}/${g.category}`;
                    return (
                      <div key={g.category} className="mb-0.5">
                        <button
                          onClick={() => toggle(catKey)}
                          className="flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left transition-colors hover:bg-hover"
                        >
                          <ChevronRight
                            className={cx(
                              'h-3 w-3 shrink-0 text-muted transition-transform',
                              isOpen(catKey) && 'rotate-90',
                            )}
                          />
                          <span className="flex-1 truncate text-xs font-medium text-fg">
                            {g.label}
                          </span>
                          <span className="text-2xs text-muted">{g.exercises.length}</span>
                        </button>

                        {isOpen(catKey) && (
                          <ul className="ml-1.5 border-l border-line pl-1">
                            {g.exercises.map((ex) => (
                              <li key={ex.id}>
                                <ExerciseRow
                                  ex={ex}
                                  selected={ex.id === selectedId}
                                  onSelect={() => onSelect(ex)}
                                />
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

function ExerciseRow({
  ex,
  selected,
  onSelect,
}: {
  ex: Exercise;
  selected: boolean;
  onSelect: () => void;
}) {
  const meta = topicMeta(ex.topic);
  const color = COLOR_CLASSES[meta.color];
  const locked = ex.topic === 'webapp';
  return (
    <button
      onClick={onSelect}
      className={cx(
        'group flex w-full items-center gap-2 rounded-md py-1 pl-2 pr-1.5 text-left text-sm transition-colors',
        selected ? 'bg-accent/15 text-fg' : 'text-dim hover:bg-hover hover:text-fg',
      )}
      aria-current={selected ? 'true' : undefined}
      title={ex.description || ex.name}
    >
      <span className={cx('h-1.5 w-1.5 shrink-0 rounded-full', color.dot)} aria-hidden />
      <FileCode2
        className={cx('h-3.5 w-3.5 shrink-0', selected ? 'text-accent' : 'text-muted')}
      />
      <span className="flex-1 truncate">{ex.name}</span>
      {locked && <Lock className="h-3 w-3 shrink-0 text-muted" />}
    </button>
  );
}
