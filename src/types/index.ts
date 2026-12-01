export type ResourceType = 
  | 'course' 
  | 'video' 
  | 'playlist' 
  | 'interactive' 
  | 'github' 
  | 'tutorial';

export type ResourceStatus = 'not-started' | 'in-progress' | 'completed';

export type EmbedType = 'youtube' | 'iframe' | 'none';

export type WeekStatus = 'not-started' | 'in-progress' | 'completed';

export type ViewMode = 'grid' | 'list';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Resource {
  id: string;
  weekId: number;
  order: number;
  title: string;
  provider: string;
  description: string;
  resourceType: ResourceType;
  sourceUrl: string;
  embedUrl?: string;
  embedType: EmbedType;
  estimatedDuration?: number;
  status: ResourceStatus;
  progress: number;
  lastPosition?: number;
  lastAccessedAt?: string;
  completedAt?: string;
  bookmarked: boolean;
  notes: string;
}

export interface Week {
  id: number;
  order: number;
  title: string;
  description: string;
  learningOutcome: string;
  resourceIds: string[];
  color: string;
  gradientClass: string;
}

export interface ProjectChecklistItem {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ResourceStatus;
  checklist: ProjectChecklistItem[];
  githubUrl: string;
  deploymentUrl: string;
  demoUrl: string;
  startDate: string;
  targetDate: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface LearningSession {
  id: string;
  resourceId: string;
  date: string;
  durationMinutes: number;
  notes: string;
  createdAt: string;
}

export interface UserSettings {
  theme: ThemeMode;
  dailyGoalMinutes: number;
  preferredView: ViewMode;
  notifications: {
    dailyReminder: boolean;
    streakAlert: boolean;
    weeklyReport: boolean;
  };
  version: number;
}

export interface AppState {
  resources: Resource[];
  weeks: Week[];
  project: Project;
  sessions: LearningSession[];
  settings: UserSettings;
  lastSyncAt: string;
  version: number;
}

export interface ProgressStats {
  totalResources: number;
  completedResources: number;
  inProgressResources: number;
  notStartedResources: number;
  overallProgress: number;
  weekProgress: Record<number, { completed: number; total: number; percentage: number }>;
  learningStreak: number;
  totalLearningTime: number;
  todayLearningTime: number;
}

export interface ActivityItem {
  id: string;
  type: 'lesson_completed' | 'lesson_started' | 'note_added' | 'bookmark_created' | 'project_milestone' | 'session_recorded';
  resourceId?: string;
  projectId?: string;
  title: string;
  description: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface SearchResult {
  id: string;
  type: 'resource' | 'note' | 'project';
  title: string;
  subtitle: string;
  url: string;
  icon: string;
}