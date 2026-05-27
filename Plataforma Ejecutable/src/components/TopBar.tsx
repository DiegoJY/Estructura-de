import { Home, Moon, Sun, Github, Terminal } from 'lucide-react';

interface Props {
  isDark: boolean;
  onToggleTheme: () => void;
  onHome: () => void;
  inWorkspace: boolean;
}

export default function TopBar({ isDark, onToggleTheme, onHome, inWorkspace }: Props) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-line bg-elev px-3">
      <button
        onClick={onHome}
        className="flex items-center gap-2.5 rounded-md px-1.5 py-1 text-left transition-colors hover:bg-hover"
        aria-label="Ir al inicio"
      >
        <span className="grid h-7 w-7 place-items-center rounded-md bg-accent/15 text-accent ring-1 ring-accent/30">
          <Terminal className="h-4 w-4" />
        </span>
        <span className="leading-tight">
          <span className="block text-sm font-semibold text-fg">Plataforma Ejecutable</span>
          <span className="block text-2xs text-muted">Estructura de Datos · UAZ</span>
        </span>
      </button>

      <div className="flex-1" />

      {inWorkspace && (
        <button
          onClick={onHome}
          className="hidden items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-xs font-medium text-dim transition-colors hover:bg-hover hover:text-fg sm:flex"
        >
          <Home className="h-3.5 w-3.5" />
          Inicio
        </button>
      )}

      <a
        href="https://github.com/ManAlighieri/Estructura-de-Datos-2026"
        target="_blank"
        rel="noreferrer"
        className="hidden items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-xs font-medium text-dim transition-colors hover:bg-hover hover:text-fg sm:flex"
        title="Ver repositorios en GitHub"
      >
        <Github className="h-3.5 w-3.5" />
        GitHub
      </a>

      <button
        onClick={onToggleTheme}
        className="grid h-8 w-8 place-items-center rounded-md border border-line text-dim transition-colors hover:bg-hover hover:text-fg"
        aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        title={isDark ? 'Modo claro' : 'Modo oscuro'}
      >
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
    </header>
  );
}
