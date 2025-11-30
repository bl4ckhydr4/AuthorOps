
export enum ProjectType {
  BOOK = 'Book',
  SHORT_STORY = 'Short Story',
  SERIES = 'Series',
  ARTICLE = 'Article'
}

export interface Project {
  id: string;
  title: string;
  type: ProjectType;
  lastUpdated: string;
  wordCount: number;
  status: 'Draft' | 'Editing' | 'Published';
  coverImage?: string;
}

export interface Document {
  id: string;
  projectId: string;
  title: string;
  content: string;
  lastModified: string;
}

export interface Idea {
  id: string;
  title: string;
  body: string;
  tags: string[];
  mood: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  groundingUrls?: Array<{ title: string; uri: string }>;
  timestamp: number;
}

export enum AssetType {
  IMAGE = 'Image',
  VIDEO = 'Video'
}

export interface Asset {
  id: string;
  type: AssetType;
  url: string;
  prompt: string;
  createdAt: string;
}

export interface PublishingMetadata {
  title: string;
  subtitle: string;
  author: string;
  description: string;
  keywords: string[];
  categories: string[];
  pageCount: number;
  trimSize: string;
}
