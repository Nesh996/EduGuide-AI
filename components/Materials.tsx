
import React, { useState } from 'react';
import { FileUp, FileText, Trash2, CheckCircle2, Clock, ShieldCheck, Search, BookOpen, Layers, Lightbulb, GraduationCap, Download, Share2 } from 'lucide-react';
import { Material, MaterialCategory } from '../types';

interface MaterialsProps {
  materials: Material[];
  onAdd: (materials: Material[]) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
}

const CATEGORIES: { label: MaterialCategory; icon: React.ReactNode }[] = [
  { label: 'Textbook', icon: <BookOpen size={16} /> },
  { label: 'Study Guide', icon: <Layers size={16} /> },
  { label: 'Lecture Notes', icon: <GraduationCap size={16} /> },
  { label: 'Research Paper', icon: <Lightbulb size={16} /> },
  { label: 'Other', icon: <FileText size={16} /> },
];

const Materials: React.FC<MaterialsProps> = ({ materials, onAdd, onDelete, onToggleActive }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<MaterialCategory>('Textbook');

  const handleDownload = (material: Material) => {
    const content = material.content || `Extracted content for ${material.name}\nCategory: ${material.category}\nUploaded: ${material.uploadDate.toLocaleDateString()}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${material.name.split('.')[0]}_analyzed.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportFullLibrary = () => {
    if (materials.length === 0) return;
    const data = JSON.stringify(materials, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EduGuide_Library_Export_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;

    const newBatch: Material[] = [];

    Array.from(files).forEach(file => {
      const id = Math.random().toString(36).substring(2, 11);
      
      const newMaterial: Material = {
        id,
        name: file.name,
        type: file.type,
        category: selectedCategory,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        content: '',
        uploadDate: new Date(),
        status: 'processing',
        isActive: true,
      };

      newBatch.push(newMaterial);

      const reader = new FileReader();
      if (file.type === 'text/plain' || file.name.endsWith('.md')) {
        reader.onload = (e) => {
          const text = e.target?.result as string;
          // In a real environment, we would update the material content in the parent state here
          console.log(`Extracted text from ${file.name}`);
        };
        reader.readAsText(file);
      }
    });

    onAdd(newBatch);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-heading font-bold">Study Library</h2>
          <p className="text-[var(--text-dim)]">Upload textbooks and guides to feed your AI Tutor's brain.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={exportFullLibrary}
            disabled={materials.length === 0}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-[var(--border)] text-[var(--text)] rounded-2xl text-xs font-bold hover:bg-gray-50 transition-all disabled:opacity-50 shadow-sm"
          >
            <Share2 size={16} /> Export Library (JSON)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Section */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-6 shadow-sm space-y-4">
            <h4 className="font-bold flex items-center gap-2 text-sm">
              Upload New Resource
            </h4>
            
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[var(--text-dim)] uppercase tracking-wider">Select Category</label>
              <div className="grid grid-cols-1 gap-2">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.label}
                    onClick={() => setSelectedCategory(cat.label)}
                    className={`
                      flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs transition-all
                      ${selectedCategory === cat.label 
                        ? 'bg-[var(--accent-primary)] text-white shadow-md' 
                        : 'bg-gray-50 text-[var(--text-dim)] hover:bg-gray-100'}
                    `}
                  >
                    {cat.icon}
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div 
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFileUpload(e.dataTransfer.files); }}
              className={`
                border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all duration-300
                ${isDragging ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/5' : 'border-[var(--border)] hover:border-[var(--accent-primary)]/50'}
              `}
            >
              <FileUp size={24} className="text-[var(--accent-primary)] mb-2" />
              <p className="text-[10px] font-medium mb-4 text-[var(--text-dim)]">Drag and drop documents here</p>
              <input 
                type="file" 
                multiple 
                className="hidden" 
                id="file-upload" 
                onChange={(e) => handleFileUpload(e.target.files)}
              />
              <label 
                htmlFor="file-upload"
                className="bg-[var(--accent-primary)] text-white px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer hover:opacity-90 transition-all shadow-lg active:scale-95"
              >
                Browse Files
              </label>
            </div>
          </div>
          
          <div className="flex items-center gap-2 p-4 bg-indigo-50/50 text-indigo-700 rounded-2xl text-[10px] border border-indigo-100 font-medium">
            <ShieldCheck size={14} className="shrink-0" />
            Your documents are indexed for AI retrieval and never shared.
          </div>
        </div>

        {/* Library List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold flex items-center gap-2">
              All Documents <span className="text-[10px] font-bold bg-[var(--accent-primary)] text-white px-2 py-0.5 rounded-full">{materials.length}</span>
            </h4>
          </div>
          
          {materials.length === 0 ? (
            <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-20 text-center">
              <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300 mx-auto mb-4">
                <BookOpen size={32} />
              </div>
              <p className="text-[var(--text-dim)] font-medium">Your library is currently empty.</p>
              <p className="text-xs text-gray-400 mt-1">Start by uploading your first study guide or textbook.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {materials.map((m) => (
                <div key={m.id} className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-4 flex items-center justify-between group hover:shadow-xl hover:border-[var(--accent-primary)]/20 transition-all duration-300">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className={`
                      w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm
                      ${m.status === 'ready' ? 'bg-indigo-50 text-[var(--accent-primary)]' : 'bg-amber-50 text-amber-500'}
                    `}>
                      {CATEGORIES.find(c => c.label === m.category)?.icon || <FileText size={20} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h5 className="font-bold truncate text-sm leading-none">{m.name}</h5>
                        <span className="text-[9px] font-bold bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded uppercase">{m.category}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-[var(--text-dim)] font-medium">
                        <span>{m.size}</span>
                        <span className="text-gray-300">•</span>
                        <span className="flex items-center gap-1">
                          {m.status === 'ready' ? <CheckCircle2 size={10} className="text-emerald-500" /> : <Clock size={10} className="animate-spin" />}
                          {m.status === 'ready' ? 'Analysis Ready' : 'Processing content...'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <button 
                      onClick={() => onToggleActive(m.id)}
                      disabled={m.status !== 'ready'}
                      className={`
                        flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all
                        ${m.isActive 
                          ? 'bg-emerald-500 text-white shadow-emerald-100 shadow-md' 
                          : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}
                        ${m.status !== 'ready' ? 'opacity-50 cursor-not-allowed' : ''}
                      `}
                    >
                      {m.isActive ? 'Active' : 'Enable AI'}
                    </button>
                    <div className="flex items-center border-l border-[var(--border)] ml-2 pl-2 gap-1">
                      <button 
                        onClick={() => handleDownload(m)}
                        title="Download Extracted Text"
                        className="p-2 text-gray-300 hover:text-[var(--accent-primary)] hover:bg-indigo-50 rounded-lg transition-all"
                      >
                        <Download size={16} />
                      </button>
                      <button 
                        onClick={() => onDelete(m.id)}
                        title="Remove Document"
                        className="p-2 text-gray-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Materials;
