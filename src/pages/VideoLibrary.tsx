import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  PlayCircle, Video, Filter, Search, X, Clock,
  Bookmark, FileText, ExternalLink, CheckCircle2
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Button } from '../components/common/Button';
import { Card, CardContent } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { ScrollArea } from '../components/common/ScrollArea';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../components/common/Tooltip';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '../components/common/DropdownMenu';
import { useStore } from '../store';
import { resources, weeks } from '../data/roadmap';
import { COLORS } from './Dashboard';
import { format } from 'date-fns';

type FilterType = 'all' | 'video' | 'playlist';
type FilterWeek = 'all' | 1 | 2 | 3 | 4;

const typeLabels: Record<FilterType, string> = {
  all: 'All Videos', video: 'Videos', playlist: 'Playlists',
};

const weekLabels: Record<FilterWeek, string> = {
  all: 'All Weeks', 1: 'Week 1', 2: 'Week 2', 3: 'Week 3', 4: 'Week 4',
};

export function VideoLibrary() {
  const { 
    resources: allResources, 
    updateResourceStatus, 
    updateResourceLastAccessed,
    toggleBookmark,
    updateResourceNotes 
  } = useStore();

  const videoResources = allResources.filter(r => r.resourceType === 'video' || r.resourceType === 'playlist');
  const [typeFilter, setTypeFilter] = useState<FilterType>('all');
  const [weekFilter, setWeekFilter] = useState<FilterWeek>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredResources = videoResources.filter(r => {
    if (typeFilter !== 'all' && r.resourceType !== typeFilter) return false;
    if (weekFilter !== 'all' && r.weekId !== weekFilter) return false;
    if (searchQuery && !r.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !r.provider.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const stats = {
    total: videoResources.length,
    videos: videoResources.filter(r => r.resourceType === 'video').length,
    playlists: videoResources.filter(r => r.resourceType === 'playlist').length,
    completed: videoResources.filter(r => r.status === 'completed').length,
    totalDuration: videoResources.reduce((sum, r) => sum + (r.estimatedDuration || 0), 0),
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
            <h1 className="text-3xl font-bold tracking-tight">Video Library</h1>
            <p className="text-muted-foreground mt-1">
              All video resources and playlists from the roadmap
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => { setSearchQuery(''); setTypeFilter('all'); setWeekFilter('all'); }}>
              <X className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <StatCard title="Total Videos" value={stats.total} icon={<PlayCircle className="h-5 w-5" />} color="text-red-500" />
          <StatCard title="Single Videos" value={stats.videos} icon={<PlayCircle className="h-5 w-5" />} color="text-blue-500" />
          <StatCard title="Playlists" value={stats.playlists} icon={<Video className="h-5 w-5" />} color="text-purple-500" />
          <StatCard title="Completed" value={stats.completed} icon={<CheckCircle2 className="h-5 w-5" />} color="text-green-500" />
          <StatCard title="Total Duration" value={`${Math.floor(stats.totalDuration / 60)}h ${stats.totalDuration % 60}m`} icon={<Clock className="h-5 w-5" />} color="text-orange-500" />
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
                Type: {typeLabels[typeFilter]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Filter by Type</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setTypeFilter('all')} className={typeFilter === 'all' ? 'bg-accent' : ''}>
                {typeFilter === 'all' && <CheckCircle2 className="h-4 w-4 text-primary" />}
                All Videos
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTypeFilter('video')} className={typeFilter === 'video' ? 'bg-accent' : ''}>
                {typeFilter === 'video' && <CheckCircle2 className="h-4 w-4 text-primary" />}
                Single Videos
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTypeFilter('playlist')} className={typeFilter === 'playlist' ? 'bg-accent' : ''}>
                {typeFilter === 'playlist' && <CheckCircle2 className="h-4 w-4 text-primary" />}
                Playlists
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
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

          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-md bg-background focus-ring text-sm"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          {filteredResources.length === 0 ? (
            <Card className="text-center py-16">
              <CardContent>
                <Video className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-lg font-medium">No videos found</h3>
                <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or search query</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredResources.map((resource, index) => (
                <motion.div
                  key={resource.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, delay: index * 0.03 }}
                >
                  <VideoCard
                    resource={resource}
                    onPlay={() => { updateResourceLastAccessed(resource.id); updateResourceStatus(resource.id, 'in-progress'); }}
                    onComplete={() => updateResourceStatus(resource.id, 'completed')}
                    onBookmark={() => toggleBookmark(resource.id)}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </TooltipProvider>
  );
}

interface VideoCardProps {
  resource: typeof resources[0];
  onPlay: () => void;
  onComplete: () => void;
  onBookmark: () => void;
}

function VideoCard({ resource, onPlay, onComplete, onBookmark }: VideoCardProps) {
  const isPlaylist = resource.resourceType === 'playlist';
  const isEmbeddable = resource.embedType === 'youtube' && resource.embedUrl;

  return (
    <Card className="p-4 transition-smooth hover:shadow-lg hover:-translate-y-1 flex flex-col h-full">
      <div className="relative aspect-video rounded-lg overflow-hidden bg-muted mb-3">
        {isEmbeddable && (
          <iframe
            src={resource.embedUrl!}
            title={resource.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="w-full h-full opacity-60 hover:opacity-100 transition-opacity pointer-events-none"
          />
        )}
        {!isEmbeddable && (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center p-4">
              <Video className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">Content not embeddable</p>
              <p className="text-xs text-muted-foreground">Click Play to open</p>
            </div>
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          <Button 
            size="lg" 
            onClick={onPlay} 
            className="bg-primary/90 backdrop-blur-sm shadow-lg hover:bg-primary"
            disabled={!isEmbeddable}
          >
            <PlayCircle className="h-6 w-6" />
          </Button>
        </div>
        <div className="absolute bottom-2 right-2">
          <Badge variant="outline" className={isPlaylist ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}>
            {isPlaylist ? 'Playlist' : 'Video'}
          </Badge>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-medium flex-shrink-0" 
               style={{ background: COLORS[resource.weekId - 1] }}>
            W{resource.weekId}
          </div>
          <Badge variant="outline" className="text-xs" style={{ borderColor: COLORS[resource.weekId - 1], color: COLORS[resource.weekId - 1] }}>
            Week {resource.weekId}
          </Badge>
        </div>
        <h3 className="font-medium truncate mb-1">{resource.title}</h3>
        <p className="text-sm text-muted-foreground mb-2">{resource.provider}</p>

        {resource.estimatedDuration && (
          <p className="text-xs text-muted-foreground flex items-center gap-1 mb-3">
            <Clock className="h-3 w-3" />
            ≈ {Math.floor(resource.estimatedDuration / 60)}h {resource.estimatedDuration % 60}m
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 mt-auto pt-3 border-t">
          {isEmbeddable && (
            <Button size="sm" onClick={onPlay} className="gap-1 flex-1 min-w-0 justify-center">
              <PlayCircle className="h-3 w-3" />
              <span className="truncate">Play</span>
            </Button>
          )}
          {!isEmbeddable && resource.sourceUrl && (
            <Button size="sm" onClick={() => window.open(resource.sourceUrl, '_blank', 'noopener,noreferrer')} className="gap-1 flex-1 min-w-0 justify-center">
              <ExternalLink className="h-3 w-3" />
              <span className="truncate">Open</span>
            </Button>
          )}
          {resource.sourceUrl && isEmbeddable && (
            <Button size="sm" variant="outline" onClick={() => window.open(resource.sourceUrl, '_blank', 'noopener,noreferrer')} className="gap-1">
              <ExternalLink className="h-3 w-3" />
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={onBookmark} className={resource.bookmarked ? 'text-yellow-500' : ''}>
            <Bookmark className={cn('h-3 w-3', resource.bookmarked && 'fill-current')} />
          </Button>
          <Button size="sm" variant="ghost" className={resource.notes ? 'text-blue-500' : ''}>
            <FileText className="h-3 w-3" />
          </Button>
          {resource.status !== 'completed' && (
            <Button size="sm" onClick={onComplete} className="gap-1 ml-auto flex-1 min-w-0 justify-center">
              <CheckCircle2 className="h-3 w-3" />
              <span className="truncate">Complete</span>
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