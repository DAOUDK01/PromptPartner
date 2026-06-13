import { Snapshot } from '@promptious/shared';
export declare function createSnapshot(projectId: string, name: string, context: Record<string, unknown>, decisions?: any[], tasks?: {
    completed: string[];
    pending: string[];
}): Snapshot;
