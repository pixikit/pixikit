import { MarchingBorder } from '@/components/effects/marching-border';

export default function Demo() {
  return (
    <div className="grid place-items-center py-10">
      <MarchingBorder
        dash={6}
        gap={6}
        speed={20}
        radius={12}
        strokeWidth={1.5}
        corners
        cornerSize={12}
        width={560}
        height={300}
        label="Drop a file here"
      />
    </div>
  );
}
