import type { Session } from '@/types';

export const mockSessions: Session[] = [
  {
    id: 'session-photo-1',
    learningPlanId: 'plan-alex-photography',
    partnerId: 'user-maya',
    scheduledAt: '2026-11-16T16:00:00.000Z',
    durationMinutes: 45,
    status: 'completed',
    mode: 'Offline',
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
    mode: 'Offline',
    location: 'Student commons',
  },
  {
    id: 'session-figma-1',
    learningPlanId: 'plan-maya-figma',
    partnerId: 'user-alex',
    scheduledAt: '2026-12-10T14:30:00.000Z',
    durationMinutes: 45,
    status: 'scheduled',
    mode: 'Online',
    location: 'Online, shared workspace',
  },
];
