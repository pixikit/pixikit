import { DotMatrix } from '@/components/effects/dot-matrix';

export default function Demo() {
  return (
    <div className="grid place-items-center py-10">
      <DotMatrix text="40%" countUp duration={1.6} dotSize={20} gap={6} color="#2563eb" glow twinkle />
    </div>
  );
}
