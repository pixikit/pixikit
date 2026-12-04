import { Aurora } from '@/components/effects/aurora';

export default function Demo() {
  return (
    <Aurora
      colors={['#2563eb', '#7c3aed', '#f0abfc']}
      blur={40}
      speed={1}
      opacity={0.55}
      width={640}
      height={320}
      title="Build in the open air"
      text="Soft colour that drifts behind your content."
      className="border border-border"
    />
  );
}
