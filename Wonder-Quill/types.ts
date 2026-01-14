export enum AppMode {
  EDITOR = 'EDITOR',
  BRAINSTORM = 'BRAINSTORM',
  VISUALIZE = 'VISUALIZE',
  ANALYZE = 'ANALYZE'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface AnalysisDataPoint {
  segment: string;
  tension: number;
  sentiment: number;
  pacing: number;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
}

export interface EditorState {
  title: string;
  content: string;
}

export interface StorySettings {
  genre: string;
  tone: string;
  targetAudience: string;
}
