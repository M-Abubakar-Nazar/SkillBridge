import type { SessionPreference } from '@/types';

export interface MockRecommendation {
  partnerId: string;
  compatibilityPercent: number;
  sessionPreference: SessionPreference;
}

export const mockRecommendations: readonly MockRecommendation[] = [
  {
    partnerId: 'user-alex',
    compatibilityPercent: 94,
    sessionPreference: 'Both',
  },
  {
    partnerId: 'user-maya',
    compatibilityPercent: 89,
    sessionPreference: 'Online',
  },
  {
    partnerId: 'user-jordan',
    compatibilityPercent: 86,
    sessionPreference: 'Offline',
  },
];
