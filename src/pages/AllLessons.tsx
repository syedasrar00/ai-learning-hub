import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, X, Grid, List, PlayCircle, CheckCircle2,
  Bookmark, FileText, ExternalLink, ChevronDown, BookOpen, Clock
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Button } from '../components/common/Button';
import { Card, CardContent } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '../components/common/DropdownMenu';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../components/common/Tooltip';
import { Separator } from '../components/common/Separator';
import { Textarea } from '../components/common/Textarea';
import { useStore } from '../store';
import { resources, weeks } from '../data/roadmap';
import { COLORS } from './Dashboard';
import { format } from 'date-fns';

type FilterStatus = 'all' | 'not-started' | 'in-progress' | 'completed';
type FilterWeek = 'all' | 1 | 2 | 3 | 4;
type FilterType = 'all' | 'video' | 'playlist' | 'course' | 'interactive' | 'github' | 'tutorial';
type SortOption = 'order' | 'status' | 'provider' | 'recent';
type ViewMode = 'grid' | 'list';

const statusLabels: Record<FilterStatus, string> = {
  all: 'All', 'not-started': 'Not Started', 'in-progress': 'In Progress', completed: 'Completed',
};

const weekLabels: Record<FilterWeek, string> = {
  all: 'All Weeks', 1: 'Week 1: Foundations', 2: 'Week 2: LLMs', 3: 'Week 3: RAG & Agents', 4: 'Week 4: Build & Ship',
};

const typeLabels: Record<FilterType, string> = {
  all: 'All Types', video: 'Video', playlist: 'Playlist', course: 'Course', interactive: 'Interactive', github: 'GitHub', tutorial: 'Tutorial',
};

const sortLabels: Record<SortOption, string> = {
  order: 'Roadmap Order', status: 'Completion Status', provider: 'Provider', recent: 'Recently Accessed',
};

export function AllLessons() {
  const { 
    resources: allResources, progressStats, 
    updateResourceStatus, updateResourceLastAccessed,
    toggleBookmark, updateResourceNotes, settings 
  } = useStore();

  const [viewMode, setViewMode] = useState<ViewMode>(settings.preferredView);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [weekFilter, setWeekFilter] = useState<FilterWeek>('all');
  const [typeFilter, setTypeFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortOption>('order');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredResources = allResources.filter(r => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (weekFilter !== 'all' && r.weekId !== weekFilter) return false;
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

  const stats = {
    total: allResources.length,
    completed: allResources.filter(r => r.status === 'completed').length,
    inProgress: allResources.filter(r => r.status === 'in-progress').length,
    notStarted: allResources.filter(r => r.status === 'not-started').length,
    bookmarked: allResources.filter(r => r.bookmarked).length,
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
            <h1 className="text-3xl font-bold tracking-tight">All Lessons</h1>
            <p className="text-muted-foreground mt-1">
              Browse all 22 learning resources across the four-week roadmap
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => { setSearchQuery(''); setStatusFilter('all'); setWeekFilter('all'); setTypeFilter('all'); }}>
              <X className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <StatCard title="Total Resources" value={stats.total} icon={<BookOpen className="h-5 w-5" />} color="text-blue-500" />
          <StatCard title="Completed" value={stats.completed} icon={<CheckCircle2 className="h-5 w-5" />} color="text-green-500" />
          <StatCard title="In Progress" value={stats.inProgress} icon={<PlayCircle className="h-5 w-5" />} color="text-yellow-500" />
          <StatCard title="Bookmarked" value={stats.bookmarked} icon={<Bookmark className="h-5 w-5" />} color="text-yellow-500" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="flex flex-wrap items-center gap-2"
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                <Filter className="h-4 w-4" />
                Week: {weekLabels[weekFilter]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Filter by Week</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setWeekFilter('all')} className={weekFilter === 'all' ? 'bg-accent' : ''}>
                {weekFilter === 'all' && <CheckCircle2 className="h-4 w-4 text-primary" />}
                All Weeks
              </DropdownMenuItem>
              {(Object.keys(weekLabels) as FilterWeek[]).filter(k => k !== 'all').map(week => (
                <DropdownMenuItem key={week} onClick={() => setWeekFilter(week)} className={weekFilter === week ? 'bg-accent' : ''}>
                  {weekFilter === week && <CheckCircle2 className="h-4 w-4 text-primary" />}
                  {weekLabels[week]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                Status: {statusLabels[statusFilter]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {(Object.keys(statusLabels) as FilterStatus[]).filter(k => k !== 'all').map(status => (
                <DropdownMenuItem key={status} onClick={() => setStatusFilter(status)} className={statusFilter === status ? 'bg-accent' : ''}>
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
                <DropdownMenuItem key={type} onClick={() => setTypeFilter(type)} className={typeFilter === type ? 'bg-accent' : ''}>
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
                <DropdownMenuItem key={sort} onClick={() => setSortBy(sort)} className={sortBy === sort ? 'bg-accent' : ''}>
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
              placeholder="Search by title or provider..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-md bg-background focus-ring text-sm"
            />
          </div>

          <div className="flex items-center gap-1 border rounded-md p-1">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="icon"
              onClick={() => { setViewMode('grid'); }}
              aria-label="Grid view"
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="icon"
              onClick={() => { setViewMode('list'); }}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          {viewMode === 'grid' ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {filteredResources.map((resource, index) => (
                  <motion.div
                    key={resource.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2, delay: index * 0.02 }}
                  >
                    <LessonCard
                      resource={resource}
                      onPlay={() => { updateResourceLastAccessed(resource.id); updateResourceStatus(resource.id, 'in-progress'); }}
                      onComplete={() => updateResourceStatus(resource.id, 'completed')}
                      onBookmark={() => toggleBookmark(resource.id)}
                      onNotes={() => {}}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
              {filteredResources.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <Filter className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-medium">No resources found</h3>
                  <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or search query</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <AnimatePresence mode="popLayout">
                {filteredResources.map((resource, index) => (
                  <motion.div
                    key={resource.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2, delay: index * 0.02 }}
                  >
                    <LessonListItem
                      resource={resource}
                      onPlay={() => { updateResourceLastAccessed(resource.id); updateResourceStatus(resource.id, 'in-progress'); }}
                      onComplete={() => updateResourceStatus(resource.id, 'completed')}
                      onBookmark={() => toggleBookmark(resource.id)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
              {filteredResources.length === 0 && (
                <div className="text-center py-12">
                  <Filter className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-medium">No resources found</h3>
                  <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or search query</p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </TooltipProvider>
  );
}

interface LessonCardProps {
  resource: typeof resources[0];
  onPlay: () => void;
  onComplete: () => void;
  onBookmark: () => void;
  onNotes: () => void;
}

function LessonCard({ resource, onPlay, onComplete, onBookmark, onNotes }: LessonCardProps) {
  const { updateResourceNotes } = useStore();
  const [showNotes, setShowNotes] = useState(false);
  const [noteText, setNoteText] = useState(resource.notes || '');
  const isEmbeddable = resource.embedType === 'youtube' || resource.embedType === 'iframe';

  return (
    <Card className="p-4 transition-smooth hover:shadow-lg hover:-translate-y-1 flex flex-col h-full">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-medium flex-shrink-0" 
             style={{ background: `linear-gradient(135deg, ${COLORS[resource.weekId - 1]}, ${COLORS[resource.weekId - 1]}dd)` }}>
          {resource.order}
        </div>
        <div className="flex-1 min-w-0">
          <Badge variant="outline" className="text-xs mb-1" style={{ borderColor: COLORS[resource.weekId - 1], color: COLORS[resource.weekId - 1] }}>
            Week {resource.weekId}
          </Badge>
          <p className="font-medium truncate">{resource.title}</p>
          <p className="text-sm text-muted-foreground">{resource.provider}</p>
        </div>
      </div>

      <div className="flex items-center gap-1 mb-3">
        <Badge variant={resource.status === 'completed' ? 'success' : resource.status === 'in-progress' ? 'info' : 'outline'} className="text-xs">
          {resource.status === 'completed' ? 'Completed' : resource.status === 'in-progress' ? 'In Progress' : 'Not Started'}
        </Badge>
        <Badge variant="outline" className="text-xs">{resource.resourceType}</Badge>
      </div>

      {resource.estimatedDuration && (
        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-3">
          <Clock className="h-3 w-3" />
          ≈ {Math.floor(resource.estimatedDuration / 60)}h {resource.estimatedDuration % 60}m
        </p>
      )}

      {showNotes && (
        <div className="mt-3 space-y-2 border-t pt-3">
          <Textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Add notes..."
            className="min-h-[60px] text-sm"
            onBlur={() => { updateResourceNotes(resource.id, noteText); setShowNotes(false); }}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { updateResourceNotes(resource.id, noteText); setShowNotes(false); } }}
            autoFocus
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={() => { updateResourceNotes(resource.id, noteText); setShowNotes(false); }}>Save</Button>
            <Button size="sm" variant="ghost" onClick={() => { setNoteText(resource.notes || ''); setShowNotes(false); }}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1.5 mt-auto pt-3 border-t">
        {isEmbeddable && (
          <Button size="sm" onClick={onPlay} className="gap-1 flex-1 min-w-0 justify-center">
            <PlayCircle className="h-3 w-3" />
            <span className="truncate">{resource.embedType === 'youtube' ? 'Play' : 'Open'}</span>
          </Button>
        )}
        {resource.sourceUrl && (
          <Button size="sm" variant="outline" onClick={() => window.open(resource.sourceUrl, '_blank', 'noopener,noreferrer')} className="gap-1">
            <ExternalLink className="h-3 w-3" />
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={onBookmark} className={resource.bookmarked ? 'text-yellow-500' : ''}>
          <Bookmark className={cn('h-3 w-3', resource.bookmarked && 'fill-current')} />
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setShowNotes(true)} className={resource.notes ? 'text-blue-500' : ''}>
          <FileText className="h-3 w-3" />
        </Button>
        {resource.status !== 'completed' && (
          <Button size="sm" onClick={onComplete} className="gap-1 ml-auto flex-1 min-w-0 justify-center">
            <CheckCircle2 className="h-3 w-3" />
            <span className="truncate">Complete</span>
          </Button>
        )}
      </div>
    </Card>
  );
}

interface LessonListItemProps {
  resource: typeof resources[0];
  onPlay: () => void;
  onComplete: () => void;
  onBookmark: () => void;
}

function LessonListItem({ resource, onPlay, onComplete, onBookmark }: LessonListItemProps) {
  const isEmbeddable = resource.embedType === 'youtube' || resource.embedType === 'iframe';

  return (
    <Card className="p-3 transition-smooth hover:shadow-md">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-medium flex-shrink-0" 
             style={{ background: `linear-gradient(135deg, ${COLORS[resource.weekId - 1]}, ${COLORS[resource.weekId - 1]}dd)` }}>
          {resource.order}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-xs" style={{ borderColor: COLORS[resource.weekId - 1], color: COLORS[resource.weekId - 1] }}>
              Week {resource.weekId}
            </Badge>
            <p className="font-medium truncate">{resource.title}</p>
            <Badge variant={resource.status === 'completed' ? 'success' : resource.status === 'in-progress' ? 'info' : 'outline'} className="text-xs">
              {resource.status === 'completed' ? 'Completed' : resource.status === 'in-progress' ? 'In Progress' : 'Not Started'}
            </Badge>
            <Badge variant="outline" className="text-xs">{resource.resourceType}</Badge>
          </div>
          <p className="text-sm text-muted-foreground truncate">{resource.provider}</p>
        </div>
        <div className="flex items-center gap-2">
          {resource.estimatedDuration && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              ≈ {Math.floor(resource.estimatedDuration / 60)}h {resource.estimatedDuration % 60}m
            </span>
          )}
          {isEmbeddable && (
            <Button size="sm" onClick={onPlay} className="gap-1">
              <PlayCircle className="h-3 w-3" />
              {resource.embedType === 'youtube' ? 'Play' : 'Open'}
            </Button>
          )}
          {resource.sourceUrl && (
            <Button size="sm" variant="ghost" onClick={() => window.open(resource.sourceUrl, '_blank', 'noopener,noreferrer')}>
              <ExternalLink className="h-3 w-3" />
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={onBookmark} className={resource.bookmarked ? 'text-yellow-500' : ''}>
            <Bookmark className={cn('h-3 w-3', resource.bookmarked && 'fill-current')} />
          </Button>
          {resource.status !== 'completed' && (
            <Button size="sm" onClick={onComplete} className="gap-1">
              <CheckCircle2 className="h-3 w-3" />
              Complete
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}

function StatCard({ title, value, icon, color }: StatCardProps) {
  return (
    <Card className="card-hover">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
          </div>
          <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', color + '/10', color)}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}