import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { cn } from '../../utils/cn';
import { useStore } from '../../store';

export function Layout() {
  const { settings } = useStore();

  return (
    <div className={cn('min-h-screen bg-background', settings.theme === 'dark' ? 'dark' : '')}>
      <Sidebar />
      <div className={cn(
        'lg:pl-72 transition-all duration-300 min-h-screen',
        'bg-background'
      )}>
        <Header />
        <main className="p-4 lg:p-6 xl:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}