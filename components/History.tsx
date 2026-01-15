
import React, { useState } from 'react';
import { Search, FileUp, Calendar, Clock, Trash2, MessageSquare, BookOpen, Layers, GraduationCap, Lightbulb, FileText, Download, FileJson, FileType } from 'lucide-react';
import { HistoryItem } from '../types';

interface HistoryProps {
  items: HistoryItem[];
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

const History: React.FC<HistoryProps> = ({ items, onDeleteItem, onClearAll }) => {
  const [filter, setFilter] = useState<'all' | 'search' | 'upload'>('all');
  const [showExportMenu, setShowExportMenu] = useState(false);

  const filteredItems = items.filter(item => {
    if (filter === 'all') return true;
    return item.type === filter;
  });

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const exportToCSV = () => {
    if (items.length === 0) return;
    const headers = ['Type', 'Title', 'Category', 'Size', 'Timestamp'];
    const csvContent = [
      headers.join(','),
      ...items.map(item => [
        item.type,
        `"${item.title.replace(/"/g, '""')}"`,
        item.category || '',
        item.size || '',
        item.timestamp.toISOString()
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    downloadBlob(blob, `EduGuide_StudyHistory_${new Date().toISOString().split('T')[0]}.csv`);
    setShowExportMenu(false);
  };

  const exportToJSON = () => {
    if (items.length === 0) return;
    const data = JSON.stringify(items, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    downloadBlob(blob, `EduGuide_StudyHistory_${new Date().toISOString().split('T')[0]}.json`);
    setShowExportMenu(false);
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getCategoryIcon = (category?: string) => {
    switch (category) {
      case 'Textbook': return <BookOpen size={14} />;
      case 'Study Guide': return <Layers size={14} />;
      case 'Lecture Notes': return <GraduationCap size={14} />;
      case 'Research Paper': return <Lightbulb size={14} />;
      default: return <FileText size={14} />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-heading font-bold">Study History</h2>
          <p className="text-[var(--text-dim)]">Track and export your learning milestones and activities.</p>
        </div>
        <div className="flex items-center gap-2 relative">
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-1 flex shadow-sm mr-1">
            {(['all', 'search', 'upload'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                  filter === t 
                    ? 'bg-[var(--accent-primary)] text-white shadow-md' 
                    : 'text-[var(--text-dim)] hover:text-[var(--text)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              disabled={items.length === 0}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-[var(--border)] text-[var(--text)] rounded-2xl text-xs font-bold hover:bg-gray-50 transition-all disabled:opacity-50 shadow-sm"
            >
              <Download size={16} /> Export Data
            </button>
            
            {showExportMenu && (
              <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-[var(--border)] rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95">
                <button 
                  onClick={exportToCSV}
                  className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-[var(--text-dim)] hover:text-[var(--accent-primary)] hover:bg-gray-50 transition-all border-b border-[var(--border)]"
                >
                  <FileType size={16} /> Export as CSV (.csv)
                </button>
                <button 
                  onClick={exportToJSON}
                  className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-[var(--text-dim)] hover:text-[var(--accent-primary)] hover:bg-gray-50 transition-all"
                >
                  <FileJson size={16} /> Export as JSON (.json)
                </button>
              </div>
            )}
          </div>

          {items.length > 0 && (
            <button 
              onClick={onClearAll}
              className="p-3 text-rose-500 hover:bg-rose-50 rounded-2xl transition-all border border-transparent hover:border-rose-100 ml-1"
              title="Clear All History"
            >
              <Trash2 size={20} />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {filteredItems.length === 0 ? (
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-20 text-center">
            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300 mx-auto mb-4">
              <Clock size={32} />
            </div>
            <p className="text-[var(--text-dim)] font-medium">No history recorded for this view.</p>
            <p className="text-xs text-gray-400 mt-1">Chat with the AI or upload materials to populate your history.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredItems.map((item) => (
              <div 
                key={item.id} 
                className="group bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-5 flex items-start gap-5 hover:shadow-2xl hover:border-[var(--accent-primary)]/30 transition-all duration-500"
              >
                {/* Visual Icon */}
                <div className={`
                  w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm
                  ${item.type === 'search' ? 'bg-indigo-50 text-indigo-500' : 'bg-emerald-50 text-emerald-500'}
                `}>
                  {item.type === 'search' ? <MessageSquare size={24} /> : <FileUp size={24} />}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 pt-1">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md ${
                        item.type === 'search' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {item.type === 'search' ? 'AI Consultation' : 'Source Document'}
                      </span>
                      <span className="text-[10px] text-[var(--text-dim)] font-medium flex items-center gap-1">
                        <Calendar size={10} /> {formatDate(item.timestamp)}
                      </span>
                    </div>
                    <button 
                      onClick={() => onDeleteItem(item.id)}
                      className="opacity-0 group-hover:opacity-100 p-2 text-gray-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <h4 className="font-bold text-base leading-tight mb-2 truncate group-hover:text-[var(--accent-primary)] transition-colors">
                    {item.title}
                  </h4>

                  {/* Contextual Sub-info */}
                  <div className="flex items-center gap-4">
                    {item.type === 'upload' && (
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">
                          {getCategoryIcon(item.category)}
                          {item.category || 'Uncategorized'}
                        </div>
                        <span className="text-[10px] font-medium text-gray-400 uppercase tracking-tighter">{item.size}</span>
                      </div>
                    )}
                    {item.type === 'search' && (
                      <div className="flex items-center gap-2 text-xs text-[var(--text-dim)] italic">
                        <Search size={12} className="shrink-0" />
                        <span className="truncate">Active study context updated</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Helpful Hint */}
      <div className="bg-indigo-50/50 border border-indigo-100 rounded-3xl p-6 flex items-start gap-4">
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-[var(--accent-primary)] shadow-sm shrink-0">
          <Download size={20} />
        </div>
        <div>
          <h5 className="font-bold text-sm text-indigo-900">Data Portability</h5>
          <p className="text-xs text-indigo-700 leading-relaxed mt-1 font-medium">
            You can export your complete history as CSV for spreadsheet analysis or JSON for technical use. EduGuide AI values your privacy and data ownership.
          </p>
        </div>
      </div>
    </div>
  );
};

export default History;
