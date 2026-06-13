import type { OptimizeResult, OptimizerMode } from '@promptious/shared';
export declare function countTokens(text: string): number;
export declare function optimizePrompt(prompt: string, mode?: OptimizerMode): OptimizeResult;
