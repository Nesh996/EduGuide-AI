
import React, { useState } from 'react';
import { RefreshCw, CheckCircle2, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Flashcard } from '../types';

const INITIAL_CARDS: Flashcard[] = [
  { id: '1', question: 'What is the powerhouse of the cell?', answer: 'Mitochondria', subject: 'Biology', status: 'review' },
  { id: '2', question: 'Solve for x: 2x + 10 = 20', answer: 'x = 5', subject: 'Math', status: 'new' },
  { id: '3', question: 'What is the capital of Japan?', answer: 'Tokyo', subject: 'Geography', status: 'mastered' },
  { id: '4', question: 'Define "Inertia".', answer: 'The tendency of an object to resist changes in its state of motion.', subject: 'Physics', status: 'review' },
];

const Flashcards: React.FC = () => {
  const [cards] = useState<Flashcard[]>(INITIAL_CARDS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const card = cards[currentIndex];

  const nextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    }, 150);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }, 150);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center">
        <h2 className="text-3xl font-heading font-bold mb-2">Daily Flashcards</h2>
        <p className="text-[var(--text-dim)]">Review {cards.length} cards today for optimal retention.</p>
      </div>

      <div className="relative h-96 w-full perspective-1000 group">
        <div 
          onClick={() => setIsFlipped(!isFlipped)}
          className={`
            relative w-full h-full transition-all duration-500 preserve-3d cursor-pointer rounded-3xl shadow-xl
            ${isFlipped ? 'rotate-y-180' : ''}
          `}
        >
          {/* Front */}
          <div className="absolute inset-0 backface-hidden bg-[var(--bg-card)] border-2 border-[var(--border)] rounded-3xl flex flex-col items-center justify-center p-12 text-center">
            <span className="absolute top-6 left-6 text-xs font-bold text-[var(--accent-primary)] bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-widest">
              {card.subject}
            </span>
            <p className="text-2xl font-semibold leading-relaxed">{card.question}</p>
            <p className="mt-8 text-sm text-[var(--text-dim)] flex items-center gap-2">
              <RefreshCw size={14} /> Click to flip
            </p>
          </div>

          {/* Back */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 bg-indigo-600 rounded-3xl flex flex-col items-center justify-center p-12 text-center text-white shadow-indigo-200">
            <h4 className="text-sm font-bold uppercase tracking-widest mb-6 opacity-80">Answer</h4>
            <p className="text-2xl font-bold leading-relaxed">{card.answer}</p>
          </div>
        </div>

        {/* Navigation Overlays */}
        <button 
          onClick={(e) => { e.stopPropagation(); prevCard(); }}
          className="absolute -left-6 top-1/2 -translate-y-1/2 bg-white p-3 rounded-full shadow-lg border border-[var(--border)] hover:bg-gray-50 transition-all text-gray-400 hover:text-[var(--accent-primary)]"
        >
          <ChevronLeft size={24} />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); nextCard(); }}
          className="absolute -right-6 top-1/2 -translate-y-1/2 bg-white p-3 rounded-full shadow-lg border border-[var(--border)] hover:bg-gray-50 transition-all text-gray-400 hover:text-[var(--accent-primary)]"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      <div className="flex justify-center gap-6">
        <button className="flex items-center gap-2 bg-rose-50 text-rose-600 px-6 py-3 rounded-2xl font-semibold hover:bg-rose-100 transition-all">
          <XCircle size={20} /> Still Learning
        </button>
        <button className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-6 py-3 rounded-2xl font-semibold hover:bg-emerald-100 transition-all">
          <CheckCircle2 size={20} /> Mastered
        </button>
      </div>

      <div className="text-center text-sm text-[var(--text-dim)]">
        Card {currentIndex + 1} of {cards.length}
      </div>

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
};

export default Flashcards;
