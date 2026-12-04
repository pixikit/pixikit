import { SparkleBurst } from '@/components/effects/sparkle-burst';

export default function Demo() {
  return (
    <div className="grid place-items-center py-16">
      <SparkleBurst
        colors={['#7c3aed', '#a78bfa', '#2563eb', '#6366f1']}
        count={16}
        distance={120}
        duration={1100}
        label="Join the beta"
        width={320}
        height={72}
      />
    </div>
  );
}
