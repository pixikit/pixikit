import { RippleText } from '@/components/effects/ripple-text';

export default function Demo() {
  return (
    <div className="w-full py-8">
      <RippleText
        text="Pixi"
        color="currentColor"
        rippleColor="#7c3aed"
        dotSize={4}
        spacing={6}
        dotShape="circle"
        damping={0.965}
        width={720}
        height={280}
        fontFamily="inherit"
        fontWeight={800}
      />
    </div>
  );
}
