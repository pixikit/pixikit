import { RollingNumber } from '@/components/pixikit/rolling-number';

export default function Demo() {
  return (
    <div className="grid place-items-center py-10">
      <RollingNumber
        value={12480}
        locale="en-US"
        formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
        duration={450}
        fontSize={96}
      />
    </div>
  );
}
