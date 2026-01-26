
export type SourceType = 'pdf' | 'image' | 'audio' | 'video' | 'link' | 'text' | 'whatsapp';

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  sourceId: string;
}

export interface GameQuestion {
  id: string;
  sourceId: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'sprint' | 'marathon' | 'boss';
}

export interface MemoryItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  type: SourceType;
  tags: string[];
  createdAt: number;
  lastAccessedAt: number;
  accessCount: number;
  sourceUrl?: string;
  concepts: string[];
  links: string[]; 
  classroom?: string;
  frictionScore?: number;
  xpValue: number;
}

export interface FusionResult {
  title: string;
  insight: string;
  projectIdea: string;
  combinedTags: string[];
}

export interface CognitiveProfile {
  dnaHelix: { segment: string; density: number }[];
  weakZones: string[];
  topSynapses: string[];
}

export interface Classroom {
  id: string;
  name: string;
  inviteCode: string;
  members: { name: string, avatar: string, xp: number }[];
  itemIds: string[];
  leaderboard: { name: string, score: number }[];
}

export interface User {
  name: string;
  email: string;
  avatar: string;
  stats: {
    notes: number;
    classes: number;
    accuracy: number;
  };
  gamification: {
    level: number;
    xp: number;
    maxXp: number;
    streak: number;
    achievements: string[];
  };
  cognitiveProfile?: CognitiveProfile;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
