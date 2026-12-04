import { SpotlightText } from '@/components/effects/spotlight-text';

export default function Demo() {
  return (
    <div className="w-full py-10">
      <SpotlightText
        text="Spotlight"
        radius={160}
        strokeColor="var(--muted-foreground)"
        fillColor="currentColor"
        fontSize={160}
        fontFamily="inherit"
        fontWeight={700}
        riseOnScroll={false}
      />
    </div>
  );
}
