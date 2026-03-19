import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import Landing from './pages/Landing';
import Browse from './pages/Browse';
import PostItem from './pages/PostItem';
import ItemDetail from './pages/ItemDetail';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';

function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const handleNavigate = (page: string, itemId?: string) => {
    setCurrentPage(page);
    if (itemId) {
      setSelectedItemId(itemId);
    }
    window.scrollTo(0, 0);
  };

  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <Header onNavigate={handleNavigate} currentPage={currentPage} />

        {currentPage === 'landing' && <Landing onNavigate={handleNavigate} />}
        {currentPage === 'browse' && <Browse onNavigate={handleNavigate} />}
        {currentPage === 'post' && <PostItem onNavigate={handleNavigate} />}
        {currentPage === 'item' && selectedItemId && (
          <ItemDetail itemId={selectedItemId} onNavigate={handleNavigate} />
        )}
        {currentPage === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
        {currentPage === 'admin' && <Admin onNavigate={handleNavigate} />}
      </div>
    </AuthProvider>
  );
}

export default App;
