import { useEffect, useState } from 'react';
import { Calendar, MapPin, User, ArrowLeft, MessageCircle, CheckCircle, Archive, Trash2 } from 'lucide-react';
import * as Icons from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import MatchedItems from '../components/MatchedItems';

interface ItemDetailProps {
  itemId: string;
  onNavigate: (page: string) => void;
}

interface Item {
  id: string;
  user_id: string;
  type: 'lost' | 'found';
  title: string;
  description: string;
  location: string;
  date: string;
  image_url: string | null;
  status: string;
  created_at: string;
  category_id: string | null;
  category?: {
    name: string;
    icon: string;
  };
  profile: {
    full_name: string;
    email: string;
  };
}

interface Message {
  id: string;
  content: string;
  sender_id: string;
  receiver_id: string;
  created_at: string;
  is_read: boolean;
  sender: {
    full_name: string;
  };
}

export default function ItemDetail({ itemId, onNavigate }: ItemDetailProps) {
  const { user } = useAuth();
  const [item, setItem] = useState<Item | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    loadItem();
    loadMessages();
  }, [itemId]);

  const loadItem = async () => {
    const { data, error } = await supabase
      .from('items')
      .select(`
        *,
        category:categories(name, icon),
        profile:profiles(full_name, email)
      `)
      .eq('id', itemId)
      .single();

    if (error) {
      console.error('Error loading item:', error);
    } else {
      setItem(data as Item);
    }
    setLoading(false);
  };

  const loadMessages = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('messages')
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(full_name)
      `)
      .eq('item_id', itemId)
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order('created_at', { ascending: true });

    if (data) {
      setMessages(data as Message[]);
      markMessagesAsRead();
    }
  };

  const markMessagesAsRead = async () => {
    if (!user) return;

    await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('item_id', itemId)
      .eq('receiver_id', user.id)
      .eq('is_read', false);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !item || !newMessage.trim()) return;

    setSendingMessage(true);

    try {
      const { error } = await supabase.from('messages').insert({
        item_id: itemId,
        sender_id: user.id,
        receiver_id: item.user_id,
        content: newMessage.trim(),
      });

      if (error) throw error;

      setNewMessage('');
      loadMessages();
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setSendingMessage(false);
    }
  };

  const updateItemStatus = async (status: string) => {
    if (!item || item.user_id !== user?.id) return;

    const { error } = await supabase
      .from('items')
      .update({ status })
      .eq('id', itemId);

    if (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    } else {
      loadItem();
    }
  };

  const deleteItem = async () => {
    if (!item || item.user_id !== user?.id) return;
    if (!confirm('Are you sure you want to delete this item?')) return;

    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', itemId);

    if (error) {
      console.error('Error deleting item:', error);
      alert('Failed to delete item');
    } else {
      onNavigate('browse');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">Item not found</p>
          <button
            onClick={() => onNavigate('browse')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Browse
          </button>
        </div>
      </div>
    );
  }

  const IconComponent = item.category?.icon
    ? (Icons[item.category.icon as keyof typeof Icons] as React.ComponentType<{ className?: string }>)
    : Icons.HelpCircle;

  const isOwner = user?.id === item.user_id;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => onNavigate('browse')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Browse
        </button>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {item.image_url && (
            <img
              src={item.image_url}
              alt={item.title}
              className="w-full h-96 object-cover"
            />
          )}

          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-semibold ${
                      item.type === 'lost'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {item.type === 'lost' ? 'Lost' : 'Found'}
                  </span>
                  {item.category && (
                    <div className="flex items-center text-gray-600">
                      <IconComponent className="w-5 h-5 mr-2" />
                      <span>{item.category.name}</span>
                    </div>
                  )}
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {item.title}
                </h1>
              </div>

              {isOwner && (
                <div className="flex gap-2">
                  {item.status === 'active' && (
                    <button
                      onClick={() => updateItemStatus('resolved')}
                      className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark Resolved
                    </button>
                  )}
                  <button
                    onClick={() => updateItemStatus('archived')}
                    className="flex items-center px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                  >
                    <Archive className="w-4 h-4 mr-2" />
                    Archive
                  </button>
                  <button
                    onClick={deleteItem}
                    className="flex items-center px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </button>
                </div>
              )}
            </div>

            <p className="text-gray-700 text-lg mb-6 whitespace-pre-wrap">
              {item.description}
            </p>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="flex items-center text-gray-600">
                <MapPin className="w-5 h-5 mr-3" />
                <span>{item.location}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Calendar className="w-5 h-5 mr-3" />
                <span>{new Date(item.date).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <User className="w-5 h-5 mr-3" />
                <span>Posted by {item.profile.full_name}</span>
              </div>
            </div>

            {user && !isOwner && (
              <div className="border-t pt-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Contact Owner
                </h2>

                {messages.length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-4 mb-4 max-h-64 overflow-y-auto space-y-3">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`p-3 rounded-lg ${
                          message.sender_id === user.id
                            ? 'bg-blue-100 ml-8'
                            : 'bg-white mr-8'
                        }`}
                      >
                        <p className="text-sm font-medium text-gray-900 mb-1">
                          {message.sender.full_name}
                        </p>
                        <p className="text-gray-700">{message.content}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(message.created_at).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={sendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="submit"
                    disabled={sendingMessage || !newMessage.trim()}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    Send
                  </button>
                </form>
              </div>
            )}

            {isOwner && messages.length > 0 && (
              <div className="border-t pt-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Messages ({messages.length})
                </h2>
                <div className="space-y-3">
                  {messages.map((message) => (
                    <div key={message.id} className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm font-medium text-gray-900 mb-1">
                        {message.sender.full_name}
                      </p>
                      <p className="text-gray-700">{message.content}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(message.created_at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <MatchedItems
          currentItem={{
            id: item.id,
            type: item.type,
            title: item.title,
            description: item.description,
            category_id: item.category_id,
            location: item.location,
            date: item.date,
          }}
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}
