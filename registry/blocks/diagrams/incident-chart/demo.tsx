import { IncidentChart } from '@/components/marketing/diagrams/incident-chart';

export default function Demo() {
  return (
    <IncidentChart
      title="A quiet night, with one exception"
      description="Response times stay flat until a deploy at 01:40 slows the checkout. The alert and the rollback arrive in step with the line."
      data={[210, 204, 215, 208, 212, 206, 218, 640, 820, 790, 805, 760, 230, 214, 209, 216, 205, 211]}
      xLabels={['01:00', '01:20', '01:40', '02:00', '02:20']}
      events={[
        { at: 8, label: '01:41 slow checkout', tone: 'alert' },
        { at: 12, label: '01:46 rolled back', tone: 'ok' },
      ]}
      messages={[
        { text: 'Checkout is answering in 820 ms, four times slower than usual.', afterEvent: 0 },
        { text: 'The 01:40 deploy was rolled back.', afterEvent: 1 },
        { text: 'Response times are back to 210 ms.', afterEvent: 1 },
      ]}
      chartLabel="checkout · response time (ms)"
      panelLabel="On-call · Northwind"
      height={220}
      lineColor="currentColor"
      alertColor="#dc2626"
      okColor="#16a34a"
      duration={8}
      loop
      playOn="view"
    />
  );
}
