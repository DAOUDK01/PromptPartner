export function searchInContexts(
  query: string,
  contexts: Array<{ id: string; title: string; content: string }>
): Array<{ id: string; title: string; relevance: number }> {
  const queryWords = query.toLowerCase().split(/\W+/).filter(Boolean);
  
  const results = contexts.map(ctx => {
    let relevance = 0;
    const contentLower = ctx.content.toLowerCase();
    
    queryWords.forEach(word => {
      const regex = new RegExp(word, 'gi');
      const matches = contentLower.match(regex);
      if (matches) relevance += matches.length * 10;
    });
    
    return { id: ctx.id, title: ctx.title, relevance };
  }).filter(r => r.relevance > 0);
  
  results.sort((a, b) => b.relevance - a.relevance);
  return results;
}
