export type Language = 'ru' | 'uz_lat' | 'uz_cyr';
export type ModelVersion = 'gemini-2.5-flash' | 'gemini-3-pro-preview';

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isError?: boolean;
  sources?: { title: string; uri: string }[];
}

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface GeneratedChart {
  title: string;
  type: 'bar' | 'line' | 'pie' | 'area';
  data: ChartDataPoint[];
  xAxisKey: string;
  dataKey: string;
  description: string;
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  CHAT = 'CHAT',
  ANALYTICS = 'ANALYTICS',
  NANO_TOOLS = 'NANO_TOOLS',
  PROJECTS = 'PROJECTS'
}

export interface UserStats {
  chatsCount: number;
  analysesRun: number;
  lastActive: string;
}

export type NanoToolType = 
  | 'summarize' 
  | 'grammar' 
  | 'code-explain' 
  | 'idea-gen' 
  | 'email-draft' 
  | 'translator' 
  | 'regex-gen' 
  | 'tutor'
  | 'sql-gen'
  | 'interview'
  | 'travel'
  | 'recipe'
  | 'joke'
  | 'fact-check'
  | 'meeting-summary';

// Project Management Types
export interface ProjectSubtask {
  id: string;
  content: string;
  isCompleted: boolean;
}

export interface ProjectComment {
  id: string;
  author: string;
  text: string;
  timestamp: Date;
}

export interface ProjectTask {
  id: string;
  content: string;
  description?: string;
  tag: 'high' | 'medium' | 'low';
  dueDate?: string;
  subtasks: ProjectSubtask[];
  comments: ProjectComment[];
}

export interface ProjectColumn {
  id: string;
  title: string;
  tasks: ProjectTask[];
}

export interface ProjectBoardData {
  title: string;
  columns: ProjectColumn[];
}