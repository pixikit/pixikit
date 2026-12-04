import { BandSlider } from '@/components/pixikit/band-slider';

export default function Demo() {
  return (
    <BandSlider
      defaultValue={12}
      min={1}
      max={50}
      step={1}
      bands={[
        { upTo: 5, label: 'Starter' },
        { upTo: 20, label: 'Team' },
        { upTo: 50, label: 'Scale' },
      ]}
      showLabels
      accentColor="#7c3aed"
      ariaLabel="Seats"
      width={520}
      trackHeight={10}
      fontSize={14}
    />
  );
}
