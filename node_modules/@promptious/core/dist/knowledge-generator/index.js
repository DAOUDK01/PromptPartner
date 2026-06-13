"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateProjectKnowledge = generateProjectKnowledge;
function generateProjectKnowledge(projectId, storage) {
    const existing = storage.loadProjectMemory(projectId);
    const now = new Date().toISOString();
    const project = {
        id: projectId,
        name: existing?.name || 'New Project',
        createdAt: existing?.createdAt || now,
        updatedAt: now,
        context: {
            description: existing?.context.description || '',
            goals: existing?.context.goals || [],
            stack: existing?.context.stack || [],
            architecture: existing?.context.architecture || ''
        },
        requirements: existing?.requirements || [],
        constraints: existing?.constraints || [],
        decisions: existing?.decisions || [],
        apis: existing?.apis || [],
        database: existing?.database || { schema: '', tables: [] },
        notes: existing?.notes || []
    };
    return project;
}
