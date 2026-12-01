import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Target, Clock, Flame, TrendingUp, BookOpen, 
  PlayCircle, CheckCircle2, Calendar, Plus, Pause,
  ArrowRight, ExternalLink, Star, Trophy
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Button } from '../components/common/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/common/Card';
import { Progress } from '../components/common/Progress';
import { Badge } from '../components/common/Badge';
import { ScrollArea } from '../components/common/ScrollArea';
import { Separator } from '../components/common/Separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/common/Tabs';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../components/common/Tooltip';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '../components/common/DropdownMenu';
import { useStore } from '../store';
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, Cell, AreaChart, Area, LineChart, Line
} from 'recharts';

export const COLORS = ['#4f46e5', '#06b6d4', '#f59e0b', '#ec4899'];

export function Dashboard() {
  const { 
    resources, weeks, project, sessions, settings, progressStats,
    updateResourceStatus, updateResourceLastAccessed, addSession,
    updateSettings
  } = useStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'activity'>('overview');
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(settings.dailyGoalMinutes);
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionPaused, setSessionPaused] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [sessionElapsed, setSessionElapsed] = useState(0);
  const [currentSessionResource, setCurrentSessionResource] = useState<string | null>(null);

  const nextLesson = resources
    .filter(r => r.status !== 'completed')
    .sort((a, b) => a.weekId - b.weekId || a.order - b.order)[0];

  const recentActivity = [
    ...resources
      .filter(r => r.completedAt)
      .map(r => ({
        id: `act-${r.id}`,
        type: 'lesson_completed' as const,
        resourceId: r.id,
        title: `Completed: ${r.title}`,
        description: `${r.provider} • ${r.resourceType}`,
        timestamp: r.completedAt!,
      })),
    ...sessions
      .slice(0, 10)
      .map(s => ({
        id: s.id,
        type: 'session_recorded' as const,
        resourceId: s.resourceId,
        title: `Learning session: ${s.durationMinutes} min`,
        description: resources.find(r => r.id === s.resourceId)?.title || 'Unknown resource',
        timestamp: s.createdAt,
      }))
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 10);

  const weekChartData = weeks.map((week, i) => ({
    name: `Week ${week.order}`,
    short: `W${week.order}`,
    progress: progressStats.weekProgress[week.id]?.percentage || 0,
    color: COLORS[i % COLORS.length],
    fullTitle: week.title,
  }));

  const weeklyActivityData = (() => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
    return days.map(day => {
      const daySessions = sessions.filter(s => isSameDay(parseISO(s.date), day));
      const minutes = daySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
      return {
        day: format(day, 'EEE'),
        date: format(day, 'MMM d'),
        minutes,
        isToday: isSameDay(day, new Date()),
      };
    });
  })();

  const streakData = (() => {
    const days = Array.from({ length: 30 }, (_, i) => subDays(new Date(), 29 - i));
    return days.map(day => {
      const daySessions = sessions.filter(s => isSameDay(parseISO(s.date), day));
      const hasActivity = daySessions.length > 0;
      const minutes = daySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
      return {
        date: format(day, 'yyyy-MM-dd'),
        day: format(day, 'MMM d'),
        hasActivity,
        minutes,
        isToday: isSameDay(day, new Date()),
      };
    });
  })();

  const handleStartSession = (resourceId?: string) => {
    setCurrentSessionResource(resourceId || nextLesson?.id || null);
    setSessionActive(true);
    setSessionPaused(false);
    setSessionStartTime(Date.now());
    setSessionElapsed(0);
    if (resourceId) {
      updateResourceLastAccessed(resourceId);
      updateResourceStatus(resourceId, 'in-progress');
    } else if (nextLesson) {
      updateResourceLastAccessed(nextLesson.id);
      updateResourceStatus(nextLesson.id, 'in-progress');
    }
  };

  const handlePauseSession = () => {
    if (sessionPaused) {
      setSessionStartTime(Date.now() - sessionElapsed);
      setSessionPaused(false);
    } else {
      setSessionElapsed(Date.now() - (sessionStartTime || Date.now()));
      setSessionPaused(true);
    }
  };

  const handleFinishSession = () => {
    if (!sessionActive) return;
    const duration = Math.max(1, Math.round((Date.now() - (sessionStartTime || Date.now()) + sessionElapsed) / 60000));
    if (currentSessionResource) {
      addSession({
        resourceId: currentSessionResource,
        date: new Date().toISOString(),
        durationMinutes: duration,
        notes: '',
      });
    }
    setSessionActive(false);
    setSessionPaused(false);
    setSessionStartTime(null);
    setSessionElapsed(0);
    setCurrentSessionResource(null);
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (sessionActive && !sessionPaused && sessionStartTime) {
      const interval = setInterval(() => {
        setSessionElapsed(Date.now() - sessionStartTime!);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [sessionActive, sessionPaused, sessionStartTime]);

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Welcome back!</h1>
            <p className="text-muted-foreground mt-1">
              Your journey to becoming an AI and Generative AI engineer starts here.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setActiveTab('activity')}>
              <Calendar className="h-4 w-4 mr-2" />
              Activity
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
        >
          <StatCard
            title="Overall Progress"
            value={`${progressStats.overallProgress}%`}
            subtitle={`${progressStats.completedResources} of ${progressStats.totalResources} lessons`}
            icon={<TrendingUp className="h-5 w-5 text-primary" />}
            trend="+12% this week"
          />
          <StatCard
            title="Lessons Completed"
            value={progressStats.completedResources.toString()}
            subtitle={`${progressStats.notStartedResources} remaining`}
            icon={<CheckCircle2 className="h-5 w-5 text-green-500" />}
            trend={`${progressStats.inProgressResources} in progress`}
          />
          <StatCard
            title="Learning Streak"
            value={`${progressStats.learningStreak} days`}
            subtitle="Keep the momentum going!"
            icon={<Flame className="h-5 w-5 text-orange-500" />}
            trend={progressStats.learningStreak > 0 ? "🔥 On fire!" : "Start today"}
          />
          <StatCard
            title="Learning Time"
            value={`${Math.floor(progressStats.totalLearningTime / 60)}h ${progressStats.totalLearningTime % 60}m`}
            subtitle={`Today: ${progressStats.todayLearningTime}m / ${dailyGoalMinutes}m goal`}
            icon={<Clock className="h-5 w-5 text-blue-500" />}
            trend={progressStats.todayLearningTime >= dailyGoalMinutes ? "✅ Goal met!" : "Keep going"}
          />
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="lg:col-span-2 space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle>Overall Roadmap Progress</CardTitle>
                <CardDescription>Track your progress across all four weeks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative w-48 h-48">
                    <svg className="w-full h-full -rotate-90">
                      <circle
                        cx="96"
                        cy="96"
                        r="90"
                        fill="none"
                        stroke="var(--color-border)"
                        strokeWidth="8"
                      />
                      <motion.circle
                        initial={{ strokeDashoffset: 565 }}
                        animate={{ strokeDashoffset: 565 - (565 * progressStats.overallProgress / 100) }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        cx="96"
                        cy="96"
                        r="90"
                        fill="none"
                        stroke="url(#progress-gradient)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        style={{ filter: 'url(#glow)' }}
                      />
                      <defs>
                        <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#4f46e5" />
                          <stop offset="100%" stopColor="#ec4899" />
                        </linearGradient>
                        <filter id="glow">
                          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                          <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-4xl font-bold text-foreground">{progressStats.overallProgress}%</span>
                      <span className="text-sm text-muted-foreground">Complete</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      {progressStats.completedResources} completed
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      {progressStats.inProgressResources} in progress
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-muted-foreground" />
                      {progressStats.notStartedResources} remaining
                    </span>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-4">Weekly Progress</h4>
                  <div className="space-y-3">
                    {weeks.map((week, i) => {
                      const weekProg = progressStats.weekProgress[week.id] || { completed: 0, total: 0, percentage: 0 };
                      return (
                        <div key={week.id} className="group">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-3">
                              <div 
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium"
                                style={{ background: `linear-gradient(135deg, ${COLORS[i]}, ${COLORS[i]}dd)` }}
                              >
                                {week.order}
                              </div>
                              <div>
                                <p className="font-medium text-sm">{week.title}</p>
                                <p className="text-xs text-muted-foreground">{weekProg.completed}/{weekProg.total} resources</p>
                              </div>
                            </div>
                            <span className="font-mono text-primary">{weekProg.percentage}%</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${weekProg.percentage}%` }}
                              transition={{ duration: 0.8, delay: i * 0.1, ease: 'easeOut' }}
                              className="h-full rounded-full"
                              style={{ 
                                background: `linear-gradient(90deg, ${COLORS[i]}, ${COLORS[i]}dd)`,
                                width: `${weekProg.percentage}%`
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Weekly Completion Chart</CardTitle>
                <CardDescription>Visual overview of your progress per week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weekChartData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} vertical={false} />
                      <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <YAxis type="category" dataKey="short" width={60} tick={{ fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} />
                      <RechartsTooltip
                        contentStyle={{ backgroundColor: 'var(--color-popover)', border: '1px solid var(--color-border)', borderRadius: '8px' }}
                        formatter={(value: number) => [`${value}%`, 'Completion']}
                        labelFormatter={(label) => weekChartData.find(w => w.short === label)?.fullTitle || label}
                      />
                      <Bar
                        dataKey="progress"
                        radius={[0, 4, 4, 0]}
                        maxBarSize={40}
                      >
                        {weekChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Continue Learning</CardTitle>
                    <CardDescription>Pick up where you left off</CardDescription>
                  </div>
                  {nextLesson && (
                    <Badge variant={nextLesson.status === 'in-progress' ? 'info' : 'outline'}>
                      {nextLesson.status === 'in-progress' ? 'In Progress' : 'Not Started'}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {nextLesson ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg border bg-muted/50">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-medium" style={{ background: COLORS[nextLesson.weekId - 1] }}>
                          W{nextLesson.weekId}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{nextLesson.title}</p>
                          <p className="text-sm text-muted-foreground">{nextLesson.provider} • {nextLesson.resourceType}</p>
                          {nextLesson.estimatedDuration && (
                            <p className="text-xs text-muted-foreground mt-1">≈ {Math.floor(nextLesson.estimatedDuration / 60)}h {nextLesson.estimatedDuration % 60}m</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button className="flex-1" onClick={() => updateResourceLastAccessed(nextLesson.id)}>
                        <PlayCircle className="h-4 w-4 mr-2" />
                        Resume Learning
                      </Button>
                      <Button variant="outline" onClick={() => updateResourceStatus(nextLesson.id, 'completed')}>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Complete
                      </Button>
                    </div>
                    {nextLesson.status !== 'completed' && (
                      <Button variant="outline" className="w-full" onClick={() => handleStartSession(nextLesson.id)}>
                        <Clock className="h-4 w-4 mr-2" />
                        Start Learning Session
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Trophy className="h-12 w-12 text-muted mx-auto mb-4" />
                    <h3 className="font-medium">All caught up!</h3>
                    <p className="text-sm text-muted-foreground mt-1">You've completed all lessons. Time for the capstone project!</p>
                    <Button className="mt-4 w-full" onClick={() => window.location.href = '/projects'}>
                      <ArrowRight className="h-4 w-4 mr-2" />
                      View Capstone Project
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Today's Learning Goal</CardTitle>
                <CardDescription>Set a daily target and track your progress</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium">Daily Target</label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="number"
                        min="15"
                        max="480"
                        step="15"
                        value={dailyGoalMinutes}
                        onChange={(e) => {
                          const val = Math.max(15, Math.min(480, parseInt(e.target.value) || 15));
                          setDailyGoalMinutes(val);
                        }}
                        className="w-20 h-8 text-center border rounded-md bg-background focus-ring text-sm"
                      />
                      <span className="text-sm text-muted-foreground">minutes</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => { setDailyGoalMinutes(dailyGoalMinutes); updateSettings({ dailyGoalMinutes }); }}>
                    Save
                  </Button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Today's Progress</span>
                    <span className="font-mono font-medium">{progressStats.todayLearningTime}m / {dailyGoalMinutes}m</span>
                  </div>
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (progressStats.todayLearningTime / dailyGoalMinutes) * 100)}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ background: progressStats.todayLearningTime >= dailyGoalMinutes ? 'linear-gradient(90deg, #22c55e, #16a34a)' : 'var(--color-primary)' }}
                    />
                  </div>
                </div>

                {!sessionActive ? (
                  <Button className="w-full" size="lg" onClick={() => handleStartSession()}>
                    <Plus className="h-4 w-4 mr-2" />
                    Start Learning Session
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">
                        {currentSessionResource ? resources.find(r => r.id === currentSessionResource)?.title : 'General Learning'}
                      </p>
                      <p className="text-4xl font-mono font-bold tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                        {formatTime(sessionElapsed + (sessionActive && !sessionPaused && sessionStartTime ? Date.now() - sessionStartTime : 0))}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant={sessionPaused ? 'default' : 'outline'} 
                        className="flex-1" 
                        onClick={handlePauseSession}
                      >
                        {sessionPaused ? (
                          <>
                            <PlayCircle className="h-4 w-4 mr-2" />
                            Resume
                          </>
                        ) : (
                          <>
                            <Pause className="h-4 w-4 mr-2" />
                            Pause
                          </>
                        )}
                      </Button>
                      <Button variant="destructive" className="flex-1" onClick={handleFinishSession}>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Finish
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Activity</CardTitle>
                <CardDescription>Your latest learning actions</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-3">
                    {recentActivity.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No activity yet</p>
                        <p className="text-xs mt-1">Complete a lesson or start a session to see activity here</p>
                      </div>
                    ) : recentActivity.map((activity) => {
                          const type = activity.type;
                          const typeStyles: Record<string, string> = {
                            lesson_completed: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
                            lesson_started: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
                            session_recorded: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
                            note_added: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
                            bookmark_created: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
                            project_milestone: 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400',
                          };
                          const typeIcons: Record<string, React.ReactNode> = {
                            lesson_completed: <CheckCircle2 className="h-4 w-4" />,
                            lesson_started: <PlayCircle className="h-4 w-4" />,
                            session_recorded: <Clock className="h-4 w-4" />,
                            note_added: <Star className="h-4 w-4" />,
                            bookmark_created: <BookOpen className="h-4 w-4" />,
                            project_milestone: <Trophy className="h-4 w-4" />,
                          };
                          return (
                            <motion.div
                              key={activity.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-smooth"
                            >
                              <div className={cn(
                                'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                                typeStyles[type]
                              )}>
                                {typeIcons[type]}
                              </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{activity.title}</p>
                            <p className="text-xs text-muted-foreground truncate">{activity.description}</p>
                          </div>
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {format(parseISO(activity.timestamp), 'MMM d, h:mm a')}
                          </span>
                        </motion.div>
                       )
                     })}
                   </div>
                 </ScrollArea>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="grid gap-6 lg:grid-cols-2"
        >
          <Card>
            <CardHeader>
              <CardTitle>Weekly Consistency</CardTitle>
              <CardDescription>Learning time per day this week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyActivityData}>
                    <defs>
                      <linearGradient id="weekly-gradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <RechartsTooltip
                      contentStyle={{ backgroundColor: 'var(--color-popover)', border: '1px solid var(--color-border)', borderRadius: '8px' }}
                      formatter={(value: number) => [`${value} min`, 'Learning time']}
                      labelFormatter={(label) => weeklyActivityData.find(d => d.day === label)?.date || label}
                    />
                    <Area
                      type="monotone"
                      dataKey="minutes"
                      stroke="#4f46e5"
                      strokeWidth={2}
                      fill="url(#weekly-gradient)"
                    >
                      {weeklyActivityData.map((entry, index) => (
                        <motion.circle
                          key={index}
                          cx={0}
                          cy={0}
                          r={entry.isToday ? 6 : 4}
                          fill={entry.isToday ? '#4f46e5' : '#4f46e5'}
                          stroke={entry.isToday ? 'white' : 'transparent'}
                          strokeWidth={2}
                          initial={{ r: 0 }}
                          animate={{ r: entry.isToday ? 6 : 4 }}
                          transition={{ delay: index * 0.1 }}
                        />
                      ))}
                    </Area>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
            </Card>

          <Card>
            <CardHeader>
              <CardTitle>30-Day Activity Heatmap</CardTitle>
              <CardDescription>Your learning consistency over the past month</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                  <div key={day} className="text-xs text-muted-foreground text-center py-1">{day}</div>
                ))}
                {streakData.map((day, i) => (
                  <motion.div
                    key={day.date}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className={cn(
                      'aspect-square rounded transition-smooth',
                      day.hasActivity ? 'bg-primary/60' : 'bg-muted',
                      day.isToday && 'ring-2 ring-primary'
                    )}
                    title={`${day.day}: ${day.minutes} min${day.minutes !== 1 ? 's' : ''}`}
                  />
                ))}
              </div>
            </CardContent>
            </Card>
        </motion.div>
      </div>
    </TooltipProvider>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  trend: string;
}

function StatCard({ title, value, subtitle, icon, trend }: StatCardProps) {
  return (
    <Card className="card-hover">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            {icon}
          </div>
        </div>
        <div className="mt-4 pt-4 border-t flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{trend}</span>
        </div>
      </CardContent>
    </Card>
  );
}