import { ComparisonLights } from '@/components/marketing/comparison/lights';

export default function Demo() {
  return (
    <ComparisonLights
      title="Quillnote and Paperstack, side by side"
      description="Both keep your team's notes in one place. Here is where they differ, and where we could not find an answer."
      ours={{ name: 'Quillnote' }}
      theirs={{ name: 'Paperstack' }}
      rows={[
        { label: 'Works offline', ours: 'yes', theirs: 'partly', note: 'Paperstack opens notes offline but cannot edit them.' },
        { label: 'Markdown export', ours: 'yes', theirs: 'yes' },
        { label: 'Self-hosting', ours: 'yes', theirs: 'no' },
        { label: 'Audit log', ours: 'partly', theirs: 'unknown', note: 'Ours covers edits and sharing, not sign-ins.' },
        { label: 'Per-seat pricing', ours: 'no', theirs: 'yes' },
      ]}
      labels={{ yes: 'Yes', partly: 'Partly', no: 'No', unknown: 'Unknown' }}
      vsLabel="vs"
      accentColor="#7c3aed"
    />
  );
}
