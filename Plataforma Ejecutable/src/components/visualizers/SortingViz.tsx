import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, SkipForward, Shuffle, RotateCcw } from 'lucide-react';
import { VizButton, VizHint } from './VizControls';
import { cx } from '../../lib/ui';

type Algo = 'bubble' | 'selection' | 'insertion';

interface Frame {
  arr: number[];
  compare: [number, number] | null;
  swap: boolean;
  sorted: number[];
}

const ALGOS: { id: Algo; label: string }[] = [
  { id: 'bubble', label: 'Bubble' },
  { id: 'selection', label: 'Selection' },
  { id: 'insertion', label: 'Insertion' },
];

function randomArray(n = 12): number[] {
  return Array.from({ length: n }, () => 8 + Math.floor(Math.random() * 92));
}

function buildFrames(input: number[], algo: Algo): Frame[] {
  const arr = [...input];
  const n = arr.length;
  const frames: Frame[] = [];
  const snap = (compare: [number, number] | null, swap: boolean, sorted: number[]) =>
    frames.push({ arr: [...arr], compare, swap, sorted: [...sorted] });

  const sorted: number[] = [];
  snap(null, false, sorted);

  if (algo === 'bubble') {
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - 1 - i; j++) {
        snap([j, j + 1], false, sorted);
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          snap([j, j + 1], true, sorted);
        }
      }
      sorted.push(n - 1 - i);
    }
    sorted.push(0);
  } else if (algo === 'selection') {
    for (let i = 0; i < n; i++) {
      let min = i;
      for (let j = i + 1; j < n; j++) {
        snap([min, j], false, sorted);
        if (arr[j] < arr[min]) min = j;
      }
      if (min !== i) {
        [arr[i], arr[min]] = [arr[min], arr[i]];
        snap([i, min], true, sorted);
      }
      sorted.push(i);
    }
  } else {
    sorted.push(0);
    for (let i = 1; i < n; i++) {
      let j = i;
      while (j > 0 && arr[j - 1] > arr[j]) {
        snap([j - 1, j], false, sorted);
        [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
        snap([j - 1, j], true, sorted);
        j--;
      }
      sorted.push(i);
    }
  }
  snap(null, false, Array.from({ length: n }, (_, k) => k));
  return frames;
}

export default function SortingViz() {
  const [base, setBase] = useState<number[]>(() => randomArray());
  const [algo, setAlgo] = useState<Algo>('bubble');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(2); // 1..4
  const timer = useRef<number | null>(null);

  const frames = useMemo(() => buildFrames(base, algo), [base, algo]);
  const frame = frames[Math.min(step, frames.length - 1)];
  const max = useMemo(() => Math.max(...base), [base]);
  const done = step >= frames.length - 1;

  // Reproducción automática
  useEffect(() => {
    if (!playing) return;
    if (done) {
      setPlaying(false);
      return;
    }
    const delay = [0, 520, 300, 160, 70][speed] ?? 300;
    timer.current = window.setTimeout(() => setStep((s) => s + 1), delay);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [playing, step, done, speed]);

  const reset = (newBase?: number[]) => {
    setPlaying(false);
    setStep(0);
    if (newBase) setBase(newBase);
  };

  return (
    <div className="flex h-full flex-col gap-3 p-3">
      {/* Barras */}
      <div className="flex flex-1 items-end justify-center gap-[3px] rounded-lg border border-line bg-bg p-3">
        {frame.arr.map((v, idx) => {
          const isCompare = frame.compare?.includes(idx);
          const isSwap = frame.swap && frame.compare?.includes(idx);
          const isSorted = frame.sorted.includes(idx);
          const color = isSwap
            ? 'bg-danger'
            : isCompare
              ? 'bg-warn'
              : isSorted
                ? 'bg-ok'
                : 'bg-accent';
          return (
            <div key={idx} className="flex flex-1 flex-col items-center justify-end gap-1">
              <div
                className={cx('w-full rounded-t transition-all duration-150', color)}
                style={{ height: `${(v / max) * 100}%`, minHeight: 4 }}
              />
              <span className="font-mono text-[9px] text-muted">{v}</span>
            </div>
          );
        })}
      </div>

      {/* Leyenda */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xs text-muted">
        <Legend className="bg-accent" label="Sin ordenar" />
        <Legend className="bg-warn" label="Comparando" />
        <Legend className="bg-danger" label="Intercambio" />
        <Legend className="bg-ok" label="Ordenado" />
        <span className="ml-auto font-mono">
          paso {step}/{frames.length - 1}
        </span>
      </div>

      {/* Controles */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex overflow-hidden rounded-md border border-line">
          {ALGOS.map((a) => (
            <button
              key={a.id}
              onClick={() => {
                setAlgo(a.id);
                setStep(0);
                setPlaying(false);
              }}
              className={cx(
                'px-2.5 py-1.5 text-xs font-medium transition-colors',
                algo === a.id ? 'bg-accent text-accent-fg' : 'bg-panel text-dim hover:bg-hover',
              )}
            >
              {a.label}
            </button>
          ))}
        </div>

        <VizButton onClick={() => (done ? reset() : setPlaying((p) => !p))} variant="primary">
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {done ? 'Repetir' : playing ? 'Pausar' : 'Reproducir'}
        </VizButton>
        <VizButton onClick={() => setStep((s) => Math.min(s + 1, frames.length - 1))} disabled={done}>
          <SkipForward className="h-3.5 w-3.5" /> Paso
        </VizButton>
        <VizButton onClick={() => reset()}>
          <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
        </VizButton>
        <VizButton onClick={() => reset(randomArray())}>
          <Shuffle className="h-3.5 w-3.5" /> Aleatorio
        </VizButton>

        <label className="ml-auto flex items-center gap-1.5 text-2xs text-muted">
          Velocidad
          <input
            type="range"
            min={1}
            max={4}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="h-1 w-20 cursor-pointer accent-accent"
          />
        </label>
      </div>

      <VizHint>
        Visualización conceptual del algoritmo <b className="text-fg">{algo}</b>. Edita y ejecuta el
        código a la izquierda para ver su salida real; aquí observas cómo se reordenan los elementos.
      </VizHint>
    </div>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className={cx('h-2 w-2 rounded-sm', className)} />
      {label}
    </span>
  );
}
