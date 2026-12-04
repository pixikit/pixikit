import { CardRail } from '@/components/marketing/features/card-rail';

const glyph = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

export default function Demo() {
  return (
    <CardRail
      title="From inbox to invoice"
      description="Fernway handles the paperwork of a small studio, one step at a time."
      cards={[
        {
          title: 'Capture',
          description: 'Forward a receipt or a quote and it is filed on its own.',
          icon: glyph('M4 6h16v12H4V6Zm0 0 8 6 8-6'),
          screen: ['receipt_0412.pdf', 'filed under Travel', '€84.20 · 12 Apr'],
        },
        {
          title: 'Match',
          description: 'Every payment is paired with the document it belongs to.',
          icon: glyph('M8 7h11M5 12h14M8 17h11M4 7h.01M4 17h.01'),
          screen: ['42 payments', '40 matched', '2 need a look'],
        },
        {
          title: 'Invoice',
          description: 'Turn tracked hours into an invoice in two clicks.',
          icon: glyph('M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21V3Zm3 5h4M10 12h4'),
          screen: ['INV-2031 draft', '18.5 h · Harbor & Co', 'sent 09:14'],
        },
        {
          title: 'Remind',
          description: 'A polite nudge goes out when an invoice is late.',
          icon: glyph('M6 16V11a6 6 0 1 1 12 0v5l2 2H4l2-2Zm4 4h4'),
          screen: ['INV-2027 · 7 days late', 'reminder sent', 'paid 2 days later'],
        },
        {
          title: 'Close the month',
          description: 'One export your accountant can open without questions.',
          icon: glyph('M4 4h16v16H4V4Zm0 6h16M10 4v16'),
          screen: ['March 2026', '118 lines · balanced', 'export.csv ready'],
        },
      ]}
      cardWidth={290}
      accentColor="#7c3aed"
      prevLabel="Previous"
      nextLabel="Next"
    />
  );
}
