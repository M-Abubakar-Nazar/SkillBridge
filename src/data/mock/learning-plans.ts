import type { LearningPlan } from '@/types';

export const mockLearningPlans: LearningPlan[] = [
  {
    id: 'plan-alex-photography',
    learnerId: 'user-alex',
    partnerId: 'user-maya',
    skillId: 'skill-photography',
    title: 'Photography foundations',
    description: 'Practice composition, natural light, and a simple editing workflow.',
    status: 'in_progress',
    progressPercent: 40,
    startedAt: '2026-11-10',
    targetDate: '2026-12-20',
    sessionIds: ['session-photo-1', 'session-photo-2'],
    milestoneIds: ['milestone-photo-1', 'milestone-photo-2'],
  },
  {
    id: 'plan-maya-figma',
    learnerId: 'user-maya',
    partnerId: 'user-alex',
    skillId: 'skill-figma',
    title: 'Figma for visual storytellers',
    description: 'Learn the essentials of layout, components, and clickable prototypes.',
    status: 'in_progress',
    progressPercent: 25,
    startedAt: '2026-11-14',
    targetDate: '2026-12-28',
    sessionIds: ['session-figma-1'],
    milestoneIds: ['milestone-figma-1'],
  },
];
