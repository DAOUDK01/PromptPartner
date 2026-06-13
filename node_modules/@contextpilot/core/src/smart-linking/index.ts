export function findSimilarContexts(
  text: string,
  savedContexts: Array<{ id: string; content: string }>,
  threshold: number = 0.3
): Array<{ id: string; similarity: number }> {
  const results: Array<{ id: string; similarity: number }> = [];
  
  savedContexts.forEach(ctx => {
    const similarity = calculateSimilarity(text, ctx.content);
    if (similarity >= threshold) {
      results.push({ id: ctx.id, similarity });
    }
  });

  results.sort((a, b) => b.similarity - a.similarity);
  return results;
}

function calculateSimilarity(str1: string, str2: string): number {
  const words1 = new Set(str1.toLowerCase().split(/\W+/).filter(Boolean));
  const words2 = new Set(str2.toLowerCase().split(/\W+/).filter(Boolean));
  const intersection = [...words1].filter(x => words2.has(x)).length;
  const union = words1.size + words2.size - intersection;
  return union === 0 ? 0 : intersection / union;
}
