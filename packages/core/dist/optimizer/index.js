"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.countTokens = countTokens;
exports.optimizePrompt = optimizePrompt;
function countTokens(text) {
    // Simple token counter (split by whitespace and punctuation)
    // For production, use tiktoken or similar library
    return text.trim().split(/\s+/).length;
}
function optimizePrompt(prompt, mode = 'balanced') {
    let optimized = prompt.trim();
    // Step 1: Remove extra whitespace
    optimized = optimized.replace(/\s+/g, ' ').replace(/\n\s*\n/g, '\n\n');
    // Step 2: Remove filler words based on mode
    const fillerWords = [
        'um', 'uh', 'er', 'like', 'you know', 'sort of', 'kind of',
        'basically', 'actually', 'literally', 'really', 'very',
        'just', 'so', 'well', 'okay', 'right'
    ];
    if (mode === 'balanced' || mode === 'aggressive') {
        fillerWords.forEach(word => {
            const regex = new RegExp(`(\\s+)?\\b${word}\\b(\\s+)?`, 'gi');
            optimized = optimized.replace(regex, ' ');
        });
    }
    // Step 3: For aggressive mode, try to extract key points
    if (mode === 'aggressive') {
        // Simple extraction (in production, use NLP)
        const sentences = optimized.split(/[.!?]+/).map(s => s.trim()).filter(Boolean);
        optimized = sentences.slice(0, Math.max(3, sentences.length / 2)).join('. ') + '.';
    }
    // Clean up extra spaces and punctuation artifacts
    optimized = optimized
        .replace(/\s+/g, ' ')
        .replace(/\s([,.!?])/g, '$1')
        .replace(/^[,.!?\s]+|[,.!?\s]+$/g, '')
        .trim();
    const originalTokens = countTokens(prompt);
    const optimizedTokens = countTokens(optimized);
    const savingsPercent = originalTokens > 0
        ? Math.round(((originalTokens - optimizedTokens) / originalTokens) * 100)
        : 0;
    return {
        original: prompt,
        optimized,
        originalTokens,
        optimizedTokens,
        savingsPercent,
        scores: {
            clarity: 8, // Placeholder
            efficiency: savingsPercent > 30 ? 9 : savingsPercent > 10 ? 7 : 5,
            completeness: mode === 'aggressive' ? 6 : mode === 'balanced' ? 8 : 9
        }
    };
}
