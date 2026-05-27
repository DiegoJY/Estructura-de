import type { Topic } from '../../types';
import { topicMeta } from '../../data/topics';
import { COLOR_CLASSES, cx } from '../../lib/ui';
import { TopicIcon } from '../../lib/icons';
import SortingViz from './SortingViz';
import StackViz from './StackViz';
import QueueViz from './QueueViz';
import CircularQueueViz from './CircularQueueViz';
import TreeViz from './TreeViz';
import ArrayViz from './ArrayViz';

export default function Visualizer({ topic }: { topic: Topic }) {
  switch (topic) {
    case 'ordenamiento':
      return <SortingViz />;
    case 'pilas':
      return <StackViz />;
    case 'colas':
      return <QueueViz />;
    case 'cola_circular':
      return <CircularQueueViz />;
    case 'arboles':
      return <TreeViz />;
    case 'arreglos':
      return <ArrayViz />;
    default:
      return <ConceptPanel topic={topic} />;
  }
}

function ConceptPanel({ topic }: { topic: Topic }) {
  const meta = topicMeta(topic);
  const c = COLOR_CLASSES[meta.color];
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
      <span className={cx('grid h-14 w-14 place-items-center rounded-xl', c.bg, c.text)}>
        <TopicIcon name={meta.icon} className="h-7 w-7" />
      </span>
      <div>
        <h3 className="text-base font-semibold text-fg">{meta.label}</h3>
        <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-dim">{meta.description}</p>
      </div>
      <p className="mx-auto max-w-sm rounded-lg border border-line bg-elev px-4 py-3 text-2xs leading-relaxed text-muted">
        Este tema no tiene una animación dedicada, pero puedes{' '}
        <span className="font-medium text-fg">ejecutar el código</span> y ver su resultado real en la
        consola de abajo. Los temas de ordenamiento, pilas, colas, cola circular, árboles y arreglos
        sí incluyen visualización interactiva.
      </p>
    </div>
  );
}
