
export enum AppView {
  CHAT = 'chat',
  TESTING = 'testing',
  POPUP = 'popup'
}

export type VoxaModel = 'prime' | 'code' | 'forge' | 'impossible';

export interface FileEntry {
  path: string;
  content: string;
  language: string;
}

export interface ProjectData {
  name: string;
  description: string;
  type: 'app' | 'game' | 'website';
  files: FileEntry[];
  icon?: string; 
  appName?: string; 
  website?: any;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  type?: 'text' | 'image' | 'video';
  mediaUrl?: string;
  isThinking?: boolean;
}

export interface ChatSession {
  id: string;
  name: string;
  messages: Message[];
  project?: ProjectData;
  timestamp: number;
  model: VoxaModel;
}

export enum ProjectStatus {
  IDLE = 'idle',
  PLANNING = 'planning',
  CODING = 'coding',
  FINALIZING = 'finalizing',
  READY = 'ready'
}

export interface AppSettings {
  language: 'ar' | 'en';
  isMaxPower: boolean;
  micEnabled: boolean;
  theme: 'dark' | 'light';
}
