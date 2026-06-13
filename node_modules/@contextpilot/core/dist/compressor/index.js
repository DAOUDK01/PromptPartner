"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.compressContext = compressContext;
function compressContext(text, mode = 'balanced', target = 70, format = 'markdown') {
    const originalTokens = countTokens(text);
    let compressed = text;
    let compressionPercent = 0;
    // Step 1: Remove extra whitespace
    compressed = compressed.replace(/\s+/g, ' ').replace(/\n\s*\n/g, '\n\n');
    // Step 2: Remove filler words based on mode
    const fillers = [
        "um", "uh", "er", "like", "you know", "sort of", "kind of",
        "basically", "actually", "literally", "really", "very",
        "just", "so", "well", "okay", "right", "I think", "I feel",
        "maybe", "probably", "possibly", "perhaps", "approximately"
    ];
    if (mode === 'balanced' || mode === 'aggressive') {
        fillers.forEach(word => {
            const regex = new RegExp(`(\\s+)?\\b${word}\\b(\\s+)?`, 'gi');
            compressed = compressed.replace(regex, ' ');
        });
    }
    // Step 3: Aggressive mode - extract key sentences
    if (mode === 'aggressive') {
        const sentences = compressed.split(/[.!?]+/).map(s => s.trim()).filter(Boolean);
        compressed = sentences.slice(0, Math.max(3, Math.ceil(sentences.length * 0.5))).join('. ') + '.';
    }
    const compressedTokens = countTokens(compressed);
    compressionPercent = originalTokens > 0 ? Math.round(((originalTokens - compressedTokens) / originalTokens) * 100) : 0;
    // Build result based on format
    let goal;
    let stack;
    let decisions;
    let completed;
    let pending;
    if (format === 'json' || format === 'memory-pack') {
        goal = extractGoal(text);
        stack = extractStack(text);
        decisions = extractDecisions(text);
        completed = extractCompleted(text);
        pending = extractPending(text);
    }
    return {
        original: text,
        compressed,
        format,
        originalTokens,
        compressedTokens,
        compressionPercent,
        goal,
        stack,
        decisions,
        completed,
        pending
    };
}
function countTokens(text) {
    if (!text)
        return 0;
    const re = /[a-zA-Z]+|[0-9]+|[^a-zA-Z0-9\s]+/g;
    const tokens = text.match(re) || [];
    return Math.ceil(tokens.length * 0.75);
}
function extractGoal(text) {
    const goalRegex = /(goal|objective|purpose|target|aim)[:\s]+([^\n.!?]+)/gi;
    const match = goalRegex.exec(text);
    return match ? match[2].trim() : text.split(/[.!?]/)[0].trim();
}
function extractStack(text) {
    const stackRegex = /(react|node|python|java|typescript|javascript|vue|angular|next|nest|django|flask|spring|express|mongodb|postgres|mysql|redis)/gi;
    const matches = text.match(stackRegex);
    return matches ? [...new Set(matches.map(m => m.toLowerCase()))] : [];
}
function extractDecisions(text) {
    const decisionRegex = /(we decided|decision:|we chose|we will use|we'll use)[:\s]+([^\n.!?]+)/gi;
    const decisions = [];
    let match;
    while ((match = decisionRegex.exec(text)) !== null) {
        decisions.push(match[2].trim());
    }
    return decisions;
}
function extractCompleted(text) {
    const completedRegex = /(done|completed|finished|implemented)[:\s]+([^\n.!?]+)/gi;
    const completed = [];
    let match;
    while ((match = completedRegex.exec(text)) !== null) {
        completed.push(match[2].trim());
    }
    return completed;
}
function extractPending(text) {
    const pendingRegex = /(todo|pending|to do|need to|should)[:\s]+([^\n.!?]+)/gi;
    const pending = [];
    let match;
    while ((match = pendingRegex.exec(text)) !== null) {
        pending.push(match[2].trim());
    }
    return pending;
}
