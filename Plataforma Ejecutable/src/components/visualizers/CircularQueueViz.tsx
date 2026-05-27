import { useState } from 'react';
import { Plus, Minus, RotateCcw } from 'lucide-react';
import { VizButton, VizHint } from './VizControls';

const CAP = 8;

interface State {
  data: (number | null)[];
  front: number;
  rear: number;
  size: number;
}

const initial = (): State => {
  const data = Array<number | null>(CAP).fill(null);
  data[0] = 10;
  data[1] = 20;
  data[2] = 30;
  return { data, front: 0, rear: 2, size: 3 };
};

export default function CircularQueueViz() {
  const [st, setSt] = useState<State>(initial);
  const [next, setNext] = useState(40);
  const [msg, setMsg] = useState('');

  const enqueue = () => {
    setSt((s) => {
      if (s.size === CAP) {
        setMsg('La cola circular está llena.');
        return s;
      }
      const rear = s.size === 0 ? s.front : (s.rear + 1) % CAP;
      const data = [...s.data];
      data[rear] = next;
      setMsg(`encolar(${next}) en índice ${rear}`);
      return { data, front: s.front, rear, size: s.size + 1 };
    });
    setNext((n) => (n + 10 > 95 ? 15 : n + 10));
  };

  const dequeue = () => {
    setSt((s) => {
      if (s.size === 0) {
        setMsg('La cola circular está vacía.');
        return s;
      }
      const value = s.data[s.front];
      const data = [...s.data];
      data[s.front] = null;
      const front = (s.front + 1) % CAP;
      setMsg(`desencolar() → ${value} (índice ${s.front})`);
      return { data, front, rear: s.rear, size: s.size - 1 };
    });
  };

  const reset = () => {
    setSt(initial());
    setMsg('');
  };

  const cx0 = 120;
  const cy0 = 120;
  const R = 86;

  return (
    <div className="flex h-full flex-col gap-3 p-3">
      <div className="flex flex-1 items-center justify-center rounded-lg border border-line bg-bg p-2">
        <svg viewBox="0 0 240 240" className="h-full max-h-64 w-auto">
          <circle cx={cx0} cy={cy0} r={R} fill="none" stroke="rgb(var(--border))" strokeWidth={1} />
          {st.data.map((v, i) => {
            const angle = (i / CAP) * Math.PI * 2 - Math.PI / 2;
            const x = cx0 + R * Math.cos(angle);
            const y = cy0 + R * Math.sin(angle);
            const occupied = v !== null;
            const isFront = st.size > 0 && i === st.front;
            const isRear = st.size > 0 && i === st.rear;
            const fill = occupied ? 'rgb(var(--accent) / 0.18)' : 'rgb(var(--bg-panel))';
            const stroke = isFront
              ? 'rgb(var(--green))'
              : isRear
                ? 'rgb(var(--accent))'
                : 'rgb(var(--border))';
            return (
              <g key={i} style={{ transition: 'all .2s' }}>
                <circle cx={x} cy={y} r={19} fill={fill} stroke={stroke} strokeWidth={isFront || isRear ? 2.5 : 1.2} />
                <text x={x} y={y + 4} textAnchor="middle" className="fill-fg font-mono" fontSize={13} fontWeight={600}>
                  {occupied ? v : ''}
                </text>
                <text x={x} y={y - 26} textAnchor="middle" className="fill-muted font-mono" fontSize={8}>
                  {i}
                </text>
                {isFront && (
                  <text x={x} y={y + 30} textAnchor="middle" fontSize={8} fontWeight={700} fill="rgb(var(--green))">
                    FRENTE
                  </text>
                )}
                {isRear && !isFront && (
                  <text x={x} y={y + 30} textAnchor="middle" fontSize={8} fontWeight={700} fill="rgb(var(--accent))">
                    FINAL
                  </text>
                )}
              </g>
            );
          })}
          <text x={cx0} y={cy0 - 4} textAnchor="middle" className="fill-dim font-mono" fontSize={11}>
            {st.size}/{CAP}
          </text>
          <text x={cx0} y={cy0 + 12} textAnchor="middle" className="fill-muted" fontSize={8}>
            ocupados
          </text>
        </svg>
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
        La <b className="text-fg">cola circular</b> reutiliza el espacio: cuando el puntero{' '}
        <span className="text-accent">final</span> llega al tope, vuelve al inicio con módulo{' '}
        <code className="text-fg">(rear + 1) % {CAP}</code>.
      </VizHint>
    </div>
  );
}
