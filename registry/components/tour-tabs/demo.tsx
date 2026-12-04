import { TourTabs } from '@/components/pixikit/tour-tabs';

export default function Demo() {
  return (
    <TourTabs
      tabs={[
        'Plan: Sketch the flow and agree on what ships first.',
        'Review: One pass over every draft with notes where they belong.',
        'Release: Turn it on for everyone one region at a time.',
      ]}
      duration={3000}
      autoPlay
      loop
      orientation="horizontal"
      fontSize={16}
      width={640}
      height={140}
    />
  );
}
