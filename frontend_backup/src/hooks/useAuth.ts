import { useState, useEffect, useContext, createContext, ReactNode } from 'react';
import { AuthState, User, AuthTokens } from '../types';
import { getCurrentUser, getCurrentSession, signOut as authSignOut } from '../services/auth';

interface AuthContextType extends AuthState {
  signOut: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    tokens: null,
    loading: true,
  });

  const refreshAuth = async () => {
    try {
      setAuthState(prev => ({ ...prev, loading: true }));
      
      const tokens = await getCurrentSession();
      
      if (tokens) {
        const userResult = await getCurrentUser();
        
        if (userResult.success) {
          setAuthState({
            isAuthenticated: true,
            user: userResult.data,
            tokens,
            loading: false,
          });
        } else {
          throw new Error('Failed to get user');
        }
      } else {
        setAuthState({
          isAuthenticated: false,
          user: null,
          tokens: null,
          loading: false,
        });
      }
    } catch (error) {
      setAuthState({
        isAuthenticated: false,
        user: null,
        tokens: null,
        loading: false,
      });
    }
  };

  const signOut = async () => {
    try {
      await authSignOut();
      setAuthState({
        isAuthenticated: false,
        user: null,
        tokens: null,
        loading: false,
      });
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const setUser = (user: User | null) => {
    setAuthState(prev => ({ ...prev, user }));
  };

  useEffect(() => {
    refreshAuth();
  }, []);

  const contextValue: AuthContextType = {
    ...authState,
    signOut,
    refreshAuth,
    setUser,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};