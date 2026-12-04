import { GradientText } from '@/components/effects/gradient-text';

export default function Demo() {
  return (
    <div className="grid place-items-center py-10 text-center">
      <GradientText
        as="h2"
        text="Ship it today"
        colors={['#2563eb', '#7c3aed', '#e8590c']}
        duration={6}
        variant="pan"
        angle={100}
        fontSize={64}
        fontWeight={600}
      />
    </div>
  );
}
