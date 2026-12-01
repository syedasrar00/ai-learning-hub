import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AppState, Resource, Project, LearningSession, UserSettings, ProgressStats, ActivityItem, Week, ResourceStatus } from '../types';
import { getInitialState } from '../data/roadmap';

const STORAGE_KEY = 'ai-learning-hub-v1';

function calculateProgressStats(state: AppState): ProgressStats {
  const { resources, weeks, project, sessions } = state;
  
  const completedResources = resources.filter(r => r.status === 'completed').length;
  const inProgressResources = resources.filter(r => r.status === 'in-progress').length;
  const notStartedResources = resources.filter(r => r.status === 'not-started').length;
  const totalResources = resources.length;
  const overallProgress = totalResources > 0 ? Math.round((completedResources / totalResources) * 100) : 0;

  const weekProgress: Record<number, { completed: number; total: number; percentage: number }> = {};
  weeks.forEach(week => {
    const weekResources = resources.filter(r => r.weekId === week.id);
    const completed = weekResources.filter(r => r.status === 'completed').length;
    const total = weekResources.length;
    weekProgress[week.id] = {
      completed,
      total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  });

  const today = new Date().toDateString();
  const todaySessions = sessions.filter(s => new Date(s.date).toDateString() === today);
  const todayLearningTime = todaySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const totalLearningTime = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  let learningStreak = 0;
  const sortedDates = [...sessions]
    .map(s => new Date(s.date).toDateString())
    .filter((date, i, arr) => arr.indexOf(date) === i)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  
  let currentDate = new Date().toDateString();
  for (const date of sortedDates) {
    if (date === currentDate) {
      learningStreak++;
      currentDate = new Date(new Date(currentDate).getTime() - 86400000).toDateString();
    } else if (new Date(date).getTime() < new Date(currentDate).getTime()) {
      break;
    }
  }

  return {
    totalResources,
    completedResources,
    inProgressResources,
    notStartedResources,
    overallProgress,
    weekProgress,
    learningStreak,
    totalLearningTime,
    todayLearningTime,
  };
}

function generateActivityId(): string {
  return `act_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

const defaultSettings: UserSettings = {
  theme: 'system',
  dailyGoalMinutes: 60,
  preferredView: 'grid',
  notifications: {
    dailyReminder: true,
    streakAlert: true,
    weeklyReport: true,
  },
  version: 1,
};

interface StoreState extends AppState {
  progressStats: ProgressStats;
  activity: ActivityItem[];
  
  initializeStore: () => void;
  resetProgress: () => void;
  exportData: () => string;
  importData: (json: string) => boolean;
  
  updateResourceStatus: (resourceId: string, status: Resource['status'], progress?: number) => void;
  toggleBookmark: (resourceId: string) => void;
  updateResourceNotes: (resourceId: string, notes: string) => void;
  updateResourceLastAccessed: (resourceId: string) => void;
  updateResourcePosition: (resourceId: string, position: number) => void;
  
  addSession: (session: Omit<LearningSession, 'id' | 'createdAt'>) => void;
  updateSession: (sessionId: string, updates: Partial<LearningSession>) => void;
  deleteSession: (sessionId: string) => void;
  
  updateProject: (updates: Partial<Project>) => void;
  updateChecklistItem: (itemId: string, completed: boolean) => void;
  
  updateSettings: (settings: Partial<UserSettings>) => void;
  
  addActivity: (activity: Omit<ActivityItem, 'id' | 'timestamp'>) => void;
  clearActivity: () => void;
  
  recalculateProgress: () => void;
}

const initialState = getInitialState();

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      ...initialState,
      progressStats: calculateProgressStats(initialState),
      activity: [],

      initializeStore: () => {
        const state = get();
        set({ progressStats: calculateProgressStats(state) });
      },

      resetProgress: () => {
        const freshState = getInitialState();
        set({
          ...freshState,
          progressStats: calculateProgressStats(freshState),
          activity: [],
        });
      },

      exportData: () => {
        const state = get();
        const exportData = {
          resources: state.resources,
          project: state.project,
          sessions: state.sessions,
          settings: state.settings,
          activity: state.activity,
          version: state.version,
          exportedAt: new Date().toISOString(),
        };
        return JSON.stringify(exportData, null, 2);
      },

      importData: (json: string) => {
        try {
          const data = JSON.parse(json);
          if (!data.resources || !data.project || !data.sessions || !data.settings) {
            throw new Error('Invalid data format');
          }
          const newState = {
            resources: data.resources,
            weeks: get().weeks,
            project: data.project,
            sessions: data.sessions,
            settings: { ...defaultSettings, ...data.settings },
            lastSyncAt: new Date().toISOString(),
            version: data.version || 1,
          };
          set({
            ...newState,
            progressStats: calculateProgressStats(newState),
            activity: data.activity || [],
          });
          return true;
        } catch {
          return false;
        }
      },

      updateResourceStatus: (resourceId: string, status: Resource['status'], progress?: number) => {
        set((state) => {
          const resource = state.resources.find(r => r.id === resourceId);
          if (!resource) return state;

          const now = new Date().toISOString();
          const updatedResources = state.resources.map(r => {
            if (r.id !== resourceId) return r;
            const updates: Partial<Resource> = { status, lastAccessedAt: now };
            if (progress !== undefined) updates.progress = progress;
            if (status === 'completed') {
              updates.completedAt = now;
              updates.progress = 100;
            } else if (status === 'in-progress' && r.status === 'not-started') {
              updates.progress = Math.max(r.progress, 10);
            }
            return { ...r, ...updates };
          });

          const newState = { ...state, resources: updatedResources };
          const stats = calculateProgressStats(newState);
          
          let newActivity: ActivityItem[] = state.activity;
          const activityType = status === 'completed' ? 'lesson_completed' : status === 'in-progress' ? 'lesson_started' : 'lesson_completed';
          if (status === 'completed' && resource.status !== 'completed') {
            newActivity = [{
              id: generateActivityId(),
              type: 'lesson_completed' as const,
              resourceId,
              title: `Completed: ${resource.title}`,
              description: `Finished ${resource.provider} - ${resource.title}`,
              timestamp: now,
            }, ...state.activity].slice(0, 50);
          } else if (status === 'in-progress' && resource.status === 'not-started') {
            newActivity = [{
              id: generateActivityId(),
              type: 'lesson_started' as const,
              resourceId,
              title: `Started: ${resource.title}`,
              description: `Began ${resource.provider} - ${resource.title}`,
              timestamp: now,
            }, ...state.activity].slice(0, 50);
          }

          return { ...newState, progressStats: stats, activity: newActivity };
        });
      },

      toggleBookmark: (resourceId: string) => {
        set((state) => {
          const resource = state.resources.find(r => r.id === resourceId);
          if (!resource) return state;

          const updatedResources = state.resources.map(r => 
            r.id === resourceId ? { ...r, bookmarked: !r.bookmarked } : r
          );

          const now = new Date().toISOString();
          const newActivity: ActivityItem[] = resource.bookmarked ? state.activity : [{
            id: generateActivityId(),
            type: 'bookmark_created' as const,
            resourceId,
            title: `Bookmarked: ${resource.title}`,
            description: `Saved ${resource.title} for later reference`,
            timestamp: now,
          }, ...state.activity].slice(0, 50);

          return { 
            ...state, 
            resources: updatedResources,
            activity: newActivity,
          };
        });
      },

      updateResourceNotes: (resourceId: string, notes: string) => {
        set((state) => {
          const resource = state.resources.find(r => r.id === resourceId);
          if (!resource) return state;

          const updatedResources = state.resources.map(r => 
            r.id === resourceId ? { ...r, notes } : r
          );

          const now = new Date().toISOString();
          const newActivity: ActivityItem[] = resource.notes ? state.activity : [{
            id: generateActivityId(),
            type: 'note_added' as const,
            resourceId,
            title: `Note added: ${resource.title}`,
            description: `Added personal notes to ${resource.title}`,
            timestamp: now,
          }, ...state.activity].slice(0, 50);

          return { 
            ...state, 
            resources: updatedResources,
            activity: newActivity,
          };
        });
      },

      updateResourceLastAccessed: (resourceId: string) => {
        set((state) => {
          const now = new Date().toISOString();
          const updatedResources = state.resources.map(r => 
            r.id === resourceId ? { ...r, lastAccessedAt: now } : r
          );
          return { ...state, resources: updatedResources };
        });
      },

      updateResourcePosition: (resourceId: string, position: number) => {
        set((state) => ({
          ...state,
          resources: state.resources.map(r => 
            r.id === resourceId ? { ...r, lastPosition: position } : r
          ),
        }));
      },

      addSession: (sessionData) => {
        set((state) => {
          const now = new Date().toISOString();
          const session: LearningSession = {
            ...sessionData,
            id: generateSessionId(),
            createdAt: now,
          };
          
          const newSessions = [...state.sessions, session].sort((a, b) => 
            new Date(b.date).getTime() - new Date(a.date).getTime()
          );

          const newState = { ...state, sessions: newSessions };
          const stats = calculateProgressStats(newState);
          
          const newActivity: ActivityItem[] = [{
            id: generateActivityId(),
            type: 'session_recorded' as const,
            resourceId: sessionData.resourceId,
            title: `Learning session recorded`,
            description: `${sessionData.durationMinutes} minutes on ${state.resources.find(r => r.id === sessionData.resourceId)?.title || 'resource'}`,
            timestamp: now,
            metadata: { duration: sessionData.durationMinutes },
          }, ...state.activity].slice(0, 50);

          return { ...newState, progressStats: stats, activity: newActivity };
        });
      },

      updateSession: (sessionId: string, updates: Partial<LearningSession>) => {
        set((state) => {
          const newSessions = state.sessions.map(s => 
            s.id === sessionId ? { ...s, ...updates } : s
          );
          const newState = { ...state, sessions: newSessions };
          return { ...newState, progressStats: calculateProgressStats(newState) };
        });
      },

      deleteSession: (sessionId: string) => {
        set((state) => {
          const newSessions = state.sessions.filter(s => s.id !== sessionId);
          const newState = { ...state, sessions: newSessions };
          return { ...newState, progressStats: calculateProgressStats(newState) };
        });
      },

      updateProject: (updates: Partial<Project>) => {
        set((state) => {
          const now = new Date().toISOString();
          const project = { ...state.project, ...updates, updatedAt: now };
          const newState = { ...state, project };
          return { ...newState, progressStats: calculateProgressStats(newState) };
        });
      },

      updateChecklistItem: (itemId: string, completed: boolean) => {
        set((state) => {
          const now = new Date().toISOString();
          const checklist = state.project.checklist.map(item => 
            item.id === itemId 
              ? { ...item, completed, completedAt: completed ? now : undefined } 
              : item
          );
          
          const allCompleted = checklist.every(item => item.completed);
          const project = { 
            ...state.project, 
            checklist, 
            status: (allCompleted ? 'completed' : state.project.checklist.some(i => i.completed) ? 'in-progress' : 'not-started') as ResourceStatus,
            updatedAt: now,
          };
          
          const newState = { ...state, project };
          const stats = calculateProgressStats(newState);
          
          let newActivity: ActivityItem[] = state.activity;
          if (completed) {
            const item = state.project.checklist.find(i => i.id === itemId);
            newActivity = [{
              id: generateActivityId(),
              type: 'project_milestone' as const,
              projectId: state.project.id,
              title: `Project milestone: ${item?.title}`,
              description: `Completed checklist item: ${item?.title}`,
              timestamp: now,
            }, ...state.activity].slice(0, 50);
          }

          return { ...newState, progressStats: stats, activity: newActivity };
        });
      },

      updateSettings: (settings: Partial<UserSettings>) => {
        set((state) => ({
          ...state,
          settings: { ...state.settings, ...settings },
        }));
      },

      addActivity: (activityData) => {
        set((state) => ({
          ...state,
          activity: [{
            ...activityData,
            id: generateActivityId(),
            timestamp: new Date().toISOString(),
          } as ActivityItem, ...state.activity].slice(0, 50),
        }));
      },

      clearActivity: () => {
        set((state) => ({ ...state, activity: [] }));
      },

      recalculateProgress: () => {
        set((state) => ({
          ...state,
          progressStats: calculateProgressStats(state),
        }));
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: 1,
      migrate: (persistedState: unknown, version: number) => {
        if (version === 0) {
          return getInitialState();
        }
        return persistedState as AppState;
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.progressStats = calculateProgressStats(state);
        }
      },
    }
  )
);