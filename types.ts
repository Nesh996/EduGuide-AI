
export type AppView = 'tutor' | 'dashboard' | 'history' | 'challenges' | 'flashcards' | 'recommendations' | 'settings' | 'materials';

export type MaterialCategory = 'Textbook' | 'Study Guide' | 'Lecture Notes' | 'Research Paper' | 'Other';

export interface Message {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  timestamp: Date;
  referencedMaterials?: string[];
}

export interface Material {
  id: string;
  name: string;
  type: string;
  category: MaterialCategory;
  size: string;
  content: string;
  uploadDate: Date;
  status: 'processing' | 'ready';
  isActive: boolean; // Whether it's being used for AI context
}

export interface HistoryItem {
  id: string;
  type: 'search' | 'upload';
  title: string;
  timestamp: Date;
  category?: string;
  size?: string;
  preview?: string;
}

export interface StudySession {
  id: string;
  date: string;
  duration: number; // in minutes
  subject: string;
  progress: number; // 0-100
  notes?: string;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  subject: string;
  status: 'new' | 'review' | 'mastered';
}

export interface Challenge {
  id: string;
  subject: string;
  question: string;
  options: string[];
  correctAnswer: number;
  xpReward: number;
  completed: boolean;
}

export interface Theme {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  bgApp: string;
  bgCard: string;
  text: string;
  textDim: string;
  border: string;
}

export interface SubjectMastery {
  subject: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  percentage: number;
}
