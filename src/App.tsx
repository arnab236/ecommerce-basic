import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { Login } from './components/Login';
import { Signup } from './components/Signup';
import { ProductList } from './components/ProductList';
import { Cart } from './components/Cart';
import { Navigation } from './components/Navigation';

type AuthView = 'login' | 'signup';
type AppView = 'products' | 'cart';

const AuthScreen: React.FC = () => {
  const [authView, setAuthView] = useState<AuthView>('login');

  return (
    <>
      {authView === 'login' ? (
        <Login onSwitchToSignup={() => setAuthView('signup')} />
      ) : (
        <Signup onSwitchToLogin={() => setAuthView('login')} />
      )}
    </>
  );
};

const MainApp: React.FC = () => {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState<AppView>('products');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <CartProvider>
      <div className="min-h-screen bg-gray-50">
        <Navigation currentView={currentView} onViewChange={setCurrentView} />
        {currentView === 'products' ? <ProductList /> : <Cart />}
      </div>
    </CartProvider>
  );
};

function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

export default App;