import { MagneticGrid } from '@/components/effects/magnetic-grid';

export default function Demo() {
  return (
    <div className="grid place-items-center p-8">
      <MagneticGrid
        columns={4}
        gap={12}
        reach={160}
        lift={8}
        scale={1.06}
        ringColor="#7c3aed"
        items={['Forms', 'Charts', 'Tables', 'Auth', 'Search', 'Upload', 'Maps', 'Chat', 'Docs', 'Billing', 'Inbox', 'Teams']}
        itemHeight={80}
        width={640}
      />
    </div>
  );
}
