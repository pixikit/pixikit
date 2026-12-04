import { DotWave } from '@/components/effects/dot-wave';

export default function Demo() {
  return (
    <div className="grid place-items-center p-6">
      <DotWave
        columns={0}
        rows={0}
        width={640}
        height={300}
        dotSize={6}
        gap={10}
        color="#7c3aed"
        amplitude={8}
        duration={1.8}
        direction="right"
      />
    </div>
  );
}
