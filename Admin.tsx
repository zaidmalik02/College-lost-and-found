import { Calendar, MapPin, Tag } from 'lucide-react';
import * as Icons from 'lucide-react';

interface ItemCardProps {
  item: {
    id: string;
    type: 'lost' | 'found';
    title: string;
    description: string;
    location: string;
    date: string;
    image_url: string | null;
    category?: {
      name: string;
      icon: string;
    };
  };
  onClick: () => void;
}

export default function ItemCard({ item, onClick }: ItemCardProps) {
  const IconComponent = item.category?.icon
    ? (Icons[item.category.icon as keyof typeof Icons] as React.ComponentType<{ className?: string }>)
    : Icons.HelpCircle;

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-l-4 ${
        item.type === 'lost' ? 'border-red-500' : 'border-green-500'
      }`}
    >
      {item.image_url && (
        <div className="h-48 overflow-hidden bg-gray-100">
          <img
            src={item.image_url}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span
            className={`px-3 py-1 rounded-full text-sm font-semibold ${
              item.type === 'lost'
                ? 'bg-red-100 text-red-700'
                : 'bg-green-100 text-green-700'
            }`}
          >
            {item.type === 'lost' ? 'Lost' : 'Found'}
          </span>
          {item.category && (
            <div className="flex items-center text-gray-600">
              <IconComponent className="w-4 h-4 mr-1" />
              <span className="text-sm">{item.category.name}</span>
            </div>
          )}
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
          {item.title}
        </h3>

        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {item.description}
        </p>

        <div className="space-y-1">
          <div className="flex items-center text-sm text-gray-500">
            <MapPin className="w-4 h-4 mr-2" />
            {item.location}
          </div>
          <div className="flex items-center text-sm text-gray-500">
            <Calendar className="w-4 h-4 mr-2" />
            {new Date(item.date).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
}
