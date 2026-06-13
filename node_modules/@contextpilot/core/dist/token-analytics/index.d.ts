import type { AnalyticsData } from '@promptious/shared';
export declare function createAnalyticsData(currentPromptTokens?: number, conversationTokens?: number, projectTokens?: number, compressedTokens?: number, savedTokens?: number): AnalyticsData;
export declare function updateUsage(analytics: AnalyticsData, tokens: number): AnalyticsData;
