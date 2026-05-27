import type { Exercise, RepoGroup, ExerciseGroup } from '../types';

const REPO_LABELS: Record<string, string> = {
  'Estructura-de-Datos-2026': 'Curso 2026',
  'Estructura-de-Datos': 'Laboratorio',
};

/** "Practica1" / "Practica 1" -> "Práctica 1"; embellece otras categorías. */
export function prettyCategory(category: string): string {
  const m = category.match(/practica\s*(\d+)/i);
  if (m) return `Práctica ${m[1]}`;
  if (/^portafolio$/i.test(category)) return 'Portafolio';
  if (/^proyecto$/i.test(category)) return 'Proyecto Final';
  if (/^ordenamiento$/i.test(category)) return 'Ordenamiento';
  return category.charAt(0).toUpperCase() + category.slice(1);
}

function categoryRank(category: string): number {
  const m = category.match(/practica\s*(\d+)/i);
  if (m) return parseInt(m[1], 10);
  if (/ordenamiento/i.test(category)) return 50;
  if (/proyecto/i.test(category)) return 60;
  if (/portafolio/i.test(category)) return 70;
  return 80;
}

/** Agrupa los ejercicios por repositorio y, dentro, por práctica/categoría. */
export function buildRepoGroups(list: Exercise[]): RepoGroup[] {
  const byRepo = new Map<string, Exercise[]>();
  for (const e of list) {
    if (!byRepo.has(e.repo)) byRepo.set(e.repo, []);
    byRepo.get(e.repo)!.push(e);
  }

  const repos: RepoGroup[] = [];
  for (const [repo, items] of byRepo) {
    const byCat = new Map<string, Exercise[]>();
    for (const e of items) {
      if (!byCat.has(e.category)) byCat.set(e.category, []);
      byCat.get(e.category)!.push(e);
    }
    const groups: ExerciseGroup[] = [...byCat.entries()]
      .map(([category, exs]) => ({
        category,
        label: prettyCategory(category),
        exercises: exs.sort((a, b) => a.name.localeCompare(b.name, 'es')),
      }))
      .sort((a, b) => categoryRank(a.category) - categoryRank(b.category));

    const first = items[0];
    repos.push({
      repo,
      author: first.author,
      owner: first.owner,
      label: REPO_LABELS[repo] ?? repo,
      url: `https://github.com/${first.owner}/${repo}`,
      groups,
      count: items.length,
    });
  }
  // El repo del Curso 2026 primero
  return repos.sort((a) => (a.repo === 'Estructura-de-Datos-2026' ? -1 : 1));
}

export function repoLabel(repo: string): string {
  return REPO_LABELS[repo] ?? repo;
}
