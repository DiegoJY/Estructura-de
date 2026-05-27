import { useEffect, useMemo, useState } from 'react';
import { PanelLeft, Terminal, AlertTriangle, RefreshCw } from 'lucide-react';
import TopBar from './components/TopBar';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Workspace from './components/Workspace';
import { useTheme } from './hooks/useTheme';
import { usePyodide } from './hooks/usePyodide';
import { buildRepoGroups } from './data/exercises';
import { fetchAllExercises } from './lib/github';
import type { Exercise, Topic } from './types';
import { cx } from './lib/ui';

type View = 'dashboard' | 'workspace';
type LoadState = 'loading' | 'ready' | 'error';

export default function App() {
  const { isDark, toggle } = useTheme();
  const { status, progress, result, run, preload, reset } = usePyodide();

  const [list, setList] = useState<Exercise[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);

  const [view, setView] = useState<View>('dashboard');
  const [selected, setSelected] = useState<Exercise | null>(null);
  const [code, setCode] = useState('');
  const [stdin, setStdin] = useState('');
  const [query, setQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<Topic | 'all'>('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [refreshing, setRefreshing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  // Carga inicial de los ejercicios desde la API de GitHub
  const loadExercises = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoadState('loading');
    setLoadError(null);
    try {
      const fresh = await fetchAllExercises();
      if (fresh.length === 0) throw new Error('No se encontraron ejercicios en los repositorios.');
      setList(fresh);
      setLoadState('ready');
      setLastSync(new Date().toLocaleString('es-MX'));
      if (selected) {
        const match = fresh.find((e) => e.id === selected.id);
        if (match) {
          setSelected(match);
          setCode(match.content);
        }
      }
    } catch (e: any) {
      const msg = e?.message ?? 'No se pudo conectar con GitHub.';
      setLoadError(msg);
      if (!isRefresh) setLoadState('error');
    } finally {
      if (isRefresh) setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadExercises();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const allGroups = useMemo(() => buildRepoGroups(list), [list]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((e) => {
      if (topicFilter !== 'all' && e.topic !== topicFilter) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q)
      );
    });
  }, [list, query, topicFilter]);

  const filteredGroups = useMemo(() => buildRepoGroups(filtered), [filtered]);

  const selectExercise = (ex: Exercise) => {
    setSelected(ex);
    setCode(ex.content);
    setStdin('');
    reset();
    setView('workspace');
    setSidebarOpen(false);
    void preload();
  };

  const pickTopic = (t: Topic) => {
    setTopicFilter(t);
    const first = list.find((e) => e.topic === t);
    if (first) selectExercise(first);
  };

  const goHome = () => {
    setView('dashboard');
    setSidebarOpen(false);
  };

  const onRun = () => {
    void run(code, stdin);
  };

  // Pantalla de carga inicial
  if (loadState === 'loading' && list.length === 0) {
    return <SplashScreen />;
  }
  if (loadState === 'error' && list.length === 0) {
    return <ErrorScreen message={loadError} onRetry={() => void loadExercises()} />;
  }

  return (
    <div className="flex h-screen min-h-0 flex-col">
      <TopBar isDark={isDark} onToggleTheme={toggle} onHome={goHome} inWorkspace={view === 'workspace'} />

      <div className="relative flex min-h-0 flex-1">
        <button
          onClick={() => setSidebarOpen((s) => !s)}
          className="absolute left-3 top-3 z-40 grid h-9 w-9 place-items-center rounded-md border border-line bg-elev text-dim shadow-lg lg:hidden"
          aria-label="Mostrar u ocultar la lista de ejercicios"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <div
          className={cx(
            'h-full w-72 shrink-0 border-r border-line bg-elev',
            'max-lg:absolute max-lg:inset-y-0 max-lg:left-0 max-lg:z-40 max-lg:shadow-2xl max-lg:transition-transform',
            !sidebarOpen && 'max-lg:-translate-x-full',
          )}
        >
          <Sidebar
            groups={filteredGroups}
            totalCount={list.length}
            filteredCount={filtered.length}
            selectedId={selected?.id ?? null}
            onSelect={selectExercise}
            query={query}
            onQuery={setQuery}
            topicFilter={topicFilter}
            onTopicFilter={setTopicFilter}
          />
        </div>

        {sidebarOpen && (
          <button
            className="absolute inset-0 z-30 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Cerrar menú"
          />
        )}

        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          {view === 'dashboard' || !selected ? (
            <Dashboard
              repos={allGroups}
              exercises={list}
              onOpenExercise={selectExercise}
              onPickTopic={pickTopic}
              onRefresh={() => void loadExercises(true)}
              refreshing={refreshing}
              refreshError={loadError}
              lastSync={lastSync}
            />
          ) : (
            <Workspace
              exercise={selected}
              code={code}
              onChangeCode={setCode}
              onResetCode={() => setCode(selected.content)}
              isDark={isDark}
              status={status}
              progress={progress}
              result={result}
              onRun={onRun}
              stdin={stdin}
              onStdin={setStdin}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function SplashScreen() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-5 bg-bg">
      <span className="grid h-14 w-14 place-items-center rounded-xl bg-accent/15 text-accent ring-1 ring-accent/30">
        <Terminal className="h-7 w-7" />
      </span>
      <div className="text-center">
        <h1 className="text-lg font-semibold text-fg">Plataforma Ejecutable</h1>
        <p className="mt-1 flex items-center justify-center gap-2 text-sm text-dim">
          <span className="spinner h-4 w-4" />
          Leyendo los ejercicios desde GitHub…
        </p>
      </div>
    </div>
  );
}

function ErrorScreen({ message, onRetry }: { message: string | null; onRetry: () => void }) {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-bg px-6 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-xl bg-danger/15 text-danger">
        <AlertTriangle className="h-7 w-7" />
      </span>
      <div>
        <h1 className="text-lg font-semibold text-fg">No se pudieron cargar los ejercicios</h1>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-dim">
          {message ?? 'Revisa tu conexión a internet e inténtalo de nuevo.'}
        </p>
      </div>
      <button
        onClick={onRetry}
        className="flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-fg transition-opacity hover:opacity-90"
      >
        <RefreshCw className="h-4 w-4" />
        Reintentar
      </button>
    </div>
  );
}
