export type OptimizerMode = 'light' | 'balanced' | 'aggressive';
export interface OptimizeResult {
    original: string;
    optimized: string;
    originalTokens: number;
    optimizedTokens: number;
    savingsPercent: number;
    scores: {
        clarity: number;
        efficiency: number;
        completeness: number;
    };
}
export type CompressionMode = 'light' | 'balanced' | 'aggressive';
export type CompressionTarget = 40 | 70 | 90;
export type CompressionFormat = 'json' | 'markdown' | 'memory-pack';
export interface CompressResult {
    original: string;
    compressed: string;
    format: CompressionFormat;
    originalTokens: number;
    compressedTokens: number;
    compressionPercent: number;
    goal?: string;
    stack?: string[];
    decisions?: string[];
    completed?: string[];
    pending?: string[];
}
export interface ProjectMemory {
    id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
    context: {
        description: string;
        goals: string[];
        stack: string[];
        architecture: string;
    };
    requirements: string[];
    constraints: string[];
    decisions: Decision[];
    apis: API[];
    database: {
        schema: string;
        tables: string[];
    };
    notes: string[];
}
export interface Decision {
    id: string;
    title: string;
    description: string;
    timestamp: string;
}
export interface API {
    name: string;
    endpoint: string;
    description: string;
}
export interface Snapshot {
    id: string;
    projectId: string;
    name: string;
    createdAt: string;
    context: Record<string, unknown>;
    decisions: Decision[];
    tasks: {
        completed: string[];
        pending: string[];
    };
}
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type ScannerAction = 'warn' | 'mask' | 'remove' | 'ignore';
export interface SensitiveData {
    type: string;
    value: string;
    start: number;
    end: number;
    riskLevel: RiskLevel;
}
export interface ScanResult {
    hasSensitiveData: boolean;
    items: SensitiveData[];
    riskLevel: RiskLevel;
}
export type TemplateCategory = 'coding' | 'research' | 'debugging' | 'business' | 'academic' | 'documentation' | 'refactoring';
export interface PromptTemplate {
    id: string;
    name: string;
    category: TemplateCategory;
    content: string;
    isBuiltIn: boolean;
    createdAt: string;
    updatedAt: string;
}
export type ResponsePreference = 'short' | 'detailed' | 'bullet-points' | 'code-only' | 'step-by-step' | 'executive-summary';
export type HumanizerMode = 'academic' | 'student' | 'professional' | 'research' | 'business' | 'blog';
export interface HumanizeResult {
    original: string;
    humanized: string;
    mode: HumanizerMode;
}
export interface AnalyticsData {
    currentPromptTokens: number;
    conversationTokens: number;
    projectTokens: number;
    compressedTokens: number;
    savedTokens: number;
    dailyUsage: Record<string, number>;
    weeklyUsage: Record<string, number>;
    monthlyUsage: Record<string, number>;
    costSavings: number;
    compressionSavings: number;
}
export interface ConversationMessage {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: string;
}
export interface Conversation {
    id: string;
    projectId?: string;
    name: string;
    messages: ConversationMessage[];
    createdAt: string;
    updatedAt: string;
}
export type FileType = 'text' | 'code' | 'markdown' | 'json' | 'csv' | 'pdf' | 'image' | 'other';
export interface FileReference {
    id: string;
    name: string;
    path?: string;
    type: FileType;
    content?: string;
    size: number;
    createdAt: string;
    updatedAt: string;
}
export interface PromptPattern {
    id: string;
    name: string;
    description: string;
    files: FileReference[];
    context?: string;
    createdAt: string;
    updatedAt: string;
}
