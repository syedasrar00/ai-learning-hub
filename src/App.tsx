import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TooltipProvider } from './components/common/Tooltip';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { Roadmap } from './pages/Roadmap';
import { AllLessons } from './pages/AllLessons';
import { VideoLibrary } from './pages/VideoLibrary';
import { LearningRoom } from './pages/LearningRoom';
import { Notes } from './pages/Notes';
import { Projects } from './pages/Projects';
import { Activity } from './pages/Activity';
import { Settings } from './pages/Settings';
import { useStore } from './store';
import { useEffect } from 'react';

function AppRoutes() {
  const { initializeStore, settings } = useStore();

  useEffect(() => {
    initializeStore();
    document.documentElement.classList.toggle('dark', settings.theme === 'dark' || (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches));
  }, [initializeStore, settings.theme]);

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="roadmap" element={<Roadmap />} />
        <Route path="lessons" element={<AllLessons />} />
        <Route path="videos" element={<VideoLibrary />} />
        <Route path="learn/:resourceId" element={<LearningRoom />} />
        <Route path="notes" element={<Notes />} />
        <Route path="projects" element={<Projects />} />
        <Route path="activity" element={<Activity />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <TooltipProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  );
}

export default App;