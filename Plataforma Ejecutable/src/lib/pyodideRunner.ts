import type { RunResult } from '../types';

const PYODIDE_VERSION = '0.26.4';
const INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let pyodidePromise: Promise<any> | null = null;

/** Inyecta el script de Pyodide (una sola vez) y devuelve loadPyodide. */
function injectScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.loadPyodide) return resolve();
    const existing = document.getElementById('pyodide-cdn');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('No se pudo cargar Pyodide')));
      return;
    }
    const script = document.createElement('script');
    script.id = 'pyodide-cdn';
    script.src = `${INDEX_URL}pyodide.js`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error('No se pudo cargar Pyodide desde el CDN (revisa tu conexión a internet).'));
    document.head.appendChild(script);
  });
}

/** Carga e inicializa Pyodide una sola vez (singleton). */
export function getPyodide(onProgress?: (msg: string) => void): Promise<any> {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = (async () => {
    onProgress?.('Descargando el motor de Python (Pyodide)…');
    await injectScript();
    if (!window.loadPyodide) throw new Error('Pyodide no está disponible.');
    onProgress?.('Inicializando el intérprete…');
    const py = await window.loadPyodide({ indexURL: INDEX_URL });
    onProgress?.('Listo.');
    return py;
  })().catch((err) => {
    // Permite reintentar en una ejecución posterior
    pyodidePromise = null;
    throw err;
  });
  return pyodidePromise;
}

const SERVER_IMPORTS = /\b(import\s+flask|from\s+flask|import\s+django|from\s+django)\b/;

/**
 * Ejecuta código Python en Pyodide y captura stdout/stderr.
 * @param code   código fuente del ejercicio
 * @param stdin  entrada estándar para ejercicios con input() (opcional)
 */
export async function runPython(
  code: string,
  stdin = '',
  onProgress?: (msg: string) => void,
): Promise<RunResult> {
  const started = performance.now();

  if (SERVER_IMPORTS.test(code)) {
    return {
      ok: false,
      stdout: '',
      stderr:
        'Este ejercicio es una aplicación web (Flask) que necesita un servidor en ejecución.\n' +
        'No puede ejecutarse dentro del navegador con Pyodide, pero puedes revisar su código.',
      durationMs: 0,
    };
  }

  const py = await getPyodide(onProgress);

  const out: string[] = [];
  const err: string[] = [];
  py.setStdout({ batched: (s: string) => out.push(s) });
  py.setStderr({ batched: (s: string) => err.push(s) });

  // Alimenta input() con el stdin proporcionado; al agotarse, EOF.
  let stdinConsumed = false;
  py.setStdin({
    stdin: () => {
      if (stdinConsumed) return undefined;
      stdinConsumed = true;
      return stdin;
    },
    autoEOF: true,
  });

  let ok = true;
  try {
    await py.runPythonAsync(code);
  } catch (e: any) {
    ok = false;
    err.push(formatPythonError(e?.message ?? String(e)));
  } finally {
    // Restablece flujos por si la siguiente ejecución no los reconfigura
    py.setStdout({ batched: () => {} });
    py.setStderr({ batched: () => {} });
  }

  return {
    ok,
    stdout: out.join(''),
    stderr: err.join(''),
    durationMs: Math.round(performance.now() - started),
  };
}

/** Limpia el traceback interno de Pyodide para mostrar algo legible. */
function formatPythonError(message: string): string {
  const lines = message.split('\n');
  const start = lines.findIndex((l) => l.includes('Traceback (most recent call last)'));
  if (start >= 0) return lines.slice(start).join('\n');
  return message;
}
