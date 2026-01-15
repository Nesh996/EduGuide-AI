
import React, { useState, useEffect } from 'react';
import { AppView, Material, HistoryItem } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Tutor from './components/Tutor';
import Flashcards from './components/Flashcards';
import Materials from './components/Materials';
import History from './components/History';
import Settings, { THEMES } from './components/Settings';
import { Menu, Bell, Search, Settings as SettingsIcon } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('tutor');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [themeId, setThemeId] = useState(() => localStorage.getItem('themeId') || 'light');
  
  // Global States
  const [materials, setMaterials] = useState<Material[]>([]);
  const [studyHistory, setStudyHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    localStorage.setItem('themeId', themeId);
    const theme = THEMES.find(t => t.id === themeId) || THEMES[0];
    
    const style = document.documentElement.style;
    style.setProperty('--bg-app', theme.bgApp);
    style.setProperty('--bg-card', theme.bgCard);
    style.setProperty('--accent-primary', theme.primary);
    style.setProperty('--text', theme.text);
    style.setProperty('--text-dim', theme.textDim);
    style.setProperty('--border', theme.border);
  }, [themeId]);

  const toggleMaterialActive = (id: string) => {
    setMaterials(prev => prev.map(m => 
      m.id === id ? { ...m, isActive: !m.isActive } : m
    ));
  };

  const deleteMaterial = (id: string) => {
    setMaterials(prev => prev.filter(m => m.id !== id));
  };

  const addMaterials = (newMaterials: Material[]) => {
    setMaterials(prev => [...newMaterials, ...prev]);
    
    // Log uploads to history with specific naming as requested
    const historyUploads: HistoryItem[] = newMaterials.map(m => ({
      id: `history-${m.id}-${Date.now()}`,
      type: 'upload',
      title: m.name,
      category: m.category,
      timestamp: new Date(),
      size: m.size
    }));
    setStudyHistory(prev => [...historyUploads, ...prev]);
  };

  const addSearchHistory = (query: string) => {
    const newItem: HistoryItem = {
      id: `history-search-${Date.now()}`,
      type: 'search',
      title: query,
      preview: query.length > 100 ? query.substring(0, 100) + '...' : query,
      timestamp: new Date()
    };
    setStudyHistory(prev => [newItem, ...prev]);
  };

  const deleteHistoryItem = (id: string) => {
    setStudyHistory(prev => prev.filter(item => item.id !== id));
  };

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear your entire study history?')) {
      setStudyHistory([]);
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'tutor': 
        return (
          <Tutor 
            onNavigateToMaterials={() => setCurrentView('materials')} 
            activeMaterials={materials.filter(m => m.isActive && m.status === 'ready')}
            onRecordHistory={addSearchHistory}
          />
        );
      case 'dashboard': return <Dashboard />;
      case 'materials': 
        return (
          <Materials 
            materials={materials} 
            onAdd={addMaterials} 
            onDelete={deleteMaterial}
            onToggleActive={toggleMaterialActive}
          />
        );
      case 'history':
        return (
          <History 
            items={studyHistory} 
            onDeleteItem={deleteHistoryItem} 
            onClearAll={clearHistory} 
          />
        );
      case 'flashcards': return <Flashcards />;
      case 'settings': return <Settings currentThemeId={themeId} onThemeChange={setThemeId} />;
      default: return (
        <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
          <div className="p-6 bg-indigo-50 rounded-full text-[var(--accent-primary)]">
            <Search size={48} />
          </div>
          <h3 className="text-2xl font-bold">Work in Progress</h3>
          <p className="text-[var(--text-dim)] max-w-sm">We are still fine-tuning this specialized feature. Stay tuned!</p>
          <button onClick={() => setCurrentView('tutor')} className="bg-[var(--accent-primary)] text-white px-6 py-2 rounded-xl">Back Home</button>
        </div>
      );
    }
  };

  return (
    <div className="flex h-screen bg-[var(--bg-app)] text-[var(--text)] overflow-hidden transition-colors duration-300">
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex-1 flex flex-col min-w-0 h-full relative">
        <header className="h-20 flex items-center justify-between px-6 lg:px-8 border-b border-[var(--border)] shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-[var(--text-dim)] hover:bg-gray-100 rounded-xl"
            >
              <Menu size={24} />
            </button>
            <div className="hidden md:flex items-center gap-2 text-sm font-medium text-[var(--text-dim)]">
              <span>Workspace</span>
              <span className="text-gray-300">/</span>
              <span className="capitalize">{currentView}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex bg-gray-100/50 p-1 rounded-xl border border-[var(--border)] items-center px-3">
              <Search size={16} className="text-[var(--text-dim)]" />
              <input type="text" placeholder="Search resources..." className="bg-transparent border-none outline-none text-xs p-2 w-48" />
            </div>
            <button className="p-2.5 text-[var(--text-dim)] hover:bg-gray-50 rounded-2xl transition-all relative">
              <Bell size={20} />
              {materials.some(m => m.status === 'processing') && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-amber-500 rounded-full border-2 border-[var(--bg-app)] animate-pulse" />
              )}
            </button>
            <button 
              onClick={() => setCurrentView('settings')}
              className="p-2.5 text-[var(--text-dim)] hover:bg-gray-50 rounded-2xl transition-all"
            >
              <SettingsIcon size={20} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 lg:p-8 scrollbar-hide">
          <div className="max-w-7xl mx-auto h-full">
            {renderView()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
