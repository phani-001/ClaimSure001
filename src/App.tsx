import React, { useState, useEffect } from 'react';
import { AuthPage } from './components/AuthPage';
import { Dashboard } from './components/Dashboard';
import { Toaster } from './components/ui/sonner';

// Types
export interface User {
  id: string;
  uniqueName: string;
  mobile: string;
  email: string;
  isNominee: boolean;
}

export interface Asset {
  id: string;
  category: string;
  type: string;
  name: string;
  primaryIdentifier: string;
  data: Record<string, any>;
  ownerId: string;
  sharedWith: string[];
  createdAt: string;
}

export interface NomineeAccess {
  assetId: string;
  nomineeId: string;
  accessedAt: string;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for saved authentication
    const savedUser = localStorage.getItem('claimsure_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('claimsure_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('claimsure_user');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {!currentUser ? (
        <AuthPage onLogin={handleLogin} />
      ) : (
        <Dashboard user={currentUser} onLogout={handleLogout} />
      )}
      <Toaster />
    </div>
  );
}