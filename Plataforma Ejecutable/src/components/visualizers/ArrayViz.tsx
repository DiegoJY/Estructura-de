import { useEffect, useRef, useState } from 'react';
import { Search, Shuffle, RotateCcw } from 'lucide-react';
import { VizButton, VizHint } from './VizControls';
import { cx } from '../../lib/ui';

function randomArray(n = 10): number[] {
  return Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 99));
}

export default function ArrayViz() {
  const [arr, setArr] = useState<number[]>(() => [42, 17, 8, 99, 23, 4, 56, 31, 75, 12]);
  const [target, setTarget] = useState('23');
  const [cursor, setCursor] = useState(-1);
  const [found, setFound] = useState<number | null>(null);
  const [searching, setSearching] = useState(false);
  const [msg, setMsg] = useState('');
  const timer = useRef<number | null>(null);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setSearching(false);
  };

  useEffect(() => () => stop(), []);

  const search = () => {
    stop();
    const t = parseInt(target, 10);
    if (Number.isNaN(t)) {
      setMsg('Ingresa un número.');
      return;
    }
    setFound(null);
    setCursor(-1);
    setMsg(`Buscando ${t}…`);
    setSearching(true);
    let i = 0;
    timer.current = window.setInterval(() => {
      setCursor(i);
      if (arr[i] === t) {
        setFound(i);
        setMsg(`Encontrado en el índice ${i} (${i + 1} comparaciones).`);
        stop();
        return;
      }
      i++;
      if (i >= arr.length) {
        setMsg(`${t} no está en el arreglo (${arr.length} comparaciones).`);
        setCursor(-1);
        stop();
      }
    }, 360);
  };

  const reset = () => {
    stop();
    setCursor(-1);
    setFound(null);
    setMsg('');
  };

  return (
    <div className="flex h-full flex-col gap-3 p-3">
      <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-lg border border-line bg-bg p-4">
        <div className="flex flex-wrap items-end justify-center gap-1.5">
          {arr.map((v, i) => {
            const active = i === cursor;
            const isFound = i === found;
            return (
              <div key={i} className="flex flex-col items-center gap-1">
                <div
                  className={cx(
                    'flex h-12 w-11 items-center justify-center rounded-md border font-mono text-sm font-semibold transition-all duration-150',
                    isFound
                      ? 'scale-110 border-ok bg-ok/20 text-fg'
                      : active
                        ? 'border-warn bg-warn/20 text-fg'
                        : 'border-line bg-panel text-dim',
                  )}
                >
                  {v}
                </div>
                <span className="font-mono text-[9px] text-muted">{i}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={target}
          onChange={(e) => setTarget(e.target.value.replace(/[^0-9]/g, ''))}
          onKeyDown={(e) => e.key === 'Enter' && search()}
          className="w-16 rounded-md border border-line bg-panel px-2 py-1.5 text-center font-mono text-xs text-fg focus:border-accent focus:outline-none"
          aria-label="Valor a buscar"
        />
        <VizButton onClick={search} variant="primary" disabled={searching}>
          <Search className="h-3.5 w-3.5" /> Búsqueda lineal
        </VizButton>
        <VizButton onClick={() => { reset(); setArr(randomArray()); }}>
          <Shuffle className="h-3.5 w-3.5" /> Aleatorio
        </VizButton>
        <VizButton onClick={reset}>
          <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
        </VizButton>
        <span className="ml-auto font-mono text-2xs text-dim">{msg}</span>
      </div>

      <VizHint>
        Un <b className="text-fg">arreglo</b> guarda elementos en posiciones contiguas indexadas. La
        búsqueda lineal recorre índice por índice hasta encontrar el valor.
      </VizHint>
    </div>
  );
}
