import type { Topic } from '../types';

export interface TopicMeta {
  label: string;
  /** color semántico de Tailwind definido en tailwind.config */
  color: 'accent' | 'ok' | 'warn' | 'purple' | 'danger' | 'dim';
  /** nombre del ícono de lucide-react */
  icon: string;
  description: string;
  /** ¿hay un visualizador interactivo para este tema? */
  hasVisualizer: boolean;
}

export const TOPICS: Record<Topic, TopicMeta> = {
  ordenamiento: {
    label: 'Ordenamiento',
    color: 'accent',
    icon: 'ArrowUpDown',
    description: 'Algoritmos para ordenar colecciones: bubble, selection, insertion, etc.',
    hasVisualizer: true,
  },
  pilas: {
    label: 'Pilas (Stack)',
    color: 'purple',
    icon: 'Layers',
    description: 'Estructura LIFO: el último en entrar es el primero en salir.',
    hasVisualizer: true,
  },
  colas: {
    label: 'Colas (Queue)',
    color: 'ok',
    icon: 'AlignJustify',
    description: 'Estructura FIFO: el primero en entrar es el primero en salir.',
    hasVisualizer: true,
  },
  cola_circular: {
    label: 'Cola Circular',
    color: 'warn',
    icon: 'RotateCw',
    description: 'Cola con buffer circular que reutiliza el espacio liberado.',
    hasVisualizer: true,
  },
  arboles: {
    label: 'Árboles',
    color: 'ok',
    icon: 'GitFork',
    description: 'Estructuras jerárquicas como árboles binarios de búsqueda.',
    hasVisualizer: true,
  },
  listas_enlazadas: {
    label: 'Listas Enlazadas',
    color: 'accent',
    icon: 'Link',
    description: 'Nodos conectados por referencias en lugar de índices contiguos.',
    hasVisualizer: false,
  },
  recursividad: {
    label: 'Recursividad',
    color: 'purple',
    icon: 'Repeat',
    description: 'Funciones que se invocan a sí mismas para resolver subproblemas.',
    hasVisualizer: false,
  },
  arreglos: {
    label: 'Arreglos',
    color: 'accent',
    icon: 'Grid3x3',
    description: 'Colecciones indexadas de elementos del mismo tipo.',
    hasVisualizer: true,
  },
  matrices: {
    label: 'Matrices',
    color: 'warn',
    icon: 'Grid2x2',
    description: 'Arreglos bidimensionales (filas × columnas).',
    hasVisualizer: false,
  },
  webapp: {
    label: 'Aplicación Web',
    color: 'danger',
    icon: 'Globe',
    description: 'Proyecto Flask que requiere un servidor; aquí es solo de lectura.',
    hasVisualizer: false,
  },
  general: {
    label: 'General',
    color: 'dim',
    icon: 'Code2',
    description: 'Ejercicios variados de lógica y manipulación de datos.',
    hasVisualizer: false,
  },
};

export function topicMeta(t: Topic): TopicMeta {
  return TOPICS[t] ?? TOPICS.general;
}
