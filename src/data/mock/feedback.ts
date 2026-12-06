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
  {
    id: 'feedback-maya-alex-photo',
    sessionId: 'session-photo-1',
    authorId: 'user-maya',
    recipientId: 'user-alex',
    rating: 5,
    comment: 'Your framing is improving. Keep practicing with natural light and look for clear focal points.',
    createdAt: '2026-11-16T17:15:00.000Z',
  },
];
