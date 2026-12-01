import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, X, Plus, Trash2, Edit, BookOpen,
  Calendar, ChevronDown, Copy, Download, Upload, CheckCircle2
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Button } from '../components/common/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Textarea } from '../components/common/Textarea';
import { ScrollArea } from '../components/common/ScrollArea';
import { Separator } from '../components/common/Separator';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '../components/common/DropdownMenu';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../components/common/Tooltip';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../components/common/Dialog';
import { useStore } from '../store';
import { resources, weeks } from '../data/roadmap';
import { COLORS } from './Dashboard';
import { format } from 'date-fns';

type SortOption = 'recent' | 'oldest' | 'week' | 'resource';

const sortLabels: Record<SortOption, string> = {
  recent: 'Most Recent', oldest: 'Oldest', week: 'By Week', resource: 'By Resource',
};

export function Notes() {
  const { resources: allResources, updateResourceNotes, settings, exportData, importData } = useStore();
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewNote, setShowNewNote] = useState(false);
  const [newNoteResource, setNewNoteResource] = useState<string>('');
  const [newNoteText, setNewNoteText] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editNoteText, setEditNoteText] = useState('');
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importJson, setImportJson] = useState('');

  const notesWithResources = allResources
    .filter(r => r.notes && r.notes.trim())
    .map(r => ({
      resourceId: r.id,
      resourceTitle: r.title,
      resourceProvider: r.provider,
      weekId: r.weekId,
      weekTitle: weeks.find(w => w.id === r.weekId)?.title || '',
      notes: r.notes,
      updatedAt: r.lastAccessedAt || r.completedAt || new Date().toISOString(),
    }))
    .sort((a, b) => {
      switch (sortBy) {
        case 'oldest': return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        case 'week': return a.weekId - b.weekId || a.resourceTitle.localeCompare(b.resourceTitle);
        case 'resource': return a.resourceTitle.localeCompare(b.resourceTitle);
        default: return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
    })
    .filter(n => 
      !searchQuery || 
      n.resourceTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.notes.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.resourceProvider.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const handleSaveNewNote = () => {
    if (newNoteResource && newNoteText.trim()) {
      updateResourceNotes(newNoteResource, newNoteText.trim());
      setNewNoteResource('');
      setNewNoteText('');
      setShowNewNote(false);
    }
  };

  const handleSaveEdit = (resourceId: string) => {
    updateResourceNotes(resourceId, editNoteText.trim());
    setEditingNoteId(null);
    setEditNoteText('');
  };

  const handleDeleteNote = (resourceId: string) => {
    updateResourceNotes(resourceId, '');
  };

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-learning-notes-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (importJson.trim() && importData(importJson)) {
      setImportJson('');
      setImportDialogOpen(false);
    }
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
            <h1 className="text-3xl font-bold tracking-tight">Notes</h1>
            <p className="text-muted-foreground mt-1">
              Your personal takeaways, code snippets, and learning notes
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => setShowNewNote(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Note
            </Button>
            <Button variant="outline" onClick={() => setExportDialogOpen(true)}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" onClick={() => setImportDialogOpen(true)}>
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="flex flex-wrap items-center gap-2"
        >
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-md bg-background focus-ring text-sm"
            />
          </div>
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
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          {notesWithResources.length === 0 ? (
            <Card className="text-center py-16">
              <CardContent>
                <BookOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-lg font-medium">No notes yet</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-4">
                  Start taking notes on any resource to see them here
                </p>
                <Button onClick={() => setShowNewNote(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Note
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {notesWithResources.map((note, index) => (
                  <motion.div
                    key={note.resourceId}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2, delay: index * 0.03 }}
                  >
                    <NoteCard
                      note={note}
                      isEditing={editingNoteId === note.resourceId}
                      editText={editNoteText}
                      onEdit={() => { setEditingNoteId(note.resourceId); setEditNoteText(note.notes); }}
                      onSave={() => handleSaveEdit(note.resourceId)}
                      onCancel={() => { setEditingNoteId(null); setEditNoteText(''); }}
                      onDelete={() => handleDeleteNote(note.resourceId)}
                      onEditChange={(e) => setEditNoteText(e.target.value)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>

        <Dialog open={showNewNote} onOpenChange={setShowNewNote}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Note</DialogTitle>
              <DialogDescription>Add a note for any learning resource</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Resource</label>
                <select
                  value={newNoteResource}
                  onChange={(e) => setNewNoteResource(e.target.value)}
                  className="w-full h-10 px-3 py-2 border rounded-md bg-background focus-ring text-sm"
                >
                  <option value="">Select a resource...</option>
                  {allResources.map(r => (
                    <option key={r.id} value={r.id}>
                      Week {r.weekId} - {r.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Note Content</label>
                <Textarea
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Write your notes, takeaways, code snippets..."
                  className="min-h-[150px]"
                  autoFocus
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowNewNote(false)}>Cancel</Button>
              <Button onClick={handleSaveNewNote} disabled={!newNoteResource || !newNoteText.trim()}>
                Save Note
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Export Notes</DialogTitle>
              <DialogDescription>Download all your notes as a JSON file</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setExportDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Export JSON
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Import Notes</DialogTitle>
              <DialogDescription>Paste JSON data to import notes (will merge with existing)</DialogDescription>
            </DialogHeader>
            <Textarea
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              placeholder='Paste JSON data here...'
              className="min-h-[200px] font-mono text-sm"
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => { setImportJson(''); setImportDialogOpen(false); }}>Cancel</Button>
              <Button onClick={handleImport} disabled={!importJson.trim()}>
                <Upload className="h-4 w-4 mr-2" />
                Import
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

interface NoteCardProps {
  note: {
    resourceId: string;
    resourceTitle: string;
    resourceProvider: string;
    weekId: number;
    weekTitle: string;
    notes: string;
    updatedAt: string;
  };
  isEditing: boolean;
  editText: string;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  onDelete: () => void;
  onEditChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

function NoteCard({ note, isEditing, editText, onEdit, onSave, onCancel, onDelete, onEditChange }: NoteCardProps) {
  return (
    <Card className="transition-smooth hover:shadow-md">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <Badge variant="outline" className="text-xs" style={{ borderColor: COLORS[note.weekId - 1], color: COLORS[note.weekId - 1] }}>
                Week {note.weekId}: {note.weekTitle}
              </Badge>
              <Badge variant="outline" className="text-xs">{note.resourceProvider}</Badge>
            </div>
            <h3 className="font-medium truncate">{note.resourceTitle}</h3>
          </div>
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={onEdit} disabled={isEditing}>
                  <Edit className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Edit</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={onDelete}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Delete</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {isEditing ? (
          <div className="space-y-2">
            <Textarea
              value={editText}
              onChange={onEditChange}
              className="min-h-[100px]"
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={onCancel}>Cancel</Button>
              <Button size="sm" onClick={onSave} disabled={!editText.trim()}>Save</Button>
            </div>
          </div>
        ) : (
          <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">
            {note.notes}
          </div>
        )}

        <div className="mt-3 pt-3 border-t flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            Updated: {format(new Date(note.updatedAt), 'MMM d, yyyy h:mm a')}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}