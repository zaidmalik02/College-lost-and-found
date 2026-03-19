interface Item {
  id: string;
  type: 'lost' | 'found';
  title: string;
  description: string;
  category_id: string | null;
  location: string;
  date: string;
}

interface MatchScore {
  item: Item;
  score: number;
  reasons: string[];
}

function calculateSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();

  const words1 = s1.split(/\s+/);
  const words2 = s2.split(/\s+/);

  let matchCount = 0;
  words1.forEach((word) => {
    if (words2.some((w) => w.includes(word) || word.includes(w))) {
      matchCount++;
    }
  });

  return matchCount / Math.max(words1.length, words2.length);
}

function getDateDifference(date1: string, date2: string): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return Math.abs(d1.getTime() - d2.getTime()) / (1000 * 60 * 60 * 24);
}

export function findMatches(currentItem: Item, allItems: Item[]): MatchScore[] {
  const oppositeType = currentItem.type === 'lost' ? 'found' : 'lost';

  const potentialMatches = allItems.filter(
    (item) => item.type === oppositeType && item.id !== currentItem.id
  );

  const matches: MatchScore[] = potentialMatches.map((item) => {
    let score = 0;
    const reasons: string[] = [];

    const titleSimilarity = calculateSimilarity(currentItem.title, item.title);
    if (titleSimilarity > 0.3) {
      const titleScore = titleSimilarity * 40;
      score += titleScore;
      reasons.push(`Similar title (${Math.round(titleSimilarity * 100)}% match)`);
    }

    const descSimilarity = calculateSimilarity(
      currentItem.description,
      item.description
    );
    if (descSimilarity > 0.2) {
      const descScore = descSimilarity * 30;
      score += descScore;
      reasons.push(`Similar description (${Math.round(descSimilarity * 100)}% match)`);
    }

    if (currentItem.category_id && currentItem.category_id === item.category_id) {
      score += 15;
      reasons.push('Same category');
    }

    const locationSimilarity = calculateSimilarity(currentItem.location, item.location);
    if (locationSimilarity > 0.3) {
      const locationScore = locationSimilarity * 10;
      score += locationScore;
      reasons.push('Similar location');
    }

    const dateDiff = getDateDifference(currentItem.date, item.date);
    if (dateDiff <= 7) {
      const dateScore = (7 - dateDiff) / 7 * 5;
      score += dateScore;
      reasons.push(`Within ${Math.ceil(dateDiff)} days`);
    }

    return {
      item,
      score,
      reasons,
    };
  });

  return matches
    .filter((match) => match.score >= 20)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}
