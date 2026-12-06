import type { Milestone } from '@/types';

export const mockMilestones: Milestone[] = [
  {
    id: 'milestone-photo-1',
    learningPlanId: 'plan-alex-photography',
    title: 'Explore composition',
    description: 'Create a small set of photos using three composition techniques.',
    status: 'completed',
    dueDate: '2026-11-17',
    completedAt: '2026-11-16',
  },
  {
    id: 'milestone-photo-2',
    learningPlanId: 'plan-alex-photography',
    title: 'Practice natural light',
    description: 'Compare portraits taken in soft, direct, and back lighting.',
    status: 'in_progress',
    dueDate: '2026-12-08',
  },
  {
    id: 'milestone-figma-1',
    learningPlanId: 'plan-maya-figma',
    title: 'Build a first layout',
    description: 'Create a simple mobile screen using a consistent spacing system.',
    status: 'upcoming',
    dueDate: '2026-12-12',
  },
];
