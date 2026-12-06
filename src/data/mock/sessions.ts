import type { Session } from '@/types';

export const mockSessions: Session[] = [
  {
    id: 'session-photo-1',
    learningPlanId: 'plan-alex-photography',
    partnerId: 'user-maya',
    scheduledAt: '2026-11-16T16:00:00.000Z',
    durationMinutes: 45,
    status: 'completed',
    location: 'Campus library',
    notes: 'Practiced framing and the rule of thirds.',
  },
  {
    id: 'session-photo-2',
    learningPlanId: 'plan-alex-photography',
    partnerId: 'user-maya',
    scheduledAt: '2026-12-08T17:00:00.000Z',
    durationMinutes: 60,
    status: 'scheduled',
    location: 'Student commons',
  },
  {
    id: 'session-figma-1',
    learningPlanId: 'plan-maya-figma',
    partnerId: 'user-alex',
    scheduledAt: '2026-12-10T14:30:00.000Z',
    durationMinutes: 45,
    status: 'scheduled',
    location: 'Online, shared workspace',
  },
];
