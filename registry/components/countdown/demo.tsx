import { Countdown } from '@/components/pixikit/countdown';

export default function Demo() {
  return (
    <div className="grid place-items-center py-10">
      <Countdown labels={['days', 'hours', 'min', 'sec']} showDays fontSize={48} />
    </div>
  );
}
