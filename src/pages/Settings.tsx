import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sun, Moon, Monitor, Bell, Shield, Database,
  Download, Upload, RotateCcw, Trash2, Info,
  CheckCircle2, AlertCircle, Eye, EyeOff,
  Grid, List, Layout, BookOpen, Target
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Button } from '../components/common/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Switch } from '../components/common/Switch';
import { Label } from '../components/common/Label';
import { Input } from '../components/common/Input';
import { Separator } from '../components/common/Separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/common/Tabs';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../components/common/Tooltip';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '../components/common/DropdownMenu';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../components/common/Dialog';
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel, AlertDialogFooter } from '../components/common/AlertDialog';
import { ScrollArea } from '../components/common/ScrollArea';
import { useStore } from '../store';
import { format } from 'date-fns';

type ThemeMode = 'light' | 'dark' | 'system';

export function Settings() {
  const { settings, updateSettings, resetProgress, exportData: exportStoreData, importData: importStoreData } = useStore();
  const [importJson, setImportJson] = useState('');
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const handleThemeChange = (theme: ThemeMode) => {
    updateSettings({ theme });
    document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches));
  };

  const handleExport = () => {
    const data = exportStoreData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-learning-hub-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (importJson.trim() && importStoreData(importJson)) {
      setImportJson('');
      setImportDialogOpen(false);
      window.location.reload();
    }
  };

  const handleReset = () => {
    resetProgress();
    setResetDialogOpen(false);
    window.location.reload();
  };

  return (
    <TooltipProvider>
      <div className="max-w-3xl space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">
            Customize your learning experience and manage your data
          </p>
        </motion.div>

        <Tabs defaultValue="appearance" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
            <TabsTrigger value="learning">Learning</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="data">Data</TabsTrigger>
          </TabsList>

          <TabsContent value="appearance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="h-5 w-5" />
                  Theme
                </CardTitle>
                <CardDescription>Choose your preferred color scheme</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  {(['light', 'dark', 'system'] as ThemeMode[]).map(theme => (
                    <Button
                      key={theme}
                      variant={settings.theme === theme ? 'default' : 'outline'}
                      className="flex flex-col items-center gap-3 p-6 h-full"
                      onClick={() => handleThemeChange(theme)}
                    >
                      {theme === 'light' && <Sun className="h-8 w-8" />}
                      {theme === 'dark' && <Moon className="h-8 w-8" />}
                      {theme === 'system' && <Monitor className="h-8 w-8" />}
                      <span className="font-medium capitalize">{theme}</span>
                      <span className="text-xs text-muted-foreground text-center">
                        {theme === 'light' && 'Always light mode'}
                        {theme === 'dark' && 'Always dark mode'}
                        {theme === 'system' && 'Match system preference'}
                      </span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Display
                </CardTitle>
                <CardDescription>Customize how content is displayed</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Compact Mode</Label>
                    <p className="text-sm text-muted-foreground">Reduce spacing for denser layouts</p>
                  </div>
                  <Switch
                    checked={false}
                    onCheckedChange={() => {}}
                    disabled
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show Animations</Label>
                    <p className="text-sm text-muted-foreground">Enable transitions and motion effects</p>
                  </div>
                  <Switch
                    checked={true}
                    onCheckedChange={() => {}}
                    disabled
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Reduced Motion</Label>
                    <p className="text-sm text-muted-foreground">Respect system prefers-reduced-motion setting</p>
                  </div>
                  <Switch
                    checked={false}
                    onCheckedChange={() => {}}
                    disabled
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="learning" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Daily Learning Goal
                </CardTitle>
                <CardDescription>Set your daily learning target in minutes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="15"
                      max="480"
                      step="15"
                      value={settings.dailyGoalMinutes}
                      onChange={(e) => {
                        const val = Math.max(15, Math.min(480, parseInt(e.target.value) || 15));
                        updateSettings({ dailyGoalMinutes: val });
                      }}
                      className="w-24 h-10 text-center text-lg font-mono"
                    />
                    <Label className="text-lg">minutes</Label>
                  </div>
                  <div className="flex-1">
                    <label className="text-sm text-muted-foreground">Quick presets:</label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {[15, 30, 45, 60, 90, 120].map(m => (
                        <Button
                          key={m}
                          variant={settings.dailyGoalMinutes === m ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => updateSettings({ dailyGoalMinutes: m })}
                        >
                          {m} min
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layout className="h-5 w-5" />
                  Default View
                </CardTitle>
                <CardDescription>Choose your preferred layout for lesson lists</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  {(['grid', 'list'] as const).map(view => (
                    <Button
                      key={view}
                      variant={settings.preferredView === view ? 'default' : 'outline'}
                      className="flex flex-col items-center gap-3 p-6 h-full"
                      onClick={() => updateSettings({ preferredView: view })}
                    >
                      {view === 'grid' ? <Grid className="h-8 w-8" /> : <List className="h-8 w-8" />}
                      <span className="font-medium capitalize">{view}</span>
                      <span className="text-xs text-muted-foreground text-center">
                        {view === 'grid' && 'Card-based layout'}
                        {view === 'list' && 'Compact list layout'}
                      </span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Learning Preferences
                </CardTitle>
                <CardDescription>Customize your learning experience</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Auto-play Next Lesson</Label>
                    <p className="text-sm text-muted-foreground">Automatically continue to the next resource</p>
                  </div>
                  <Switch checked={false} onCheckedChange={() => {}} disabled />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Save Playback Position</Label>
                    <p className="text-sm text-muted-foreground">Remember where you left off in videos</p>
                  </div>
                  <Switch checked={true} onCheckedChange={() => {}} disabled />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Mark Complete on Finish</Label>
                    <p className="text-sm text-muted-foreground">Auto-mark lessons complete when session ends</p>
                  </div>
                  <Switch checked={false} onCheckedChange={() => {}} disabled />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notification Preferences
                </CardTitle>
                <CardDescription>Configure when you want to be notified (UI only)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Daily Reminder</Label>
                    <p className="text-sm text-muted-foreground">Remind me to learn each day</p>
                  </div>
                  <Switch
                    checked={settings.notifications.dailyReminder}
                    onCheckedChange={(checked) => updateSettings({ notifications: { ...settings.notifications, dailyReminder: checked } })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Streak Alerts</Label>
                    <p className="text-sm text-muted-foreground">Notify when streak is at risk</p>
                  </div>
                  <Switch
                    checked={settings.notifications.streakAlert}
                    onCheckedChange={(checked) => updateSettings({ notifications: { ...settings.notifications, streakAlert: checked } })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Weekly Report</Label>
                    <p className="text-sm text-muted-foreground">Summary of weekly progress</p>
                  </div>
                  <Switch
                    checked={settings.notifications.weeklyReport}
                    onCheckedChange={(checked) => updateSettings({ notifications: { ...settings.notifications, weeklyReport: checked } })}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Privacy & Security
                </CardTitle>
                <CardDescription>Your data stays local and private</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="p-4 rounded-lg border">
                    <div className="flex items-center gap-2 mb-2">
                      <Database className="h-5 w-5 text-green-500" />
                      <h4 className="font-medium">Local Storage Only</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      All your progress, notes, and settings are stored locally in your browser. No data is sent to any server.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                      <h4 className="font-medium">No Tracking</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      No analytics, no cookies, no third-party scripts. Your learning journey is completely private.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="h-5 w-5 text-yellow-500" />
                      <h4 className="font-medium">Browser Dependent</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Data persists as long as you don't clear browser storage. Export regularly for backup.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <div className="flex items-center gap-2 mb-2">
                      <EyeOff className="h-5 w-5 text-blue-500" />
                      <h4 className="font-medium">No Account Required</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Start learning immediately without creating an account or providing personal information.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="data" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Export Data
                </CardTitle>
                <CardDescription>Download a complete backup of your progress, notes, and settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-lg border bg-muted/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Complete Backup</h4>
                      <p className="text-sm text-muted-foreground">Includes all resources, progress, notes, sessions, project, and settings</p>
                    </div>
                    <Button onClick={handleExport}>
                      <Download className="h-4 w-4 mr-2" />
                      Export JSON
                    </Button>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  <p>Tip: Export regularly to keep a backup of your learning journey. The JSON file can be imported on any device.</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Import Data
                </CardTitle>
                <CardDescription>Restore your progress from a previously exported backup file</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="outline" onClick={() => setImportDialogOpen(true)}>
                  <Upload className="h-4 w-4 mr-2" />
                  Import from JSON
                </Button>
                <div className="text-sm text-muted-foreground">
                  <p>Select a previously exported JSON file to restore your progress. This will merge with existing data.</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-destructive/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <Trash2 className="h-5 w-5" />
                  Reset All Progress
                </CardTitle>
                <CardDescription>Permanently delete all your learning data</CardDescription>
              </CardHeader>
              <CardContent>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" onClick={() => setResetDialogOpen(true)}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Reset Everything
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete all your progress, notes, bookmarks, learning sessions, project data, and settings. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleReset}>Yes, Delete Everything</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <div className="text-sm text-muted-foreground mt-4">
                  <p>Use this if you want to start the roadmap completely fresh. Consider exporting your data first if you might want it later.</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  Application Info
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="grid gap-2 sm:grid-cols-2 text-muted-foreground">
                  <div><span className="font-medium">Version:</span> 1.0.0</div>
                  <div><span className="font-medium">Storage:</span> LocalStorage (browser)</div>
                  <div><span className="font-medium">Resources:</span> 22 lessons + 1 capstone</div>
                  <div><span className="font-medium">Framework:</span> React 19 + TypeScript + Vite</div>
                  <div><span className="font-medium">Styling:</span> Tailwind CSS v4</div>
                  <div><span className="font-medium">State:</span> Zustand + LocalStorage persistence</div>
                </div>
                <Separator />
                <div className="text-xs text-muted-foreground">
                  <p>Built as a personal AI/ML learning tracker. All data stays in your browser.</p>
                  <p className="mt-1">Roadmap curriculum sourced from public educational resources.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </TooltipProvider>
  );
}

