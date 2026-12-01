import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, BookOpen, Library, Video, FileText, 
  FolderGit2, Activity, Settings, ChevronLeft, 
  ChevronRight, Sun, Moon, Monitor, CheckCircle2,
  Zap
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { Button } from '../common/Button';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../common/Tooltip';
import { useStore } from '../../store';
import { Avatar, AvatarFallback } from '../common/Avatar';
import { Separator } from '../common/Separator';

const navigation = [
  { href: '/', label: 'Overview', icon: Home, description: 'Dashboard and progress overview' },
  { href: '/roadmap', label: 'My Roadmap', icon: BookOpen, description: 'Four-week learning roadmap' },
  { href: '/lessons', label: 'All Lessons', icon: Library, description: 'Browse all 22 resources' },
  { href: '/videos', label: 'Video Library', icon: Video, description: 'Video playlists and courses' },
  { href: '/notes', label: 'Notes', icon: FileText, description: 'Your notes and takeaways' },
  { href: '/projects', label: 'Projects', icon: FolderGit2, description: 'Capstone project tracker' },
  { href: '/activity', label: 'Activity', icon: Activity, description: 'Learning history and streaks' },
  { href: '/settings', label: 'Settings', icon: Settings, description: 'Preferences and data' },
];

export function Sidebar() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { settings, progressStats, updateSettings } = useStore();

  const handleThemeToggle = () => {
    const themes: ('light' | 'dark' | 'system')[] = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(settings.theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    updateSettings({ theme: nextTheme });
  };

  const getThemeIcon = () => {
    if (settings.theme === 'dark') return Moon;
    if (settings.theme === 'light') return Sun;
    return Monitor;
  };

  const ThemeIcon = getThemeIcon();

  return (
    <TooltipProvider>
      <aside className={cn(
        'fixed left-0 top-0 z-40 h-full border-r bg-card transition-all duration-300 flex flex-col',
        collapsed ? 'w-16' : 'w-72'
      )}>
        <div className="flex h-16 items-center justify-between px-4 border-b">
          {!collapsed && (
            <NavLink to="/" className="flex items-center gap-2 font-semibold text-lg text-foreground">
              <Zap className="h-5 w-5 text-primary" />
              <span>AI Learning Hub</span>
            </NavLink>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className="h-8 w-8"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1" role="navigation" aria-label="Main navigation">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href || 
              (item.href !== '/' && location.pathname.startsWith(item.href));
            const Icon = item.icon;
            
            return (
              <TooltipProvider key={item.href}>
                {collapsed ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <NavLink
                        to={item.href}
                        className={cn(
                          'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-smooth',
                          'focus-ring',
                          isActive 
                            ? 'bg-primary/10 text-primary' 
                            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                          collapsed && 'justify-center px-2'
                        )}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                      </NavLink>
                    </TooltipTrigger>
                    <TooltipContent side="right" align="center">
                      <div className="text-center">
                        <p className="font-medium">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <NavLink
                    to={item.href}
                    className={cn(
                      'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-smooth',
                      'focus-ring',
                      isActive 
                        ? 'bg-primary/10 text-primary' 
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                      collapsed && 'justify-center px-2'
                    )}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                    {isActive && !collapsed && (
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-l-lg"
                      />
                    )}
                  </NavLink>
                )}
              </TooltipProvider>
            );
          })}
        </nav>

        <div className="border-t p-3 space-y-3">
          <div className={cn('flex items-center gap-3', collapsed && 'justify-center')}>
            <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
              <CheckCircle2 className="h-5 w-5 text-primary" />
            </div>
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.div
                  key="progress"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex-1 min-w-0"
                >
                  <p className="text-xs font-medium text-muted-foreground">Overall Progress</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progressStats.overallProgress}%` }}
                        className="h-full bg-primary transition-all duration-500 ease-out"
                        style={{ width: `${progressStats.overallProgress}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-primary w-10 text-right">
                      {progressStats.overallProgress}%
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Separator />

          <div className="flex items-center gap-3">
            <TooltipProvider>
              {collapsed ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleThemeToggle}
                      className="h-8 w-8"
                      aria-label={`Switch theme (current: ${settings.theme})`}
                    >
                      <ThemeIcon className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right" align="center">
                    <p className="capitalize">{settings.theme} mode</p>
                  </TooltipContent>
                </Tooltip>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleThemeToggle}
                  className="h-8 w-8"
                  aria-label={`Switch theme (current: ${settings.theme})`}
                >
                  <ThemeIcon className="h-4 w-4" />
                </Button>
              )}
            </TooltipProvider>
            
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.div
                  key="theme"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex-1"
                >
                  <p className="text-xs font-medium">Theme</p>
                  <p className="text-xs text-muted-foreground capitalize">{settings.theme} mode</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.div
                  key="user"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex-1 min-w-0"
                >
                  <p className="text-sm font-medium truncate">Learner</p>
                  <p className="text-xs text-muted-foreground truncate">Personal AI Journey</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </aside>
    </TooltipProvider>
  );
}