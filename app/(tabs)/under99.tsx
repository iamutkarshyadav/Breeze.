import React from 'react';
import { BudgetFeedView } from '@/components/BudgetFeedView';

export default function Under99TabScreen() {
  return <BudgetFeedView initialTier="under-99" showBackButton={false} />;
}
