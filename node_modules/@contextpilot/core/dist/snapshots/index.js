"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSnapshot = createSnapshot;
function createSnapshot(projectId, name, context, decisions = [], tasks = { completed: [], pending: [] }) {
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
