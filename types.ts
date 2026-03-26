
export enum Space {
  Notes = 'Notes',
  Ideas = 'Ideas',
  Tasks = 'Tasks',
  Projects = 'Projects',
  Experiments = 'Experiments',
  Media = 'Media',
  Web = 'Web',
  Maps = 'Maps',
  Settings = 'Settings',
  Dashboard = 'Dashboard'
}

export interface Attachment {
  data: string; // Base64 encoded data
  mimeType: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  sources?: GroundingChunk[];
  image?: string; // For generated images
  video?: string; // For generated videos
  audioContent?: string; // Base64 encoded audio response
  attachments?: Attachment[]; // User uploaded media for analysis
  isError?: boolean;
  isGeneratingSpeech?: boolean;
}

export type ThinkingMode = 'standard' | 'deep';

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    placeAnswerSources?: {
      reviewSnippets: string[];
    }[];
  };
}

export interface ImageEditOptions {
  prompt: string;
  image: {
    data: string;
    mimeType: string;
  };
}

export interface VideoGenerateOptions {
  prompt: string;
  image?: {
    data: string;
    mimeType: string;
  };
  aspectRatio: '16:9' | '9:16';
}

export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Todo' | 'In Progress' | 'Done';

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: number;
}

export interface ProjectHistoryItem {
  id: string;
  title: string;
  timestamp: number;
  type: 'Chat' | 'Media' | 'Web';
}

export class ApiServiceError extends Error {
  public readonly cause: unknown;
  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = 'ApiServiceError';
    this.cause = cause;
  }
}