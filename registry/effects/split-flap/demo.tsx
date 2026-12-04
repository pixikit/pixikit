import { SplitFlap } from '@/components/effects/split-flap';

export default function Demo() {
  return (
    <div className="grid place-items-center py-10">
      <SplitFlap
        words={['DEPART', 'ARRIVE', 'BOARD', 'ON TIME']}
        flipDuration={90}
        stagger={60}
        hold={2200}
        size={84}
      />
    </div>
  );
}
