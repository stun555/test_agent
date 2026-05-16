export interface KnowledgeBase {
  id: string;
  name: string;
  documentCount: number;
  updatedAt: string;
  selected?: boolean;
}

export interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: string;
  references?: Reference[];
}

export interface Reference {
  id: string;
  title: string;
  fileName: string;
  snippet: string;
  similarity: 'high' | 'medium' | 'low';
  updatedAt: string;
}

export type SearchMode = 'semantic' | 'keyword' | 'hybrid';

export interface SearchModeOption {
  value: SearchMode;
  label: string;
}
