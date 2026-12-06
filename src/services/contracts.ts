import type {
  ExchangeRequest,
  Feedback,
  LearningPlan,
  Milestone,
  Session,
  Skill,
  SkillBridgeTask,
  User,
} from '@/types';

export interface CollectionService<T extends { id: string }> {
  list(): Promise<readonly T[]>;
  getById(id: string): Promise<T | undefined>;
}

export interface SkillBridgeServices {
  users: CollectionService<User>;
  skills: CollectionService<Skill>;
  exchangeRequests: CollectionService<ExchangeRequest>;
  learningPlans: CollectionService<LearningPlan>;
  milestones: CollectionService<Milestone>;
  sessions: CollectionService<Session>;
  tasks: CollectionService<SkillBridgeTask>;
  feedback: CollectionService<Feedback>;
}
