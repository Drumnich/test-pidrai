// Fuzzy search utility for better tool matching
export function fuzzySearch(searchTerm: string, text: string): boolean {
  if (!searchTerm.trim()) return true;
  
  const search = searchTerm.toLowerCase().trim();
  const target = text.toLowerCase();
  
  // Exact match first
  if (target.includes(search)) return true;
  
  // Partial word matching
  const searchWords = search.split(' ').filter(Boolean);
  const targetWords = target.split(' ').filter(Boolean);
  
  // Check if any search word partially matches any target word
  for (const searchWord of searchWords) {
    const found = targetWords.some(targetWord => 
      targetWord.includes(searchWord) || 
      searchWord.includes(targetWord) ||
      // Handle common abbreviations
      (searchWord === 'cla' && targetWord.startsWith('claude')) ||
      (searchWord === 'mid' && targetWord.startsWith('midjourney')) ||
      (searchWord === 'dall' && targetWord.startsWith('dall')) ||
      (searchWord === 'gpt' && targetWord.includes('chatgpt')) ||
      (searchWord === 'chat' && targetWord.includes('chatgpt'))
    );
    if (found) return true;
  }
  
  // Character-based fuzzy matching for very short queries
  if (search.length >= 2) {
    const targetNoSpaces = target.replace(/\s+/g, '');
    let searchIndex = 0;
    
    for (let i = 0; i < targetNoSpaces.length && searchIndex < search.length; i++) {
      if (targetNoSpaces[i] === search[searchIndex]) {
        searchIndex++;
      }
    }
    
    // If we matched at least 60% of the search term
    return searchIndex >= Math.ceil(search.length * 0.6);
  }
  
  return false;
}

export function searchScore(searchTerm: string, text: string): number {
  if (!searchTerm.trim()) return 1;
  
  const search = searchTerm.toLowerCase().trim();
  const target = text.toLowerCase();
  
  // Exact match gets highest score
  if (target === search) return 100;
  
  // Starts with search term gets high score
  if (target.startsWith(search)) return 90;
  
  // Contains search term gets good score
  if (target.includes(search)) return 80;
  
  // Partial word matching
  const searchWords = search.split(' ').filter(Boolean);
  const targetWords = target.split(' ').filter(Boolean);
  
  let wordMatches = 0;
  for (const searchWord of searchWords) {
    for (const targetWord of targetWords) {
      if (targetWord.includes(searchWord) || searchWord.includes(targetWord)) {
        wordMatches++;
        break;
      }
    }
  }
  
  if (wordMatches > 0) {
    return 70 - (searchWords.length - wordMatches) * 10;
  }
  
  return 0;
}