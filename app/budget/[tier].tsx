import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { BudgetFeedView, type BudgetTier } from '@/components/BudgetFeedView';

export default function BudgetTierScreen() {
  const { tier } = useLocalSearchParams<{ tier: string }>();
  const resolved: BudgetTier =
    tier === 'under-50'
      ? 'under-50'
      : tier === 'under-30'
      ? 'under-30'
      : 'under-99';

  return <BudgetFeedView initialTier={resolved} showBackButton />;
}
