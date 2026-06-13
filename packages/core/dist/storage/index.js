"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageManager = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
function getStorageRoot() {
    let root;
    if (process.platform === 'win32') {
        root = path.join(process.env.APPDATA || '', 'Promptious');
    }
    else if (process.platform === 'darwin') {
        root = path.join(process.env.HOME || '', 'Library', 'Application Support', 'Promptious');
    }
    else {
        root = path.join(process.env.HOME || '', '.config', 'Promptious');
    }
    return root;
}
function ensureDir(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
}
class StorageManager {
    constructor() {
        this.root = getStorageRoot();
        this.initializeDirectories();
    }
    initializeDirectories() {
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
    saveProjectMemory(memory) {
        const projectDir = path.join(this.root, 'Projects', memory.id);
        ensureDir(projectDir);
        const filePath = path.join(projectDir, 'project-memory.json');
        fs.writeFileSync(filePath, JSON.stringify(memory, null, 2));
    }
    loadProjectMemory(projectId) {
        const filePath = path.join(this.root, 'Projects', projectId, 'project-memory.json');
        if (!fs.existsSync(filePath))
            return null;
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    }
    listProjects() {
        const projectsDir = path.join(this.root, 'Projects');
        if (!fs.existsSync(projectsDir))
            return [];
        return fs.readdirSync(projectsDir)
            .map(id => this.loadProjectMemory(id))
            .filter((m) => m !== null);
    }
    // Snapshots
    saveSnapshot(snapshot) {
        const snapshotDir = path.join(this.root, 'Snapshots', snapshot.projectId);
        ensureDir(snapshotDir);
        const filePath = path.join(snapshotDir, `${snapshot.id}.json`);
        fs.writeFileSync(filePath, JSON.stringify(snapshot, null, 2));
    }
    loadSnapshots(projectId) {
        const snapshotDir = path.join(this.root, 'Snapshots', projectId);
        if (!fs.existsSync(snapshotDir))
            return [];
        return fs.readdirSync(snapshotDir)
            .filter(file => file.endsWith('.json'))
            .map(file => {
            const content = fs.readFileSync(path.join(snapshotDir, file), 'utf-8');
            return JSON.parse(content);
        });
    }
    // Templates
    saveTemplate(template) {
        const templateDir = template.isBuiltIn
            ? path.join(this.root, 'Templates', 'built-in')
            : path.join(this.root, 'Templates', 'user');
        ensureDir(templateDir);
        const filePath = path.join(templateDir, `${template.id}.json`);
        fs.writeFileSync(filePath, JSON.stringify(template, null, 2));
    }
    loadTemplates(isBuiltIn = false) {
        const templateDir = isBuiltIn
            ? path.join(this.root, 'Templates', 'built-in')
            : path.join(this.root, 'Templates', 'user');
        if (!fs.existsSync(templateDir))
            return [];
        return fs.readdirSync(templateDir)
            .filter(file => file.endsWith('.json'))
            .map(file => {
            const content = fs.readFileSync(path.join(templateDir, file), 'utf-8');
            return JSON.parse(content);
        });
    }
    // Conversations
    saveConversation(conversation) {
        const convDir = path.join(this.root, 'Conversations');
        ensureDir(convDir);
        const filePath = path.join(convDir, `${conversation.id}.json`);
        fs.writeFileSync(filePath, JSON.stringify(conversation, null, 2));
    }
    loadConversation(convId) {
        const filePath = path.join(this.root, 'Conversations', `${convId}.json`);
        if (!fs.existsSync(filePath))
            return null;
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    }
    listConversations() {
        const convDir = path.join(this.root, 'Conversations');
        if (!fs.existsSync(convDir))
            return [];
        return fs.readdirSync(convDir)
            .filter(file => file.endsWith('.json'))
            .map(file => {
            const content = fs.readFileSync(path.join(convDir, file), 'utf-8');
            return JSON.parse(content);
        });
    }
    deleteConversation(convId) {
        const filePath = path.join(this.root, 'Conversations', `${convId}.json`);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    }
    // Files
    saveFile(file) {
        const filesDir = path.join(this.root, 'Files');
        ensureDir(filesDir);
        const filePath = path.join(filesDir, `${file.id}.json`);
        fs.writeFileSync(filePath, JSON.stringify(file, null, 2));
    }
    loadFile(fileId) {
        const filePath = path.join(this.root, 'Files', `${fileId}.json`);
        if (!fs.existsSync(filePath))
            return null;
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    }
    listFiles() {
        const filesDir = path.join(this.root, 'Files');
        if (!fs.existsSync(filesDir))
            return [];
        return fs.readdirSync(filesDir)
            .filter(file => file.endsWith('.json'))
            .map(file => {
            const content = fs.readFileSync(path.join(filesDir, file), 'utf-8');
            return JSON.parse(content);
        });
    }
    deleteFile(fileId) {
        const filePath = path.join(this.root, 'Files', `${fileId}.json`);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    }
    // Prompt Patterns
    savePromptPattern(pattern) {
        const patternsDir = path.join(this.root, 'PromptPatterns');
        ensureDir(patternsDir);
        const filePath = path.join(patternsDir, `${pattern.id}.json`);
        fs.writeFileSync(filePath, JSON.stringify(pattern, null, 2));
    }
    loadPromptPattern(patternId) {
        const filePath = path.join(this.root, 'PromptPatterns', `${patternId}.json`);
        if (!fs.existsSync(filePath))
            return null;
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    }
    listPromptPatterns() {
        const patternsDir = path.join(this.root, 'PromptPatterns');
        if (!fs.existsSync(patternsDir))
            return [];
        return fs.readdirSync(patternsDir)
            .filter(file => file.endsWith('.json'))
            .map(file => {
            const content = fs.readFileSync(path.join(patternsDir, file), 'utf-8');
            return JSON.parse(content);
        });
    }
    deletePromptPattern(patternId) {
        const filePath = path.join(this.root, 'PromptPatterns', `${patternId}.json`);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    }
    // Generate Prompt from Pattern
    generatePromptFromPattern(pattern) {
        let prompt = '';
        if (pattern.context) {
            prompt += `## Context\n${pattern.context}\n\n`;
        }
        if (pattern.files.length > 0) {
            prompt += `## Files\n\n`;
            pattern.files.forEach((file) => {
                prompt += `### ${file.name}\n`;
                if (file.content) {
                    prompt += `\`\`\`${getFileExtension(file.name)}\n${file.content}\n\`\`\`\n\n`;
                }
            });
        }
        return prompt;
    }
    // Analytics
    saveAnalytics(data) {
        const analyticsDir = path.join(this.root, 'Analytics');
        ensureDir(analyticsDir);
        fs.writeFileSync(path.join(analyticsDir, 'current.json'), JSON.stringify(data, null, 2));
    }
    loadAnalytics() {
        const filePath = path.join(this.root, 'Analytics', 'current.json');
        if (!fs.existsSync(filePath))
            return null;
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    }
}
exports.StorageManager = StorageManager;
function getFileExtension(filename) {
    const parts = filename.split('.');
    if (parts.length > 1) {
        return parts[parts.length - 1];
    }
    return 'txt';
}
