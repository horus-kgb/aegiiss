/**
 * AI Module Types
 */

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface CopilotResponse {
  message: string;
  suggestions?: string[];
  relatedTools?: string[];
}

export interface AnomalyResult {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  pattern: string;
  explanation: string;
  confidence: number;
  recommendations: string[];
}

export interface ReportOptions {
  format: 'executive' | 'technical' | 'summary';
  includeCharts: boolean;
  includeRecommendations: boolean;
}

export interface GeneratedReport {
  id: string;
  title: string;
  content: string;
  format: string;
  generatedAt: Date;
  downloadUrl?: string;
}

