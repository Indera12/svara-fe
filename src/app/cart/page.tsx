'use client';

import OutfitBuilder from '../../OutfitBuilder';

export default function CartPage() {
  return (
    <OutfitBuilder
      initialSection="cart"
      onExit={() => {
        if (typeof window !== 'undefined') window.location.assign('/');
      }}
      onTimerStateChange={() => undefined}
    />
  );
}
