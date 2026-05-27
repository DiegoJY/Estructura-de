import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Minus, RotateCcw } from 'lucide-react';
import { VizButton, VizHint } from './VizControls';

interface Item {
  id: number;
  value: number;
}
let counter = 1;

export default function QueueViz() {
  const [items, setItems] = useState<Item[]>(() =>
    [5, 9, 14].map((value) => ({ id: counter++, value })),
  );
  const [next, setNext] = useState(21);
  const [msg, setMsg] = useState('');

  const enqueue = () => {
    if (items.length >= 7) {
      setMsg('La cola alcanzó el límite de la vista (7).');
      return;
    }
    setItems((s) => [...s, { id: counter++, value: next }]);
    setNext((n) => (n * 5 + 7) % 99);
    setMsg(`encolar(${next})`);
  };
  const dequeue = () => {
    if (items.length === 0) {
      setMsg('La cola está vacía — no se puede desencolar().');
      return;
    }
    const front = items[0];
    setItems((s) => s.slice(1));
    setMsg(`desencolar() → ${front.value}`);
  };
  const reset = () => {
    setItems([5, 9, 14].map((value) => ({ id: counter++, value })));
    setMsg('');
  };

  return (
    <div className="flex h-full flex-col gap-3 p-3">
      <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-line bg-bg p-4">
        <div className="flex min-h-[3.5rem] items-center gap-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((it, idx) => (
              <motion.div
                key={it.id}
                layout
                initial={{ opacity: 0, x: 28, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -28, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className={
                  'flex h-12 w-12 flex-col items-center justify-center rounded-md border font-mono ' +
                  (idx === 0
                    ? 'border-ok/60 bg-ok/15 text-fg'
                    : idx === items.length - 1
                      ? 'border-accent/60 bg-accent/15 text-fg'
                      : 'border-line bg-panel text-dim')
                }
              >
                <span className="text-sm font-semibold">{it.value}</span>
              </motion.div>
            ))}
          </AnimatePresence>
          {items.length === 0 && (
            <div className="flex h-12 items-center rounded-md border border-dashed border-line px-6 text-2xs text-muted">
              cola vacía
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="mt-2 flex w-full max-w-md justify-between px-1 text-2xs font-medium">
            <span className="text-ok">↑ frente (sale)</span>
            <span className="text-accent">entra (final) ↑</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <VizButton onClick={enqueue} variant="primary">
          <Plus className="h-3.5 w-3.5" /> encolar({next})
        </VizButton>
        <VizButton onClick={dequeue}>
          <Minus className="h-3.5 w-3.5" /> desencolar()
        </VizButton>
        <VizButton onClick={reset}>
          <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
        </VizButton>
        <span className="ml-auto font-mono text-2xs text-dim">{msg}</span>
      </div>

      <VizHint>
        Una <b className="text-fg">cola</b> es FIFO: <i>First In, First Out</i>. Los elementos entran
        por el final y salen por el frente, como una fila.
      </VizHint>
    </div>
  );
}
