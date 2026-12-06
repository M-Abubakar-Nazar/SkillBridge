import type { ExchangeRequest } from '@/types';

export const mockExchangeRequests: ExchangeRequest[] = [
  {
    id: 'request-alex-maya',
    requesterId: 'user-alex',
    recipientId: 'user-maya',
    offeringSkillId: 'skill-figma',
    seekingSkillId: 'skill-photography',
    message: 'I can help you get started with Figma in exchange for photography basics.',
    status: 'pending',
    createdAt: '2026-11-18T15:00:00.000Z',
  },
  {
    id: 'request-maya-alex',
    requesterId: 'user-maya',
    recipientId: 'user-alex',
    offeringSkillId: 'skill-photography',
    seekingSkillId: 'skill-figma',
    message: 'Would you like to trade a short intro session for each skill?',
    status: 'accepted',
    createdAt: '2026-11-12T10:30:00.000Z',
  },
  {
    id: 'request-jordan-alex',
    requesterId: 'user-jordan',
    recipientId: 'user-alex',
    offeringSkillId: 'skill-javascript',
    seekingSkillId: 'skill-prototyping',
    message: 'I can walk you through JavaScript fundamentals.',
    status: 'completed',
    createdAt: '2026-10-20T09:00:00.000Z',
  },
];
