import { Scanline } from '@/components/effects/scanline';

export default function Demo() {
  return (
    <div className="grid place-items-center py-10">
      <Scanline
        color="#7c3aed"
        duration={1.8}
        delay={0.8}
        bandSize={40}
        opacity={0.9}
        blur={12}
        trigger="always"
        direction="down"
        easing="ease-in-out"
        width={560}
        height={280}
        lines={['$ npm run build', '✓ compiled', '✓ pages ready', 'done in 1.2s']}
      />
    </div>
  );
}
