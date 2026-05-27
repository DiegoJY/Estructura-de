import {
  ArrowUpDown,
  AlignJustify,
  RotateCw,
  GitFork,
  Link as LinkIcon,
  Repeat,
  Grid3x3,
  Grid2x2,
  Globe,
  Code2,
  Layers,
  type LucideIcon,
} from 'lucide-react';

/** Mapa nombre -> componente de ícono usado por los temas. */
const ICONS: Record<string, LucideIcon> = {
  ArrowUpDown,
  AlignJustify,
  RotateCw,
  GitFork,
  Link: LinkIcon,
  Repeat,
  Grid3x3,
  Grid2x2,
  Globe,
  Code2,
  Layers,
};

export function TopicIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Cmp = ICONS[name] ?? Code2;
  return <Cmp className={className} />;
}
