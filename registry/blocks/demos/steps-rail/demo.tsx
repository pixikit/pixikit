import { StepsRail } from '@/components/marketing/demos/steps-rail';

export default function Demo() {
  return (
    <StepsRail
      title="Up and running in four steps"
      description="Create an account, choose a plan, check out and open your console."
      steps={[
        'Create an account: One sign-in for the dashboard and every tool in it.',
        'Choose a plan: Name your workspace and pick a region.',
        'Start a trial: Add a card and start when you are ready.',
        'Open your console: Your workspace is set up and waiting for you.',
      ]}
      artHeight={190}
      stepDelay={900}
      accentColor="#7c3aed"
      playOn="view"
    />
  );
}
