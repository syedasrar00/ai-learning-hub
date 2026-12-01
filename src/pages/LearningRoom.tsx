import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, PlayCircle, PauseCircle,
  CheckCircle2, Clock, Bookmark, FileText, ExternalLink,
  Volume2, VolumeX, Maximize, Minimize, Settings,
  SkipBack, SkipForward, RotateCcw, MessageSquare
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Button } from '../components/common/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/common/Card';
import { Progress } from '../components/common/Progress';
import { Badge } from '../components/common/Badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/common/Tabs';
import { Textarea } from '../components/common/Textarea';
import { ScrollArea } from '../components/common/ScrollArea';
import { Separator } from '../components/common/Separator';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../components/common/Tooltip';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '../components/common/DropdownMenu';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '../components/common/Collapsible';
import { useStore } from '../store';
import { resources, weeks } from '../data/roadmap';
import { COLORS } from './Dashboard';
import { format } from 'date-fns';

export function LearningRoom() {
  const { resourceId } = useParams<{ resourceId: string }>();
  const navigate = useNavigate();
  const { 
    resources: allResources, 
    updateResourceStatus, 
    updateResourceLastAccessed,
    updateResourceNotes,
    toggleBookmark,
    updateResourcePosition 
  } = useStore();

  const resource = allResources.find(r => r.id === resourceId);
  const week = weeks.find(w => w.id === resource?.weekId);
  const resourceIndex = allResources.findIndex(r => r.id === resourceId);
  
  const prevResource = resourceIndex > 0 ? allResources[resourceIndex - 1] : null;
  const nextResource = resourceIndex < allResources.length - 1 ? allResources[resourceIndex + 1] : null;

  const [activeTab, setActiveTab] = useState<'player' | 'notes' | 'info'>('player');
  const [showNotes, setShowNotes] = useState(false);
  const [noteText, setNoteText] = useState(resource?.notes || '');
  const [playerReady, setPlayerReady] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  const playerRef = useRef<HTMLIFrameElement>(null);
  const youtubePlayerRef = useRef<any>(null);

  useEffect(() => {
    if (!resource) {
      navigate('/roadmap');
      return;
    }
    updateResourceLastAccessed(resource.id);
    if (resource.status === 'not-started') {
      updateResourceStatus(resource.id, 'in-progress');
    }
    if (resource.lastPosition && resource.lastPosition > 0) {
      setPlaybackPosition(resource.lastPosition);
    }
  }, [resource, navigate, updateResourceLastAccessed, updateResourceStatus]);

  useEffect(() => {
    if (!resource || resource.embedType !== 'youtube' || !resource.embedUrl) return;

    const loadYouTubeAPI = () => {
      if ((window as any).YT) {
        initYouTubePlayer();
      } else {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
        (window as any).onYouTubeIframeAPIReady = initYouTubePlayer;
      }
    };

    const initYouTubePlayer = () => {
      if (!playerRef.current || youtubePlayerRef.current) return;
      
      try {
        youtubePlayerRef.current = new (window as any).YT.Player(playerRef.current, {
          height: '100%',
          width: '100%',
          videoId: extractVideoId(resource.embedUrl!),
          playerVars: {
            autoplay: 0,
            controls: 1,
            modestbranding: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event: any) => {
              setPlayerReady(true);
              if (resource.lastPosition && resource.lastPosition > 0) {
                event.target.seekTo(resource.lastPosition, true);
              }
            },
            onStateChange: (event: any) => {
              if (event.data === (window as any).YT.PlayerState.PLAYING) {
                const interval = setInterval(() => {
                  if (youtubePlayerRef.current) {
                    const pos = youtubePlayerRef.current.getCurrentTime();
                    setPlaybackPosition(pos);
                    updateResourcePosition(resource.id, pos);
                  }
                }, 5000);
                return () => clearInterval(interval);
              }
            },
            onError: (event: any) => {
              setPlayerError(`YouTube player error: ${event.data}`);
            },
          },
        });
      } catch (error) {
        setPlayerError('Failed to initialize YouTube player');
      }
    };

    loadYouTubeAPI();

    return () => {
      if (youtubePlayerRef.current) {
        youtubePlayerRef.current.destroy();
        youtubePlayerRef.current = null;
      }
    };
  }, [resource, updateResourcePosition]);

  const extractVideoId = (url: string): string => {
    const match = url.match(/(?:youtube(?:-nocookie)?\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=)|youtu\.be\/)([^&?\/]+)/);
    return match ? match[1] : '';
  };

  const handleIframeLoad = () => {
    setIframeLoaded(true);
  };

  const handleIframeError = () => {
    setPlayerError('Failed to load embedded content. The provider may block embedding.');
  };

  const handleMarkComplete = () => {
    updateResourceStatus(resource!.id, 'completed');
  };

  const handleToggleBookmark = () => {
    toggleBookmark(resource!.id);
  };

  const handleSaveNotes = () => {
    updateResourceNotes(resource!.id, noteText);
    setShowNotes(false);
  };

  const handlePrevLesson = () => {
    if (prevResource) navigate(`/learn/${prevResource.id}`);
  };

  const handleNextLesson = () => {
    if (nextResource) navigate(`/learn/${nextResource.id}`);
  };

  if (!resource) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <RotateCcw className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-spin" />
          <p>Loading...</p>
        </motion.div>
      </div>
    );
  }

  const isEmbeddable = resource.embedType === 'youtube' || resource.embedType === 'iframe';
  const canEmbed = isEmbeddable && resource.embedUrl;

  return (
    <TooltipProvider>
      <div className="h-[calc(100vh-80px)] flex flex-col">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-shrink-0 border-b p-4 bg-background"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="Back to roadmap">
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <div>
                <Badge variant="outline" className="text-xs mb-1" style={{ borderColor: COLORS[resource.weekId - 1], color: COLORS[resource.weekId - 1] }}>
                  Week {resource.weekId} • {resource.order}
                </Badge>
                <h1 className="text-xl font-semibold truncate max-w-2xl">{resource.title}</h1>
                <p className="text-sm text-muted-foreground">{resource.provider} • {resource.resourceType}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePrevLesson} disabled={!prevResource}>
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <Button variant="outline" size="sm" onClick={handleNextLesson} disabled={!nextResource}>
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </motion.div>

        <div className="flex-1 flex overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="flex-1 lg:w-2/3 border-r overflow-hidden flex flex-col"
          >
            <div className="relative flex-1 bg-black min-h-[400px] flex items-center justify-center">
              {canEmbed && !playerError ? (
                <div className="w-full h-full" style={{ aspectRatio: '16/9' }}>
                  {resource.embedType === 'youtube' ? (
                    <iframe
                      ref={playerRef}
                      src={`${resource.embedUrl}?enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
                      title={resource.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="w-full h-full"
                      onLoad={handleIframeLoad}
                      onError={handleIframeError}
                    />
                  ) : (
                    <iframe
                      src={resource.embedUrl!}
                      title={resource.title}
                      frameBorder="0"
                      allowFullScreen
                      className="w-full h-full"
                      onLoad={handleIframeLoad}
                      onError={handleIframeError}
                    />
                  )}
                  {!iframeLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
                      <div className="text-center text-white">
                        <RotateCcw className="h-8 w-8 mx-auto mb-2 animate-spin" />
                        <p>Loading content...</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-muted/50">
                  <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin mb-4" />
                  <h3 className="text-lg font-medium mb-2">Content Not Embeddable</h3>
                  <p className="text-muted-foreground mb-4 max-w-md">
                    {playerError || 'This resource cannot be embedded directly. The provider may block iframe embedding or require authentication.'}
                  </p>
                  <div className="flex gap-2">
                    <Button onClick={() => window.open(resource.sourceUrl, '_blank', 'noopener,noreferrer')}>
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Open in New Tab
                    </Button>
                    {resource.resourceType === 'github' && (
                      <Button variant="outline" onClick={() => window.open(resource.sourceUrl, '_blank', 'noopener,noreferrer')}>
                        View on GitHub
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t p-4 bg-background">
              <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as 'player' | 'notes' | 'info')} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="player">Player</TabsTrigger>
                  <TabsTrigger value="notes">Notes</TabsTrigger>
                  <TabsTrigger value="info">Info</TabsTrigger>
                </TabsList>

                <TabsContent value="player" className="mt-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Button 
                        variant={resource.status === 'completed' ? 'default' : 'outline'} 
                        onClick={handleMarkComplete}
                        className="gap-1"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {resource.status === 'completed' ? 'Completed' : 'Mark Complete'}
                      </Button>
                      <Button variant="outline" onClick={handleToggleBookmark} className={resource.bookmarked ? 'text-yellow-500' : ''}>
                        <Bookmark className={cn('h-4 w-4', resource.bookmarked && 'fill-current')} />
                      </Button>
                    </div>
                    <div className="flex-1" />
                    <Button variant="outline" onClick={() => window.open(resource.sourceUrl, '_blank', 'noopener,noreferrer')}>
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Open Source
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="notes" className="mt-4">
                  <div className="space-y-3">
                    <Textarea
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Add your notes, takeaways, code snippets, questions..."
                      className="min-h-[150px]"
                    />
                    <div className="flex gap-2">
                      <Button onClick={handleSaveNotes}>
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Save Notes
                      </Button>
                      <Button variant="outline" onClick={() => { setNoteText(resource.notes || ''); }}>
                        Reset
                      </Button>
                    </div>
                    {resource.notes && (
                      <p className="text-sm text-muted-foreground">
                        Last saved: {resource.lastAccessedAt ? format(new Date(resource.lastAccessedAt), 'MMM d, yyyy h:mm a') : 'Unknown'}
                      </p>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="info" className="mt-4">
                  <div className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <InfoItem label="Provider" value={resource.provider} />
                      <InfoItem label="Type" value={resource.resourceType} />
                      <InfoItem label="Week" value={`Week ${resource.weekId}: ${week?.title}`} />
                      <InfoItem label="Order" value={`${resource.order} of ${week?.resourceIds.length || 0}`} />
                      {resource.estimatedDuration && (
                        <InfoItem label="Est. Duration" value={`${Math.floor(resource.estimatedDuration / 60)}h ${resource.estimatedDuration % 60}m`} />
                      )}
                      <InfoItem label="Status" value={
                        <Badge variant={resource.status === 'completed' ? 'success' : resource.status === 'in-progress' ? 'info' : 'outline'}>
                          {resource.status === 'completed' ? 'Completed' : resource.status === 'in-progress' ? 'In Progress' : 'Not Started'}
                        </Badge>
                      } />
                    </div>
                    <Separator />
                    <div>
                      <h4 className="font-medium mb-2">Description</h4>
                      <p className="text-muted-foreground">{resource.description}</p>
                    </div>
                    {resource.sourceUrl && (
                      <div>
                        <h4 className="font-medium mb-2">Source URL</h4>
                        <a href={resource.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm break-all">
                          {resource.sourceUrl}
                        </a>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="lg:w-1/3 border-l overflow-y-auto bg-card flex flex-col"
          >
            <div className="p-4 border-b">
              <h3 className="font-semibold">Learning Actions</h3>
              <p className="text-sm text-muted-foreground mt-1">Track your progress and take notes</p>
            </div>

            <div className="p-4 space-y-4 flex-1 overflow-y-auto">
              <Card>
                <CardContent className="p-4 space-y-3">
                  <Button className="w-full gap-2" onClick={handleMarkComplete} disabled={resource.status === 'completed'}>
                    <CheckCircle2 className="h-4 w-4" />
                    {resource.status === 'completed' ? 'Marked Complete' : 'Mark as Complete'}
                  </Button>
                  <Button variant="outline" className="w-full gap-2" onClick={handleToggleBookmark}>
                    <Bookmark className={cn('h-4 w-4', resource.bookmarked && 'fill-current')} />
                    {resource.bookmarked ? 'Remove Bookmark' : 'Bookmark Resource'}
                  </Button>
                  <Button variant="outline" className="w-full gap-2" onClick={() => setActiveTab('notes')}>
                    <FileText className="h-4 w-4" />
                    {resource.notes ? 'View & Edit Notes' : 'Add Notes'}
                  </Button>
                  <Button variant="ghost" className="w-full gap-2 justify-start" onClick={() => window.open(resource.sourceUrl, '_blank', 'noopener,noreferrer')}>
                    <ExternalLink className="h-4 w-4" />
                    Open Source Website
                  </Button>
                </CardContent>
              </Card>

              <Collapsible>
                <CollapsibleTrigger className="w-full justify-start">
                  <h4 className="font-medium">Lesson Navigation</h4>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="space-y-2 pt-2">
                    <Button variant="outline" className="w-full justify-start gap-2" onClick={handlePrevLesson} disabled={!prevResource}>
                      <ChevronLeft className="h-4 w-4" />
                      <div className="text-left">
                        <p className="text-xs text-muted-foreground">Previous Lesson</p>
                        <p className="truncate">{prevResource?.title || 'None'}</p>
                      </div>
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2" onClick={handleNextLesson} disabled={!nextResource}>
                      <div className="text-left flex-1">
                        <p className="text-xs text-muted-foreground">Next Lesson</p>
                        <p className="truncate">{nextResource?.title || 'None'}</p>
                      </div>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" className="w-full justify-start" onClick={() => navigate('/roadmap')}>
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Back to Roadmap
                    </Button>
                  </div>
                </CollapsibleContent>
              </Collapsible>

              {week && (
                <Collapsible>
                  <CollapsibleTrigger className="w-full justify-start">
                    <h4 className="font-medium">Week {week.order} Resources</h4>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <ScrollArea className="mt-2 max-h-64">
                      <div className="space-y-1">
                        {allResources.filter(r => r.weekId === week.id).map(r => (
                          <Button
                            key={r.id}
                            variant={r.id === resourceId ? 'default' : 'ghost'}
                            className="w-full justify-start gap-2 text-xs py-1.5"
                            onClick={() => navigate(`/learn/${r.id}`)}
                          >
                            <Badge 
                              variant={r.status === 'completed' ? 'success' : r.status === 'in-progress' ? 'info' : 'outline'} 
                              className="h-4 px-1.5 text-[10px]"
                            >
                              {r.status === 'completed' ? '✓' : r.status === 'in-progress' ? '▶' : '○'}
                            </Badge>
                            <span className="truncate">{r.order}. {r.title}</span>
                          </Button>
                        ))}
                      </div>
                    </ScrollArea>
                  </CollapsibleContent>
                </Collapsible>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </TooltipProvider>
  );
}

function InfoItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}