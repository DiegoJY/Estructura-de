import { useCallback, useRef, useState } from 'react';
import { getPyodide, runPython } from '../lib/pyodideRunner';
import type { RunResult, RunStatus } from '../types';

export function usePyodide() {
  const [status, setStatus] = useState<RunStatus>('idle');
  const [progress, setProgress] = useState('');
  const [result, setResult] = useState<RunResult | null>(null);
  const ready = useRef(false);

  const preload = useCallback(async () => {
    if (ready.current) return;
    try {
      setStatus('loading');
      await getPyodide(setProgress);
      ready.current = true;
      setStatus('idle');
    } catch {
      setStatus('idle');
    }
  }, []);

  const run = useCallback(async (code: string, stdin = '') => {
    setResult(null);
    if (!ready.current) {
      setStatus('loading');
    } else {
      setStatus('running');
    }
    try {
      const res = await runPython(code, stdin, (msg) => {
        setProgress(msg);
        setStatus('loading');
      });
      ready.current = true;
      setResult(res);
      setStatus(res.ok ? 'done' : 'error');
      return res;
    } catch (e: any) {
      const res: RunResult = {
        ok: false,
        stdout: '',
        stderr: e?.message ?? String(e),
        durationMs: 0,
      };
      setResult(res);
      setStatus('error');
      return res;
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setStatus('idle');
  }, []);

  return { status, progress, result, run, preload, reset, isReady: ready.current };
}
