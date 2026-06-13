export interface CostOptimizationSuggestion {
    type: 'compress' | 'truncate' | 'simplify';
    title: string;
    description: string;
    estimatedSavings: number;
    estimatedCost: number;
}
export declare function optimizeCost(text: string, maxTokens?: number, costPer1k?: number): CostOptimizationSuggestion[];
