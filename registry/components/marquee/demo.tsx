import { Marquee } from '@/components/pixikit/marquee';

export default function Demo() {
  return (
    <div className="w-full py-10">
      <Marquee
        items={['Analytics', 'Billing', 'Search', 'Storage', 'Auth', 'Queues', 'Webhooks', 'Edge cache']}
        direction="left"
        speed={40}
        gap={12}
        pauseOnHover
        fade
        draggable
        fontSize={18}
      />
    </div>
  );
}
