import { useState } from 'react';
import { Menu, X, Search, Plus, User, LogOut, LayoutDashboard, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from './AuthModal';

interface HeaderProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export default function Header({ onNavigate, currentPage }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const { user, profile, signOut } = useAuth();

  const openAuthModal = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    await signOut();
    onNavigate('landing');
  };

  return (
    <>
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button
                onClick={() => onNavigate('landing')}
                className="text-2xl font-bold text-gray-900 hover:text-gray-700"
              >
                Campus Lost & Found
              </button>
            </div>

            <div className="hidden md:flex items-center space-x-4">
              <button
                onClick={() => onNavigate('browse')}
                className={`flex items-center px-3 py-2 rounded-lg ${
                  currentPage === 'browse'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Search className="w-4 h-4 mr-2" />
                Browse Items
              </button>

              {user && (
                <>
                  <button
                    onClick={() => onNavigate('post')}
                    className={`flex items-center px-3 py-2 rounded-lg ${
                      currentPage === 'post'
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Post Item
                  </button>

                  <button
                    onClick={() => onNavigate('dashboard')}
                    className={`flex items-center px-3 py-2 rounded-lg ${
                      currentPage === 'dashboard'
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    Dashboard
                  </button>

                  {profile?.is_admin && (
                    <button
                      onClick={() => onNavigate('admin')}
                      className={`flex items-center px-3 py-2 rounded-lg ${
                        currentPage === 'admin'
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Shield className="w-4 h-4 mr-2" />
                      Admin
                    </button>
                  )}

                  <button
                    onClick={handleSignOut}
                    className="flex items-center px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </button>
                </>
              )}

              {!user && (
                <>
                  <button
                    onClick={() => openAuthModal('signin')}
                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => openAuthModal('signup')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>

            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden pb-4 space-y-2">
              <button
                onClick={() => {
                  onNavigate('browse');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center w-full px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                <Search className="w-4 h-4 mr-2" />
                Browse Items
              </button>

              {user ? (
                <>
                  <button
                    onClick={() => {
                      onNavigate('post');
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center w-full px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Post Item
                  </button>

                  <button
                    onClick={() => {
                      onNavigate('dashboard');
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center w-full px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                  >
                    <User className="w-4 h-4 mr-2" />
                    Dashboard
                  </button>

                  {profile?.is_admin && (
                    <button
                      onClick={() => {
                        onNavigate('admin');
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center w-full px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                    >
                      <Shield className="w-4 h-4 mr-2" />
                      Admin
                    </button>
                  )}

                  <button
                    onClick={() => {
                      handleSignOut();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center w-full px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      openAuthModal('signin');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      openAuthModal('signup');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>
          )}
        </nav>
      </header>

      {authModalOpen && (
        <AuthModal
          mode={authMode}
          onClose={() => setAuthModalOpen(false)}
          onSwitchMode={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
        />
      )}
    </>
  );
}
