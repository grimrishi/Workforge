/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'user' | 'premium' | 'moderator' | 'admin';
export type SubscriptionTier = 'free' | 'pro' | 'enterprise';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  tier: SubscriptionTier;
  registeredAt: string;
  avatarUrl?: string;
  teamId?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: string;
  responseTime?: number; // in ms
  tokens?: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  model: string;
}

export interface WorkflowStep {
  id: string;
  name: string;
  type: 'prompt' | 'condition' | 'format' | 'export';
  prompt: string;
  output?: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  duration?: number; // ms
}

export interface Workflow {
  id: string;
  title: string;
  description: string;
  steps: WorkflowStep[];
  createdAt: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
}

export interface PromptTemplate {
  id: string;
  title: string;
  prompt: string;
  category: string;
  isFavorite: boolean;
  isCustom: boolean;
  author: string;
  tags: string[];
}

export interface SystemMetric {
  timestamp: string;
  cpu: number;
  memory: number;
  latency: number;
  requests: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  timestamp: string;
}

export interface SystemLog {
  id: string;
  level: 'info' | 'warn' | 'error';
  service: string;
  message: string;
  timestamp: string;
}

export interface SaaSAnalytics {
  apiRequests: number;
  tokensConsumed: number;
  estimatedCost: number;
  activeUsers: number;
  uptime: number;
}
