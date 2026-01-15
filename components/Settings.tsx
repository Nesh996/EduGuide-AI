
import React from 'react';
import { Palette, Check, Moon, Sun, Monitor } from 'lucide-react';

export const THEMES = [
  { id: 'light', name: 'Modern Light', primary: '#4f46e5', secondary: '#f8fafc', accent: '#6366f1', bgApp: '#f8fafc', bgCard: '#ffffff', text: '#1e293b', textDim: '#64748b', border: '#e2e8f0' },
  { id: 'dark', name: 'Deep Night', primary: '#818cf8', secondary: '#0f172a', accent: '#4f46e5', bgApp: '#020617', bgCard: '#0f172a', text: '#f8fafc', textDim: '#94a3b8', border: '#1e293b' },
  { id: 'indigo', name: 'Midnight Indigo', primary: '#6366f1', secondary: '#312e81', accent: '#818cf8', bgApp: '#1e1b4b', bgCard: '#312e81', text: '#e0e7ff', textDim: '#a5b4fc', border: '#3730a3' },
  { id: 'emerald', name: 'Emerald Forest', primary: '#10b981', secondary: '#064e3b', accent: '#34d399', bgApp: '#022c22', bgCard: '#064e3b', text: '#ecfdf5', textDim: '#a7f3d0', border: '#065f46' },
];

interface SettingsProps {
  currentThemeId: string;
  onThemeChange: (themeId: string) => void;
}

const Settings: React.FC<SettingsProps> = ({ currentThemeId, onThemeChange }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
      <div>
        <h2 className="text-3xl font-heading font-bold mb-2">Settings</h2>
        <p className="text-[var(--text-dim)]">Customize your workspace for peak focus.</p>
      </div>

      <section className="space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <Palette className="text-[var(--accent-primary)]" size={24} />
          <h3 className="text-xl font-bold">App Appearance</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              onClick={() => onThemeChange(theme.id)}
              className={`
                relative p-1 rounded-2xl transition-all duration-300 border-2
                ${currentThemeId === theme.id ? 'border-[var(--accent-primary)] shadow-lg' : 'border-transparent hover:border-gray-200'}
              `}
            >
              <div 
                className="rounded-xl overflow-hidden shadow-inner h-32 flex flex-col"
                style={{ backgroundColor: theme.bgApp }}
              >
                <div className="p-3 border-b border-white/10 flex items-center justify-between">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-red-400" />
                    <div className="w-2 h-2 rounded-full bg-amber-400" />
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="h-2 w-16 rounded-full bg-white/20" />
                </div>
                <div className="flex-1 p-3 flex gap-2">
                  <div className="w-1/3 rounded-lg shadow-sm" style={{ backgroundColor: theme.bgCard }} />
                  <div className="flex-1 space-y-2">
                    <div className="h-2 w-full rounded-full" style={{ backgroundColor: theme.primary }} />
                    <div className="h-2 w-2/3 rounded-full opacity-30" style={{ backgroundColor: theme.text }} />
                    <div className="h-2 w-full rounded-full opacity-30" style={{ backgroundColor: theme.text }} />
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between px-2 pb-2">
                <span className="font-semibold text-sm" style={{ color: theme.id === 'light' ? '#1e293b' : 'inherit' }}>{theme.name}</span>
                {currentThemeId === theme.id && <Check className="text-[var(--accent-primary)]" size={18} />}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="bg-[var(--bg-card)] p-8 rounded-3xl border border-[var(--border)] space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold">Auto-switch themes</h4>
            <p className="text-sm text-[var(--text-dim)]">Sync with system preferences or time of day</p>
          </div>
          <div className="w-12 h-6 bg-gray-200 rounded-full relative cursor-pointer">
            <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
          </div>
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
          <div>
            <h4 className="font-bold">Notification sounds</h4>
            <p className="text-sm text-[var(--text-dim)]">Focus bell sounds for session starts</p>
          </div>
          <div className="w-12 h-6 bg-[var(--accent-primary)] rounded-full relative cursor-pointer">
            <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Settings;
