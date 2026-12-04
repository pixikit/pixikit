import { MorphingHeader } from '@/components/pixikit/morphing-header';

export default function Demo() {
  return (
    <MorphingHeader
      morphed
      threshold={24}
      maxWidth={560}
      height={60}
      fontSize={15}
      radius={14}
      blur={12}
      offset={10}
      brand="Lumen"
      links={['Docs', 'Pricing', 'Blog']}
      cta="Get started"
    />
  );
}
