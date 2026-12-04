import { FlowDiagram } from '@/components/marketing/diagrams/flow';

const glyph = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

export default function Demo() {
  return (
    <FlowDiagram
      title="From cart to confirmation"
      description="An order passes through four services in under a second. Each one runs in its own space."
      nodes={[
        { id: 'shopper', title: 'Shopper', subtitle: 'any device', x: 0, y: 1, icon: glyph('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9c.9-3.8 3.6-6 7-6s6.1 2.2 7 6') },
        { id: 'store', title: 'Storefront', subtitle: 'edge cache', x: 1, y: 1, icon: glyph('M4 9h16l-1-5H5L4 9Zm0 0v11h16V9M9 20v-6h6v6') },
        { id: 'orders', title: 'Orders', subtitle: 'service', x: 2, y: 0, highlight: true, icon: glyph('M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6M9 12h6') },
        { id: 'payments', title: 'Payments', subtitle: 'service', x: 2, y: 1, highlight: true, icon: glyph('M3 6h18v12H3V6Zm0 4h18M7 15h3') },
        { id: 'ledger', title: 'Ledger', subtitle: 'primary store', x: 2, y: 2, icon: glyph('M5 5.5C5 4 8 3 12 3s7 1 7 2.5v13c0 1.5-3 2.5-7 2.5s-7-1-7-2.5v-13Zm0 0C5 7 8 8 12 8s7-1 7-2.5') },
        { id: 'mail', title: 'Receipts', subtitle: 'queue', x: 3, y: 0, icon: glyph('M3 6h18v12H3V6Zm0 0 9 7 9-7') },
      ]}
      links={[
        { from: 'shopper', to: 'store', label: 'HTTPS' },
        { from: 'store', to: 'orders' },
        { from: 'store', to: 'payments' },
        { from: 'payments', to: 'ledger' },
        { from: 'orders', to: 'mail', label: 'event' },
      ]}
      groups={[{ title: 'Order system', nodes: ['orders', 'payments', 'ledger'] }]}
      packetColor="#7c3aed"
      speed={1}
      playOn="view"
      layout="auto"
    />
  );
}
