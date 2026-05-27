import type { Exercise, Topic } from '../types';

export interface RepoRef {
  owner: string;
  repo: string;
  branch: string;
}

export const DEFAULT_REPOS: RepoRef[] = [
  { owner: 'ManAlighieri', repo: 'Estructura-de-Datos-2026', branch: 'main' },
  { owner: 'afearvel', repo: 'Estructura-de-Datos', branch: 'main' },
];

interface TreeItem {
  path: string;
  type: 'blob' | 'tree';
}

/**
 * Lee dinámicamente un repositorio desde la API de GitHub:
 * obtiene el árbol de archivos y descarga el contenido de cada .py.
 * Los archivos raw se sirven por CDN (no consumen el rate-limit de la API).
 */
export async function fetchRepoExercises(ref: RepoRef): Promise<Exercise[]> {
  const treeUrl = `https://api.github.com/repos/${ref.owner}/${ref.repo}/git/trees/${ref.branch}?recursive=1`;
  const res = await fetch(treeUrl, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) {
    throw new Error(
      res.status === 403
        ? 'GitHub limitó las peticiones (rate limit). Intenta de nuevo en un momento.'
        : `No se pudo leer ${ref.owner}/${ref.repo} (HTTP ${res.status}).`,
    );
  }
  const data = (await res.json()) as { tree: TreeItem[] };
  const pyFiles = data.tree.filter((t) => t.type === 'blob' && t.path.endsWith('.py'));

  const exercises = await Promise.all(
    pyFiles.map(async (t) => {
      const rawUrl = `https://raw.githubusercontent.com/${ref.owner}/${ref.repo}/${ref.branch}/${encodeURI(
        t.path,
      )}`;
      let content = '';
      try {
        const r = await fetch(rawUrl);
        content = r.ok ? await r.text() : '';
      } catch {
        content = '';
      }
      return toExercise(ref, t.path, content);
    }),
  );

  return exercises;
}

export async function fetchAllExercises(refs: RepoRef[] = DEFAULT_REPOS): Promise<Exercise[]> {
  const all = await Promise.all(refs.map(fetchRepoExercises));
  return all.flat();
}

function toExercise(ref: RepoRef, path: string, content: string): Exercise {
  const parts = path.split('/');
  const filename = parts[parts.length - 1];
  return {
    repo: ref.repo,
    author: ref.owner,
    owner: ref.owner,
    path,
    category: parts[0],
    subpath: parts.slice(1, -1).join('/'),
    filename,
    name: filename.replace(/\.py$/, ''),
    language: 'python',
    content,
    github_url: `https://github.com/${ref.owner}/${ref.repo}/blob/${ref.branch}/${encodeURI(path)}`,
    lines: content ? content.split('\n').length : 0,
    topic: classifyTopic(path, content),
    description: extractDescription(content),
    interactive: /\binput\s*\(/.test(content),
    has_main_guard: content.includes('__main__'),
    defines_only_class: /^\s*class\s/m.test(content) && !/^\S*\bprint\s*\(/m.test(content),
    id: `${ref.repo}-${path}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
  };
}

function classifyTopic(path: string, content: string): Topic {
  const t = `${path} ${content}`.toLowerCase();
  if (/flask|render_template/.test(t)) return 'webapp';
  if (/bubble_sort|selection_sort|insertion_sort|quicksort|merge_sort|ordenamiento|sorts/.test(t))
    return 'ordenamiento';
  if (/circular/.test(t)) return 'cola_circular';
  if (/\bcola\b|queue|encolar|desencolar/.test(t)) return 'colas';
  if (/\bpila\b|stack|push|pop|apilar|desapilar/.test(t)) return 'pilas';
  if (/arbol|tree|raiz|nodo izquierdo/.test(t)) return 'arboles';
  if (/lista enlazada|linkedlist|self\.siguiente|self\.next/.test(t)) return 'listas_enlazadas';
  if (/recursi|fibonacci|factorial|hanoi/.test(t)) return 'recursividad';
  if (/matriz|matrices/.test(t)) return 'matrices';
  if (/arreglo|array/.test(t)) return 'arreglos';
  return 'general';
}

function extractDescription(content: string): string {
  const out: string[] = [];
  for (const line of content.split('\n')) {
    const s = line.trim();
    if (s.startsWith('#')) out.push(s.replace(/^#+/, '').trim());
    else if (s === '') {
      if (out.length) break;
    } else break;
  }
  return out.filter(Boolean).join(' ').slice(0, 300);
}
