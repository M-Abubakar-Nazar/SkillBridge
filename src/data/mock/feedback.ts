import type { Feedback } from '@/types';

export const mockFeedback: Feedback[] = [
  {
    id: 'feedback-photo-1',
    sessionId: 'session-photo-1',
    authorId: 'user-alex',
    recipientId: 'user-maya',
    rating: 5,
    comment: 'Maya made composition feel approachable and gave me ideas to practice.',
    createdAt: '2026-11-16T17:00:00.000Z',
  },
];
