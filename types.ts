import React from 'react';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface Artifact {
  id: string;
  title: string;
  language: string;
  code: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  groundingSources?: GroundingSource[];
  artifacts?: Artifact[];
}

export interface ChatThread {
  id: string;
  title: string;
  messages: Message[];
  lastModified: Date;
}

export type ModelType = 'CodeZero Ultra' | 'CodeZero Research' | 'CodeZero Fast';

export interface NavItem {
  id: string;
  label: string;
  // Added React import to provide the React namespace for ReactNode
  icon: React.ReactNode;
}
