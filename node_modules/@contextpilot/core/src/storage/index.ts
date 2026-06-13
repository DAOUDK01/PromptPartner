import * as fs from 'fs';
import * as path from 'path';
import type { ProjectMemory, Snapshot, PromptTemplate, AnalyticsData, Conversation, FileReference, PromptPattern } from '@promptious/shared';

function getStorageRoot(): string {
  let root: string;
  if (process.platform === 'win32') {
    root = path.join(process.env.APPDATA || '', 'Promptious');
  } else if (process.platform === 'darwin') {
    root = path.join(process.env.HOME || '', 'Library', 'Application Support', 'Promptious');
  } else {
    root = path.join(process.env.HOME || '', '.config', 'Promptious');
  }
  return root;
}

function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

export class StorageManager {
  private root: string;

  constructor() {
    this.root = getStorageRoot();
    this.initializeDirectories();
  }

  private initializeDirectories(): void {
    ensureDir(this.root);
    ensureDir(path.join(this.root, 'Projects'));
    ensureDir(path.join(this.root, 'Templates'));
    ensureDir(path.join(this.root, 'Templates', 'built-in'));
    ensureDir(path.join(this.root, 'Templates', 'user'));
    ensureDir(path.join(this.root, 'Snapshots'));
    ensureDir(path.join(this.root, 'Conversations'));
    ensureDir(path.join(this.root, 'Files'));
    ensureDir(path.join(this.root, 'PromptPatterns'));
    ensureDir(path.join(this.root, 'Settings'));
    ensureDir(path.join(this.root, 'Analytics'));
    ensureDir(path.join(this.root, 'Index'));
  }

  // Project Memory
  saveProjectMemory(memory: ProjectMemory): void {
    const projectDir = path.join(this.root, 'Projects', memory.id);
    ensureDir(projectDir);
    const filePath = path.join(projectDir, 'project-memory.json');
    fs.writeFileSync(filePath, JSON.stringify(memory, null, 2));
  }

  loadProjectMemory(projectId: string): ProjectMemory | null {
    const filePath = path.join(this.root, 'Projects', projectId, 'project-memory.json');
    if (!fs.existsSync(filePath)) return null;
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }

  listProjects(): ProjectMemory[] {
    const projectsDir = path.join(this.root, 'Projects');
    if (!fs.existsSync(projectsDir)) return [];
    return fs.readdirSync(projectsDir)
      .map(id => this.loadProjectMemory(id))
      .filter((m): m is ProjectMemory => m !== null);
  }

  // Snapshots
  saveSnapshot(snapshot: Snapshot): void {
    const snapshotDir = path.join(this.root, 'Snapshots', snapshot.projectId);
    ensureDir(snapshotDir);
    const filePath = path.join(snapshotDir, `${snapshot.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(snapshot, null, 2));
  }

  loadSnapshots(projectId: string): Snapshot[] {
    const snapshotDir = path.join(this.root, 'Snapshots', projectId);
    if (!fs.existsSync(snapshotDir)) return [];
    return fs.readdirSync(snapshotDir)
      .filter(file => file.endsWith('.json'))
      .map(file => {
        const content = fs.readFileSync(path.join(snapshotDir, file), 'utf-8');
        return JSON.parse(content) as Snapshot;
      });
  }

  // Templates
  saveTemplate(template: PromptTemplate): void {
    const templateDir = template.isBuiltIn
      ? path.join(this.root, 'Templates', 'built-in')
      : path.join(this.root, 'Templates', 'user');
    ensureDir(templateDir);
    const filePath = path.join(templateDir, `${template.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(template, null, 2));
  }

  loadTemplates(isBuiltIn = false): PromptTemplate[] {
    const templateDir = isBuiltIn
      ? path.join(this.root, 'Templates', 'built-in')
      : path.join(this.root, 'Templates', 'user');
    if (!fs.existsSync(templateDir)) return [];
    return fs.readdirSync(templateDir)
      .filter(file => file.endsWith('.json'))
      .map(file => {
        const content = fs.readFileSync(path.join(templateDir, file), 'utf-8');
        return JSON.parse(content) as PromptTemplate;
      });
  }

  // Conversations
  saveConversation(conversation: Conversation): void {
    const convDir = path.join(this.root, 'Conversations');
    ensureDir(convDir);
    const filePath = path.join(convDir, `${conversation.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(conversation, null, 2));
  }

  loadConversation(convId: string): Conversation | null {
    const filePath = path.join(this.root, 'Conversations', `${convId}.json`);
    if (!fs.existsSync(filePath)) return null;
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }

  listConversations(): Conversation[] {
    const convDir = path.join(this.root, 'Conversations');
    if (!fs.existsSync(convDir)) return [];
    return fs.readdirSync(convDir)
      .filter(file => file.endsWith('.json'))
      .map(file => {
        const content = fs.readFileSync(path.join(convDir, file), 'utf-8');
        return JSON.parse(content) as Conversation;
      });
  }

  deleteConversation(convId: string): void {
    const filePath = path.join(this.root, 'Conversations', `${convId}.json`);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  // Files
  saveFile(file: FileReference): void {
    const filesDir = path.join(this.root, 'Files');
    ensureDir(filesDir);
    const filePath = path.join(filesDir, `${file.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(file, null, 2));
  }

  loadFile(fileId: string): FileReference | null {
    const filePath = path.join(this.root, 'Files', `${fileId}.json`);
    if (!fs.existsSync(filePath)) return null;
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }

  listFiles(): FileReference[] {
    const filesDir = path.join(this.root, 'Files');
    if (!fs.existsSync(filesDir)) return [];
    return fs.readdirSync(filesDir)
      .filter(file => file.endsWith('.json'))
      .map(file => {
        const content = fs.readFileSync(path.join(filesDir, file), 'utf-8');
        return JSON.parse(content) as FileReference;
      });
  }

  deleteFile(fileId: string): void {
    const filePath = path.join(this.root, 'Files', `${fileId}.json`);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  // Prompt Patterns
  savePromptPattern(pattern: PromptPattern): void {
    const patternsDir = path.join(this.root, 'PromptPatterns');
    ensureDir(patternsDir);
    const filePath = path.join(patternsDir, `${pattern.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(pattern, null, 2));
  }

  loadPromptPattern(patternId: string): PromptPattern | null {
    const filePath = path.join(this.root, 'PromptPatterns', `${patternId}.json`);
    if (!fs.existsSync(filePath)) return null;
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }

  listPromptPatterns(): PromptPattern[] {
    const patternsDir = path.join(this.root, 'PromptPatterns');
    if (!fs.existsSync(patternsDir)) return [];
    return fs.readdirSync(patternsDir)
      .filter(file => file.endsWith('.json'))
      .map(file => {
        const content = fs.readFileSync(path.join(patternsDir, file), 'utf-8');
        return JSON.parse(content) as PromptPattern;
      });
  }

  deletePromptPattern(patternId: string): void {
    const filePath = path.join(this.root, 'PromptPatterns', `${patternId}.json`);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  // Generate Prompt from Pattern
  generatePromptFromPattern(pattern: PromptPattern): string {
    let prompt = '';
    if (pattern.context) {
      prompt += `## Context\n${pattern.context}\n\n`;
    }
    if (pattern.files.length > 0) {
      prompt += `## Files\n\n`;
      pattern.files.forEach((file: FileReference) => {
        prompt += `### ${file.name}\n`;
        if (file.content) {
          prompt += `\`\`\`${getFileExtension(file.name)}\n${file.content}\n\`\`\`\n\n`;
        }
      });
    }
    return prompt;
  }

  // Analytics
  saveAnalytics(data: AnalyticsData): void {
    const analyticsDir = path.join(this.root, 'Analytics');
    ensureDir(analyticsDir);
    fs.writeFileSync(path.join(analyticsDir, 'current.json'), JSON.stringify(data, null, 2));
  }

  loadAnalytics(): AnalyticsData | null {
    const filePath = path.join(this.root, 'Analytics', 'current.json');
    if (!fs.existsSync(filePath)) return null;
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }
}

function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  if (parts.length > 1) {
    return parts[parts.length - 1];
  }
  return 'txt';
}
