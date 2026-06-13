import type { ProjectMemory, Snapshot, PromptTemplate, AnalyticsData, Conversation, FileReference, PromptPattern } from '@promptious/shared';
export declare class StorageManager {
    private root;
    constructor();
    private initializeDirectories;
    saveProjectMemory(memory: ProjectMemory): void;
    loadProjectMemory(projectId: string): ProjectMemory | null;
    listProjects(): ProjectMemory[];
    saveSnapshot(snapshot: Snapshot): void;
    loadSnapshots(projectId: string): Snapshot[];
    saveTemplate(template: PromptTemplate): void;
    loadTemplates(isBuiltIn?: boolean): PromptTemplate[];
    saveConversation(conversation: Conversation): void;
    loadConversation(convId: string): Conversation | null;
    listConversations(): Conversation[];
    deleteConversation(convId: string): void;
    saveFile(file: FileReference): void;
    loadFile(fileId: string): FileReference | null;
    listFiles(): FileReference[];
    deleteFile(fileId: string): void;
    savePromptPattern(pattern: PromptPattern): void;
    loadPromptPattern(patternId: string): PromptPattern | null;
    listPromptPatterns(): PromptPattern[];
    deletePromptPattern(patternId: string): void;
    generatePromptFromPattern(pattern: PromptPattern): string;
    saveAnalytics(data: AnalyticsData): void;
    loadAnalytics(): AnalyticsData | null;
}
