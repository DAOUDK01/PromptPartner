import type { AnalyticsData } from '@promptious/shared';

export function createAnalyticsData(
  currentPromptTokens: number = 0,
  conversationTokens: number = 0,
  projectTokens: number = 0,
  compressedTokens: number = 0,
  savedTokens: number = 0
): AnalyticsData {
  return {
    currentPromptTokens,
    conversationTokens,
    projectTokens,
    compressedTokens,
    savedTokens,
    dailyUsage: {},
    weeklyUsage: {},
    monthlyUsage: {},
    costSavings: 0,
    compressionSavings: 0
  };
}

export function updateUsage(analytics: AnalyticsData, tokens: number): AnalyticsData {
  const now = new Date();
  const dayKey = now.toISOString().split('T')[0];
  const weekKey = `${now.getFullYear()}-W${Math.ceil((now.getDate() + 6 - now.getDay()) / 7)}`;
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  analytics.dailyUsage[dayKey] = (analytics.dailyUsage[dayKey] || 0) + tokens;
  analytics.weeklyUsage[weekKey] = (analytics.weeklyUsage[weekKey] || 0) + tokens;
  analytics.monthlyUsage[monthKey] = (analytics.monthlyUsage[monthKey] || 0) + tokens;
  analytics.savedTokens += tokens;

  // Example cost calculation ($0.002 per 1k tokens)
  analytics.costSavings = analytics.savedTokens * 0.000002;
  analytics.compressionSavings = analytics.compressedTokens * 0.000002;

  return analytics;
}
