import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown, PlayCircle, CheckCircle2,
  Clock, Bookmark, FileText, ExternalLink, Filter,
  X, Trophy, ArrowRight, Search, BookOpen
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Button } from '../components/common/Button';
import { Card, CardContent } from '../components/common/Card';
import { Progress } from '../components/common/Progress';
import { Badge } from '../components/common/Badge';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '../components/common/Collapsible';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '../components/common/DropdownMenu';
import { Tooltip, TooltipContent, TooltipProvider } from '../components/common/Tooltip';
import { ScrollArea } from '../components/common/ScrollArea';
import { Separator } from '../components/common/Separator';
import { Textarea } from '../components/common/Textarea';
import { useStore } from '../store';
import { resources, weeks } from '../data/roadmap';
import { COLORS } from './Dashboard';

type FilterStatus = 'all' | 'not-started' | 'in-progress' | 'completed';
type FilterType = 'all' | 'video' | 'playlist' | 'course' | 'interactive' | 'github' | 'tutorial';
type SortOption = 'order' | 'status' | 'provider' | 'recent';

const statusLabels: Record<FilterStatus, string> = {
  all: 'All',
  'not-started': 'Not Started',
  'in-progress': 'In Progress',
  completed: 'Completed',
};

const typeLabels: Record<FilterType, string> = {
  all: 'All Types',
  video: 'Video',
  playlist: 'Playlist',
  course: 'Course',
  interactive: 'Interactive',
  github: 'GitHub',
  tutorial: 'Tutorial',
};

const sortLabels: Record<SortOption, string> = {
  order: 'Roadmap Order',
  status: 'Completion Status',
  provider: 'Provider',
  recent: 'Recently Accessed',
};

export function Roadmap() {
  const { 
    resources: allResources, progressStats, 
    updateResourceStatus, updateResourceLastAccessed,
    toggleBookmark, updateResourceNotes 
  } = useStore();

  const [expandedWeeks, setExpandedWeeks] = useState<Set<number>>(new Set([1]));
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [typeFilter, setTypeFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortOption>('order');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredResources = allResources.filter(r => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (typeFilter !== 'all' && r.resourceType !== typeFilter) return false;
    if (searchQuery && !r.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !r.provider.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'status':
        const statusOrder = { completed: 0, 'in-progress': 1, 'not-started': 2 };
        return statusOrder[a.status] - statusOrder[b.status];
      case 'provider':
        return a.provider.localeCompare(b.provider);
      case 'recent':
        return new Date(b.lastAccessedAt || 0).getTime() - new Date(a.lastAccessedAt || 0).getTime();
      default:
        return a.weekId - b.weekId || a.order - b.order;
    }
  });

  const handleToggleWeek = (weekId: number) => {
    setExpandedWeeks(prev => {
      const next = new Set(prev);
      if (next.has(weekId)) next.delete(weekId);
      else next.add(weekId);
      return next;
    });
  };

  const getWeekResources = (weekId: number) => 
    filteredResources.filter(r => r.weekId === weekId);

  const weekProgress = (weekId: number) => progressStats.weekProgress[weekId] || { completed: 0, total: 0, percentage: 0 };

  const weekStatus = (weekId: number): 'not-started' | 'in-progress' | 'completed' => {
    const prog = weekProgress(weekId);
    if (prog.completed === 0) return 'not-started';
    if (prog.completed === prog.total) return 'completed';
    return 'in-progress';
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
            <h1 className="text-3xl font-bold tracking-tight">My Learning Roadmap</h1>
            <p className="text-muted-foreground mt-1">
              Four weeks, 22 resources, one capstone project. Track your journey to AI mastery.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setSearchQuery('')}>
              <X className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex flex-wrap gap-2"
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                <Filter className="h-4 w-4" />
                Status: {statusLabels[statusFilter]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {(Object.keys(statusLabels) as FilterStatus[]).filter(k => k !== 'all').map(status => (
                <DropdownMenuItem
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={cn('flex items-center gap-2', statusFilter === status && 'bg-accent')}
                >
                  {statusFilter === status && <CheckCircle2 className="h-4 w-4 text-primary" />}
                  {statusLabels[status]}
                </DropdownMenuItem>
              ))}
              <DropdownMenuItem onClick={() => setStatusFilter('all')} className={statusFilter === 'all' ? 'bg-accent' : ''}>
                {statusFilter === 'all' && <CheckCircle2 className="h-4 w-4 text-primary" />}
                All Statuses
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                Type: {typeLabels[typeFilter]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Filter by Type</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {(Object.keys(typeLabels) as FilterType[]).filter(k => k !== 'all').map(type => (
                <DropdownMenuItem
                  key={type}
                  onClick={() => setTypeFilter(type)}
                  className={cn('flex items-center gap-2', typeFilter === type && 'bg-accent')}
                >
                  {typeFilter === type && <CheckCircle2 className="h-4 w-4 text-primary" />}
                  {typeLabels[type]}
                </DropdownMenuItem>
              ))}
              <DropdownMenuItem onClick={() => setTypeFilter('all')} className={typeFilter === 'all' ? 'bg-accent' : ''}>
                {typeFilter === 'all' && <CheckCircle2 className="h-4 w-4 text-primary" />}
                All Types
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                Sort: {sortLabels[sortBy]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Sort By</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {(Object.keys(sortLabels) as SortOption[]).map(sort => (
                <DropdownMenuItem
                  key={sort}
                  onClick={() => setSortBy(sort)}
                  className={cn('flex items-center gap-2', sortBy === sort && 'bg-accent')}
                >
                  {sortBy === sort && <CheckCircle2 className="h-4 w-4 text-primary" />}
                  {sortLabels[sort]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search resources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-md bg-background focus-ring text-sm"
            />
          </div>
        </motion.div>

        <ScrollArea className="h-[calc(100vh-300px)] min-h-[400px]">
          <div className="space-y-4 pb-8">
            {weeks.map((week, weekIndex) => {
              const prog = weekProgress(week.id);
              const status = weekStatus(week.id);
              const isExpanded = expandedWeeks.has(week.id);
              const weekResources = getWeekResources(week.id);
              const showWeek = weekResources.length > 0 || statusFilter === 'all' || searchQuery;

              if (!showWeek) return null;

              return (
                <motion.div
                  key={week.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: weekIndex * 0.05 }}
                  className="group"
                >
                  <Card className={cn('overflow-hidden transition-smooth', isExpanded && 'ring-1 ring-primary/20')}>
                    <CardContent className="p-0">
                      <Collapsible open={isExpanded} onOpenChange={() => handleToggleWeek(week.id)}>
                        <CollapsibleTrigger className="w-full p-4 hover:bg-muted/50">
                          <div className="flex items-center gap-4">
                            <div 
                              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                              style={{ background: week.gradientClass }}
                            >
                              {week.order}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-lg truncate">{week.title}</h3>
                                <Badge variant={status === 'completed' ? 'success' : status === 'in-progress' ? 'info' : 'outline'}>
                                  {status === 'completed' ? 'Completed' : status === 'in-progress' ? 'In Progress' : 'Not Started'}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mt-1 truncate">{week.description}</p>
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                              <div className="flex items-center gap-1 text-muted-foreground">
                                <BookOpen className="h-4 w-4" />
                                <span>{prog.completed}/{prog.total}</span>
                              </div>
                              <div className="w-32">
                                <Progress value={prog.percentage} className="h-2" />
                              </div>
                              <span className="font-mono text-primary w-12 text-right">{prog.percentage}%</span>
                              <motion.div
                                initial={{ rotate: isExpanded ? 90 : 0 }}
                                animate={{ rotate: isExpanded ? 90 : 0 }}
                                className="text-muted-foreground"
                              >
                                <ChevronDown className="h-5 w-5" />
                              </motion.div>
                            </div>
                          </div>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <Separator className="my-0" />
                          <div className="p-4 space-y-3">
                            <div className="flex flex-wrap gap-2 mb-2">
                              <span className="text-xs text-muted-foreground">{weekResources.length} resource(s) shown</span>
                              {weekResources.some(r => r.status !== 'completed') && (
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="gap-1"
                                  onClick={() => {
                                    const next = weekResources.find(r => r.status !== 'completed');
                                    if (next) {
                                      updateResourceStatus(next.id, 'in-progress');
                                      updateResourceLastAccessed(next.id);
                                    }
                                  }}
                                >
                                  <PlayCircle className="h-3 w-3" />
                                  Continue
                                </Button>
                              )}
                            </div>
                            <AnimatePresence mode="popLayout">
                              {weekResources.map((resource, resourceIndex) => (
                                <motion.div
                                  key={resource.id}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: 20 }}
                                  transition={{ duration: 0.2, delay: resourceIndex * 0.03 }}
                                  className="group relative"
                                >
                                  <ResourceCard
                                    resource={resource}
                                    onPlay={() => {
                                      updateResourceLastAccessed(resource.id);
                                      updateResourceStatus(resource.id, 'in-progress');
                                    }}
                                    onComplete={() => updateResourceStatus(resource.id, 'completed')}
                                    onBookmark={() => toggleBookmark(resource.id)}
                                    onNotes={() => {}}
                                  />
                                </motion.div>
                              ))}
                            </AnimatePresence>
                            {weekResources.length === 0 && (
                              <div className="text-center py-8 text-muted-foreground">
                                <Filter className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                <p className="text-sm">No resources match current filters</p>
                              </div>
                            )}
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: weeks.length * 0.05 }}
            >
              <Card className="border-2 border-dashed">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0 capstone-gradient">
                      <Trophy className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">Capstone Project</h3>
                      <p className="text-sm text-muted-foreground mt-1">Build and Deploy an End-to-End AI Project</p>
                    </div>
                    <Button variant="outline" onClick={() => window.location.href = '/projects'}>
                      <ArrowRight className="h-4 w-4 mr-2" />
                      View Project
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </ScrollArea>
      </div>
    </TooltipProvider>
  );
}

interface ResourceCardProps {
  resource: typeof resources[0];
  onPlay: () => void;
  onComplete: () => void;
  onBookmark: () => void;
  onNotes: () => void;
}

function ResourceCard({ resource, onPlay, onComplete, onBookmark, onNotes }: ResourceCardProps) {
  const { updateResourceNotes } = useStore();
  const [showNotes, setShowNotes] = useState(false);
  const [noteText, setNoteText] = useState(resource.notes || '');

  const isEmbeddable = resource.embedType === 'youtube' || resource.embedType === 'iframe';

  return (
    <Card className="p-4 transition-smooth hover:shadow-md hover:border-primary/20">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-medium flex-shrink-0" 
             style={{ background: `linear-gradient(135deg, ${COLORS[resource.weekId - 1]}, ${COLORS[resource.weekId - 1]}dd)` }}>
          {resource.order}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{resource.title}</p>
              <p className="text-sm text-muted-foreground">{resource.provider} • {resource.resourceType}</p>
              {resource.estimatedDuration && (
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                  <Clock className="h-3 w-3" />
                  ≈ {Math.floor(resource.estimatedDuration / 60)}h {resource.estimatedDuration % 60}m
                </p>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Badge variant={resource.status === 'completed' ? 'success' : resource.status === 'in-progress' ? 'info' : 'outline'}>
                {resource.status === 'completed' ? 'Done' : resource.status === 'in-progress' ? 'In Progress' : 'Not Started'}
              </Badge>
            </div>
          </div>

          {showNotes && (
            <div className="mt-3 space-y-2">
              <Textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add your notes, takeaways, code snippets..."
                className="min-h-[80px] text-sm"
                onBlur={() => {
                  updateResourceNotes(resource.id, noteText);
                  setShowNotes(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    updateResourceNotes(resource.id, noteText);
                    setShowNotes(false);
                  }
                }}
                autoFocus
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={() => { updateResourceNotes(resource.id, noteText); setShowNotes(false); }}>
                  Save
                </Button>
                <Button size="sm" variant="ghost" onClick={() => { setNoteText(resource.notes || ''); setShowNotes(false); }}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-3">
            {isEmbeddable && (
              <Button size="sm" onClick={onPlay} className="gap-1">
                <PlayCircle className="h-3 w-3" />
                {resource.embedType === 'youtube' ? 'Play' : 'Open'}
              </Button>
            )}
            {resource.sourceUrl && (
              <Button size="sm" variant="outline" onClick={() => window.open(resource.sourceUrl, '_blank', 'noopener,noreferrer')} className="gap-1">
                <ExternalLink className="h-3 w-3" />
                Source
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={onBookmark} className={resource.bookmarked ? 'text-yellow-500' : ''}>
              <Bookmark className={cn('h-3 w-3', resource.bookmarked && 'fill-current')} />
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setShowNotes(true)} className={resource.notes ? 'text-blue-500' : ''}>
              <FileText className="h-3 w-3" />
            </Button>
            {resource.status !== 'completed' && (
              <Button size="sm" onClick={onComplete} className="gap-1 ml-auto">
                <CheckCircle2 className="h-3 w-3" />
                Complete
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}