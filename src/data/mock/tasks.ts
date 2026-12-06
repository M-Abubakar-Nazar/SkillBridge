import type { SkillBridgeTask } from '@/types';

export const mockTasks: SkillBridgeTask[] = [
  {
    id: 'task-photo-1',
    learningPlanId: 'plan-alex-photography',
    title: 'Take five composition studies',
    description: 'Try leading lines, framing, and the rule of thirds.',
    status: 'done',
    dueDate: '2026-11-17',
    completedAt: '2026-11-16',
  },
  {
    id: 'task-photo-2',
    learningPlanId: 'plan-alex-photography',
    title: 'Photograph a subject in natural light',
    description: 'Capture the same subject at two different times of day.',
    status: 'in_progress',
    dueDate: '2026-12-07',
  },
  {
    id: 'task-figma-1',
    learningPlanId: 'plan-maya-figma',
    title: 'Sketch a mobile screen',
    description: 'Bring one screen idea to the next partner session.',
    status: 'todo',
    dueDate: '2026-12-09',
  },
];
