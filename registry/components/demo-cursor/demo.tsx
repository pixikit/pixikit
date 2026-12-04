import { DemoCursor } from '@/components/pixikit/demo-cursor';

export default function Demo() {
  return (
    <DemoCursor
      loop
      speed={1}
      color="currentColor"
      cursor="arrow"
      cursorSize={24}
      width={520}
      height={300}
      heading="Ship the March release notes?"
      options={['Notify the team', 'Post to the changelog']}
      action="Approve"
    />
  );
}
