import { ProductTour } from '@/components/marketing/demos/product-tour';

export default function Demo() {
  return (
    <ProductTour
      title="From first scan to a clean build"
      description="Four steps, each with its own screen. Click any step to take over."
      windowTitle="acme-shop"
      accentColor="#7c3aed"
      autoPlay
      loop
      stepDuration={4500}
      screenHeight={260}
      steps={[
        'Scan: Reads the whole project in one pass.',
        'Rank: Puts the one that matters first.',
        'Fix: One upgrade per package.',
        'Ship: The build passes and goes out.',
      ]}
      screens={[
        '$ scan ./acme-shop; reading 312 packages; checking 4 images; ✓ 4 need attention',
        'left-pad 1.3.0 [Fix now]; image-tools 0.32.1 [Fix soon]; http-client 1.6.0 [Plan]; schema-kit 3.22.0 [Later]',
        'left-pad 100%; image-tools 70%; http-client 40%; ✓ 3 upgrades planned',
        '$ deploy --prod; build passed; tests passed; ✓ live on acme-shop',
      ]}
    />
  );
}
