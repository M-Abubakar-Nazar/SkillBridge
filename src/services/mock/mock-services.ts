import {
  mockExchangeRequests,
  mockFeedback,
  mockLearningPlans,
  mockMilestones,
  mockSessions,
  mockSkills,
  mockTasks,
  mockUsers,
} from '@/data/mock';
import type { CollectionService, SkillBridgeServices } from '@/services/contracts';

function createCollectionService<T extends { id: string }>(
  records: readonly T[],
): CollectionService<T> {
  return {
    async list() {
      return records.map((record) => ({ ...record }));
    },
    async getById(id) {
      const record = records.find((item) => item.id === id);
      return record ? { ...record } : undefined;
    },
  };
}

export function createMockSkillBridgeServices(): SkillBridgeServices {
  return {
    users: createCollectionService(mockUsers),
    skills: createCollectionService(mockSkills),
    exchangeRequests: createCollectionService(mockExchangeRequests),
    learningPlans: createCollectionService(mockLearningPlans),
    milestones: createCollectionService(mockMilestones),
    sessions: createCollectionService(mockSessions),
    tasks: createCollectionService(mockTasks),
    feedback: createCollectionService(mockFeedback),
  };
}

export const mockSkillBridgeServices = createMockSkillBridgeServices();
