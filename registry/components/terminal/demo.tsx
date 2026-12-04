import { Terminal } from '@/components/pixikit/terminal';

export default function Demo() {
  return (
    <Terminal
      title="~/acme-store"
      lines={[
        '$ npx pixikit add split-flap',
        'Resolving split-flap',
        '✓ components/pixikit/split-flap.tsx',
        '✓ components/pixikit/split-flap.css',
        '# Added 1 component in 0.8s',
      ]}
      typingSpeed={45}
      lineDelay={350}
      loop
      loopDelay={3000}
      startOnView
      theme="dark"
      prompt="$"
      width={600}
      fontSize={15}
    />
  );
}
