import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Minus, RotateCcw, ArrowDown } from 'lucide-react';
import { VizButton, VizHint } from './VizControls';

interface Item {
  id: number;
  value: number;
}

let counter = 1;

export default function StackViz() {
  const [items, setItems] = useState<Item[]>(() =>
    [12, 7, 23].map((value) => ({ id: counter++, value })),
  );
  const [next, setNext] = useState(31);
  const [msg, setMsg] = useState('');

  const push = () => {
    if (items.length >= 8) {
      setMsg('La pila alcanzó el límite de la vista (8).');
      return;
    }
    setItems((s) => [...s, { id: counter++, value: next }]);
    setNext((n) => (n * 7 + 13) % 99);
    setMsg(`push(${next})`);
  };

  const pop = () => {
    if (items.length === 0) {
      setMsg('La pila está vacía — no se puede hacer pop().');
      return;
    }
    const top = items[items.length - 1];
    setItems((s) => s.slice(0, -1));
    setMsg(`pop() → ${top.value}`);
  };

  const reset = () => {
    setItems([12, 7, 23].map((value) => ({ id: counter++, value })));
    setMsg('');
  };

  return (
    <div className="flex h-full flex-col gap-3 p-3">
      <div className="relative flex flex-1 items-end justify-center rounded-lg border border-line bg-bg p-4">
        {/* Indicador de tope */}
        {items.length > 0 && (
          <div className="absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-1 text-2xs font-medium text-accent">
            <ArrowDown className="h-3.5 w-3.5" /> tope
          </div>
        )}

        <div className="flex w-40 flex-col-reverse gap-1.5">
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((it, idx) => (
              <motion.div
                key={it.id}
                layout
                initial={{ opacity: 0, y: -24, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -24, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className={
                  'flex h-10 items-center justify-between rounded-md border px-3 font-mono text-sm ' +
                  (idx === items.length - 1
                    ? 'border-accent/60 bg-accent/15 text-fg'
                    : 'border-line bg-panel text-dim')
                }
              >
                <span className="text-2xs text-muted">[{idx}]</span>
                <span className="font-semibold">{it.value}</span>
              </motion.div>
            ))}
          </AnimatePresence>

          {items.length === 0 && (
            <div className="flex h-10 items-center justify-center rounded-md border border-dashed border-line text-2xs text-muted">
              pila vacía
            </div>
          )}
          <div className="mt-1 h-1 rounded-full bg-line" title="base de la pila" />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <VizButton onClick={push} variant="primary" title="Apilar un elemento">
          <Plus className="h-3.5 w-3.5" /> push({next})
        </VizButton>
        <VizButton onClick={pop} title="Desapilar el tope">
          <Minus className="h-3.5 w-3.5" /> pop()
        </VizButton>
        <VizButton onClick={reset}>
          <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
        </VizButton>
        <span className="ml-auto font-mono text-2xs text-dim">{msg}</span>
      </div>

      <VizHint>
        Una <b className="text-fg">pila</b> es LIFO: <i>Last In, First Out</i>. El último elemento en
        entrar (push) es el primero en salir (pop).
      </VizHint>
    </div>
  );
}
