import { TimeScrubber } from '@/components/pixikit/time-scrubber';

export default function Demo() {
  return (
    <TimeScrubber
      start={0}
      end={2592000000}
      markers={30}
      autoSweep
      accentColor="#7c3aed"
      ariaLabel="Restore point"
      width={640}
      height={36}
      fontSize={14}
    />
  );
}
