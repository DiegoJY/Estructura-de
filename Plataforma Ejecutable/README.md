# Plataforma Ejecutable · Estructura de Datos

Plataforma web educativa e interactiva para **compilar, ejecutar y visualizar** los
ejercicios de la clase de Estructura de Datos. Lee los ejercicios **en vivo** desde dos
repositorios de GitHub, los organiza jerárquicamente y permite ejecutarlos **directamente en
el navegador** (sin servidor) con una visualización animada para varias estructuras de datos.

Repositorios fuente:
- `ManAlighieri/Estructura-de-Datos-2026`
- `afearvel/Estructura-de-Datos`

## Características

- **Editor de código** con Monaco (el mismo motor de VS Code) y resaltado de Python.
- **Ejecución en el navegador** con Pyodide (Python compilado a WebAssembly). No necesita
  backend ni Docker: el código corre aislado en la pestaña, de forma segura.
- **Lectura dinámica desde GitHub**: al abrir, la app consulta la API de GitHub y descarga los
  ejercicios `.py` de ambos repos. El botón "Refrescar desde GitHub" vuelve a sincronizarlos.
- **Visualizadores interactivos** para ordenamiento, pilas, colas, cola circular, árboles
  binarios de búsqueda y arreglos (búsqueda lineal).
- **Sidebar jerárquico** (repositorio → práctica → ejercicio) con buscador y filtro por tema.
- **Modo oscuro / claro** estilo IDE.

## Stack

React + TypeScript + Vite · Tailwind CSS · Monaco Editor · Pyodide · Framer Motion · SVG · lucide-react.

## Cómo ejecutarla

Necesitas Node.js 18+ instalado. Desde esta carpeta:

```bash
npm install      # instala las dependencias (una sola vez)
npm run dev      # servidor de desarrollo: abre http://localhost:5173
```

Para generar la versión de producción:

```bash
npm run build    # genera la carpeta dist/
npm run preview  # sirve el build localmente para probarlo
```

> Requiere conexión a internet: los ejercicios se leen de GitHub, y Pyodide + Monaco se cargan
> desde un CDN. La primera ejecución de un programa descarga el intérprete de Python (~10 MB).

## Estructura del proyecto

```
src/
  components/             UI: TopBar, Sidebar, Dashboard, Workspace, CodeEditor, Console
  components/visualizers/ Visualizer + Sorting, Stack, Queue, CircularQueue, Tree, Array
  data/                  Agrupación de ejercicios y metadatos por tema
  hooks/                 useTheme, usePyodide
  lib/                   pyodideRunner, github (API), icons, utilidades de UI
  App.tsx                Orquestador principal
```

## Notas técnicas

- La clasificación por tema (ordenamiento, pilas, colas, etc.) y la descripción de cada
  ejercicio se infieren automáticamente del nombre y del contenido del archivo.
- Los proyectos Flask (carpetas `Proyecto` / `portafolio`) se muestran como **solo lectura**,
  ya que requieren un servidor y no pueden ejecutarse en el navegador.
