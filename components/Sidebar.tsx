import React from 'react';
import { 
  LayoutDashboard, 
  MessageSquareCode, 
  History, 
  Target, 
  Layers, 
  Lightbulb, 
  Settings,
  BookOpen,
  X
} from 'lucide-react';
import { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  onViewChange: (view: AppView) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange, isOpen, onClose }) => {
  const navItems: { id: AppView; label: string; icon: React.ReactNode }[] = [
    { id: 'tutor', label: 'AI Tutor', icon: <MessageSquareCode size={20} /> },
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'materials', label: 'Study Materials', icon: <BookOpen size={20} /> },
    { id: 'history', label: 'Study History', icon: <History size={20} /> },
    { id: 'challenges', label: 'Daily Challenges', icon: <Target size={20} /> },
    { id: 'flashcards', label: 'Flashcards', icon: <Layers size={20} /> },
    { id: 'recommendations', label: 'Suggested', icon: <Lightbulb size={20} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
  ];

  return (
    <div className={`
      fixed inset-y-0 left-0 z-50 w-64 transform bg-[var(--bg-card)] border-r border-[var(--border)] 
      transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0
      ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
    `}>
      <div className="flex flex-col h-full">
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent-primary)] flex items-center justify-center text-white">
              <span className="font-heading font-bold text-xs">EG</span>
            </div>
            <h1 className="font-heading font-bold text-xl tracking-tight">EduGuide AI</h1>
          </div>
          <button onClick={onClose} className="lg:hidden text-[var(--text-dim)]">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto scrollbar-hide">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onViewChange(item.id);
                onClose();
              }}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                ${currentView === item.id 
                  ? 'bg-[var(--accent-primary)] text-white shadow-lg shadow-indigo-100' 
                  : 'text-[var(--text-dim)] hover:bg-gray-50 hover:text-[var(--text)]'}
              `}
            >
              {item.icon}
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;