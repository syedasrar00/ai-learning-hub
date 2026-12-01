import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar, Flame, Clock, TrendingUp, BarChart2,
  ChevronLeft, ChevronRight, Download, Target
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Button } from '../components/common/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { ScrollArea } from '../components/common/ScrollArea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/common/Tabs';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../components/common/Tooltip';
import { useStore } from '../store';
import { COLORS } from './Dashboard';
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, Cell
} from 'recharts';

type ViewMode = 'day' | 'week' | 'month';

interface PeriodData {
  label: string;
  date: string;
  minutes: number;
  sessions: number;
  isCurrent: boolean;
  key: string;
}

export function Activity() {
  const { sessions, resources: allResources, progressStats, settings, exportData: exportStoreData } = useStore();
  const [viewMode, setViewMode] = useState<ViewMode>('week');

  const sortedSessions = useMemo(() => 
    [...sessions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [sessions]
  );

  const getPeriodData = (): PeriodData[] => {
    const now = new Date();
    switch (viewMode) {
      case 'day': {
        const start = startOfWeek(now, { weekStartsOn: 1 });
        const end = endOfWeek(now, { weekStartsOn: 1 });
        const days = eachDayOfInterval({ start, end });
        return days.map(day => {
          const daySessions = sessions.filter(s => isSameDay(parseISO(s.date), day));
          return {
            label: format(day, 'EEE'),
            date: format(day, 'MMM d'),
            minutes: daySessions.reduce((sum, s) => sum + s.durationMinutes, 0),
            sessions: daySessions.length,
            isCurrent: isSameDay(day, now),
            key: format(day, 'yyyy-MM-dd'),
          };
        });
      }
      case 'week': {
        const weeks = eachDayOfInterval({ start: subDays(now, 84), end: now }).filter(d => d.getDay() === 1);
        return weeks.map(weekStart => {
          const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
          const weekSessions = sessions.filter(s => {
            const d = parseISO(s.date);
            return d >= weekStart && d <= weekEnd;
          });
          return {
            label: format(weekStart, 'MMM d'),
            date: `${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d')}`,
            minutes: weekSessions.reduce((sum, s) => sum + s.durationMinutes, 0),
            sessions: weekSessions.length,
            isCurrent: isSameDay(weekStart, startOfWeek(now, { weekStartsOn: 1 })),
            key: format(weekStart, 'yyyy-MM-dd'),
          };
        });
      }
      case 'month': {
        const months = eachDayOfInterval({ start: subDays(now, 365), end: now }).filter(d => d.getDate() === 1);
        return months.map(monthStart => {
          const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0);
          const monthSessions = sessions.filter(s => {
            const d = parseISO(s.date);
            return d >= monthStart && d <= monthEnd;
          });
          return {
            label: format(monthStart, 'MMM yyyy'),
            date: format(monthStart, 'MMMM yyyy'),
            minutes: monthSessions.reduce((sum, s) => sum + s.durationMinutes, 0),
            sessions: monthSessions.length,
            isCurrent: monthStart.getMonth() === now.getMonth() && monthStart.getFullYear() === now.getFullYear(),
            key: format(monthStart, 'yyyy-MM'),
          };
        }).reverse();
      }
    }
  };

  const periodData = getPeriodData();
  const totalPeriodMinutes = periodData.reduce((sum, d) => sum + d.minutes, 0);
  const avgPeriodMinutes = periodData.length > 0 ? Math.round(totalPeriodMinutes / periodData.length) : 0;
  const maxPeriodMinutes = Math.max(...periodData.map(d => d.minutes), 1);

  const heatmapData = useMemo(() => {
    const days = eachDayOfInterval({ start: subDays(new Date(), 364), end: new Date() });
    return days.map(day => {
      const daySessions = sessions.filter(s => isSameDay(parseISO(s.date), day));
      const minutes = daySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
      return {
        date: format(day, 'yyyy-MM-dd'),
        day: format(day, 'EEE'),
        minutes,
        hasActivity: minutes > 0,
        isToday: isSameDay(day, new Date()),
      };
    });
  }, [sessions]);

  const streakData = useMemo(() => {
    let currentStreak = 0;
    const sortedDates = [...sessions]
      .map(s => format(parseISO(s.date), 'yyyy-MM-dd'))
      .filter((date, i, arr) => arr.indexOf(date) === i)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    
    let checkDate = format(new Date(), 'yyyy-MM-dd');
    for (const date of sortedDates) {
      if (date === checkDate) {
        currentStreak++;
        checkDate = format(subDays(parseISO(checkDate), 1), 'yyyy-MM-dd');
      } else if (new Date(date) < new Date(checkDate)) {
        break;
      }
    }
    
    let longestStreak = 0;
    let tempStreak = 0;
    let prevDate: Date | null = null;
    for (const dateStr of sortedDates.reverse()) {
      const date = parseISO(dateStr);
      if (prevDate && date.getTime() === prevDate.getTime() + 86400000) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
      longestStreak = Math.max(longestStreak, tempStreak);
      prevDate = date;
    }

    return { current: currentStreak, longest: longestStreak };
  }, [sessions]);

  const recentSessions = sortedSessions.slice(0, 20);

  const handleExport = () => {
    const data = exportStoreData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-learning-activity-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
            <h1 className="text-3xl font-bold tracking-tight">Learning Activity</h1>
            <p className="text-muted-foreground mt-1">
              Track your consistency, streaks, and learning history
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <StatCard
            title="Current Streak"
            value={`${streakData.current} days`}
            icon={<Flame className="h-5 w-5 text-orange-500" />}
            subtitle="Keep it going!"
          />
          <StatCard
            title="Longest Streak"
            value={`${streakData.longest} days`}
            icon={<TrendingUp className="h-5 w-5 text-green-500" />}
            subtitle="Personal best"
          />
          <StatCard
            title="Total Sessions"
            value={sessions.length.toString()}
            icon={<Clock className="h-5 w-5 text-blue-500" />}
            subtitle={`${progressStats.totalLearningTime} minutes total`}
          />
          <StatCard
            title="This Period"
            value={`${totalPeriodMinutes} min`}
            icon={<BarChart2 className="h-5 w-5 text-purple-500" />}
            subtitle={`Avg: ${avgPeriodMinutes} min/${viewMode}`}
          />
          <StatCard
            title="Daily Goal"
            value={`${progressStats.todayLearningTime}/${settings.dailyGoalMinutes} min`}
            icon={<Target className="h-5 w-5 text-red-500" />}
            subtitle={progressStats.todayLearningTime >= settings.dailyGoalMinutes ? 'Goal met!' : 'Keep going'}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="flex flex-wrap items-center gap-2"
        >
          <Tabs value={viewMode} onValueChange={(v: string) => setViewMode(v as ViewMode)} className="flex gap-1">
            <TabsTrigger value="day">Day</TabsTrigger>
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="month">Month</TabsTrigger>
          </Tabs>
          <div className="flex-1" />
          <Button variant="outline" size="sm" onClick={() => setViewMode('day')}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setViewMode('week')}>
            Today
          </Button>
          <Button variant="outline" size="sm" onClick={() => setViewMode('month')}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Learning Time ({viewMode === 'day' ? 'This Week' : viewMode === 'week' ? 'Last 12 Weeks' : 'Last 12 Months'})</CardTitle>
                <CardDescription>Minutes spent learning per period</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={periodData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} vertical={false} />
                      <XAxis type="number" domain={[0, maxPeriodMinutes * 1.2]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <YAxis type="category" dataKey="label" width={80} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                      <RechartsTooltip
                        contentStyle={{ backgroundColor: 'var(--color-popover)', border: '1px solid var(--color-border)', borderRadius: '8px' }}
                        formatter={(value: number) => [`${value} min`, 'Learning time']}
                        labelFormatter={(label: string) => periodData.find(d => d.label === label)?.date || label}
                      />
                      <Bar
                        dataKey="minutes"
                        radius={[0, 4, 4, 0]}
                        maxBarSize={30}
                      >
                        {periodData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.isCurrent ? '#4f46e5' : '#4f46e580'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>365-Day Activity Heatmap</CardTitle>
                <CardDescription>Your learning consistency over the past year</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>Less</span>
                    <div className="flex gap-1">
                      {[0, 1, 2, 3, 4].map(i => (
                        <div key={i} className="w-4 h-4 rounded" style={{ backgroundColor: i === 0 ? 'var(--color-muted)' : `rgba(79, 70, 229, ${0.2 + i * 0.2})` }} />
                      ))}
                    </div>
                    <span>More</span>
                  </div>
                  <div className="grid grid-cols-7 gap-1" role="img" aria-label="Activity heatmap">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                      <div key={day} className="text-xs text-muted-foreground text-center py-1">{day}</div>
                    ))}
                    {heatmapData.map((day, i) => (
                      <motion.div
                        key={day.date}
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.005 }}
                        className={cn(
                          'aspect-square rounded transition-smooth',
                          day.minutes === 0 ? 'bg-muted' : 
                          day.minutes < 30 ? 'bg-primary/20' :
                          day.minutes < 60 ? 'bg-primary/40' :
                          day.minutes < 120 ? 'bg-primary/60' : 'bg-primary',
                          day.isToday && 'ring-2 ring-primary'
                        )}
                        title={`${format(parseISO(day.date), 'MMM d, yyyy')}: ${day.minutes} min${day.minutes !== 1 ? 's' : ''}`}
                      />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Recent Learning Sessions</CardTitle>
              <CardDescription>Your last 20 recorded sessions</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="max-h-96">
                <div className="space-y-3">
                  {recentSessions.length === 0 ? (
                    <div className="text-center py-12">
                      <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                      <h3 className="text-lg font-medium">No sessions recorded yet</h3>
                      <p className="text-sm text-muted-foreground mt-1">Start a learning session from the dashboard to track your time</p>
                    </div>
                  ) : (
                    recentSessions.map((session, index) => (
                      <motion.div
                        key={session.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03 }}
                        className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50 transition-smooth"
                      >
                        <div className="w-12 h-12 rounded-lg flex items-center justify-center text-white text-sm font-medium flex-shrink-0" 
                             style={{ background: COLORS[allResources.find(r => r.id === session.resourceId)?.weekId - 1] || '#4f46e5' }}>
                          <Clock className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {allResources.find(r => r.id === session.resourceId)?.title || 'Unknown Resource'}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {format(parseISO(session.date), 'MMM d, yyyy h:mm a')} • {session.durationMinutes} minutes
                          </p>
                          {session.notes && (
                            <p className="text-xs text-muted-foreground mt-1 truncate">{session.notes}</p>
                          )}
                        </div>
                        <Badge variant="outline" className="text-xs whitespace-nowrap">
                          {session.durationMinutes} min
                        </Badge>
                      </motion.div>
                    ))
                  )}
                </div>
              </ScrollArea>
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
  icon: React.ReactNode;
  subtitle: string;
}

function StatCard({ title, value, icon, subtitle }: StatCardProps) {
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
      </CardContent>
    </Card>
  );
}