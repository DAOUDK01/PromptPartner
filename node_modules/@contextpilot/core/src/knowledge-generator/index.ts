import { StorageManager } from '../storage';
import type { ProjectMemory } from '@promptious/shared';

export function generateProjectKnowledge(
  projectId: string,
  storage: StorageManager
): ProjectMemory {
  const existing = storage.loadProjectMemory(projectId);
  
  const now = new Date().toISOString();
  const project: ProjectMemory = {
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
