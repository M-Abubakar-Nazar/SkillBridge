export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';
export type SessionPreference = 'Online' | 'Offline' | 'Both';
export type SessionMode = 'Online' | 'Offline';

export interface User {
  id: string;
  displayName: string;
  email: string;
  bio: string;
  university: string;
  major: string;
  yearOfStudy: number;
  avatarUrl?: string;
  skillsToTeach: string[];
  skillsToLearn: string[];
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  level: SkillLevel;
  description: string;
}

export type ExchangeRequestStatus = 'pending' | 'accepted' | 'declined' | 'completed';

export interface ExchangeRequest {
  id: string;
  requesterId: string;
  recipientId: string;
  offeringSkillId: string;
  seekingSkillId: string;
  message: string;
  status: ExchangeRequestStatus;
  createdAt: string;
}

export type LearningPlanStatus = 'not_started' | 'in_progress' | 'completed' | 'paused';

export interface LearningPlan {
  id: string;
  learnerId: string;
  partnerId: string;
  skillId: string;
  title: string;
  description: string;
  status: LearningPlanStatus;
  progressPercent: number;
  startedAt: string;
  targetDate: string;
  sessionIds: string[];
  milestoneIds: string[];
}

export type MilestoneStatus = 'upcoming' | 'in_progress' | 'completed';

export interface Milestone {
  id: string;
  learningPlanId: string;
  title: string;
  description: string;
  status: MilestoneStatus;
  dueDate: string;
  completedAt?: string;
}

export type SessionStatus = 'scheduled' | 'completed' | 'cancelled';

export interface Session {
  id: string;
  learningPlanId: string;
  partnerId: string;
  scheduledAt: string;
  durationMinutes: number;
  status: SessionStatus;
  mode?: SessionMode;
  location: string;
  notes?: string;
}

export type TaskStatus = 'todo' | 'in_progress' | 'submitted' | 'done';

export interface SkillBridgeTask {
  id: string;
  learningPlanId: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: string;
  completedAt?: string;
  submittedAt?: string;
  submittedText?: string;
}

export interface Feedback {
  id: string;
  sessionId: string;
  authorId: string;
  recipientId: string;
  rating: number;
  comment: string;
  createdAt: string;
}
