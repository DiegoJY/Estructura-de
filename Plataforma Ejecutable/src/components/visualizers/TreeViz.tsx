import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, RotateCcw, Shuffle } from 'lucide-react';
import { VizButton, VizHint } from './VizControls';

interface Node {
  value: number;
  left: Node | null;
  right: Node | null;
}

function insert(root: Node | null, value: number): Node {
  if (!root) return { value, left: null, right: null };
  if (value < root.value) root.left = insert(root.left, value);
  else if (value > root.value) root.right = insert(root.right, value);
  return root;
}

function fromValues(values: number[]): Node | null {
  let root: Node | null = null;
  for (const v of values) root = insert(root, v);
  return root;
}

interface Placed {
  value: number;
  x: number;
  y: number;
}
interface Edge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const GAP_X = 40;
const GAP_Y = 56;
const PAD = 28;

function layout(root: Node | null) {
  const nodes: Placed[] = [];
  const edges: Edge[] = [];
  let order = 0;
  let maxDepth = 0;

  const walk = (n: Node | null, depth: number): { x: number; y: number } | null => {
    if (!n) return null;
    const left = walk(n.left, depth + 1);
    const x = PAD + order * GAP_X;
    const y = PAD + depth * GAP_Y;
    order++;
    maxDepth = Math.max(maxDepth, depth);
    const pos = { x, y };
    const right = walk(n.right, depth + 1);
    nodes.push({ value: n.value, x, y });
    if (left) edges.push({ x1: x, y1: y, x2: left.x, y2: left.y });
    if (right) edges.push({ x1: x, y1: y, x2: right.x, y2: right.y });
    return pos;
  };

  walk(root, 0);
  const width = Math.max(order * GAP_X + PAD, 200);
  const height = (maxDepth + 1) * GAP_Y + PAD;
  return { nodes, edges, width, height };
}

export default function TreeViz() {
  const [values, setValues] = useState<number[]>([50, 30, 70, 20, 40, 60, 80]);
  const [next, setNext] = useState('45');
  const [msg, setMsg] = useState('');

  const root = useMemo(() => fromValues(values), [values]);
  const { nodes, edges, width, height } = useMemo(() => layout(root), [root]);

  const add = () => {
    const v = parseInt(next, 10);
    if (Number.isNaN(v)) {
      setMsg('Ingresa un número válido.');
      return;
    }
    if (values.includes(v)) {
      setMsg(`El valor ${v} ya existe en el árbol.`);
      return;
    }
    if (values.length >= 15) {
      setMsg('Límite de la vista alcanzado (15 nodos).');
      return;
    }
    setValues((s) => [...s, v]);
    setMsg(`insertar(${v})`);
    setNext(String((v * 3 + 17) % 99));
  };

  const randomFill = () => {
    const set = new Set<number>();
    while (set.size < 8) set.add(5 + Math.floor(Math.random() * 94));
    setValues([...set]);
    setMsg('Árbol aleatorio generado.');
  };

  const reset = () => {
    setValues([50, 30, 70, 20, 40, 60, 80]);
    setMsg('');
  };

  return (
    <div className="flex h-full flex-col gap-3 p-3">
      <div className="flex flex-1 items-center justify-center overflow-auto rounded-lg border border-line bg-bg p-2">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto max-h-full w-full" style={{ maxWidth: width }}>
          {edges.map((e, i) => (
            <line
              key={i}
              x1={e.x1}
              y1={e.y1}
              x2={e.x2}
              y2={e.y2}
              stroke="rgb(var(--border))"
              strokeWidth={1.5}
            />
          ))}
          {nodes.map((n) => (
            <motion.g
              key={n.value}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 24 }}
              style={{ transformOrigin: `${n.x}px ${n.y}px` }}
            >
              <circle cx={n.x} cy={n.y} r={15} fill="rgb(var(--accent) / 0.18)" stroke="rgb(var(--accent))" strokeWidth={1.8} />
              <text x={n.x} y={n.y + 4} textAnchor="middle" className="fill-fg font-mono" fontSize={12} fontWeight={600}>
                {n.value}
              </text>
            </motion.g>
          ))}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={next}
          onChange={(e) => setNext(e.target.value.replace(/[^0-9]/g, ''))}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          className="w-16 rounded-md border border-line bg-panel px-2 py-1.5 text-center font-mono text-xs text-fg focus:border-accent focus:outline-none"
          aria-label="Valor a insertar"
        />
        <VizButton onClick={add} variant="primary">
          <Plus className="h-3.5 w-3.5" /> insertar
        </VizButton>
        <VizButton onClick={randomFill}>
          <Shuffle className="h-3.5 w-3.5" /> Aleatorio
        </VizButton>
        <VizButton onClick={reset}>
          <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
        </VizButton>
        <span className="ml-auto font-mono text-2xs text-dim">{msg}</span>
      </div>

      <VizHint>
        En un <b className="text-fg">árbol binario de búsqueda</b>, cada valor menor va a la
        izquierda y cada valor mayor a la derecha. El recorrido <i>in-orden</i> los devuelve
        ordenados.
      </VizHint>
    </div>
  );
}
