import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy, Target, CheckCircle2, Circle, GitBranch,
  Globe, Video, FileText, Edit, Trash2, Save,
  X, Plus, ExternalLink, Calendar, Clock, AlertCircle, PlayCircle
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Button } from '../components/common/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Progress } from '../components/common/Progress';
import { Textarea } from '../components/common/Textarea';
import { Input } from '../components/common/Input';
import { Label } from '../components/common/Label';
import { Separator } from '../components/common/Separator';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../components/common/Tooltip';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../components/common/Dialog';
import { useStore } from '../store';
import { COLORS } from './Dashboard';
import { format } from 'date-fns';

export function Projects() {
  const { project, updateProject, updateChecklistItem, resources, progressStats } = useStore();
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [showNewChecklist, setShowNewChecklist] = useState(false);
  const [newChecklistTitle, setNewChecklistTitle] = useState('');

  const completedItems = project.checklist.filter(item => item.completed).length;
  const totalItems = project.checklist.length;
  const projectProgress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const overallComplete = progressStats.overallProgress === 100 && projectProgress === 100;

  const handleSaveField = (field: keyof typeof project) => {
    if (editValue.trim() || field === 'notes') {
      updateProject({ [field]: editValue.trim() } as any);
    }
    setEditingField(null);
    setEditValue('');
  };

  const handleAddChecklistItem = () => {
    if (newChecklistTitle.trim()) {
      updateProject({
        checklist: [
          ...project.checklist,
          { id: `c${Date.now()}`, title: newChecklistTitle.trim(), completed: false }
        ]
      });
      setNewChecklistTitle('');
      setShowNewChecklist(false);
    }
  };

  const handleDeleteChecklistItem = (itemId: string) => {
    updateProject({
      checklist: project.checklist.filter(item => item.id !== itemId)
    });
  };

  const startProject = () => {
    updateProject({ 
      status: 'in-progress', 
      startDate: new Date().toISOString().split('T')[0] 
    });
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
            <h1 className="text-3xl font-bold tracking-tight">Capstone Project</h1>
            <p className="text-muted-foreground mt-1">
              Build and deploy your end-to-end AI application
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={project.status === 'completed' ? 'success' : project.status === 'in-progress' ? 'info' : 'outline'}>
              {project.status === 'completed' ? 'Completed' : project.status === 'in-progress' ? 'In Progress' : 'Not Started'}
            </Badge>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="grid gap-6 lg:grid-cols-3"
        >
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl flex items-center gap-2">
                      <Trophy className="h-6 w-6 capstone-gradient text-white rounded-lg p-1" />
                      {project.title}
                    </CardTitle>
                    <CardDescription>{project.description}</CardDescription>
                  </div>
                  {project.status === 'not-started' && (
                    <Button onClick={startProject} className="gap-2">
                      <PlayCircle className="h-4 w-4" />
                      Start Project
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">Project Progress</span>
                    <span className="font-mono text-primary">{projectProgress}%</span>
                  </div>
                  <Progress value={projectProgress} className="h-3" />
                  <p className="text-sm text-muted-foreground mt-1">
                    {completedItems} of {totalItems} milestones completed
                  </p>
                </div>

                <Separator />

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium">Project Milestones</h3>
                    <Button variant="outline" size="sm" onClick={() => setShowNewChecklist(true)}>
                      <Plus className="h-3 w-3 mr-1" />
                      Add Milestone
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {project.checklist.map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-smooth"
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          className={cn('h-8 w-8 rounded-full', item.completed ? 'bg-green-100 text-green-600' : 'bg-muted')}
                          onClick={() => updateChecklistItem(item.id, !item.completed)}
                        >
                          {item.completed ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <Circle className="h-4 w-4" />
                          )}
                        </Button>
                        <div className="flex-1 min-w-0">
                          <p className={cn('font-medium', item.completed && 'line-through text-muted-foreground')}>
                            {item.title}
                          </p>
                          {item.completedAt && (
                            <p className="text-xs text-muted-foreground">
                              Completed: {format(new Date(item.completedAt), 'MMM d, yyyy')}
                            </p>
                          )}
                        </div>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteChecklistItem(item.id)} className="text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Delete milestone</TooltipContent>
                        </Tooltip>
                      </motion.div>
                    ))}
                    {project.checklist.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No milestones yet</p>
                        <p className="text-xs mt-1">Add your first project milestone</p>
                      </div>
                    )}
                  </div>
                </div>

                {showNewChecklist && (
                  <div className="p-4 border rounded-lg bg-muted/50 space-y-3">
                    <h4 className="font-medium">Add New Milestone</h4>
                    <Input
                      value={newChecklistTitle}
                      onChange={(e) => setNewChecklistTitle(e.target.value)}
                      placeholder="Enter milestone title..."
                      autoFocus
                      onKeyDown={(e) => e.key === 'Enter' && handleAddChecklistItem()}
                    />
                    <div className="flex gap-2 justify-end">
                      <Button variant="outline" size="sm" onClick={() => { setShowNewChecklist(false); setNewChecklistTitle(''); }}>
                        Cancel
                      </Button>
                      <Button size="sm" onClick={handleAddChecklistItem} disabled={!newChecklistTitle.trim()}>
                        Add Milestone
                      </Button>
                    </div>
                  </div>
                )}

                <Separator />

                <div>
                  <h3 className="font-medium mb-4">Project Links</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ProjectLinkField
                      label="GitHub Repository"
                      icon={GitBranch}
                      value={project.githubUrl}
                      onEdit={() => { setEditingField('githubUrl'); setEditValue(project.githubUrl); }}
                      onSave={() => handleSaveField('githubUrl')}
                      editing={editingField === 'githubUrl'}
                      editValue={editValue}
                      onEditChange={(e) => setEditValue(e.target.value)}
                    />
                    <ProjectLinkField
                      label="Live Deployment"
                      icon={Globe}
                      value={project.deploymentUrl}
                      onEdit={() => { setEditingField('deploymentUrl'); setEditValue(project.deploymentUrl); }}
                      onSave={() => handleSaveField('deploymentUrl')}
                      editing={editingField === 'deploymentUrl'}
                      editValue={editValue}
                      onEditChange={(e) => setEditValue(e.target.value)}
                    />
                    <ProjectLinkField
                      label="Demo Video"
                      icon={Video}
                      value={project.demoUrl}
                      onEdit={() => { setEditingField('demoUrl'); setEditValue(project.demoUrl); }}
                      onSave={() => handleSaveField('demoUrl')}
                      editing={editingField === 'demoUrl'}
                      editValue={editValue}
                      onEditChange={(e) => setEditValue(e.target.value)}
                    />
                    <ProjectLinkField
                      label="Target Date"
                      icon={Calendar}
                      value={project.targetDate ? format(new Date(project.targetDate), 'MMM d, yyyy') : 'Not set'}
                      onEdit={() => { setEditingField('targetDate'); setEditValue(project.targetDate); }}
                      onSave={() => handleSaveField('targetDate')}
                      editing={editingField === 'targetDate'}
                      editValue={editValue}
                      onEditChange={(e) => setEditValue(e.target.value)}
                      type="date"
                    />
                  </div>
                </div>

                <Separator />

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">Project Notes</h3>
                    {editingField === 'notes' ? (
                      <Button variant="ghost" size="sm" onClick={() => handleSaveField('notes')}>
                        <Save className="h-3 w-3 mr-1" />
                        Save
                      </Button>
                    ) : (
                      <Button variant="ghost" size="sm" onClick={() => { setEditingField('notes'); setEditValue(project.notes); }}>
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                    )}
                  </div>
                  {editingField === 'notes' ? (
                    <Textarea
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      placeholder="Document your architecture, decisions, learnings..."
                      className="min-h-[150px]"
                      autoFocus
                    />
                  ) : (
                    <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap min-h-[100px]">
                      {project.notes || 'No notes yet. Click Edit to add project documentation.'}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Roadmap Prerequisites
                </CardTitle>
                <CardDescription>Complete all lessons to unlock full project potential</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span>Lessons Completed</span>
                    <span className="font-mono text-primary">{progressStats.completedResources}/22</span>
                  </div>
                  <Progress value={progressStats.overallProgress} className="h-2" />
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg" style={{ background: progressStats.overallProgress === 100 ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'var(--color-muted)' }}>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white">
                    {progressStats.overallProgress === 100 ? <CheckCircle2 className="h-6 w-6" /> : <Clock className="h-6 w-6" />}
                  </div>
                  <div>
                    <p className="font-medium">{progressStats.overallProgress === 100 ? 'Ready for Capstone!' : 'Complete Roadmap First'}</p>
                    <p className="text-sm text-muted-foreground">
                      {progressStats.overallProgress === 100 
                        ? 'All 22 lessons completed. You\'re ready to build!' 
                        : `${22 - progressStats.completedResources} lessons remaining`}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Project Documentation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <DocChecklistItem title="Architecture Diagram" completed={project.notes.includes('architecture') || project.notes.includes('Architecture')} />
                <DocChecklistItem title="Tech Stack Decisions" completed={project.notes.includes('tech stack') || project.notes.includes('Tech Stack')} />
                <DocChecklistItem title="API Documentation" completed={project.notes.includes('API') || project.notes.includes('api')} />
                <DocChecklistItem title="Deployment Guide" completed={project.notes.includes('deployment') || project.notes.includes('Deployment')} />
                <DocChecklistItem title="Testing Results" completed={project.notes.includes('test') || project.notes.includes('Test')} />
                <DocChecklistItem title="Future Improvements" completed={project.notes.includes('future') || project.notes.includes('Future')} />
              </CardContent>
            </Card>

            <Card className="border-2" style={{ borderColor: 'var(--color-primary)' }}>
              <CardContent className="p-6 text-center">
                <Trophy className="h-12 w-12 mx-auto mb-4 capstone-gradient text-white rounded-lg p-1" />
                <h3 className="font-semibold mb-2">Complete the Journey</h3>
                <p className="text-muted-foreground mb-4">
                  {overallComplete 
                    ? 'Congratulations! You\'ve completed the entire roadmap and capstone project.' 
                    : 'Finish all 22 lessons and the capstone project to earn your completion badge.'}
                </p>
                {overallComplete && (
                  <Badge variant="success" className="text-lg px-4 py-2">
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Roadmap Complete!
                  </Badge>
                )}
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </TooltipProvider>
  );
}

interface ProjectLinkFieldProps {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  value: string;
  onEdit: () => void;
  onSave: () => void;
  editing: boolean;
  editValue: string;
  onEditChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
}

function ProjectLinkField({ label, icon: Icon, value, onEdit, onSave, editing, editValue, onEditChange, type = 'url' }: ProjectLinkFieldProps) {
  const hasValue = value && value !== 'Not set';
  
  return (
    <div className="space-y-2">
      <label className="text-xs text-muted-foreground uppercase tracking-wider">{label}</label>
      {editing ? (
        <div className="flex gap-2">
          <Input
            type={type}
            value={editValue}
            onChange={onEditChange}
            onKeyDown={(e) => e.key === 'Enter' && onSave()}
            onBlur={onSave}
            placeholder={`Enter ${label.toLowerCase()}...`}
            className="flex-1"
            autoFocus
          />
          <Button size="sm" onClick={onSave}>
            <Save className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onSave}>
            <X className="h-3 w-3" />
          </Button>
        </div>
      ) : hasValue ? (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
            <Icon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <a href={value} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate block">
              {value}
            </a>
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onEdit}>
                <Edit className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Edit</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={() => window.open(value, '_blank', 'noopener,noreferrer')}>
                <ExternalLink className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Open</TooltipContent>
          </Tooltip>
        </div>
      ) : (
        <Button variant="outline" className="w-full justify-start gap-2" onClick={onEdit}>
          <Icon className="h-4 w-4" />
          Add {label}
        </Button>
      )}
    </div>
  );
}

function DocChecklistItem({ title, completed }: { title: string; completed: boolean }) {
  return (
    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-smooth">
      <div className={cn('w-6 h-6 rounded border-2 flex items-center justify-center', completed ? 'bg-green-500 border-green-500' : 'border-muted-foreground')}>
        {completed && <CheckCircle2 className="h-4 w-4 text-white" />}
      </div>
      <p className={cn('text-sm', completed && 'line-through text-muted-foreground')}>{title}</p>
    </div>
  );
}