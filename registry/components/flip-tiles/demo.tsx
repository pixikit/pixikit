import { FlipTiles } from '@/components/pixikit/flip-tiles';

export default function Demo() {
  return (
    <div className="grid place-items-center py-12">
      <FlipTiles
        items={['TS', 'UI', '3D', 'CSS', 'API', 'MCP', 'A11y', 'SSR', 'JS', 'UX', '2D', 'SVG', 'CLI', 'SDK', 'RTL', 'RSC']}
        columns={4}
        rows={2}
        interval={2500}
        flipDuration={700}
        tileSize={96}
        gap={14}
        showGrid
      />
    </div>
  );
}
