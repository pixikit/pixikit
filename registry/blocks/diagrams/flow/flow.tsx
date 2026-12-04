'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** A box in the diagram, placed on a grid of columns (x) and rows (y). */
export type FlowDiagramNode = {
  id: string;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  x: number;
  y: number;
  highlight?: boolean;
};

/** A wire from one node to another, with packets running from `from` to `to`. */
export type FlowDiagramLink = { from: string; to: string; label?: string };

/** A frame drawn around a set of nodes. */
export type FlowDiagramGroup = { title: string; nodes: string[] };

export type FlowDiagramProps = {
  /** The heading above the diagram. Leave empty for none. */
  title?: string;
  /** The line under the heading. Leave empty for none. */
  description?: string;
  /** The boxes, each at a column (x) and row (y) of the wide layout. Unset shows the built-in example. */
  nodes?: FlowDiagramNode[];
  /** The wires between nodes, by id. */
  links?: FlowDiagramLink[];
  /** Frames drawn around sets of nodes. */
  groups?: FlowDiagramGroup[];
  /** The built-in example's node titles, in order (used when nodes is not set). */
  nodeTitles?: string[];
  /** The built-in example's node subtitles, in order (used when nodes is not set). */
  nodeSubtitles?: string[];
  /** The built-in example's label on its first wire (used when links is not set). */
  linkLabel?: string;
  /** The built-in example's frame title (used when groups is not set). */
  groupTitle?: string;
  /** The packets, the frames and the highlighted nodes. */
  packetColor?: string;
  /** How fast the packets travel; 1 is the normal pace. */
  speed?: number;
  /** When the packets run: while on screen, while pointed at (on screen on touch screens), or always. */
  playOn?: 'view' | 'hover' | 'always';
  /** Wide left to right, tall top to bottom, or auto: tall when the block is narrower than 672px. */
  layout?: 'auto' | 'wide' | 'tall';
  /** A node's width in the wide layout, in diagram units. */
  nodeWidth?: number;
  /** The space between columns in the wide layout. */
  columnGap?: number;
  /** The space between rows. */
  rowGap?: number;
  /** What screen readers announce. Defaults to a sentence built from the links. */
  ariaLabel?: string;
  className?: string;
};

type Box = { node: FlowDiagramNode; x: number; y: number; w: number; h: number };
type Frame = { title: string; x: number; y: number; w: number; h: number };
type Wire = { key: string; d: string; mx: number; my: number; label?: string };
type Drawing = { boxes: Box[]; frames: Frame[]; wires: Wire[]; box: [number, number, number, number] };

const NODE_H = 56;
const TALL_W = 340;
const TALL_GAP = 12;
const FRAME_X = 16;
const FRAME_TOP = 36;
const FRAME_BOTTOM = 16;
const KF = 'pk-diagrams-flow-march';

const icon = (path: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {path}
  </svg>
);

const DEFAULT_NODES: FlowDiagramNode[] = [
  {
    id: 'users',
    title: 'Your users',
    subtitle: 'web and mobile',
    x: 0,
    y: 1,
    icon: icon(
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.6.8 2.6 2.6 3 5.2" />
      </>,
    ),
  },
  {
    id: 'gateway',
    title: 'Gateway',
    subtitle: 'front door',
    x: 1,
    y: 1,
    icon: icon(
      <>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M9 21v-6h6v6M8 8h8" />
      </>,
    ),
  },
  {
    id: 'app-1',
    title: 'App',
    subtitle: 'instance 1',
    x: 2,
    y: 0,
    highlight: true,
    icon: icon(<path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 0v18M4 7.5l8 4.5 8-4.5" />),
  },
  {
    id: 'app-2',
    title: 'App',
    subtitle: 'instance 2',
    x: 2,
    y: 1,
    highlight: true,
    icon: icon(<path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 0v18M4 7.5l8 4.5 8-4.5" />),
  },
  {
    id: 'db',
    title: 'Database',
    subtitle: 'primary',
    x: 2,
    y: 2,
    icon: icon(
      <>
        <ellipse cx="12" cy="5.5" rx="7" ry="2.5" />
        <path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" />
      </>,
    ),
  },
];

const DEFAULT_LINKS: FlowDiagramLink[] = [
  { from: 'users', to: 'gateway', label: 'HTTPS' },
  { from: 'gateway', to: 'app-1' },
  { from: 'gateway', to: 'app-2' },
  { from: 'app-2', to: 'db' },
];

const DEFAULT_GROUPS: FlowDiagramGroup[] = [{ title: 'Your workspace', nodes: ['app-1', 'app-2', 'db'] }];

const fit = (text: string, room: number, charWidth: number) => {
  const max = Math.max(1, Math.floor(room / charWidth));
  return text.length > max ? `${text.slice(0, Math.max(1, max - 1))}…` : text;
};

function wideBoxes(nodes: FlowDiagramNode[], nodeWidth: number, columnGap: number, rowGap: number): Box[] {
  return nodes.map((node) => ({
    node,
    x: node.x * (nodeWidth + columnGap),
    y: node.y * (NODE_H + rowGap),
    w: nodeWidth,
    h: NODE_H,
  }));
}

/** The same nodes top to bottom: each column becomes rows of at most two, frames get room. */
function tallBoxes(nodes: FlowDiagramNode[], groups: FlowDiagramGroup[], rowGap: number): Box[] {
  const gap = Math.max(rowGap, 36);
  const columns = [...new Set(nodes.map((n) => n.x))].sort((a, b) => a - b);
  const placed = new Set<string>();
  const started = new Set<FlowDiagramGroup>();
  const out: Box[] = [];
  let y = 0;
  for (const column of columns) {
    const inColumn = nodes.filter((n) => n.x === column).sort((a, b) => a.y - b.y);
    for (let i = 0; i < inColumn.length; i += 2) {
      const row = inColumn.slice(i, i + 2);
      const opening = groups.filter((g) => !started.has(g) && row.some((n) => g.nodes.includes(n.id)));
      if (opening.length && out.length) y += FRAME_TOP - gap / 2;
      opening.forEach((g) => started.add(g));
      const w = row.length === 1 ? TALL_W : (TALL_W - TALL_GAP) / 2;
      row.forEach((node, k) => {
        out.push({ node, x: k * (w + TALL_GAP), y, w, h: NODE_H });
        placed.add(node.id);
      });
      y += NODE_H + gap;
      const closing = groups.filter((g) => started.has(g) && g.nodes.every((id) => placed.has(id)));
      if (closing.length) y += FRAME_BOTTOM;
      closing.forEach((g) => started.delete(g));
    }
  }
  return out;
}

function wireBetween(a: Box, b: Box, tall: boolean) {
  const apartX = b.x >= a.x + a.w || b.x + b.w <= a.x;
  const apartY = b.y >= a.y + a.h || b.y + b.h <= a.y;
  const across = tall ? !apartY : apartX;
  if (across) {
    const right = b.x >= a.x;
    const x1 = right ? a.x + a.w : a.x;
    const x2 = right ? b.x : b.x + b.w;
    const y1 = a.y + a.h / 2;
    const y2 = b.y + b.h / 2;
    const c = (x1 + x2) / 2;
    return { d: `M${x1} ${y1}C${c} ${y1} ${c} ${y2} ${x2} ${y2}`, mx: c, my: (y1 + y2) / 2 };
  }
  const down = b.y >= a.y;
  const y1 = down ? a.y + a.h : a.y;
  const y2 = down ? b.y : b.y + b.h;
  const x1 = a.x + a.w / 2;
  const x2 = b.x + b.w / 2;
  const c = (y1 + y2) / 2;
  return { d: `M${x1} ${y1}C${x1} ${c} ${x2} ${c} ${x2} ${y2}`, mx: (x1 + x2) / 2, my: c };
}

function draw(boxes: Box[], links: FlowDiagramLink[], groups: FlowDiagramGroup[], tall: boolean): Drawing {
  const byId = new Map(boxes.map((b) => [b.node.id, b]));
  const frames: Frame[] = groups.flatMap((group) => {
    const inside = group.nodes.map((id) => byId.get(id)).filter((b): b is Box => Boolean(b));
    if (!inside.length) return [];
    const x = Math.min(...inside.map((b) => b.x)) - FRAME_X;
    const y = Math.min(...inside.map((b) => b.y)) - FRAME_TOP;
    const w = Math.max(...inside.map((b) => b.x + b.w)) + FRAME_X - x;
    const h = Math.max(...inside.map((b) => b.y + b.h)) + FRAME_BOTTOM - y;
    return [{ title: group.title, x, y, w, h }];
  });
  const wires: Wire[] = links.flatMap((link, i) => {
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    return a && b ? [{ key: `${link.from}-${link.to}-${i}`, label: link.label, ...wireBetween(a, b, tall) }] : [];
  });
  const all = [...boxes, ...frames];
  const minX = Math.min(0, ...all.map((r) => r.x)) - 4;
  const minY = Math.min(0, ...all.map((r) => r.y)) - 4;
  const maxX = Math.max(...all.map((r) => r.x + r.w)) + 4;
  const maxY = Math.max(...all.map((r) => r.y + r.h)) + 4;
  return { boxes, frames, wires, box: [minX, minY, maxX - minX, maxY - minY] };
}

/** Nodes, wires and packets that travel along them, with a tall layout for phones. */
export function FlowDiagram({
  title = 'How a request travels',
  description = 'Every hop from the people using your product to the data behind it.',
  nodes: nodesProp,
  links: linksProp,
  groups: groupsProp,
  nodeTitles = ['Your users', 'Gateway', 'App', 'App', 'Database'],
  nodeSubtitles = ['web and mobile', 'front door', 'instance 1', 'instance 2', 'primary'],
  linkLabel = 'HTTPS',
  groupTitle = 'Your workspace',
  packetColor = '#7c3aed',
  speed = 1,
  playOn = 'view',
  layout = 'auto',
  nodeWidth = 168,
  columnGap = 64,
  rowGap = 24,
  ariaLabel,
  className,
}: FlowDiagramProps) {
  const root = useRef<HTMLDivElement>(null);
  const [env, setEnv] = useState({ ready: false, reduce: false, hover: true });
  const [visible, setVisible] = useState(false);
  const [pointed, setPointed] = useState(false);

  useEffect(() => {
    setEnv({
      ready: true,
      reduce: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      hover: window.matchMedia('(hover: hover)').matches,
    });
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const playing =
    env.ready && !env.reduce && (playOn === 'always' || (playOn === 'hover' && env.hover ? pointed : visible));

  const titlesKey = JSON.stringify(nodeTitles);
  const subtitlesKey = JSON.stringify(nodeSubtitles);
  const nodes = useMemo(() => {
    const titles = JSON.parse(titlesKey) as string[];
    const subtitles = JSON.parse(subtitlesKey) as string[];
    return (
      nodesProp ??
      DEFAULT_NODES.map((n, i) => ({
        ...n,
        title: titles[i]?.trim() || n.title,
        subtitle: i < subtitles.length ? subtitles[i].trim() : n.subtitle,
      }))
    );
  }, [nodesProp, titlesKey, subtitlesKey]);
  const links = useMemo(
    () => linksProp ?? DEFAULT_LINKS.map((l, i) => (i === 0 ? { ...l, label: linkLabel.trim() || undefined } : l)),
    [linksProp, linkLabel],
  );
  const groups = useMemo(
    () => groupsProp ?? DEFAULT_GROUPS.map((g) => ({ ...g, title: groupTitle.trim() })),
    [groupsProp, groupTitle],
  );

  const wide = useMemo(
    () => draw(wideBoxes(nodes, nodeWidth, columnGap, rowGap), links, groups, false),
    [nodes, links, groups, nodeWidth, columnGap, rowGap],
  );
  const tall = useMemo(() => draw(tallBoxes(nodes, groups, rowGap), links, groups, true), [nodes, links, groups, rowGap]);

  const titles = new Map(nodes.map((n) => [n.id, n.title]));
  const label =
    ariaLabel ||
    `Flow diagram: ${links.map((l) => `${titles.get(l.from) ?? l.from} to ${titles.get(l.to) ?? l.to}`).join(', ')}.`;
  const duration = 1 / Math.max(speed, 0.05);

  const svg = (d: Drawing, kind: 'wide' | 'tall') => (
    <svg
      viewBox={d.box.join(' ')}
      aria-hidden
      className={cn(
        'mx-auto block h-auto w-full overflow-visible',
        layout === 'auto' && (kind === 'wide' ? 'hidden @2xl:block' : '@2xl:hidden'),
      )}
      style={{ maxWidth: d.box[2] }}
    >
      {d.frames.map((f) => (
        <g key={`${f.title}-${f.x}-${f.y}`}>
          <rect
            x={f.x}
            y={f.y}
            width={f.w}
            height={f.h}
            rx={14}
            strokeWidth={1.25}
            style={{
              fill: `color-mix(in srgb, ${packetColor} 5%, var(--card))`,
              stroke: `color-mix(in srgb, ${packetColor} 70%, transparent)`,
            }}
          />
          <text x={f.x + 14} y={f.y + 22} className="fill-muted-foreground font-mono text-[10.5px]">
            {fit(f.title, f.w - 28, 6.4)}
          </text>
        </g>
      ))}
      {d.wires.map((w) => (
        <path key={w.key} d={w.d} className="fill-none stroke-muted-foreground/35 [stroke-width:1.5]" />
      ))}
      {d.wires.map((w, i) => (
        <path
          key={`p-${w.key}`}
          d={w.d}
          stroke={packetColor}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray="4 16"
          className="fill-none transition-opacity duration-500"
          style={{
            opacity: playing ? 1 : 0,
            animation: playing ? `${KF} ${duration}s linear ${-i * 0.17 * duration}s infinite` : undefined,
          }}
        />
      ))}
      {d.wires.map((w) =>
        w.label ? (
          <g key={`l-${w.key}`} transform={`translate(${w.mx} ${w.my})`}>
            <rect
              x={-(w.label.length * 6.1 + 14) / 2}
              y={-9}
              width={w.label.length * 6.1 + 14}
              height={18}
              rx={9}
              className="fill-background stroke-border"
            />
            <text y={3.5} textAnchor="middle" className="fill-muted-foreground font-mono text-[10px]">
              {w.label}
            </text>
          </g>
        ) : null,
      )}
      {d.boxes.map(({ node, x, y, w, h }) => {
        const tx = x + (node.icon ? 50 : 14);
        const room = x + w - 10 - tx;
        return (
          <g key={node.id}>
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              rx={12}
              className={cn('fill-card', !node.highlight && 'stroke-border')}
              strokeWidth={node.highlight ? 1.5 : 1}
              style={
                node.highlight
                  ? {
                      stroke: packetColor,
                      filter: `drop-shadow(0 0 10px color-mix(in srgb, ${packetColor} 30%, transparent))`,
                    }
                  : undefined
              }
            />
            {node.icon && (
              <foreignObject x={x + 12} y={y + h / 2 - 14} width={28} height={28}>
                <div className="flex size-7 items-center justify-center rounded-lg border border-border bg-muted text-foreground [&>svg]:size-4">
                  {node.icon}
                </div>
              </foreignObject>
            )}
            <text
              x={tx}
              y={node.subtitle ? y + h / 2 - 3 : y + h / 2 + 4.5}
              className="fill-foreground text-[13px] font-medium"
            >
              {fit(node.title, room, 7.2)}
            </text>
            {node.subtitle && (
              <text x={tx} y={y + h / 2 + 13} className="fill-muted-foreground font-mono text-[10.5px]">
                {fit(node.subtitle, room, 6.4)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );

  return (
    <section data-slot="flow-diagram" className={cn('w-full py-16 text-foreground sm:py-24', className)}>
      <style>{`@keyframes ${KF}{to{stroke-dashoffset:-40}}`}</style>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {(title || description) && (
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
            {title && <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>}
            {description && (
              <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground">{description}</p>
            )}
          </div>
        )}
        <div
          ref={root}
          role="img"
          aria-label={label}
          onPointerEnter={() => setPointed(true)}
          onPointerLeave={() => setPointed(false)}
          className="@container rounded-2xl border border-border bg-background p-4 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] sm:p-6"
        >
          {layout !== 'tall' && svg(wide, 'wide')}
          {layout !== 'wide' && svg(tall, 'tall')}
        </div>
      </div>
    </section>
  );
}
