"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createBuiltInTemplates = createBuiltInTemplates;
function createBuiltInTemplates() {
    return [
        {
            id: 'coding',
            name: 'Coding Task',
            category: 'coding',
            content: `# Coding Task

## Requirements
- [List technical requirements here]

## What to Build
- [Describe the feature or component]

## Technical Stack
- [List relevant technologies]

## Constraints
- [List any constraints]

Please provide clean, well-documented, production-ready code with tests where applicable.`,
            isBuiltIn: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 'debugging',
            name: 'Debugging',
            category: 'debugging',
            content: `# Debugging Issue

## Problem
[Describe the issue you're facing]

## Expected Behavior
[What should happen?]

## Actual Behavior
[What is happening instead?]

## Steps to Reproduce
1. [Step 1]
2. [Step 2]
3. [Step 3]

## Code Snippet
\`\`\`
[Relevant code here]
\`\`\`

## Environment
- [Browser/OS/Version]
- [Relevant dependencies versions]

Please help diagnose and fix this issue.`,
            isBuiltIn: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 'research',
            name: 'Research Query',
            category: 'research',
            content: `# Research Query

## Topic
[Subject of research]

## Questions to Answer
1. [Question 1]
2. [Question 2]
3. [Question 3]

## Sources to Consider
[List any specific sources]

## Output Format
[Describe desired output format]

Please provide comprehensive, well-sourced information.`,
            isBuiltIn: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }
    ];
}
