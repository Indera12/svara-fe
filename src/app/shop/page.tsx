'use client';

import OutfitBuilder from '../../OutfitBuilder';

export default function ShopPage() {
  return (
    <OutfitBuilder
      initialSection="dress"
      onExit={() => {
        if (typeof window !== 'undefined') window.location.assign('/');
      }}
      onTimerStateChange={() => undefined}
    />
  );
}
