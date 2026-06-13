"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.optimizeCost = optimizeCost;
function optimizeCost(text, maxTokens = 4096, costPer1k = 0.002) {
    const suggestions = [];
    const tokens = countTokens(text);
    const currentCost = (tokens / 1000) * costPer1k;
    // Suggest compression
    if (tokens > 1000) {
        suggestions.push({
            type: 'compress',
            title: 'Compress Context',
            description: 'Compress your prompt to save up to 70% of tokens',
            estimatedSavings: Math.round(tokens * 0.5),
            estimatedCost: (tokens * 0.5 / 1000) * costPer1k
        });
    }
    // Suggest truncation if too long
    if (tokens > maxTokens) {
        suggestions.push({
            type: 'truncate',
            title: 'Truncate Long Context',
            description: 'Keep only the most relevant parts of your prompt',
            estimatedSavings: tokens - maxTokens,
            estimatedCost: (maxTokens / 1000) * costPer1k
        });
    }
    return suggestions;
}
function countTokens(text) {
    if (!text)
        return 0;
    const re = /[a-zA-Z]+|[0-9]+|[^a-zA-Z0-9\s]+/g;
    const tokens = text.match(re) || [];
    return Math.ceil(tokens.length * 0.75);
}
