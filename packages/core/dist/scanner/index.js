"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scanForSensitiveData = scanForSensitiveData;
exports.maskSensitiveData = maskSensitiveData;
const patterns = [
    {
        name: 'API Key',
        regex: /(api[_-]?key|api[_-]?token|secret[_-]?key|access[_-]?token)['":\s]*['"]([-a-zA-Z0-9_]{20,})['"]/gi,
        riskLevel: 'critical'
    },
    {
        name: 'OpenAI API Key',
        regex: /sk[-_][-a-zA-Z0-9_]{20,}/g,
        riskLevel: 'critical'
    },
    {
        name: 'JWT Token',
        regex: /eyJ[-a-zA-Z0-9_]*\.eyJ[-a-zA-Z0-9_]*\.[-a-zA-Z0-9_]*/g,
        riskLevel: 'critical'
    },
    {
        name: 'AWS Access Key',
        regex: /AKIA[0-9A-Z]{16}/g,
        riskLevel: 'critical'
    },
    {
        name: 'AWS Secret Key',
        regex: /['"][-a-zA-Z0-9/+=]{40}['"]/g,
        riskLevel: 'critical'
    },
    {
        name: 'Email',
        regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
        riskLevel: 'medium'
    },
    {
        name: 'Phone Number',
        regex: /\b(?:\+1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
        riskLevel: 'medium'
    },
    {
        name: 'Password',
        regex: /(password|passwd|pwd)['":\s]*['"]([^\s'"]{4,})['"]/gi,
        riskLevel: 'critical'
    },
    {
        name: 'Database URL',
        regex: /(mongodb|postgresql|mysql|redis):\/\/[^\s]+/g,
        riskLevel: 'critical'
    }
];
function scanForSensitiveData(text) {
    const items = [];
    let highestRisk = 'low';
    patterns.forEach(pattern => {
        // Create new RegExp each time to avoid lastIndex issues!
        const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
        let match;
        while ((match = regex.exec(text)) !== null) {
            const value = match[0];
            items.push({
                type: pattern.name,
                value,
                start: match.index,
                end: match.index + value.length,
                riskLevel: pattern.riskLevel
            });
            if ((pattern.riskLevel === 'critical') ||
                (pattern.riskLevel === 'high' && highestRisk !== 'critical') ||
                (pattern.riskLevel === 'medium' && highestRisk === 'low')) {
                highestRisk = pattern.riskLevel;
            }
        }
    });
    // Sort items by start position
    items.sort((a, b) => a.start - b.start);
    return {
        hasSensitiveData: items.length > 0,
        items,
        riskLevel: highestRisk
    };
}
function maskSensitiveData(text, scanResult) {
    let masked = text;
    // Process items in reverse order (last to first, sorted by end index descending)
    const sortedItems = [...scanResult.items].sort((a, b) => b.end - a.end);
    sortedItems.forEach(item => {
        const maskLength = Math.min(8, item.value.length);
        const mask = '*'.repeat(maskLength);
        masked = masked.substring(0, item.start) + mask + masked.substring(item.end);
    });
    return masked;
}
