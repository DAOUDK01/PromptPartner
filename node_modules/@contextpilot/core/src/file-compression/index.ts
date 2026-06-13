export function compressText(text: string, level: 'light' | 'medium' | 'aggressive' = 'medium'): string {
  let compressed = text;
  
  // Remove extra whitespace
  compressed = compressed.replace(/\s+/g, ' ').trim();
  
  if (level === 'aggressive') {
    // Remove stop words
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been', 'being'];
    compressed = compressed.split(' ').filter(word => !stopWords.includes(word.toLowerCase())).join(' ');
  }
  
  return compressed;
}
