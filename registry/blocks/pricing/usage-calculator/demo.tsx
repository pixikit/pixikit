import { UsageCalculator } from '@/components/marketing/pricing/usage-calculator';

export default function Demo() {
  return (
    <UsageCalculator
      title="Estimate your monthly bill"
      description="Set the numbers for your team. The first few of each are free, and every band after that costs less per unit."
      meters={[
        {
          id: 'members',
          label: 'Members',
          min: 1,
          max: 40,
          step: 1,
          defaultValue: 6,
          tiers: [
            { upTo: 2, unitPrice: 0 },
            { upTo: 15, unitPrice: 12 },
            { upTo: null, unitPrice: 9 },
          ],
        },
        {
          id: 'projects',
          label: 'Projects',
          min: 1,
          max: 100,
          step: 1,
          defaultValue: 10,
          tiers: [
            { upTo: 5, unitPrice: 0 },
            { upTo: null, unitPrice: 2 },
          ],
        },
        {
          id: 'minutes',
          label: 'Build minutes',
          min: 0,
          max: 20000,
          step: 500,
          defaultValue: 4000,
          unit: 'min',
          tiers: [
            { upTo: 2000, unitPrice: 0 },
            { upTo: null, unitPrice: 0.004 },
          ],
        },
      ]}
      currency="USD"
      locale="en-US"
      period="month"
      baseFee={0}
      note="Sample prices for this demo. Taxes are added at checkout."
      cta={{ label: 'Start a project', href: '#' }}
      labels={{ total: 'Estimated monthly', base: 'Base fee', free: 'Free', each: 'each' }}
      accentColor="#7c3aed"
    />
  );
}
