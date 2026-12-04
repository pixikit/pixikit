import { WordRotator } from '@/components/pixikit/word-rotator';

export default function Demo() {
  return (
    <div className="grid place-items-center py-10">
      <h2 className="text-[72px] leading-[1.15] font-medium tracking-tight">
        Built for{' '}
        <WordRotator
          words={['teams', 'agents', 'designers', 'everyone']}
          interval={2400}
          duration={450}
          blur={5}
          color="#7c3aed"
          pauseOnHover
          fontSize={72}
        />
      </h2>
    </div>
  );
}
