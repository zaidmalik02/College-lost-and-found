import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { findMatches } from '../utils/matching';
import ItemCard from './ItemCard';

interface MatchedItemsProps {
  currentItem: {
    id: string;
    type: 'lost' | 'found';
    title: string;
    description: string;
    category_id: string | null;
    location: string;
    date: string;
  };
  onNavigate: (page: string, itemId?: string) => void;
}

interface Item {
  id: string;
  type: 'lost' | 'found';
  title: string;
  description: string;
  location: string;
  date: string;
  image_url: string | null;
  category_id: string | null;
  category?: {
    name: string;
    icon: string;
  };
}

export default function MatchedItems({ currentItem, onNavigate }: MatchedItemsProps) {
  const [matches, setMatches] = useState<{ item: Item; score: number; reasons: string[] }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMatches();
  }, [currentItem.id]);

  const loadMatches = async () => {
    const oppositeType = currentItem.type === 'lost' ? 'found' : 'lost';

    const { data, error } = await supabase
      .from('items')
      .select(`
        *,
        category:categories(name, icon)
      `)
      .eq('type', oppositeType)
      .eq('status', 'active')
      .eq('is_approved', true);

    if (error) {
      console.error('Error loading items for matching:', error);
    } else if (data) {
      const matchScores = findMatches(currentItem, data);
      setMatches(matchScores as { item: Item; score: number; reasons: string[] }[]);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  if (matches.length === 0) {
    return null;
  }

  return (
    <div className="mt-8 border-t pt-8">
      <div className="flex items-center mb-6">
        <Sparkles className="w-6 h-6 text-blue-600 mr-2" />
        <h2 className="text-2xl font-bold text-gray-900">
          Potential Matches
        </h2>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mb-6">
        <p className="text-sm text-blue-900">
          Our matching algorithm found {matches.length} potential match{matches.length !== 1 ? 'es' : ''}{' '}
          based on similarities in description, category, location, and date.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {matches.map(({ item, score, reasons }) => (
          <div key={item.id} className="relative">
            <div className="absolute -top-2 -right-2 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold z-10">
              {Math.round(score)}% match
            </div>
            <ItemCard item={item} onClick={() => onNavigate('item', item.id)} />
            <div className="mt-2 bg-gray-50 rounded-lg p-3">
              <p className="text-xs font-medium text-gray-700 mb-1">Match reasons:</p>
              <ul className="text-xs text-gray-600 space-y-1">
                {reasons.map((reason, idx) => (
                  <li key={idx}>• {reason}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
