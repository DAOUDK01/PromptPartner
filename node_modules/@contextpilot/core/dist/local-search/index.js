"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchInContexts = searchInContexts;
function searchInContexts(query, contexts) {
    const queryWords = query.toLowerCase().split(/\W+/).filter(Boolean);
    const results = contexts.map(ctx => {
        let relevance = 0;
        const contentLower = ctx.content.toLowerCase();
        queryWords.forEach(word => {
            const regex = new RegExp(word, 'gi');
            const matches = contentLower.match(regex);
            if (matches)
                relevance += matches.length * 10;
        });
        return { id: ctx.id, title: ctx.title, relevance };
    }).filter(r => r.relevance > 0);
    results.sort((a, b) => b.relevance - a.relevance);
    return results;
}
