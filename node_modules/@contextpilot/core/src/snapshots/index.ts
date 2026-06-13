import { Snapshot } from '@promptious/shared';

export function createSnapshot(
  projectId: string,
  name: string,
  context: Record<string, unknown>,
  decisions: any[] = [],
  tasks: { completed: string[]; pending: string[] } = { completed: [], pending: [] }
): Snapshot {
  return {
    id: `snapshot-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    projectId,
    name,
    createdAt: new Date().toISOString(),
    context,
    decisions,
    tasks
  };
}
