import { BorderBeam } from '@/components/effects/border-beam';

export default function Demo() {
  return (
    <div className="grid place-items-center py-10">
      <BorderBeam
        colors={['#a78bfa', '#7c3aed', '#2563eb']}
        duration={3}
        borderWidth={1.5}
        radius={12}
        beamSize={20}
        width={480}
        height={220}
        title="Ship faster with less code"
        text="A light runs around the border to draw the eye."
      />
    </div>
  );
}
