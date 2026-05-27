export type Topic =
  | 'ordenamiento'
  | 'pilas'
  | 'colas'
  | 'cola_circular'
  | 'arboles'
  | 'listas_enlazadas'
  | 'recursividad'
  | 'arreglos'
  | 'matrices'
  | 'webapp'
  | 'general';

export interface Exercise {
  repo: string;
  author: string;
  owner: string;
  path: string;
  category: string;
  subpath: string;
  filename: string;
  name: string;
  language: string;
  content: string;
  github_url: string;
  lines: number;
  topic: Topic;
  description: string;
  interactive: boolean;
  has_main_guard: boolean;
  defines_only_class: boolean;
  /** id estable derivado del repo + path */
  id: string;
}

export interface ExerciseGroup {
  category: string;
  label: string;
  exercises: Exercise[];
}

export interface RepoGroup {
  repo: string;
  author: string;
  owner: string;
  label: string;
  url: string;
  groups: ExerciseGroup[];
  count: number;
}

export type RunStatus = 'idle' | 'loading' | 'running' | 'done' | 'error';

export interface RunResult {
  stdout: string;
  stderr: string;
  ok: boolean;
  durationMs: number;
}
