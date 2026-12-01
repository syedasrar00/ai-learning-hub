import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Bell, Sun, Moon, Monitor, Menu, Command } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Button } from '../common/Button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '../common/DropdownMenu';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../common/Tooltip';
import { useStore } from '../../store';
import { Avatar, AvatarFallback } from '../common/Avatar';

const breadcrumbs: Record<string, string[]> = {
  '/': ['Overview'],
  '/roadmap': ['My Roadmap'],
  '/lessons': ['All Lessons'],
  '/videos': ['Video Library'],
  '/notes': ['Notes'],
  '/projects': ['Projects'],
  '/activity': ['Activity'],
  '/settings': ['Settings'],
  '/learn': ['Learning Room'],
};

export function Header() {
  const location = useLocation();
  const { settings, updateSettings } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const currentBreadcrumbs = breadcrumbs[location.pathname] || ['Overview'];

  return (
    <TooltipProvider>
      <header className={cn(
        'sticky top-0 z-30 h-16 border-b bg-background/80 backdrop-blur-sm flex items-center gap-4 px-4',
        'transition-all duration-300'
      )}>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden mr-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="relative flex-1 max-w-2xl">
          <Button
            variant="ghost"
            size="default"
            className="w-full justify-start gap-2 h-10 px-3"
            onClick={() => setSearchOpen(true)}
            aria-label="Search (⌘K)"
          >
            <Search className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Search lessons, notes, projects...</span>
            <kbd className="hidden sm:inline-flex h-5 px-1.5 items-center gap-1 rounded bg-muted border text-xs text-muted-foreground font-mono">
              <Command className="h-3 w-3" /> K
            </kbd>
          </Button>
        </div>

        <nav className="hidden lg:flex items-center gap-1 text-sm text-muted-foreground" aria-label="Breadcrumb">
          {currentBreadcrumbs.map((crumb, index) => (
            <span key={crumb} className="flex items-center gap-1">
              {index > 0 && <span className="text-[10px]">/</span>}
              <span className={cn('capitalize', index === currentBreadcrumbs.length - 1 ? 'text-foreground font-medium' : '')}>
                {crumb}
              </span>
            </span>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleThemeToggle}
                aria-label={`Switch theme (current: ${settings.theme})`}
              >
                <ThemeIcon className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" align="end">
              <p className="capitalize">{settings.theme} mode</p>
            </TooltipContent>
          </Tooltip>

<Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Notifications">
                  <Bell className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" align="end">
                <p>Notifications</p>
              </TooltipContent>
            </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative h-8 w-8 rounded-full" aria-label="User menu">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-2 py-1">
                <p className="font-medium">Learner</p>
                <p className="text-xs text-muted-foreground">learner@aihub.local</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleThemeToggle} className="flex items-center gap-2">
                <ThemeIcon className="h-4 w-4" />
                <span>Theme: {settings.theme}</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                <span>Search (⌘K)</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive">
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </TooltipProvider>
  );
}